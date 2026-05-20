import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

// GET /api/admin/users — list all users
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const users = await prisma.user.findMany({
    select: { id: true, username: true, role: true, psId: true }
  });
  return NextResponse.json(users);
}

// POST /api/admin/users — create a new user
export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { username, password, role, psId } = await req.json();

  if (!username || !password) {
    return NextResponse.json({ message: 'Username and password required' }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return NextResponse.json({ message: 'Username already exists' }, { status: 409 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { 
      username, 
      password: hashedPassword, 
      role: role || 'CL',
      psId: role === 'JUDGE' ? psId : null
    },
    select: { id: true, username: true, role: true, psId: true }
  });

  await prisma.auditLog.create({
    data: {
      iit: 'SYSTEM',
      portal: 'Admin',
      action: 'USER_CREATED',
      details: `User "${username}" created with role ${role || 'CL'}${psId ? ` for PS ${psId}` : ''} by ${auth.username}`,
    }
  });

  return NextResponse.json(user, { status: 201 });
}
