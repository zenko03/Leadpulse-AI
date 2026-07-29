import 'dotenv/config';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { WorkerModule } from './worker.module';
import { Logger } from './utils/logger';

async function bootstrap() {
    const logger = new Logger('Worker');

    const app = await NestFactory.createApplicationContext(WorkerModule);

    logger.log('🚀 Worker started and listening for jobs...');

    // Keep the process alive
    process.on('SIGINT', async () => {
        logger.log('Closing worker...');
        await app.close();
        process.exit(0);
    });

    process.on('SIGTERM', async () => {
        logger.log('Closing worker...');
        await app.close();
        process.exit(0);
    });

    // Prevent the process from exiting
    await new Promise(() => {}); // Keep alive forever
}

bootstrap().catch((error) => {
    console.error('❌ Failed to start worker:', error);
    process.exit(1);
});
