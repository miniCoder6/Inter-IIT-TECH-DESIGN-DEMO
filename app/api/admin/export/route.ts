import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const auth = requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const type = req.nextUrl.searchParams.get('type') || 'registrations';

  // In production: query RDS and stream CSV
  // For now: return empty CSV template
  const headers: Record<string, string> = {
    registrations: 'ps_id,college_id,participant_id,registered_at',
    participants: 'id,college_id,name,email,phone,dietary_pref',
    submissions: 'id,ps_id,college_id,s3_path,upload_timestamp,late_penalty_seconds',
    accommodation: 'college_id,male_count,female_count,veg_count,nonveg_count',
  };

  const header = headers[type] || headers.registrations;
  const csv = `${header}\n# No data yet — portals not open\n`;

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${type}-export-${Date.now()}.csv"`,
    },
  });
}
