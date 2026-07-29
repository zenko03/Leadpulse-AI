const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: 'postgresql://leadpulse:postgres@localhost:5432/leadpulse_db',
        },
    },
});

async function main() {
    try {
        await prisma.$connect();
        console.log('Connected successfully to Prisma');

        // Check if we can query
        const result = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';`;
        console.log('Tables in database:', result);

    } catch (e) {
        console.error('Connection error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
