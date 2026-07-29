import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Inject, ForbiddenException } from '@nestjs/common';
import { CampaignService } from './campaign.service';
import { CreateCampaignDto, UpdateCampaignDto } from './dto/campaign.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator';
import { Logger } from '@/utils/logger';

@Controller('campaigns')
@UseGuards(JwtAuthGuard)
export class CampaignController {
    private readonly logger = new Logger('CampaignController');

    constructor(
        @Inject(CampaignService) private readonly campaignService: CampaignService,
    ) {
        this.logger.log('🏗️ CampaignController initialized');
        this.logger.log('   - CampaignService available:', !!this.campaignService);
    }

    /**
     * POST /api/v1/campaigns
     * Create a new campaign
     */
    @Post()
    async create(
        @Body() dto: CreateCampaignDto,
        @CurrentUser() user: CurrentUserData,
    ) {
        this.logger.log(`Creating campaign: ${dto.name} for user ${user.email}`);

        if (!user.workspaceId) {
            throw new ForbiddenException('No workspace found for user');
        }

        const campaign = await this.campaignService.create({
            workspaceId: user.workspaceId,
            userId: user.id,
            name: dto.name,
            status: dto.status,
        });

        return this.campaignService.formatCampaign(campaign);
    }

    /**
     * GET /api/v1/campaigns
     * Get all campaigns for the workspace
     */
    @Get()
    async findAll(
        @CurrentUser() user: CurrentUserData,
        @Query('limit') limit?: string,
    ) {
        if (!user.workspaceId) {
            throw new ForbiddenException('No workspace found for user');
        }

        this.logger.log(`Fetching campaigns for workspace ${user.workspaceId}`);

        const campaigns = await this.campaignService.findByWorkspace(
            user.workspaceId,
            limit ? parseInt(limit) : undefined,
        );

        return campaigns.map(c => this.campaignService.formatCampaign(c));
    }

    /**
     * GET /api/v1/campaigns/stats
     * Get campaign statistics
     */
    @Get('stats')
    async getStats(@CurrentUser() user: CurrentUserData) {
        if (!user.workspaceId) {
            throw new ForbiddenException('No workspace found for user');
        }

        this.logger.log(`Getting campaign stats for workspace ${user.workspaceId}`);
        return this.campaignService.getStats(user.workspaceId);
    }

    /**
     * GET /api/v1/campaigns/:id
     * Get campaign by ID
     */
    @Get(':id')
    async findOne(
        @Param('id') id: string,
        @CurrentUser() user: CurrentUserData,
    ) {
        if (!user.workspaceId) {
            throw new ForbiddenException('No workspace found for user');
        }

        this.logger.log(`Fetching campaign ${id}`);
        const campaign = await this.campaignService.findById(id, user.workspaceId);
        return this.campaignService.formatCampaign(campaign);
    }

    /**
     * PUT /api/v1/campaigns/:id
     * Update campaign
     */
    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateCampaignDto,
        @CurrentUser() user: CurrentUserData,
    ) {
        if (!user.workspaceId) {
            throw new ForbiddenException('No workspace found for user');
        }

        this.logger.log(`Updating campaign ${id}`);
        const campaign = await this.campaignService.update(id, user.workspaceId, dto);
        return this.campaignService.formatCampaign(campaign);
    }

    /**
     * DELETE /api/v1/campaigns/:id
     * Delete campaign
     */
    @Delete(':id')
    async delete(
        @Param('id') id: string,
        @CurrentUser() user: CurrentUserData,
    ) {
        if (!user.workspaceId) {
            throw new ForbiddenException('No workspace found for user');
        }

        this.logger.log(`Deleting campaign ${id}`);
        await this.campaignService.delete(id, user.workspaceId);
        return { success: true, message: 'Campaign deleted successfully' };
    }
}
