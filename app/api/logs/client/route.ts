import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import prisma from '@/lib/db';

export async function POST(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  try {
    const { action, details, portal = 'Client_UI' } = await req.json();

    if (!action) {
      return NextResponse.json({ message: 'Missing action field' }, { status: 400 });
    }

    const log = await prisma.auditLog.create({
      data: {
        iit: auth.username,
        portal,
        action: `UI_INTERACTION:${action}`,
        details: details || 'No details provided',
      }
    });

    return NextResponse.json(log, { status: 201 });
  } catch (err) {
    return NextResponse.json({ message: 'Failed to log event' }, { status: 500 });
  }
}
