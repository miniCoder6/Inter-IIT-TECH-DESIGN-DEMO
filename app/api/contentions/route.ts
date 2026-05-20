import { NextRequest, NextResponse } from 'next/server';
import { requireRole, verifyAuth } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  if (auth.role === 'ADMIN') {
    // Admin gets all contentions
    const contentions = await prisma.contention.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(contentions);
  } else if (auth.role === 'JUDGE') {
    // Judge gets contentions for their PS that are forwarded by Admin
    if (!auth.psId) return NextResponse.json([]);
    const contentions = await prisma.contention.findMany({
      where: { 
        psId: auth.psId,
        status: { in: ['ACCEPTED', 'UNDER_REVIEW'] }
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(contentions);
  } else {
    // CL gets only their own contentions
    const contentions = await prisma.contention.findMany({
      where: { iit: auth.username },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(contentions);
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  if (auth.role !== 'CL' && auth.role !== 'DCL') {
    return NextResponse.json({ message: 'Only Contingent Leaders can file contentions.' }, { status: 403 });
  }

  const { psId, reason, evidenceUrl } = await req.json();

  if (!psId || !reason) {
    return NextResponse.json({ message: 'Missing psId or reason' }, { status: 400 });
  }

  const ps = await prisma.problemStatement.findUnique({ where: { id: psId } });
  if (!ps) {
    return NextResponse.json({ message: 'Problem Statement not found.' }, { status: 404 });
  }

  if (ps.contentionDeadline && new Date() > new Date(ps.contentionDeadline)) {
    return NextResponse.json({ message: 'The contention deadline for this problem statement has passed.' }, { status: 403 });
  }

  // Prevent spamming
  const existing = await prisma.contention.findFirst({
    where: { iit: auth.username, psId, status: 'PENDING' }
  });
  if (existing) {
    return NextResponse.json({ message: 'You already have a pending contention for this PS.' }, { status: 400 });
  }

  const contention = await prisma.contention.create({
    data: {
      psId,
      iit: auth.username,
      reason,
      evidenceUrl: evidenceUrl || null,
      status: 'PENDING'
    }
  });

  await prisma.auditLog.create({
    data: {
      iit: auth.username,
      portal: 'Contention',
      action: 'CONTENTION_FILED',
      details: `Filed contention for PS ${psId}${evidenceUrl ? ' with evidence attached' : ''}`
    }
  });

  return NextResponse.json(contention, { status: 201 });
}
