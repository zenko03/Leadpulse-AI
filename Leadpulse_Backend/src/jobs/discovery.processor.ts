import { Process, Processor, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Inject } from '@nestjs/common';
import { Job } from 'bull';
import { Logger } from '@/utils/logger';
import { DiscoveryService } from '../modules/discovery/discovery.service';
import { UniversalScraperProvider } from '@/providers/universal-scraper.provider';
import { ScrapingRepository } from '@/modules/scraping/scraping.repository';
import { QuotaService } from '@/modules/quota/quota.service';
import { CreateDiscoveryJobDto } from '@/modules/discovery/dto/create-discovery-job.dto';
import { prisma } from '@/config/database.config';

interface DiscoveryJobData {
    jobId: string;
    dto: CreateDiscoveryJobDto;
}

@Processor('discovery')
export class DiscoveryProcessor {
    private readonly logger = new Logger('DiscoveryProcessor');

    constructor(
        @Inject(DiscoveryService) private discoveryService: DiscoveryService,
        @Inject(UniversalScraperProvider) private universalScraper: UniversalScraperProvider,
        @Inject(ScrapingRepository) private scrapingRepository: ScrapingRepository,
        @Inject(QuotaService) private quotaService: QuotaService,
    ) {
        console.log('✅ DiscoveryProcessor initialized');
        console.log('   - DiscoveryService available:', !!discoveryService);
        console.log('   - UniversalScraper available:', !!universalScraper);
        console.log('   - ScrapingRepository available:', !!scrapingRepository);
        console.log('   - QuotaService available:', !!quotaService);
    }

    @OnQueueActive()
    onActive(job: Job<DiscoveryJobData>) {
        this.logger.log(`Job ${job.id} started processing`);
    }

    @OnQueueCompleted()
    onCompleted(job: Job<DiscoveryJobData>, result: any) {
        this.logger.log(`Job ${job.id} completed: ${result.leadsFound} leads found`);
    }

    @OnQueueFailed()
    onFailed(job: Job<DiscoveryJobData>, error: Error) {
        this.logger.error(`Job ${job.id} failed:`, error);
    }

    @Process({ name: 'bulk-discovery', concurrency: 2 })
    async handleBulkDiscovery(job: Job<DiscoveryJobData>) {
        const { jobId, dto } = job.data;

        this.logger.log(`🔍 Starting bulk discovery job ${jobId}: ${dto.query}`);

        try {
            // Update job status
            await prisma.scrapingJob.update({
                where: { id: jobId },
                data: { status: 'RUNNING', progress: 5 },
            });

            // 1. Execute discovery to find candidates
            this.logger.log(`📊 Discovering candidates...`);
            const discoveryResult = await this.discoveryService.executeDiscovery(dto);

            await prisma.scrapingJob.update({
                where: { id: jobId },
                data: { progress: 20, foundLeads: discoveryResult.candidates.length },
            });

            this.logger.log(`✅ Found ${discoveryResult.candidates.length} candidates`);

            // 2. Scrape each candidate
            const leads: any[] = [];
            const totalCandidates = discoveryResult.candidates.length;

            for (let i = 0; i < discoveryResult.candidates.length; i++) {
                const candidate = discoveryResult.candidates[i];
                const progress = Math.floor(20 + ((i + 1) / totalCandidates) * 70);

                this.logger.log(`🎯 Scraping candidate ${i + 1}/${totalCandidates}: ${candidate.handle}`);

                try {
                    // Increment quota for each scraping attempt
                    await this.quotaService.incrementScrapeUsage(dto.workspaceId, 1);

                    // Scrape the profile
                    const scrapedData = await this.universalScraper.scrapeProfile(
                        candidate.handle.replace('@', ''),
                        candidate.platform,
                        { useProxy: true }
                    );

                    // Only save if we found at least one email
                    if (scrapedData.emails.length > 0) {
                        const lead = await this.scrapingRepository.createLead({
                            workspaceId: dto.workspaceId,
                            storeName: scrapedData.name || scrapedData.username,
                            ownerName: scrapedData.name,
                            email: scrapedData.emails[0],
                            emailVerified: false,
                            platform: scrapedData.platform,
                            instagram: scrapedData.platform === 'instagram' ? `@${scrapedData.username}` : null,
                            niche: candidate.metadata.category || '',
                            status: 'NEW',
                            source: `discovery:${dto.query}`,
                            metadata: {
                                bio: scrapedData.bio,
                                website: scrapedData.website,
                                allEmails: scrapedData.emails,
                                confidenceScore: scrapedData.confidenceScore,
                                discoveryConfidence: candidate.confidence,
                                scrapedAt: new Date().toISOString(),
                            },
                        });

                        leads.push(lead);
                        this.logger.log(`✅ Saved lead: ${scrapedData.username} (${scrapedData.emails.length} emails)`);
                    } else {
                        this.logger.warn(`⚠️ No emails found for ${candidate.handle}`);
                    }

                    // Update progress
                    await prisma.scrapingJob.update({
                        where: { id: jobId },
                        data: { progress, foundLeads: leads.length },
                    });

                    // Random delay to avoid rate limiting
                    await this.randomDelay(2000, 5000);
                } catch (error: any) {
                    this.logger.error(`Failed to scrape ${candidate.handle}:`, error.message);

                    // Still increment quota even on error
                    try {
                        await this.quotaService.incrementScrapeUsage(dto.workspaceId, 1);
                    } catch (quotaError: any) {
                        this.logger.error('Failed to increment quota:', quotaError.message);
                    }
                }
            }

            // 3. Complete job
            await prisma.scrapingJob.update({
                where: { id: jobId },
                data: {
                    status: 'COMPLETED',
                    progress: 100,
                    foundLeads: leads.length,
                    completedAt: new Date(),
                },
            });

            this.logger.log(`✅ Bulk discovery completed: ${leads.length}/${totalCandidates} leads found`);

            return {
                success: true,
                leadsFound: leads.length,
                totalCandidates,
                discoveryResult,
            };
        } catch (error: any) {
            this.logger.error(`Bulk discovery job ${jobId} failed:`, error);

            await prisma.scrapingJob.update({
                where: { id: jobId },
                data: {
                    status: 'FAILED',
                    error: error.message,
                    completedAt: new Date(),
                },
            });

            throw error;
        }
    }

    private async randomDelay(min: number, max: number) {
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;
        await new Promise(resolve => setTimeout(resolve, delay));
    }
}
