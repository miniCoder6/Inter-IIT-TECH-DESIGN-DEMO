import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/admin/registrations?psId=xxx — all registrations for a PS
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const psId = searchParams.get('psId');

  const where = psId ? { psId } : {};
  const registrations = await prisma.registration.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(registrations);
}
