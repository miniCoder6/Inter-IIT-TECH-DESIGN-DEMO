import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { id } = params;
  const { action } = await req.json(); // action can be 'ACCEPT', 'REJECT', 'REVIEW'

  if (!['ACCEPT', 'REJECT', 'REVIEW'].includes(action)) {
    return NextResponse.json({ message: 'Invalid action' }, { status: 400 });
  }

  const existing = await prisma.contention.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ message: 'Contention not found' }, { status: 404 });
  }

  let newStatus = 'PENDING';
  let logDetails = '';

  if (action === 'ACCEPT') {
    newStatus = 'ACCEPTED';
    logDetails = `Contention ACCEPTED for ${existing.iit}`;
  } else if (action === 'REJECT') {
    newStatus = 'REJECTED';
    logDetails = `Contention REJECTED for ${existing.iit} - Score Penalty applied (if applicable)`;
  } else if (action === 'REVIEW') {
    newStatus = 'UNDER_REVIEW';
    logDetails = `Contention placed UNDER REVIEW for ${existing.iit}`;
  }

  const updated = await prisma.contention.update({
    where: { id },
    data: { status: newStatus }
  });

  await prisma.auditLog.create({
    data: {
      iit: 'SYSTEM',
      portal: 'Admin',
      action: 'CONTENTION_ACTION',
      details: logDetails
    }
  });

  return NextResponse.json(updated);
}
