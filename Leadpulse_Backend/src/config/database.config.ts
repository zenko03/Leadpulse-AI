import { PrismaClient } from '@prisma/client';
import { env } from './env.config';

console.log('🔗 DATABASE_URL:', process.env.DATABASE_URL);

export const prisma = new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    errorFormat: 'pretty',
});

export async function connectDatabase() {
    try {
        await prisma.$connect();
        console.log('✅ Database connected');
    } catch (error) {
        console.error('❌ Database connection failed:', error);
        process.exit(1);
    }
}

export async function disconnectDatabase() {
    await prisma.$disconnect();
}
