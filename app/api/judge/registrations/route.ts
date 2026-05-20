import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['JUDGE']);
  if (!auth || !auth.psId) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  try {
    const registrations = await prisma.registration.findMany({
      where: { psId: auth.psId },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(registrations);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to fetch registrations' }, { status: 500 });
  }
}
