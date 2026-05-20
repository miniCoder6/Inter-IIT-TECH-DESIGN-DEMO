import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/problem-statements — public (used by submission portal & registration pages)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const domain = searchParams.get('domain');

  const where = domain ? { domain } : {};

  const psList = await prisma.problemStatement.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });

  return NextResponse.json(psList);
}
