import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import Bull from 'bull';
import { env } from '../../config';
import { prisma } from '../../config/database.config';
import { CreateScrapingJobDto } from './dto/create-scraping-job.dto';
import { JobStatus } from '@prisma/client';
import { Logger } from '@/utils/logger';

@Injectable()
export class ScrapingApiService {
    private scrapingQueue: Queue;
    private readonly logger = new Logger('ScrapingApiService');

    constructor() {
        this.logger.log('✅ ScrapingApiService initialized');

        // Create Bull queue manually to avoid NestJS DI issues
        this.scrapingQueue = new Bull('scraping', {
            redis: {
                host: env.REDIS_HOST,
                port: env.REDIS_PORT,
                password: env.REDIS_PASSWORD,
            },
        });

        this.logger.log('✅ Bull queue created manually');
    }

    async createJob(dto: CreateScrapingJobDto) {
        this.logger.log('🚀 Creating job via ScrapingApiService');

        // Verify workspace exists first
        if (!dto.workspaceId) {
            throw new Error('Workspace ID is required');
        }

        const workspaceExists = await prisma.workspace.findUnique({
            where: { id: dto.workspaceId }
        });

        if (!workspaceExists) {
            throw new Error(`Workspace ${dto.workspaceId} not found`);
        }

        // Direct Prisma usage to avoid Repository DI issues in API
        const job = await prisma.scrapingJob.create({
            data: {
                workspaceId: dto.workspaceId,
                platform: dto.targets.map(t => t.platform).join(', '),
                query: `${dto.targets.length} targets`,
                status: 'PENDING' as JobStatus,
                totalItems: dto.targets.length,
            },
        });

        this.logger.log(`💾 Job saved to DB: ${job.id}`);

        // Add to Queue
        await this.scrapingQueue.add('scrape', {
            jobId: job.id,
            workspaceId: dto.workspaceId,
            targets: dto.targets,
        }, {
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
            removeOnComplete: 100,
            removeOnFail: 50,
        });

        this.logger.log('📨 Job added to Queue');

        return {
            id: job.id,
            workspaceId: job.workspaceId,
            platform: job.platform,
            status: job.status,
            progress: job.progress,
            foundLeads: job.foundLeads,
            createdAt: job.createdAt.toISOString(),
        };
    }

    async listJobs(workspaceId: string, limit: number = 20) {
        return prisma.scrapingJob.findMany({
            where: { workspaceId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    async getJobStatus(id: string) {
        const job = await prisma.scrapingJob.findUnique({ where: { id } });
        if (!job) {
            throw new Error(`Job not found: ${id}`);
        }
        return job;
    }

    async getJobResults(id: string) {
        const job = await prisma.scrapingJob.findUnique({ where: { id } });
        if (!job) {
            throw new Error(`Job not found: ${id}`);
        }

        // Get leads for this workspace created after this job started
        const leads = await prisma.lead.findMany({
            where: {
                workspaceId: job.workspaceId,
                createdAt: {
                    gte: job.createdAt
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 100
        });

        return { job, leads };
    }

    async getLeads(workspaceId: string, limit: number = 100) {
        return prisma.lead.findMany({
            where: { workspaceId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
}
