const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const modules = [
    'customer',
    'finance',
    'whatsapp',
    'team',
    'task',
    'calendar',
    'storage',
    'pipeline'
  ];

  const actions = ['create', 'read', 'update', 'delete'];

  console.log('Seeding permissions...');
  const permissions = [];
  for (const module of modules) {
    for (const action of actions) {
      const p = await prisma.permission.upsert({
        where: { action_subject: { action, subject: module } },
        update: {},
        create: { action, subject: module, description: `Can ${action} ${module} data` }
      });
      permissions.push(p);
      console.log(`Permission ${action}:${module} ready.`);
    }
  }

  // Special manage:all permission
  const manageAll = await prisma.permission.upsert({
    where: { action_subject: { action: 'manage', subject: 'all' } },
    update: {},
    create: { action: 'manage', subject: 'all', description: 'Can manage all data' }
  });

  console.log('Linking permissions to global roles...');
  
  // ORG_ADMIN (ID: 2) gets all module permissions
  try {
    await prisma.role.update({
      where: { id: 2 },
      data: {
        permissions: {
          connect: permissions.map(p => ({ id: p.id }))
        }
      }
    });
    console.log('Linked permissions to ORG_ADMIN');
  } catch (e) {
    console.error('Failed to link permissions to ORG_ADMIN:', e.message);
  }

  // SUPER_ADMIN (ID: 1) gets manage:all
  try {
    await prisma.role.update({
      where: { id: 1 },
      data: {
        permissions: {
          connect: [...permissions, manageAll].map(p => ({ id: p.id }))
        }
      }
    });
    console.log('Linked permissions to SUPER_ADMIN');
  } catch (e) {
    console.error('Failed to link permissions to SUPER_ADMIN:', e.message);
  }

  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
