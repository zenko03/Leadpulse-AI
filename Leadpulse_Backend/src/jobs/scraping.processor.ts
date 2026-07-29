import { Process, Processor, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Inject, Optional } from '@nestjs/common';
import { Job } from 'bull';
import { ScrapingRepository } from '@/modules/scraping/scraping.repository';
import { UniversalScraperProvider } from '@/providers/universal-scraper.provider';
import { Logger } from '@/utils/logger';
import { ScrapingGateway } from '@/modules/scraping/scraping.gateway';
import { QuotaService } from '@/modules/quota/quota.service';
import { EmailVerificationService } from '@/modules/email-verification/email-verification.service';

interface ScrapingJobData {
    jobId: string;
    workspaceId: string;
    targets: Array<{
        input: string;
        platform: 'tiktok' | 'instagram' | 'shopify';
    }>;
}

@Processor('scraping')
export class ScrapingProcessor {
    private readonly logger = new Logger('ScrapingProcessor');

    constructor(
        @Inject(ScrapingRepository) private scrapingRepository: ScrapingRepository,
        @Inject(UniversalScraperProvider) private universalScraper: UniversalScraperProvider,
        @Inject(ScrapingGateway) private scrapingGateway: ScrapingGateway,
        @Inject(QuotaService) private quotaService: QuotaService,
        @Optional() @Inject(EmailVerificationService) private emailVerificationService?: EmailVerificationService,
    ) {
        console.log('✅ ScrapingProcessor initialized');
        console.log('   - Repository available:', !!scrapingRepository);
        console.log('   - Scraper available:', !!universalScraper);
        console.log('   - Gateway available:', !!scrapingGateway);
        console.log('   - QuotaService available:', !!quotaService);
        console.log('   - EmailVerificationService available:', !!emailVerificationService);
    }

    @OnQueueActive()
    onActive(job: Job<ScrapingJobData>) {
        this.logger.log(`Job ${job.id} started processing`);
    }

    @OnQueueCompleted()
    onCompleted(job: Job<ScrapingJobData>, result: any) {
        this.logger.log(`Job ${job.id} completed: ${result.leadsFound} leads found`);
    }

    @OnQueueFailed()
    onFailed(job: Job<ScrapingJobData>, error: Error) {
        this.logger.error(`Job ${job.id} failed:`, error);
    }

    @Process({ name: 'scrape', concurrency: 3 })
    async handleScraping(job: Job<ScrapingJobData>) {
        const { jobId, workspaceId, targets } = job.data;

        this.logger.log(`Starting job ${jobId} with ${targets.length} targets`);

        try {
            await this.scrapingRepository.updateJobProgress(jobId, 5, 0);
            this.emitProgress(jobId, 5, 0, 'Initializing scraper...');

            const totalTargets = targets.length;
            const leads: any[] = [];

            for (let i = 0; i < targets.length; i++) {
                const target = targets[i];
                const progress = Math.floor(((i + 1) / totalTargets) * 90) + 5;

                this.emitProgress(jobId, progress, leads.length, `Scraping ${target.platform}: ${target.input}`);

                try {
                    const scrapedData = await this.universalScraper.scrapeProfile(
                        target.input,
                        target.platform,
                        { useProxy: true }
                    );

                    // ✅ ALWAYS increment scrape quota for every attempt (fair usage tracking)
                    try {
                        await this.quotaService.incrementScrapeUsage(workspaceId, 1);
                        this.logger.log(`📊 Incremented scrape quota for workspace ${workspaceId} (attempt: ${target.input})`);
                    } catch (error: any) {
                        this.logger.error('Failed to increment quota:', error.message);
                    }

                    // Only save if we found at least one email
                    if (scrapedData.emails.length > 0) {
                        const primaryEmail = scrapedData.emails[0];

                        // Verify email if service is available
                        let emailVerified = false;
                        let emailConfidence = 0;

                        if (this.emailVerificationService) {
                            try {
                                const verificationResult = await this.emailVerificationService.verifyEmail(primaryEmail);
                                emailVerified = verificationResult.isValid && verificationResult.isDeliverable;
                                emailConfidence = verificationResult.confidence;

                                this.logger.log(`📧 Email verification: ${primaryEmail} - Valid: ${emailVerified} (${emailConfidence}% confidence)`);
                            } catch (error: any) {
                                this.logger.warn(`Failed to verify email ${primaryEmail}:`, error.message);
                            }
                        }

                        const lead = await this.scrapingRepository.createLead({
                            workspaceId,
                            storeName: scrapedData.name || scrapedData.username,
                            ownerName: scrapedData.name,
                            email: primaryEmail,
                            emailVerified,
                            platform: scrapedData.platform,
                            instagram: scrapedData.platform === 'instagram' ? `@${scrapedData.username}` : null,
                            niche: '',
                            status: 'NEW',
                            source: scrapedData.platform,
                            metadata: {
                                bio: scrapedData.bio,
                                website: scrapedData.website,
                                allEmails: scrapedData.emails,
                                emailConfidence,
                                confidenceScore: scrapedData.confidenceScore,
                                scrapedAt: new Date().toISOString(),
                            },
                        });

                        leads.push(lead);
                        this.logger.log(`✅ Found lead: ${scrapedData.username} (${scrapedData.emails.length} emails, verified: ${emailVerified})`);
                    } else {
                        this.logger.warn(`⚠️  No emails found for ${target.input}`);
                    }

                    await this.scrapingRepository.updateJobProgress(jobId, progress, leads.length);
                } catch (error: any) {
                    this.logger.error(`Failed to scrape ${target.input}:`, error.message);
                    this.emitProgress(jobId, progress, leads.length, `Error: ${target.input} - ${error.message}`);

                    // ✅ ALSO increment quota even on scraping errors (user consumed resources)
                    try {
                        await this.quotaService.incrementScrapeUsage(workspaceId, 1);
                        this.logger.log(`📊 Incremented scrape quota for workspace ${workspaceId} (failed attempt: ${target.input})`);
                    } catch (quotaError: any) {
                        this.logger.error('Failed to increment quota after error:', quotaError.message);
                    }
                }

                // Random delay between targets to avoid rate limiting
                await this.randomDelay(2000, 5000);
            }

            await this.scrapingRepository.completeJob(jobId, leads.length);
            this.emitProgress(jobId, 100, leads.length, 'Completed!');

            this.logger.log(`✅ Job ${jobId} completed: ${leads.length}/${totalTargets} leads found`);

            return { success: true, leadsFound: leads.length, totalTargets };
        } catch (error: any) {
            this.logger.error(`Job ${jobId} failed:`, error);
            await this.scrapingRepository.failJob(jobId, error.message);
            this.emitProgress(jobId, 0, 0, `Failed: ${error.message}`);
            throw error;
        }
    }

    private emitProgress(jobId: string, progress: number, foundLeads: number, message: string) {
        this.scrapingGateway.emitJobProgress(jobId, {
            progress,
            foundLeads,
            message,
            timestamp: new Date().toISOString(),
        });
    }

    private async randomDelay(min: number, max: number) {
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;
        await new Promise(resolve => setTimeout(resolve, delay));
    }
}
