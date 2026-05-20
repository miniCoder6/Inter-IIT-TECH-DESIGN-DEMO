import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(req, ['JUDGE']);
  if (!auth || !auth.psId) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { id } = params;
  const body = await req.json();
  const { action, newScore, feedback } = body;

  try {
    const contention = await prisma.contention.findUnique({ where: { id } });
    if (!contention) return NextResponse.json({ message: 'Not found' }, { status: 404 });
    if (contention.psId !== auth.psId) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    let newStatus = contention.status;
    if (action === 'RESOLVE') newStatus = 'REJECTED'; // Wait, let's just mark it REJECTED or ACCEPTED based on action?
    
    // Better logic: if they update the score, they ACCEPT the contention. Otherwise REJECT.
    // Or we just allow 'RESOLVE' to mean it is handled, we can just set it to 'REJECTED' if score didn't change, 'ACCEPTED' if score changed.
    
    // Actually, since the judge makes a final call, let's allow them to set the action to 'ACCEPT' or 'REJECT'
    if (action === 'ACCEPT') newStatus = 'ACCEPTED';
    else if (action === 'REJECT') newStatus = 'REJECTED';
    else return NextResponse.json({ message: 'Invalid action' }, { status: 400 });

    const updated = await prisma.contention.update({
      where: { id },
      data: { status: newStatus }
    });

    // Log the contention resolution
    await prisma.auditLog.create({
      data: {
        iit: auth.username,
        portal: 'Judge',
        action: 'CONTENTION_RESOLVED',
        details: `Contention for ${contention.iit} on PS ${contention.psId} was ${newStatus} by Judge.`,
      }
    });

    // Update submission score if provided
    if (action === 'ACCEPT' && newScore !== undefined && !isNaN(newScore)) {
      const submission = await prisma.submission.findFirst({
        where: { iit: contention.iit, psId: contention.psId }
      });

      if (submission) {
        await prisma.submission.update({
          where: { id: submission.id },
          data: { score: parseInt(newScore), feedback }
        });

        await prisma.auditLog.create({
          data: {
            iit: auth.username,
            portal: 'Judge',
            action: 'SCORE_UPDATED',
            details: `Updated score for ${contention.iit} to ${newScore} on PS ${contention.psId} post-contention.`,
          }
        });
      }
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to process contention' }, { status: 500 });
  }
}
