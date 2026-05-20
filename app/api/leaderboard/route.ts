import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const submissions = await prisma.submission.findMany({
    where: { score: { not: null } },
  });

  const psList = await prisma.problemStatement.findMany({
    select: { id: true, title: true, domain: true, company: true }
  });
  
  const psMap = psList.reduce((acc: any, ps) => { acc[ps.id] = ps; return acc; }, {});

  const iitScores: Record<string, { total: number, breakdown: any }> = {};

  submissions.forEach(sub => {
    const ps = psMap[sub.psId];
    if (!ps) return;
    
    if (!iitScores[sub.iit]) iitScores[sub.iit] = { total: 0, breakdown: {} };
    
    const points = sub.score || 0;
    iitScores[sub.iit].total += points;
    iitScores[sub.iit].breakdown[sub.psId] = points;
  });

  const leaderboard = Object.keys(iitScores).map(iit => ({
    iit,
    total: iitScores[iit].total,
    scores: iitScores[iit].breakdown
  })).sort((a, b) => b.total - a.total);

  return NextResponse.json({
    problemStatements: psList,
    leaderboard
  });
}
