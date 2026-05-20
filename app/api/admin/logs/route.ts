import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/admin/logs — get all audit logs
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const logs = await prisma.auditLog.findMany({
    orderBy: { timestamp: 'desc' },
    take: 200
  });

  return NextResponse.json(logs);
}