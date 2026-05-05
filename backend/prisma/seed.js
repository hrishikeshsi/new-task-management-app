import prisma from '../src/config/db.js';
import bcrypt from 'bcryptjs';

const seed = async () => {
  console.log('🌱 Seeding database...');

  // Clean up
  await prisma.refreshToken.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const adminHash = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.create({
    data: {
      name: 'Alice Admin',
      email: 'admin@example.com',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  // Create member users
  const memberHash = await bcrypt.hash('Member@1234', 12);
  const [bob, carol] = await Promise.all([
    prisma.user.create({
      data: { name: 'Bob Member', email: 'bob@example.com', passwordHash: memberHash, role: 'MEMBER' },
    }),
    prisma.user.create({
      data: { name: 'Carol Member', email: 'carol@example.com', passwordHash: memberHash, role: 'MEMBER' },
    }),
  ]);

  // Create project
  const project = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Complete Q2 website redesign project',
      ownerId: admin.id,
      members: {
        create: [{ userId: admin.id }, { userId: bob.id }, { userId: carol.id }],
      },
    },
  });

  // Create tasks
  const now = new Date();
  const overdue = new Date(now);
  overdue.setDate(overdue.getDate() - 3);
  const future = new Date(now);
  future.setDate(future.getDate() + 7);

  await prisma.task.createMany({
    data: [
      { title: 'Design homepage wireframes', status: 'DONE', priority: 'HIGH', projectId: project.id, assigneeId: bob.id, creatorId: admin.id, dueDate: future },
      { title: 'Setup CI/CD pipeline', status: 'IN_PROGRESS', priority: 'HIGH', projectId: project.id, assigneeId: carol.id, creatorId: admin.id, dueDate: future },
      { title: 'Write API documentation', status: 'TODO', priority: 'MEDIUM', projectId: project.id, assigneeId: bob.id, creatorId: admin.id, dueDate: future },
      { title: 'Fix login page bug', status: 'TODO', priority: 'HIGH', projectId: project.id, assigneeId: carol.id, creatorId: admin.id, dueDate: overdue },
      { title: 'Update color palette', status: 'TODO', priority: 'LOW', projectId: project.id, assigneeId: bob.id, creatorId: admin.id, dueDate: overdue },
    ],
  });

  console.log('✅ Seed complete!');
  console.log('   Admin:  admin@example.com / Admin@1234');
  console.log('   Member: bob@example.com / Member@1234');
  console.log('   Member: carol@example.com / Member@1234');
};

seed()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
