const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
});

async function test() {
    console.log('Testing Prisma connection...');
    
    // Test workspace query
    const workspaces = await prisma.workspace.findMany();
    console.log('All workspaces:', workspaces);
    
    const workspace = await prisma.workspace.findUnique({
        where: { id: 'test-workspace-1' }
    });
    console.log('Workspace test-workspace-1:', workspace);
    
    await prisma.$disconnect();
}

test().catch(console.error);
