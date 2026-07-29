import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { env } from './config';
import { ScrapingWorkerModule } from './modules/scraping/scraping.module';
import { DiscoveryWorkerModule } from './modules/discovery/discovery.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        BullModule.forRoot({
            redis: {
                host: env.REDIS_HOST,
                port: env.REDIS_PORT,
                password: env.REDIS_PASSWORD,
            },
        }),
        ScrapingWorkerModule,
        DiscoveryWorkerModule,
    ],
})
export class WorkerModule { }
