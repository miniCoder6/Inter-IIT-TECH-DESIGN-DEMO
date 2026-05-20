import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/problem-statements/[id] — get single PS by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const ps = await prisma.problemStatement.findUnique({
    where: { id: params.id },
  });

  if (!ps) {
    return NextResponse.json({ message: 'Problem statement not found' }, { status: 404 });
  }

  return NextResponse.json(ps);
}
