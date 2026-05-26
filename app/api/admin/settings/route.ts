import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import * as jose from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-key-for-inter-iit');

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('jwt')?.value;
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    if (payload.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    const { key, value } = body;

    if (!key || value === undefined) {
      return NextResponse.json({ message: 'Missing key or value' }, { status: 400 });
    }

    const valueStr = typeof value === 'string' ? value : JSON.stringify(value);

    const setting = await prisma.setting.upsert({
      where: { key },
      update: { value: valueStr },
      create: { key, value: valueStr }
    });

    return NextResponse.json({ message: 'Setting saved', setting });
  } catch (error) {
    console.error('Error saving setting:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('jwt')?.value;
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    if (payload.role !== 'ADMIN') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const settings = await prisma.setting.findMany();
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
