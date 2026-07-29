import { Controller, Get, Param, UseGuards, Inject } from '@nestjs/common';
import { QuotaService } from './quota.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';

@Controller('quotas')
@UseGuards(JwtAuthGuard)
export class QuotaController {
    constructor(@Inject(QuotaService) private readonly quotaService: QuotaService) {
        console.log('🏗️ QuotaController initialized');
        console.log('   - QuotaService:', !!this.quotaService);
    }

    /**
     * Get quota usage for a workspace
     * GET /api/v1/quotas/:workspaceId
     */
    @Get(':workspaceId')
    async getQuotaUsage(@Param('workspaceId') workspaceId: string) {
        return this.quotaService.getQuotaUsage(workspaceId);
    }

    /**
     * Get plan limits
     * GET /api/v1/quotas/:workspaceId/limits
     */
    @Get(':workspaceId/limits')
    async getPlanLimits(@Param('workspaceId') workspaceId: string) {
        const usage = await this.quotaService.getQuotaUsage(workspaceId);
        return this.quotaService.getPlanLimits(usage.plan);
    }
}
