import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/registrations — get all registrations for the current user's IIT
export async function GET(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const iit = auth.username.replace('_CL', '').replace('_DCL', '');
  const { searchParams } = new URL(req.url);
  const psId = searchParams.get('psId');

  const where: any = { iit };
  if (psId) where.psId = psId;

  const registrations = await prisma.registration.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(registrations);
}
