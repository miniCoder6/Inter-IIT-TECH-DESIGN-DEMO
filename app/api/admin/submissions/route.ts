import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/admin/submissions?psId=xxx — all submissions for a PS
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const psId = searchParams.get('psId');

  const where = psId ? { psId } : {};
  const submissions = await prisma.submission.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(submissions);
}
