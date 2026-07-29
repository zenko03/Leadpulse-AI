import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { env } from './config';
import { ScrapingController } from './modules/scraping/scraping.controller';
import { ShopifyController } from './modules/scraping/shopify.controller';
import { ScrapingApiService } from './modules/scraping/api.service';
import { ShopifyService } from './modules/scraping/shopify.service';
import { ScrapingRepository } from './modules/scraping/scraping.repository';
import { ShopifyScraperProvider } from './providers/shopify-scraper.provider';
import { ProxyProvider } from './providers/proxy.provider';
import { AuthModule } from './modules/auth/auth.module';
import { EmailModule } from './modules/email/email.module';
import { QuotaModule } from './modules/quota/quota.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { CampaignModule } from './modules/campaign/campaign.module';
import { DiscoveryModule } from './modules/discovery/discovery.module';
import { PaymentModule } from './modules/payment/payment.module';

import { ThrottlerModule, ThrottlerGuard, seconds } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { TestController } from './test/test.controller';
import { TestService } from './test/test.service';

@Module({
    imports: [
        ThrottlerModule.forRoot([
            {
                ttl: seconds(60),
                limit: 60, // allow 60 requests per minute by default
            },
        ]),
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
        BullModule.registerQueue({
            name: 'scraping',
        }),
        // Authentication Module
        AuthModule,
        // Email Module
        EmailModule,
        // Quota Module
        QuotaModule,
        // Analytics Module
        AnalyticsModule,
        // Campaign Module
        CampaignModule,
        // Discovery Module (Smart Lead Discovery)
        DiscoveryModule,
        // Payment Module (Stripe Integration)
        PaymentModule,
    ],
    controllers: [
        TestController,
        ScrapingController,
        ShopifyController,
    ],
    providers: [
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
        TestService,
        ScrapingApiService,
        ShopifyService,
        ScrapingRepository,
        ShopifyScraperProvider,
        ProxyProvider,
    ],
})
export class AppModule { }
