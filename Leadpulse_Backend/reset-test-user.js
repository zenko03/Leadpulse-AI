const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function resetTestUser() {
  try {
    const hashedPassword = await bcrypt.hash('password123', 12);
    const email = 'test@gmail.com';

    // Upsert user
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        password: hashedPassword,
      },
      create: {
        email,
        password: hashedPassword,
        name: 'Test User',
        role: 'USER',
      },
    });

    console.log('User created or updated successfully:', user.email);

    // Ensure user has a workspace
    const member = await prisma.workspaceMember.findFirst({
      where: { userId: user.id },
      include: { workspace: true },
    });

    if (!member) {
      const workspace = await prisma.workspace.create({
        data: {
          name: "Test's Workspace",
          plan: 'FREE',
          members: {
            create: {
              userId: user.id,
              role: 'OWNER',
            },
          },
        },
      });
      console.log('Created workspace:', workspace.name);
    } else {
      console.log('User workspace exists:', member.workspace.name);
    }
  } catch (error) {
    console.error('Error resetting user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetTestUser();
