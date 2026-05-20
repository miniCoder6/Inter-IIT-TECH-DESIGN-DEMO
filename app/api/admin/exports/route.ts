import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const url = new URL(req.url);
  const type = url.searchParams.get('type') || 'submissions';
  const psId = url.searchParams.get('psId');
  const iit = url.searchParams.get('iit');

  if (type === 'submissions') {
    const whereClause: any = {};
    if (psId && psId !== 'all') whereClause.psId = psId;
    if (iit) whereClause.iit = { contains: iit }; // Note: SQLite `contains` is case-sensitive by default unless PRAGMA is set, but this is fine for exact IIT codes

    const submissions = await prisma.submission.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }
    });

    const psList = await prisma.problemStatement.findMany();
    const psMap = psList.reduce((acc: any, ps) => { acc[ps.id] = ps; return acc; }, {});

    let csv = 'Submission ID,IIT Code,Problem Statement,Domain,Status,File Hash,Cloud URL,Repo URL,Presentation URL,Init Time,Complete Time\n';
    
    for (const sub of submissions) {
      const ps = psMap[sub.psId];
      const psTitle = ps ? `"${ps.title.replace(/"/g, '""')}"` : 'Unknown PS';
      const domain = ps ? ps.domain : 'Unknown';
      
      // Generate a mock S3 URL if a file hash exists
      const cloudUrl = sub.fileHash ? `s3://inter-iit-submissions/${sub.psId}/${sub.iit}_${sub.fileHash}.zip` : 'None';
      
      const row = [
        sub.id,
        sub.iit,
        psTitle,
        domain,
        sub.status,
        sub.fileHash || 'None',
        cloudUrl,
        sub.repoUrl || 'None',
        sub.presentationUrl || 'None',
        sub.initTime ? new Date(sub.initTime).toISOString() : 'None',
        sub.completeTime ? new Date(sub.completeTime).toISOString() : 'None'
      ].join(',');
      
      csv += row + '\n';
    }

    // Log the export action
    await prisma.auditLog.create({
      data: {
        iit: auth.username,
        portal: 'Admin',
        action: 'EXPORT_SUBMISSIONS',
        details: `Exported ${submissions.length} submissions. Filters: psId=${psId || 'all'}, iit=${iit || 'all'}`,
      }
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="submissions_export_${new Date().getTime()}.csv"`
      }
    });
  }

  if (type === 'registrations') {
    const whereClause: any = {};
    if (psId && psId !== 'all') whereClause.psId = psId;
    if (iit) whereClause.iit = { contains: iit };

    const regs = await prisma.registration.findMany({ where: whereClause, orderBy: { createdAt: 'desc' } });
    const psList = await prisma.problemStatement.findMany();
    const psMap = psList.reduce((acc: any, ps) => { acc[ps.id] = ps; return acc; }, {});

    let csv = 'Registration ID,IIT Code,Problem Statement,Members JSON,Created At\n';
    for (const reg of regs) {
      const ps = psMap[reg.psId];
      const psTitle = ps ? `"${ps.title.replace(/"/g, '""')}"` : 'Unknown PS';
      // Escape JSON string for CSV
      const membersStr = `"${reg.members.replace(/"/g, '""')}"`;
      
      const row = [
        reg.id,
        reg.iit,
        psTitle,
        membersStr,
        new Date(reg.createdAt).toISOString()
      ].join(',');
      csv += row + '\n';
    }

    await prisma.auditLog.create({
      data: {
        iit: auth.username, portal: 'Admin', action: 'EXPORT_REGISTRATIONS',
        details: `Exported ${regs.length} registrations. Filters: psId=${psId || 'all'}, iit=${iit || 'all'}`,
      }
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="registrations_export_${new Date().getTime()}.csv"`
      }
    });
  }

  if (type === 'logs') {
    const logAction = url.searchParams.get('logAction');
    const logPortal = url.searchParams.get('logPortal');

    const whereClause: any = {};
    if (iit) whereClause.iit = { contains: iit };
    if (logPortal && logPortal !== 'all') whereClause.portal = logPortal;
    if (logAction && logAction !== 'all') {
      if (logAction === 'UI_INTERACTION') {
        whereClause.action = { startsWith: 'UI_INTERACTION' };
      } else {
        whereClause.action = logAction;
      }
    }

    const logs = await prisma.auditLog.findMany({ where: whereClause, orderBy: { timestamp: 'desc' } });

    let csv = 'Log ID,Timestamp,IIT Code,Portal,Action,Details\n';
    for (const log of logs) {
      const details = `"${log.details.replace(/"/g, '""')}"`;
      const row = [
        log.id,
        new Date(log.timestamp).toISOString(),
        log.iit,
        log.portal,
        log.action,
        details
      ].join(',');
      csv += row + '\n';
    }

    // Do not log the export of logs to prevent infinite recursion / spam if not careful, but it's safe since it's an API call
    await prisma.auditLog.create({
      data: {
        iit: auth.username, portal: 'Admin', action: 'EXPORT_LOGS',
        details: `Exported ${logs.length} logs. Filters: iit=${iit || 'all'}, portal=${logPortal || 'all'}, action=${logAction || 'all'}`,
      }
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="audit_logs_export_${new Date().getTime()}.csv"`
      }
    });
  }

  return NextResponse.json({ message: 'Invalid export type' }, { status: 400 });
}
