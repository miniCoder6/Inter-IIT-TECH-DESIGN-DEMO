import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import prisma from '@/lib/db';

export async function POST(req: NextRequest) {
  const payload = await verifyAuth(req);
  if (!payload) return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });

  const { newPassword } = await req.json();
  if (!newPassword || newPassword.length < 12) {
    return NextResponse.json({ message: 'Password must be at least 12 characters.' }, { status: 400 });
  }

  // Update password in db using Prisma
  await prisma.user.update({
    where: { username: payload.username },
    data: { password: newPassword }
  });

  // Log action
  await prisma.auditLog.create({
    data: {
      iit: payload.username,
      portal: 'Auth',
      action: 'PASSWORD_CHANGED',
      details: 'User changed their password',
    }
  });

  console.log(`[AUTH] Password changed for user: ${payload.username}`);
  return NextResponse.json({ success: true });
}
