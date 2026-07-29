import { Module } from '@nestjs/common';
import { ScrapingController } from './scraping.controller';
import { ScrapingService } from './scraping.service';
import { ScrapingRepository } from './scraping.repository';
import { ScrapingGateway } from './scraping.gateway';
import { ScrapingProcessor } from '../../jobs/scraping.processor';
import { UniversalScraperProvider } from '../../providers/universal-scraper.provider';
import { ShopifyScraperProvider } from '../../providers/shopify-scraper.provider';
import { ProxyProvider } from '../../providers/proxy.provider';
import { OpenAIProvider } from '../../providers/openai.provider';
import { BullModule } from '@nestjs/bull';
import { ShopifyController } from './shopify.controller';
import { ShopifyService } from './shopify.service';
import { QuotaModule } from '../quota/quota.module';
import { EmailVerificationModule } from '../email-verification/email-verification.module';

// Module for API - includes Controller
@Module({
    imports: [
        BullModule.registerQueue({
            name: 'scraping',
        }),
        QuotaModule,
        EmailVerificationModule,
    ],
    controllers: [ScrapingController, ShopifyController],
    providers: [
        ScrapingService,
        ShopifyService,
        ScrapingRepository,
        ScrapingGateway,
        UniversalScraperProvider,
        ShopifyScraperProvider,
        ProxyProvider,
        OpenAIProvider,
    ],
    exports: [
        ScrapingService,
        ShopifyService,
        ScrapingGateway,
        ScrapingRepository,
        UniversalScraperProvider,
        ShopifyScraperProvider,
        ProxyProvider,
        OpenAIProvider,
    ],
})
export class ScrapingModule { }

// Module for Worker - NO Controller, includes Processor
@Module({
    imports: [
        BullModule.registerQueue({
            name: 'scraping',
        }),
        QuotaModule, // Add QuotaModule for quota tracking
        EmailVerificationModule, // Add EmailVerificationModule for email validation
    ],
    providers: [
        ScrapingRepository,
        ScrapingGateway,
        UniversalScraperProvider,
        ShopifyScraperProvider,
        ProxyProvider,
        OpenAIProvider,
        ScrapingProcessor, // Processor moved here
    ],
    exports: [
        ScrapingRepository,
        ScrapingGateway,
        UniversalScraperProvider,
        ShopifyScraperProvider,
        ProxyProvider,
        OpenAIProvider,
    ],
})
export class ScrapingWorkerModule { }
