import { Injectable, Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { ScrapingRepository } from './scraping.repository';
import { ShopifyScraperProvider } from '@/providers/shopify-scraper.provider';
import { QuotaService } from '@/modules/quota/quota.service';

interface ScrapeShopifyStoreDto {
    workspaceId: string;
    storeUrl: string;
    deepScan?: boolean;
}

@Injectable()
export class ShopifyService {
    constructor(
        @InjectQueue('scraping') private scrapingQueue: Queue,
        @Inject(ScrapingRepository) private repository: ScrapingRepository,
        @Inject(ShopifyScraperProvider) private shopifyScraper: ShopifyScraperProvider,
        @Inject(QuotaService) private quotaService: QuotaService,
    ) {
        console.log('✅ ShopifyService initialized');
        console.log('   - Queue available:', !!this.scrapingQueue);
        console.log('   - Repository available:', !!this.repository);
        console.log('   - ShopifyScraper available:', !!this.shopifyScraper);
        console.log('   - QuotaService available:', !!this.quotaService);
    }

    /**
     * Scrape a single Shopify store immediately (synchronous)
     */
    async scrapeStoreDirect(dto: ScrapeShopifyStoreDto) {
        console.log('🔍 Direct Shopify scraping:', dto.storeUrl);

        // 1. Check quota BEFORE scraping
        const canScrape = await this.quotaService.canScrape(dto.workspaceId, 1);
        if (!canScrape) {
            const quota = await this.quotaService.getQuotaUsage(dto.workspaceId);
            throw new Error(
                `Quota exceeded. You have ${quota.scrapesRemaining} scrapes remaining. Upgrade your plan to continue.`
            );
        }

        // 2. Increment quota IMMEDIATELY (reserve the scrape)
        try {
            await this.quotaService.incrementScrapeUsage(dto.workspaceId, 1);
            console.log(`📊 Reserved scrape quota for workspace ${dto.workspaceId}`);
        } catch (error: any) {
            console.error('Failed to increment quota:', error.message);
            throw new Error('Failed to reserve scrape quota');
        }

        // 3. NOW perform the actual scraping
        try {
            const storeData = await this.shopifyScraper.scrapeStore(dto.storeUrl, {
                useProxy: false, // Can enable if needed
                deepScan: dto.deepScan || false,
            });

            // Save lead to database
            const lead = await this.repository.createLead({
                workspaceId: dto.workspaceId,
                storeName: storeData.storeName,
                ownerName: null,
                email: storeData.emails[0] || 'no-email-found@placeholder.com',
                emailVerified: false, // Will be verified later
                platform: 'shopify',
                instagram: storeData.socialLinks.instagram || null,
                niche: storeData.products.categories[0] || 'Unknown',
                estimatedRevenue: this.estimateRevenue(storeData.products),
                hasActiveAds: storeData.techStack.hasFacebookPixel,
                followerCount: null,
                engagementRate: null,
                source: 'shopify',
                metadata: {
                    domain: storeData.domain,
                    emails: storeData.emails,
                    socialLinks: storeData.socialLinks,
                    techStack: storeData.techStack,
                    products: storeData.products,
                    desperationScore: storeData.desperationScore,
                    confidenceScore: storeData.confidenceScore,
                },
            });

            return {
                success: true,
                lead,
                storeData,
            };
        } catch (error: any) {
            console.error('❌ Shopify scraping failed:', error);
            // Quota already consumed (fair usage - user attempted to scrape)
            throw new Error(`Failed to scrape Shopify store: ${error.message}`);
        }
    }

    /**
     * Create a job to scrape multiple Shopify stores (asynchronous via queue)
     */
    async createBulkScrapingJob(dto: { workspaceId: string; storeUrls: string[]; deepScan?: boolean }) {
        console.log('🚀 Creating bulk Shopify scraping job');

        if (!this.repository) {
            throw new Error('ScrapingRepository is not available!');
        }

        // Create job record in database
        const job = await this.repository.createJob({
            workspaceId: dto.workspaceId,
            platform: 'shopify',
            query: `${dto.storeUrls.length} Shopify stores`,
            status: 'PENDING',
            totalItems: dto.storeUrls.length,
        });

        // Add to BullMQ queue if available
        if (this.scrapingQueue) {
            await this.scrapingQueue.add('scrape-shopify-bulk', {
                jobId: job.id,
                workspaceId: dto.workspaceId,
                storeUrls: dto.storeUrls,
                deepScan: dto.deepScan || false,
            }, {
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 5000,
                },
                removeOnComplete: 100,
                removeOnFail: 50,
            });
        } else {
            console.warn('⚠️ BullMQ queue not available, job will not be processed asynchronously');
        }

        return {
            jobId: job.id,
            status: job.status,
            totalStores: dto.storeUrls.length,
            message: 'Shopify scraping job created successfully',
        };
    }

    /**
     * Get high-desperation stores from a workspace
     */
    async getHighDesperationLeads(workspaceId: string, minScore: number = 70) {
        const leads = await this.repository.findLeadsByWorkspace(workspaceId, 100);

        // Filter leads with high desperation score
        const highDesperationLeads = leads.filter(lead => {
            const metadata = lead.metadata as any;
            return metadata?.desperationScore?.score >= minScore;
        });

        // Sort by desperation score (highest first)
        highDesperationLeads.sort((a, b) => {
            const scoreA = (a.metadata as any)?.desperationScore?.score || 0;
            const scoreB = (b.metadata as any)?.desperationScore?.score || 0;
            return scoreB - scoreA;
        });

        return highDesperationLeads.map(lead => ({
            id: lead.id,
            storeName: lead.storeName,
            email: lead.email,
            desperationScore: (lead.metadata as any)?.desperationScore?.score || 0,
            opportunities: (lead.metadata as any)?.desperationScore?.opportunities || [],
            bestPitch: (lead.metadata as any)?.desperationScore?.bestPitch || '',
            techStack: (lead.metadata as any)?.techStack || {},
            createdAt: lead.createdAt,
        }));
    }

    /**
     * Estimate monthly revenue based on product data
     */
    private estimateRevenue(products: { count: number; avgPrice: number }): string {
        if (products.count === 0) return 'Unknown';

        // Simple heuristic: avg_price * products * estimated_monthly_sales
        // Assume 10-50 sales per month per product for small stores
        const estimatedMonthlySales = products.count * 20; // Conservative estimate
        const estimatedRevenue = products.avgPrice * estimatedMonthlySales;

        if (estimatedRevenue < 5000) return '$0-5K';
        if (estimatedRevenue < 10000) return '$5K-10K';
        if (estimatedRevenue < 25000) return '$10K-25K';
        if (estimatedRevenue < 50000) return '$25K-50K';
        if (estimatedRevenue < 100000) return '$50K-100K';
        return '$100K+';
    }

    /**
     * Get analytics for Shopify leads in a workspace
     */
    async getShopifyAnalytics(workspaceId: string) {
        const leads = await this.repository.findLeadsByWorkspace(workspaceId, 1000);
        const shopifyLeads = leads.filter(l => l.platform === 'shopify');

        const analytics = {
            totalStores: shopifyLeads.length,
            avgDesperationScore: 0,
            topOpportunities: {} as Record<string, number>,
            techStackDistribution: {
                hasKlaviyo: 0,
                hasMailchimp: 0,
                hasFacebookPixel: 0,
                hasIntercom: 0,
            },
            revenueDistribution: {} as Record<string, number>,
        };

        let totalDesperationScore = 0;

        shopifyLeads.forEach(lead => {
            const metadata = lead.metadata as any;

            // Desperation score
            const score = metadata?.desperationScore?.score || 0;
            totalDesperationScore += score;

            // Opportunities
            const opportunities = metadata?.desperationScore?.opportunities || [];
            opportunities.forEach((opp: string) => {
                analytics.topOpportunities[opp] = (analytics.topOpportunities[opp] || 0) + 1;
            });

            // Tech stack
            const techStack = metadata?.techStack || {};
            if (techStack.hasKlaviyo) analytics.techStackDistribution.hasKlaviyo++;
            if (techStack.hasMailchimp) analytics.techStackDistribution.hasMailchimp++;
            if (techStack.hasFacebookPixel) analytics.techStackDistribution.hasFacebookPixel++;
            if (techStack.hasIntercom) analytics.techStackDistribution.hasIntercom++;

            // Revenue
            const revenue = lead.estimatedRevenue || 'Unknown';
            analytics.revenueDistribution[revenue] = (analytics.revenueDistribution[revenue] || 0) + 1;
        });

        analytics.avgDesperationScore = shopifyLeads.length > 0
            ? Math.round(totalDesperationScore / shopifyLeads.length)
            : 0;

        return analytics;
    }
}
