import { Injectable, Inject } from '@nestjs/common';
import { AnalyticsRepository } from './analytics.repository';
import { Logger } from '@/utils/logger';

export interface OverviewStats {
    totalLeads: number;
    emailsSent: number;
    revenuePotential: number;
    revenuePotentialFormatted: string;
}

export interface PlatformDistribution {
    name: string;
    value: number;
}

export interface LeadVelocityData {
    date: string;
    leads: number;
}

export interface AnalyticsMetrics {
    pipelineValue: number;
    avgClickRate: number;
    meetingsBooked: number;
    leadsBySource: Array<{ source: string; count: number }>;
    leadsByNiche: Array<{ niche: string; count: number }>;
}

@Injectable()
export class AnalyticsService {
    private readonly logger = new Logger('AnalyticsService');

    constructor(
        @Inject(AnalyticsRepository) private readonly repository: AnalyticsRepository,
    ) {
        this.logger.log('✅ AnalyticsService initialized');
        this.logger.log('   - Repository available:', !!this.repository);
    }

    /**
     * Get overview statistics for dashboard
     */
    async getOverviewStats(workspaceId: string): Promise<OverviewStats> {
        const [totalLeads, emailsSent, revenuePotential] = await Promise.all([
            this.repository.getTotalLeadsCount(workspaceId),
            this.repository.getContactedLeadsCount(workspaceId),
            this.repository.getTotalRevenuePotential(workspaceId),
        ]);

        return {
            totalLeads,
            emailsSent,
            revenuePotential,
            revenuePotentialFormatted: this.formatRevenue(revenuePotential),
        };
    }

    /**
     * Get platform distribution for pie chart
     */
    async getPlatformDistribution(workspaceId: string): Promise<PlatformDistribution[]> {
        const platforms = await this.repository.getLeadsByPlatform(workspaceId);

        return platforms.map(p => ({
            name: this.formatPlatformName(p.platform),
            value: p.count,
        }));
    }

    /**
     * Get lead velocity for the last N days
     */
    async getLeadVelocity(workspaceId: string, days: number = 7): Promise<LeadVelocityData[]> {
        const velocity = await this.repository.getLeadVelocity(workspaceId, days);

        // Fill missing dates with 0
        const result: LeadVelocityData[] = [];
        const today = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            const found = velocity.find(v => v.date === dateStr);
            result.push({
                date: dateStr,
                leads: found ? found.count : 0,
            });
        }

        return result;
    }

    /**
     * Get detailed analytics metrics
     */
    async getAnalyticsMetrics(workspaceId: string): Promise<AnalyticsMetrics> {
        const [
            totalLeads,
            leadsWithAds,
            qualifiedLeads,
            leadsBySource,
            leadsByNiche,
            revenuePotential,
        ] = await Promise.all([
            this.repository.getTotalLeadsCount(workspaceId),
            this.repository.getLeadsWithActiveAdsCount(workspaceId),
            this.repository.getQualifiedLeadsCount(workspaceId),
            this.repository.getLeadsBySource(workspaceId),
            this.repository.getLeadsByNiche(workspaceId),
            this.repository.getTotalRevenuePotential(workspaceId),
        ]);

        // Calculate metrics
        const avgClickRate = totalLeads > 0 ? (leadsWithAds / totalLeads) * 100 : 0;

        return {
            pipelineValue: revenuePotential,
            avgClickRate: Math.round(avgClickRate * 10) / 10, // Round to 1 decimal
            meetingsBooked: qualifiedLeads,
            leadsBySource,
            leadsByNiche,
        };
    }

    /**
     * Format revenue to human-readable string
     */
    private formatRevenue(amount: number): string {
        if (amount >= 1000000) {
            return `$${(amount / 1000000).toFixed(1)}M`;
        } else if (amount >= 1000) {
            return `$${(amount / 1000).toFixed(0)}k`;
        } else {
            return `$${amount}`;
        }
    }

    /**
     * Format platform name for display
     */
    private formatPlatformName(platform: string): string {
        const platformMap: Record<string, string> = {
            'shopify': 'Shopify',
            'woocommerce': 'WooCommerce',
            'magento': 'Magento',
            'bigcommerce': 'BigCommerce',
            'instagram': 'Instagram',
            'tiktok': 'TikTok',
        };

        return platformMap[platform.toLowerCase()] || platform;
    }
}
