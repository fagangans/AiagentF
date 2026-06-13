import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('[SEED] Starting...');

  // Two tenants to verify isolation
  const tenantA = await prisma.tenant.upsert({
    where: { phoneNumber: '628110000001' },
    update: {},
    create: {
      name: 'Toko Ayu',
      phoneNumber: '628110000001',
    },
  });

  const tenantB = await prisma.tenant.upsert({
    where: { phoneNumber: '628110000002' },
    update: {},
    create: {
      name: 'Warung Budi',
      phoneNumber: '628110000002',
    },
  });

  // Products per tenant
  await prisma.product.createMany({
    data: [
      { tenantId: tenantA.id, name: 'Kerudung Pashmina', price: 75000, stock: 10 },
      { tenantId: tenantA.id, name: 'Hijab Segi Empat', price: 50000, stock: 25 },
      { tenantId: tenantB.id, name: 'Kopi Sachet', price: 5000, stock: 100 },
      { tenantId: tenantB.id, name: 'Indomie Goreng', price: 3500, stock: 200 },
    ],
  });

  console.log(`[SEED] Created tenants: A=${tenantA.id} B=${tenantB.id}`);
  console.log('[SEED] Done');
}

main()
  .catch((e) => {
    console.error('[SEED] FAILED:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
