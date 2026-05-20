import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { id } = params;

  try {
    const existing = await prisma.problemStatement.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: 'Not found' }, { status: 404 });
    }

    await prisma.problemStatement.delete({ where: { id } });
    
    // Also log this
    await prisma.auditLog.create({
      data: {
        iit: 'SYSTEM',
        portal: 'Admin',
        action: 'PS_DELETED',
        details: `Problem statement "${existing.title}" deleted by ${auth.username}`,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to delete problem statement' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { id } = params;
  const body = await req.json();
  const { regDeadline, subDeadline, contentionDeadline, midEvalDeadline } = body;

  try {
    const existing = await prisma.problemStatement.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ message: 'Not found' }, { status: 404 });

    const updateData: any = {};
    if (regDeadline) updateData.regDeadline = new Date(regDeadline);
    if (subDeadline) updateData.subDeadline = new Date(subDeadline);
    if (contentionDeadline !== undefined) updateData.contentionDeadline = contentionDeadline ? new Date(contentionDeadline) : null;
    if (midEvalDeadline !== undefined) updateData.midEvalDeadline = midEvalDeadline ? new Date(midEvalDeadline) : null;
    if (body.maxTeamSize !== undefined) updateData.maxTeamSize = parseInt(body.maxTeamSize) || 4;
    if (body.pdfUrl !== undefined) updateData.pdfUrl = body.pdfUrl || null;
    if (body.coverImageUrl !== undefined) updateData.coverImageUrl = body.coverImageUrl || null;

    const updated = await prisma.problemStatement.update({
      where: { id },
      data: updateData
    });

    await prisma.auditLog.create({
      data: {
        iit: 'SYSTEM',
        portal: 'Admin',
        action: 'PS_UPDATED',
        details: `Deadlines updated for "${existing.title}" by ${auth.username}`,
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to update problem statement' }, { status: 500 });
  }
}
