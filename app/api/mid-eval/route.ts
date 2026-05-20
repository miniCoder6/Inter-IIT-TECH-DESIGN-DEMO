import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/mid-eval — CL fetches their own mid-eval submissions
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['CL', 'DCL', 'ADMIN', 'JUDGE']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const iit = auth.username.replace('_CL', '').replace('_DCL', '');

  if (auth.role === 'ADMIN') {
    const all = await prisma.midEvalSubmission.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(all);
  }

  if (auth.role === 'JUDGE') {
    if (!auth.psId) return NextResponse.json([]);
    const subs = await prisma.midEvalSubmission.findMany({
      where: { psId: auth.psId },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(subs);
  }

  const subs = await prisma.midEvalSubmission.findMany({
    where: { iit },
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json(subs);
}

// POST /api/mid-eval — CL submits a mid-eval
export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['CL', 'DCL']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const iit = auth.username.replace('_CL', '').replace('_DCL', '');
  const body = await req.json();
  const { psId, approachOutline, progressDemo, challenges, nextSteps, repoUrl, presentationUrl } = body;

  if (!psId || !approachOutline) {
    return NextResponse.json({ message: 'psId and approachOutline are required' }, { status: 400 });
  }

  // Verify PS is high-prep
  const ps = await prisma.problemStatement.findUnique({ where: { id: psId } });
  if (!ps) return NextResponse.json({ message: 'PS not found' }, { status: 404 });
  if (ps.domain !== 'high-prep') {
    return NextResponse.json({ message: 'Mid-evaluation is only available for High Prep problem statements.' }, { status: 400 });
  }

  // Check deadline
  if (ps.midEvalDeadline && new Date() > new Date(ps.midEvalDeadline)) {
    return NextResponse.json({ message: 'Mid-evaluation deadline has passed.' }, { status: 400 });
  }

  // Check if already submitted (upsert logic — allow re-submission before deadline)
  const existing = await prisma.midEvalSubmission.findFirst({ where: { psId, iit } });

  let submission;
  if (existing) {
    submission = await prisma.midEvalSubmission.update({
      where: { id: existing.id },
      data: { approachOutline, progressDemo, challenges, nextSteps, repoUrl, presentationUrl, status: 'SUBMITTED', midScore: null, midFeedback: null }
    });
  } else {
    submission = await prisma.midEvalSubmission.create({
      data: { psId, iit, approachOutline, progressDemo, challenges, nextSteps, repoUrl, presentationUrl }
    });
  }

  await prisma.auditLog.create({
    data: {
      iit,
      portal: 'Submission',
      action: 'MID_EVAL_SUBMITTED',
      details: `${iit} submitted mid-evaluation for PS: ${ps.title}`
    }
  });

  return NextResponse.json(submission, { status: 201 });
}
