import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(req, ['JUDGE', 'ADMIN', 'CL', 'DCL']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const { id } = params;

  try {
    const submission = await prisma.submission.findUnique({ where: { id } });
    if (!submission) {
      return new NextResponse('Submission not found', { status: 404 });
    }

    // Check if the user is a judge, they can only download submissions for their assigned PS
    if (auth.role === 'JUDGE' && auth.psId !== submission.psId) {
       return new NextResponse('Forbidden: You can only download submissions for your assigned Problem Statement.', { status: 403 });
    }

    // In a real application, this would fetch the file from S3 using the fileHash.
    // For this prototype, we'll generate a dummy text file.
    const fileContent = `MOCK SUBMISSION FILE\n\nSubmission ID: ${submission.id}\nIIT: ${submission.iit}\nProblem Statement ID: ${submission.psId}\nFile Hash: ${submission.fileHash || 'N/A'}\nStatus: ${submission.status}\n\n(This is a generated mock file for the prototype)`;
    
    // Log the download action
    await prisma.auditLog.create({
      data: {
        iit: auth.username,
        portal: auth.role === 'JUDGE' ? 'Judge' : 'Admin',
        action: 'DOWNLOAD_SUBMISSION',
        details: `Downloaded submission file for ${submission.iit} (PS: ${submission.psId})`,
      }
    });

    return new NextResponse(fileContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
        'Content-Disposition': `attachment; filename="${submission.iit}_${submission.psId}_submission.txt"`
      }
    });
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
