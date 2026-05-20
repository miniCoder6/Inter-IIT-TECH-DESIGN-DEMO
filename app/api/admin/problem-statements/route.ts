import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';
import bcrypt from 'bcryptjs';

// GET /api/admin/problem-statements — admin only
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const psList = await prisma.problemStatement.findMany({
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json(psList);
}

// POST /api/admin/problem-statements — add new PS
export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { title, company, domain, description, maxTeamSize, regDeadline, subDeadline, contentionDeadline, midEvalDeadline, judgeUsername, judgePassword, pdfUrl, coverImageUrl } = body;

  if (!title || !domain || !description || !regDeadline || !subDeadline) {
    return NextResponse.json({ message: 'Title, domain, description, and deadlines are required.' }, { status: 400 });
  }

  const ps = await prisma.problemStatement.create({
    data: {
      title,
      company: company || null,
      domain,
      description,
      maxTeamSize: maxTeamSize || 4,
      pdfUrl: pdfUrl || null,
      coverImageUrl: coverImageUrl || null,
      regDeadline: new Date(regDeadline),
      subDeadline: new Date(subDeadline),
      contentionDeadline: contentionDeadline ? new Date(contentionDeadline) : null,
      midEvalDeadline: (domain === 'high-prep' && midEvalDeadline) ? new Date(midEvalDeadline) : null,
    }
  });

  if (judgeUsername && judgePassword) {
    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { username: judgeUsername } });
    if (!existing) {
      const hashedPassword = await bcrypt.hash(judgePassword, 10);
      await prisma.user.create({
        data: {
          username: judgeUsername,
          password: hashedPassword,
          role: 'JUDGE',
          psId: ps.id
        }
      });
    }
  }

  // Create audit log
  await prisma.auditLog.create({
    data: {
      iit: 'SYSTEM',
      portal: 'Admin',
      action: 'PS_CREATED',
      details: `Problem statement "${title}" created by ${auth.username}${judgeUsername ? ' with Judge provisioned' : ''}`,
    }
  });

  return NextResponse.json(ps, { status: 201 });
}
