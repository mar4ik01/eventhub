// Promote a user to ADMIN by email.
// Usage:  npx ts-node prisma/make-admin.ts your@email.com

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: npx ts-node prisma/make-admin.ts <email>');
    process.exit(1);
  }

  const user = await prisma.user.update({
    where: { email },
    data: { role: 'ADMIN' },
  });

  console.log(`✓ ${user.email} is now ADMIN`);
}

main()
  .catch((e) => {
    console.error('Failed:', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
