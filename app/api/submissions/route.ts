import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import prisma from '@/lib/db';

// GET /api/submissions — get submissions for the current user
export async function GET(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const submissions = await prisma.submission.findMany({
    where: { iit: auth.username }
  });
  
  return NextResponse.json(submissions);
}

// POST /api/submissions — log a submission
export async function POST(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { psId, fileHash, initTime, completeTime, repoUrl, presentationUrl, notes } = body;

  // Check if a submission already exists for this PS and IIT
  const existing = await prisma.submission.findFirst({
    where: { psId, iit: auth.username }
  });

  if (existing) {
    return NextResponse.json(
      { message: 'A submission already exists for this Problem Statement.' }, 
      { status: 400 }
    );
  }

  const submission = await prisma.submission.create({
    data: {
      psId,
      iit: auth.username,
      fileHash: fileHash || null,
      initTime: initTime ? new Date(initTime) : null,
      completeTime: completeTime ? new Date(completeTime) : null,
      repoUrl: repoUrl || null,
      presentationUrl: presentationUrl || null,
      notes: notes || null,
      status: 'COMMITTED'
    }
  });

  // Log the action
  await prisma.auditLog.create({
    data: {
      iit: auth.username,
      portal: 'Submission',
      action: 'FINAL_SUBMIT',
      details: `Submission committed for PS ${psId}. Init: ${initTime}, Complete: ${completeTime}`,
    }
  });

  return NextResponse.json(submission, { status: 201 });
}
