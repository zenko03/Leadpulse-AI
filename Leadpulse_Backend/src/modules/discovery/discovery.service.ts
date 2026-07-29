import { Injectable, Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Logger } from '@/utils/logger';
import { CreateDiscoveryJobDto, DiscoveryMode, DiscoveryPlatform } from './dto/create-discovery-job.dto';
import { ShopifyDiscoveryService } from './services/shopify-discovery.service';
import { SocialDiscoveryService } from './services/social-discovery.service';
import { DiscoveryResult } from './interfaces/discovery.interface';
import { QuotaService } from '../quota/quota.service';
import { prisma } from '@/config/database.config';

@Injectable()
export class DiscoveryService {
    private readonly logger = new Logger('DiscoveryService');

    constructor(
        @Inject(ShopifyDiscoveryService) private readonly shopifyDiscovery: ShopifyDiscoveryService,
        @Inject(SocialDiscoveryService) private readonly socialDiscovery: SocialDiscoveryService,
        @InjectQueue('discovery') private readonly discoveryQueue: Queue,
        @Inject(QuotaService) private readonly quotaService: QuotaService,
    ) {
        this.logger.log('DiscoveryService initialized');
    }

    // Create a new discovery job
    async createDiscoveryJob(dto: CreateDiscoveryJobDto) {
        this.logger.log(`Creating discovery job: ${dto.query} (${dto.platform}, ${dto.mode})`);

        // Check quota before proceeding
        const canScrape = await this.quotaService.canScrape(dto.workspaceId, 1);
        if (!canScrape) {
            throw new Error('Quota exceeded. Upgrade your plan to continue scraping.');
        }

        // Create job record in database
        const job = await prisma.scrapingJob.create({
            data: {
                workspaceId: dto.workspaceId,
                platform: dto.platform,
                query: dto.query,
                status: 'PENDING',
                totalItems: dto.targetCount || 1,
                progress: 0,
                foundLeads: 0,
            },
        });

        // For single mode, execute immediately
        if (dto.mode === DiscoveryMode.SINGLE) {
            const result = await this.executeDiscovery(dto);

            // Save discovered candidates as leads into database
            if (result.candidates && result.candidates.length > 0) {
                for (const candidate of result.candidates) {
                    try {
                        const email = (candidate.metadata as any)?.email || `contact@${candidate.handle.replace('@', '')}.com`;
                        await prisma.lead.create({
                            data: {
                                workspaceId: dto.workspaceId,
                                storeName: candidate.name || candidate.handle,
                                ownerName: candidate.handle,
                                email: email,
                                platform: dto.platform,
                                instagram: dto.platform === 'instagram' ? candidate.handle : null,
                                niche: dto.query,
                                source: dto.platform,
                                status: 'NEW',
                                metadata: candidate.metadata as any,
                            },
                        });
                    } catch (err: any) {
                        this.logger.warn(`Could not save lead for candidate ${candidate.handle}: ${err.message}`);
                    }
                }
            }

            // Update job status
            await prisma.scrapingJob.update({
                where: { id: job.id },
                data: {
                    status: 'COMPLETED',
                    progress: 100,
                    foundLeads: result.candidates.length,
                    completedAt: new Date(),
                },
            });

            // Increment quota for single discovery
            await this.quotaService.incrementScrapeUsage(dto.workspaceId, 1);
            this.logger.log(`Incremented quota for single discovery (workspace: ${dto.workspaceId})`);

            return {
                jobId: job.id,
                mode: 'single',
                result,
            };
        }

        // For bulk mode, queue the job
        await this.discoveryQueue.add('bulk-discovery', {
            jobId: job.id,
            dto,
        }, {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 5000,
            },
        });

        return {
            jobId: job.id,
            mode: 'bulk',
            status: 'queued',
            message: 'Discovery job queued for processing',
        };
    }

    // Execute discovery based on platform
    async executeDiscovery(dto: CreateDiscoveryJobDto): Promise<DiscoveryResult> {
        const targetCount = dto.targetCount || 10;

        switch (dto.platform) {
            case DiscoveryPlatform.SHOPIFY:
                return this.shopifyDiscovery.discoverStores(dto.query, targetCount);

            case DiscoveryPlatform.TIKTOK:
                return this.socialDiscovery.discoverAccounts(dto.query, 'tiktok', targetCount, dto.filters);

            case DiscoveryPlatform.INSTAGRAM:
                return this.socialDiscovery.discoverAccounts(dto.query, 'instagram', targetCount, dto.filters);

            default:
                throw new Error(`Unsupported platform: ${dto.platform}`);
        }
    }

    // Get discovery job status
    async getJobStatus(jobId: string) {
        const job = await prisma.scrapingJob.findUnique({
            where: { id: jobId },
        });

        if (!job) {
            throw new Error('Job not found');
        }

        return {
            id: job.id,
            status: job.status,
            progress: job.progress,
            foundLeads: job.foundLeads,
            totalItems: job.totalItems,
            query: job.query,
            platform: job.platform,
            createdAt: job.createdAt,
            completedAt: job.completedAt,
        };
    }

    // Get discovery results
    async getJobResults(jobId: string) {
        const job = await prisma.scrapingJob.findUnique({
            where: { id: jobId },
        });

        if (!job) {
            throw new Error('Job not found');
        }

        const leads = await prisma.lead.findMany({
            where: {
                workspaceId: job.workspaceId,
                createdAt: {
                    gte: job.createdAt,
                },
            },
            take: 100,
            orderBy: {
                createdAt: 'desc',
            },
        });

        return {
            jobId,
            status: job.status,
            query: job.query,
            platform: job.platform,
            totalFound: leads.length,
            leads,
        };
    }
}
