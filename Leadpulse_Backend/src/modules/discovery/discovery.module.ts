import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { DiscoveryController } from './discovery.controller';
import { DiscoveryService } from './discovery.service';
import { ShopifyDiscoveryService } from './services/shopify-discovery.service';
import { SocialDiscoveryService } from './services/social-discovery.service';
import { OpenAIProvider } from '@/providers/openai.provider';
import { SocialScraperProvider } from '@/providers/social-scraper.provider';
import { DiscoveryProcessor } from '@/jobs/discovery.processor';
import { UniversalScraperProvider } from '@/providers/universal-scraper.provider';
import { ProxyProvider } from '@/providers/proxy.provider';
import { ScrapingRepository } from '../scraping/scraping.repository';
import { QuotaModule } from '../quota/quota.module';

// Module for API - includes Controller
@Module({
    imports: [
        BullModule.registerQueue({
            name: 'discovery',
        }),
        QuotaModule,
    ],
    controllers: [DiscoveryController],
    providers: [
        DiscoveryService,
        ShopifyDiscoveryService,
        SocialDiscoveryService,
        OpenAIProvider,
        SocialScraperProvider,
        ProxyProvider,
        ScrapingRepository, // Needed for discovery
    ],
    exports: [
        DiscoveryService,
        ShopifyDiscoveryService,
        SocialDiscoveryService,
    ],
})
export class DiscoveryModule { }

// Module for Worker - NO Controller, includes Processor
@Module({
    imports: [
        BullModule.registerQueue({
            name: 'discovery',
        }),
        QuotaModule,
    ],
    providers: [
        DiscoveryService,
        ShopifyDiscoveryService,
        SocialDiscoveryService,
        OpenAIProvider,
        SocialScraperProvider,
        UniversalScraperProvider,
        ProxyProvider,
        ScrapingRepository,
        DiscoveryProcessor, // Processor for background jobs
    ],
    exports: [
        DiscoveryService,
        ShopifyDiscoveryService,
        SocialDiscoveryService,
    ],
})
export class DiscoveryWorkerModule { }
