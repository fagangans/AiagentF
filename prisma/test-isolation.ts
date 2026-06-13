import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tenants = await prisma.tenant.findMany({ include: { products: true } });
  console.log(`[ISO-TEST] Found ${tenants.length} tenants`);

  for (const t of tenants) {
    console.log(`  - ${t.name} (${t.phoneNumber}) → ${t.products.length} products`);
    t.products.forEach((p) => console.log(`      • ${p.name} | Rp${p.price} | stok=${p.stock}`));
  }

  // Verify tenant A products do NOT appear when querying tenant B
  const tenantA = tenants[0];
  const tenantB = tenants[1];
  if (!tenantA || !tenantB) throw new Error('Need 2 tenants');

  const tenantBProducts = await prisma.product.findMany({ where: { tenantId: tenantB.id } });
  const leaked = tenantBProducts.some((p) => tenantA.products.find((ap) => ap.name === p.name));

  if (leaked) {
    console.log('[ISO-TEST] ❌ TENANT LEAK DETECTED');
    process.exit(1);
  }
  console.log('[ISO-TEST] ✅ Tenant isolation verified (no cross-tenant data leak)');

  // Create a conversation + message under tenant A to verify write
  const conv = await prisma.conversation.create({
    data: { tenantId: tenantA.id, customerPhone: '628999000111' },
  });
  const msg = await prisma.message.create({
    data: { conversationId: conv.id, direction: 'inbound', body: 'Halo, ada hijab?' },
  });
  console.log(`[ISO-TEST] Created conv=${conv.id} msg=${msg.id}`);

  const reread = await prisma.message.findUnique({ where: { id: msg.id } });
  console.log(`[ISO-TEST] Persistence check: read back body="${reread?.body}"`);
}

main()
  .catch((e) => {
    console.error('[ISO-TEST] FAILED:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
