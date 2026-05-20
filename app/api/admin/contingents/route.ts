import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const details = await prisma.contingentDetails.findMany({
    orderBy: { updatedAt: 'desc' }
  });

  return NextResponse.json(details);
}
