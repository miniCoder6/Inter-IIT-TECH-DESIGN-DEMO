import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

// PATCH /api/mid-eval/[id] — Judge scores a mid-eval submission
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(req, ['JUDGE', 'ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { id } = params;
  const body = await req.json();
  const { midScore, midFeedback } = body;

  if (midScore === undefined || midScore === null) {
    return NextResponse.json({ message: 'midScore is required' }, { status: 400 });
  }

  if (midScore < 0 || midScore > 100) {
    return NextResponse.json({ message: 'Score must be between 0 and 100' }, { status: 400 });
  }

  const existing = await prisma.midEvalSubmission.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ message: 'Submission not found' }, { status: 404 });

  // Judges can only score their assigned PS
  if (auth.role === 'JUDGE' && auth.psId && existing.psId !== auth.psId) {
    return NextResponse.json({ message: 'You can only score submissions for your assigned PS.' }, { status: 403 });
  }

  const updated = await prisma.midEvalSubmission.update({
    where: { id },
    data: { midScore, midFeedback, status: 'SCORED' }
  });

  await prisma.auditLog.create({
    data: {
      iit: existing.iit,
      portal: 'Judge',
      action: 'MID_EVAL_SCORED',
      details: `${auth.username} scored mid-eval for ${existing.iit} | PS: ${existing.psId} | Score: ${midScore}/100`
    }
  });

  return NextResponse.json(updated);
}
