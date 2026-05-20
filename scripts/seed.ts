import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const clPassword = await bcrypt.hash('iit123', 10);

  await prisma.user.upsert({
    where: { username: 'ADMIN_SUPER' },
    update: {},
    create: {
      username: 'ADMIN_SUPER',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { username: 'IIT_BOM_CL' },
    update: {},
    create: {
      username: 'IIT_BOM_CL',
      password: clPassword,
      role: 'CL',
    },
  });

  console.log('Database seeded successfully with users: ADMIN_SUPER (admin123) and IIT_BOM_CL (iit123)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
