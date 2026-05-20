import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/judge/submissions
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['JUDGE']);
  if (!auth || !auth.psId) return NextResponse.json({ message: 'Forbidden or no PS assigned' }, { status: 403 });

  // Get all submissions for the Judge's assigned PS
  const submissions = await prisma.submission.findMany({
    where: { psId: auth.psId, status: 'COMMITTED' },
    orderBy: { createdAt: 'desc' }
  });

  return NextResponse.json(submissions);
}

// PATCH /api/judge/submissions - Score a submission
export async function PATCH(req: NextRequest) {
  const auth = await requireRole(req, ['JUDGE']);
  if (!auth || !auth.psId) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { submissionId, score, feedback } = await req.json();

  if (!submissionId || score === undefined || score === null || isNaN(score)) {
    return NextResponse.json({ message: 'Invalid or missing fields' }, { status: 400 });
  }

  // Ensure the submission belongs to the judge's PS
  const sub = await prisma.submission.findUnique({ where: { id: submissionId } });
  if (!sub || sub.psId !== auth.psId) {
    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  }

  const updated = await prisma.submission.update({
    where: { id: submissionId },
    data: { score, feedback }
  });

  await prisma.auditLog.create({
    data: {
      iit: auth.username,
      portal: 'Judge',
      action: 'SCORE_UPDATED',
      details: `Scored submission for ${sub.iit} with ${score}/100 on PS ${sub.psId}`,
    }
  });

  return NextResponse.json(updated);
}
