import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { CampaignRepository, CreateCampaignDto, UpdateCampaignDto } from './campaign.repository';
import { Logger } from '@/utils/logger';

@Injectable()
export class CampaignService {
    private readonly logger = new Logger('CampaignService');

    constructor(
        @Inject(CampaignRepository) private readonly repository: CampaignRepository,
    ) {
        this.logger.log('✅ CampaignService initialized');
        this.logger.log('   - Repository available:', !!this.repository);
    }

    /**
     * Create a new campaign
     */
    async create(data: CreateCampaignDto) {
        this.logger.log(`Creating campaign: ${data.name} for workspace ${data.workspaceId}`);
        return this.repository.create(data);
    }

    /**
     * Get campaign by ID
     */
    async findById(id: string, workspaceId: string) {
        const campaign = await this.repository.findById(id);

        if (!campaign) {
            throw new NotFoundException(`Campaign ${id} not found`);
        }

        // Verify workspace ownership
        if (campaign.workspaceId !== workspaceId) {
            throw new ForbiddenException('You do not have access to this campaign');
        }

        return campaign;
    }

    /**
     * Get all campaigns for a workspace
     */
    async findByWorkspace(workspaceId: string, limit?: number) {
        this.logger.log(`Fetching campaigns for workspace ${workspaceId}`);
        return this.repository.findByWorkspace(workspaceId, limit);
    }

    /**
     * Update campaign
     */
    async update(id: string, workspaceId: string, data: UpdateCampaignDto) {
        // Verify campaign exists and belongs to workspace
        await this.findById(id, workspaceId);

        this.logger.log(`Updating campaign ${id}`);
        return this.repository.update(id, data);
    }

    /**
     * Delete campaign
     */
    async delete(id: string, workspaceId: string) {
        // Verify campaign exists and belongs to workspace
        await this.findById(id, workspaceId);

        this.logger.log(`Deleting campaign ${id}`);
        return this.repository.delete(id);
    }

    /**
     * Get campaign statistics
     */
    async getStats(workspaceId: string) {
        this.logger.log(`Getting campaign stats for workspace ${workspaceId}`);
        return this.repository.getStats(workspaceId);
    }

    /**
     * Calculate campaign progress (0-100)
     */
    calculateProgress(campaign: any): number {
        if (campaign.status === 'COMPLETED') return 100;
        if (campaign.status === 'DRAFT') return 0;

        // For ACTIVE campaigns, calculate based on sent/opened
        if (campaign.sent === 0) return 10;

        const openRate = campaign.opened / campaign.sent;
        return Math.min(95, Math.round(10 + (openRate * 85)));
    }

    /**
     * Format campaign for display
     */
    formatCampaign(campaign: any) {
        const openRate = campaign.sent > 0
            ? `${Math.round((campaign.opened / campaign.sent) * 100)}%`
            : '-';

        const replyRate = campaign.sent > 0
            ? `${Math.round((campaign.replied / campaign.sent) * 100)}%`
            : '-';

        return {
            id: campaign.id,
            name: campaign.name,
            status: campaign.status,
            progress: this.calculateProgress(campaign),
            sent: campaign.sent,
            openRate,
            replyRate,
            createdAt: campaign.createdAt,
            updatedAt: campaign.updatedAt,
        };
    }
}
