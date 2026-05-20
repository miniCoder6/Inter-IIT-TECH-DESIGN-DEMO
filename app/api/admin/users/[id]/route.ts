import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { id } = params;
  const body = await req.json();
  const { psId } = body;

  try {
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    if (existing.role !== 'JUDGE') {
      return NextResponse.json({ message: 'Only JUDGE roles can be assigned to a PS' }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { psId }
    });

    await prisma.auditLog.create({
      data: {
        iit: 'SYSTEM',
        portal: 'Admin',
        action: 'JUDGE_PS_ASSIGNED',
        details: `Judge "${existing.username}" assigned to PS ID: ${psId || 'None'} by ${auth.username}`,
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ message: 'Failed to update user' }, { status: 500 });
  }
}
