import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { ScrapingRepository } from './scraping.repository';
import { CreateScrapingJobDto } from './dto/create-scraping-job.dto';

@Injectable()
export class ScrapingService {
    constructor(
        @InjectQueue('scraping') private scrapingQueue: Queue,
        private repository: ScrapingRepository,
    ) {
        console.log('✅ ScrapingService initialized');
        console.log('   - Queue available:', !!this.scrapingQueue);
        console.log('   - Repository available:', !!this.repository);
    }

    async createScrapingJob(dto: CreateScrapingJobDto) {
        console.log('🔧 createScrapingJob called');

        if (!this.repository) {
            throw new Error('ScrapingRepository is not available!');
        }

        if (!dto.workspaceId) {
            throw new Error('Workspace ID is required');
        }

        // Create job record in database
        const job = await this.repository.createJob({
            workspaceId: dto.workspaceId,
            platform: dto.targets.map(t => t.platform).join(', '),
            query: `${dto.targets.length} targets`,
            status: 'PENDING',
            totalItems: dto.targets.length,
        });

        // Add to BullMQ queue if available
        if (this.scrapingQueue) {
            await this.scrapingQueue.add('scrape', {
                jobId: job.id,
                workspaceId: dto.workspaceId,
                targets: dto.targets,
            }, {
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 5000,
                },
                removeOnComplete: 100, // Keep last 100 completed jobs
                removeOnFail: 50, // Keep last 50 failed jobs
            });
        } else {
            console.warn('⚠️ BullMQ queue not available, job will not be processed asynchronously');
        }

        return {
            jobId: job.id,
            status: job.status,
            totalTargets: dto.targets.length,
            message: 'Scraping job created successfully',
        };
    }

    async getJobStatus(jobId: string) {
        if (!this.repository) throw new Error('Repository not available');

        const job = await this.repository.findJobById(jobId);
        if (!job) {
            throw new Error('Job not found');
        }
        return {
            id: job.id,
            status: job.status,
            progress: job.progress,
            foundLeads: job.foundLeads,
            totalItems: job.totalItems,
            error: job.error,
            createdAt: job.createdAt,
            completedAt: job.completedAt,
        };
    }

    async getJobResults(jobId: string) {
        if (!this.repository) throw new Error('Repository not available');

        const job = await this.repository.findJobById(jobId);
        if (!job) {
            throw new Error('Job not found');
        }

        const leads = await this.repository.findLeadsByWorkspace(job.workspaceId, 100);

        return {
            jobId,
            status: job.status,
            count: leads.length,
            leads,
        };
    }

    async listJobs(workspaceId: string, limit: number = 20) {
        if (!this.repository) throw new Error('Repository not available');
        return this.repository.findJobsByWorkspace(workspaceId, limit);
    }
}
