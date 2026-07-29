import { Controller, Post, Get, Body, Param, UseGuards, Inject, ForbiddenException } from '@nestjs/common';
import { DiscoveryService } from './discovery.service';
import { CreateDiscoveryJobDto } from './dto/create-discovery-job.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { QuotaService } from '../quota/quota.service';

@Controller('discovery')
@UseGuards(JwtAuthGuard)
export class DiscoveryController {
    constructor(
        @Inject(DiscoveryService) private readonly discoveryService: DiscoveryService,
        @Inject(QuotaService) private readonly quotaService: QuotaService,
    ) {
        console.log('🏗️ DiscoveryController initialized');
        console.log('   - DiscoveryService:', !!this.discoveryService);
        console.log('   - QuotaService:', !!this.quotaService);
    }

    /**
     * POST /api/v1/discovery/jobs
     * Create a new smart discovery job
     */
    @Post('jobs')
    async createDiscoveryJob(@Body() dto: CreateDiscoveryJobDto) {
        // Check quota BEFORE creating discovery job
        const requiredScrapes = dto.targetCount || 1;
        const canScrape = await this.quotaService.canScrape(dto.workspaceId, requiredScrapes);

        if (!canScrape) {
            const quota = await this.quotaService.getQuotaUsage(dto.workspaceId);
            throw new ForbiddenException(
                `Quota exceeded. You need ${requiredScrapes} scrapes but only have ${quota.scrapesRemaining} remaining. Upgrade your plan to continue.`
            );
        }

        return this.discoveryService.createDiscoveryJob(dto);
    }

    /**
     * GET /api/v1/discovery/jobs/:jobId
     * Get discovery job status
     */
    @Get('jobs/:jobId')
    async getJobStatus(@Param('jobId') jobId: string) {
        return this.discoveryService.getJobStatus(jobId);
    }

    /**
     * GET /api/v1/discovery/jobs/:jobId/results
     * Get discovery job results
     */
    @Get('jobs/:jobId/results')
    async getJobResults(@Param('jobId') jobId: string) {
        return this.discoveryService.getJobResults(jobId);
    }
}
