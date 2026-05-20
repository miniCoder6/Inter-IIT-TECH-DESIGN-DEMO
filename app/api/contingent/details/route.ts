import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['CL', 'DCL', 'ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  // For CL/DCL, we fetch their own IIT's details. The username is like IIT_BOM_CL.
  // We extract the IIT name (e.g., IIT_BOM)
  let iit = auth.username;
  if (auth.role !== 'ADMIN') {
    iit = auth.username.replace('_CL', '').replace('_DCL', '');
  }

  const details = await prisma.contingentDetails.findUnique({
    where: { iit }
  });

  return NextResponse.json(details || {});
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['CL', 'DCL']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  const iit = auth.username.replace('_CL', '').replace('_DCL', '');
  const data = await req.json();

  const details = await prisma.contingentDetails.upsert({
    where: { iit },
    update: {
      clName: data.clName,
      clEmail: data.clEmail,
      clPhone: data.clPhone,
      dclName: data.dclName,
      dclEmail: data.dclEmail,
      dclPhone: data.dclPhone,
      totalMembers: parseInt(data.totalMembers) || 0,
      arrivalDate: data.arrivalDate ? new Date(data.arrivalDate) : null,
      departureDate: data.departureDate ? new Date(data.departureDate) : null,
      accommodationRequired: data.accommodationRequired,
      dietaryReqs: data.dietaryReqs
    },
    create: {
      iit,
      clName: data.clName,
      clEmail: data.clEmail,
      clPhone: data.clPhone,
      dclName: data.dclName,
      dclEmail: data.dclEmail,
      dclPhone: data.dclPhone,
      totalMembers: parseInt(data.totalMembers) || 0,
      arrivalDate: data.arrivalDate ? new Date(data.arrivalDate) : null,
      departureDate: data.departureDate ? new Date(data.departureDate) : null,
      accommodationRequired: data.accommodationRequired,
      dietaryReqs: data.dietaryReqs
    }
  });

  await prisma.auditLog.create({
    data: {
      iit,
      portal: 'Contingent',
      action: 'DETAILS_UPDATED',
      details: `${auth.username} updated the Contingent master details.`
    }
  });

  return NextResponse.json(details);
}
