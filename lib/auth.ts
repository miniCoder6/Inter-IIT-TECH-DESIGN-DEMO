import { NextRequest } from 'next/server';
import * as jose from 'jose';
import prisma from '@/lib/db';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-key-for-inter-iit');

export interface AuthPayload {
  id: string;
  username: string;
  role: 'CL' | 'DCL' | 'ADMIN' | 'JUDGE';
  psId?: string | null;
}

export async function verifyAuth(req: NextRequest): Promise<AuthPayload | null> {
  try {
    const token = req.cookies.get('jwt')?.value;
    if (!token) return null;

    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    
    // Always fetch fresh from DB to ensure role/psId is perfectly synced
    const user = await prisma.user.findUnique({ where: { id: payload.id as string } });
    if (!user) return null;

    return {
      id: user.id,
      username: user.username,
      role: user.role as any,
      psId: user.psId
    };
  } catch {
    return null;
  }
}

export async function requireRole(req: NextRequest, roles: string[]): Promise<AuthPayload | null> {
  const payload = await verifyAuth(req);
  if (!payload) return null;
  if (!roles.includes(payload.role)) return null;
  return payload;
}
