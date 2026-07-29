import { Controller, Post, Get, Body, Param, Query, UseGuards, Inject, ForbiddenException } from '@nestjs/common';
import { scrapingApiService } from './api.service.instance';
import { CreateScrapingJobDto } from './dto/create-scraping-job.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator';
import { QuotaService } from '../quota/quota.service';

@Controller('scraping')
@UseGuards(JwtAuthGuard) // Protect all routes
export class ScrapingController {
    constructor(
        @Inject(QuotaService) private readonly quotaService: QuotaService,
    ) {
        console.log('🏗️ ScrapingController initialized (using singleton service)');
        console.log('   - QuotaService:', !!this.quotaService);
    }

    @Post('jobs')
    async createJob(
        @Body() dto: CreateScrapingJobDto,
        @CurrentUser() user: CurrentUserData,
    ) {
        console.log('📝 createJob called by user:', user.email);

        // Check quota BEFORE creating job
        const requiredScrapes = dto.targets?.length || 1;
        const canScrape = await this.quotaService.canScrape(user.workspaceId, requiredScrapes);

        if (!canScrape) {
            const quota = await this.quotaService.getQuotaUsage(user.workspaceId);
            throw new ForbiddenException(
                `Quota exceeded. You need ${requiredScrapes} scrapes but only have ${quota.scrapesRemaining} remaining. Upgrade your plan to continue.`
            );
        }

        // Use workspaceId from authenticated user's token (security)
        const jobDto = {
            ...dto,
            workspaceId: user.workspaceId,
        };

        return scrapingApiService.createJob(jobDto);
    }

    @Get('jobs')
    async listJobs(
        @CurrentUser() user: CurrentUserData,
        @Query('limit') limit?: string,
    ) {
        // User can only see their own workspace jobs
        return scrapingApiService.listJobs(user.workspaceId, limit ? parseInt(limit) : 20);
    }

    @Get('jobs/:id')
    async getJobStatus(@Param('id') id: string) {
        return scrapingApiService.getJobStatus(id);
    }

    @Get('jobs/:id/results')
    async getJobResults(@Param('id') id: string) {
        return scrapingApiService.getJobResults(id);
    }

    @Get('leads')
    async listLeads(
        @CurrentUser() user: CurrentUserData,
        @Query('limit') limit?: string,
    ) {
        return scrapingApiService.getLeads(user.workspaceId, limit ? parseInt(limit) : 100);
    }
}
