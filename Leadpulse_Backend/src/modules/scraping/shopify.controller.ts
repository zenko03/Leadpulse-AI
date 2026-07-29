import { Controller, Post, Get, Body, Param, Query, Inject } from '@nestjs/common';
import { ShopifyService } from './shopify.service';

@Controller('shopify')
export class ShopifyController {
    constructor(
        @Inject(ShopifyService) private readonly shopifyService: ShopifyService,
    ) {
        console.log('🏗️ ShopifyController initialized');
        console.log('   - ShopifyService:', !!this.shopifyService);
    }

    /**
     * POST /api/v1/shopify/scrape
     * Scrape a single Shopify store immediately
     */
    @Post('scrape')
    async scrapeSingleStore(@Body() body: { workspaceId: string; storeUrl: string; deepScan?: boolean }) {
        console.log('📥 POST /shopify/scrape', body);
        return this.shopifyService.scrapeStoreDirect(body);
    }

    /**
     * POST /api/v1/shopify/bulk
     * Create a job to scrape multiple Shopify stores
     */
    @Post('bulk')
    async scrapeBulkStores(@Body() body: { workspaceId: string; storeUrls: string[]; deepScan?: boolean }) {
        console.log('📥 POST /shopify/bulk', { ...body, storeUrls: `${body.storeUrls.length} stores` });
        return this.shopifyService.createBulkScrapingJob(body);
    }

    /**
     * GET /api/v1/shopify/high-desperation/:workspaceId
     * Get leads with high desperation score
     */
    @Get('high-desperation/:workspaceId')
    async getHighDesperationLeads(
        @Param('workspaceId') workspaceId: string,
        @Query('minScore') minScore?: string,
    ) {
        console.log('📥 GET /shopify/high-desperation', { workspaceId, minScore });
        const score = minScore ? parseInt(minScore) : 70;
        return this.shopifyService.getHighDesperationLeads(workspaceId, score);
    }

    /**
     * GET /api/v1/shopify/analytics/:workspaceId
     * Get analytics for Shopify leads
     */
    @Get('analytics/:workspaceId')
    async getAnalytics(@Param('workspaceId') workspaceId: string) {
        console.log('📥 GET /shopify/analytics', { workspaceId });
        return this.shopifyService.getShopifyAnalytics(workspaceId);
    }
}
