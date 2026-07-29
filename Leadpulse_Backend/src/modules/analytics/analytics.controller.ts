import { Controller, Get, Query, UseGuards, Inject } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator';
import { Logger } from '@/utils/logger';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
    private readonly logger = new Logger('AnalyticsController');

    constructor(
        @Inject(AnalyticsService) private readonly analyticsService: AnalyticsService,
    ) {
        this.logger.log('🏗️ AnalyticsController initialized');
        this.logger.log('   - AnalyticsService available:', !!this.analyticsService);
    }

    /**
     * GET /api/v1/analytics/overview
     * Get overview statistics (total leads, emails sent, revenue potential)
     */
    @Get('overview')
    async getOverview(@CurrentUser() user: CurrentUserData) {
        this.logger.log(`Getting overview stats for workspace: ${user.workspaceId}`);
        return this.analyticsService.getOverviewStats(user.workspaceId);
    }

    /**
     * GET /api/v1/analytics/platform-distribution
     * Get leads grouped by platform for pie chart
     */
    @Get('platform-distribution')
    async getPlatformDistribution(@CurrentUser() user: CurrentUserData) {
        this.logger.log(`Getting platform distribution for workspace: ${user.workspaceId}`);
        return this.analyticsService.getPlatformDistribution(user.workspaceId);
    }

    /**
     * GET /api/v1/analytics/lead-velocity
     * Get lead creation velocity for the last N days
     */
    @Get('lead-velocity')
    async getLeadVelocity(
        @CurrentUser() user: CurrentUserData,
        @Query('days') days?: string,
    ) {
        const daysNum = days ? parseInt(days) : 7;
        this.logger.log(`Getting lead velocity for ${daysNum} days, workspace: ${user.workspaceId}`);
        return this.analyticsService.getLeadVelocity(user.workspaceId, daysNum);
    }

    /**
     * GET /api/v1/analytics/metrics
     * Get detailed analytics metrics
     */
    @Get('metrics')
    async getMetrics(@CurrentUser() user: CurrentUserData) {
        this.logger.log(`Getting analytics metrics for workspace: ${user.workspaceId}`);
        return this.analyticsService.getAnalyticsMetrics(user.workspaceId);
    }
}
