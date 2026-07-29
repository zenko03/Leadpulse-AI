import { Injectable } from '@nestjs/common';
import { prisma } from '@/config/database.config';
import { Logger } from '@/utils/logger';

@Injectable()
export class AnalyticsRepository {
    private readonly logger = new Logger('AnalyticsRepository');

    constructor() {
        this.logger.log('✅ AnalyticsRepository initialized');
        this.logger.log('   - Prisma available:', !!prisma);
    }

    /**
     * Get total leads count for a workspace
     */
    async getTotalLeadsCount(workspaceId: string): Promise<number> {
        return prisma.lead.count({
            where: { workspaceId },
        });
    }

    /**
     * Get contacted leads count (emails sent)
     */
    async getContactedLeadsCount(workspaceId: string): Promise<number> {
        return prisma.lead.count({
            where: {
                workspaceId,
                status: 'CONTACTED',
            },
        });
    }

    /**
     * Get leads grouped by platform
     */
    async getLeadsByPlatform(workspaceId: string) {
        const result = await prisma.$queryRaw<Array<{ platform: string; count: bigint }>>`
            SELECT platform, COUNT(*) as count
            FROM leads
            WHERE "workspaceId" = ${workspaceId}
            GROUP BY platform
            ORDER BY count DESC
        `;

        return result.map(r => ({
            platform: r.platform,
            count: Number(r.count),
        }));
    }

    /**
     * Get leads created in the last N days, grouped by date
     */
    async getLeadVelocity(workspaceId: string, days: number = 7) {
        const result = await prisma.$queryRaw<Array<{ date: Date; count: bigint }>>`
            SELECT 
                DATE("createdAt") as date,
                COUNT(*) as count
            FROM leads
            WHERE "workspaceId" = ${workspaceId}
                AND "createdAt" >= NOW() - INTERVAL '${days} days'
            GROUP BY DATE("createdAt")
            ORDER BY date ASC
        `;

        return result.map(r => ({
            date: r.date.toISOString().split('T')[0],
            count: Number(r.count),
        }));
    }

    /**
     * Get leads grouped by niche
     */
    async getLeadsByNiche(workspaceId: string) {
        const result = await prisma.$queryRaw<Array<{ niche: string; count: bigint }>>`
            SELECT 
                COALESCE(NULLIF(niche, ''), 'Unknown') as niche,
                COUNT(*) as count
            FROM leads
            WHERE "workspaceId" = ${workspaceId}
            GROUP BY niche
            ORDER BY count DESC
            LIMIT 10
        `;

        return result.map(r => ({
            niche: r.niche,
            count: Number(r.count),
        }));
    }

    /**
     * Get leads with active ads count
     */
    async getLeadsWithActiveAdsCount(workspaceId: string): Promise<number> {
        return prisma.lead.count({
            where: {
                workspaceId,
                hasActiveAds: true,
            },
        });
    }

    /**
     * Get qualified leads count (status = QUALIFIED)
     */
    async getQualifiedLeadsCount(workspaceId: string): Promise<number> {
        return prisma.lead.count({
            where: {
                workspaceId,
                status: 'QUALIFIED',
            },
        });
    }

    /**
     * Get leads grouped by source
     */
    async getLeadsBySource(workspaceId: string) {
        const result = await prisma.$queryRaw<Array<{ source: string; count: bigint }>>`
            SELECT 
                COALESCE(source, 'Unknown') as source,
                COUNT(*) as count
            FROM leads
            WHERE "workspaceId" = ${workspaceId}
            GROUP BY source
            ORDER BY count DESC
        `;

        return result.map(r => ({
            source: r.source,
            count: Number(r.count),
        }));
    }

    /**
     * Calculate total estimated revenue potential
     */
    async getTotalRevenuePotential(workspaceId: string): Promise<number> {
        const result = await prisma.$queryRaw<Array<{ total: string | null }>>`
            SELECT SUM(
                CASE 
                    WHEN "estimatedRevenue" ~ '^[0-9]+$' THEN CAST("estimatedRevenue" AS INTEGER)
                    WHEN "estimatedRevenue" ~ '^\\$?([0-9,]+)k?$' THEN 
                        CAST(REPLACE(REPLACE(REPLACE("estimatedRevenue", '$', ''), ',', ''), 'k', '000') AS INTEGER)
                    ELSE 0
                END
            ) as total
            FROM leads
            WHERE "workspaceId" = ${workspaceId}
        `;

        return result[0]?.total ? parseInt(result[0].total) : 0;
    }
}
