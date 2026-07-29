import { Injectable } from '@nestjs/common';
import { prisma } from '@/config/database.config';
import { CampaignStatus } from '@prisma/client';
import { Logger } from '@/utils/logger';

export interface CreateCampaignDto {
    workspaceId: string;
    userId: string;
    name: string;
    status?: CampaignStatus;
}

export interface UpdateCampaignDto {
    name?: string;
    status?: CampaignStatus;
    sent?: number;
    opened?: number;
    replied?: number;
}

@Injectable()
export class CampaignRepository {
    private readonly logger = new Logger('CampaignRepository');

    constructor() {
        this.logger.log('✅ CampaignRepository initialized');
        this.logger.log('   - Prisma available:', !!prisma);
    }

    /**
     * Create a new campaign
     */
    async create(data: CreateCampaignDto) {
        return prisma.campaign.create({
            data: {
                workspaceId: data.workspaceId,
                userId: data.userId,
                name: data.name,
                status: data.status || 'DRAFT',
            },
        });
    }

    /**
     * Find campaign by ID
     */
    async findById(id: string) {
        return prisma.campaign.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
    }

    /**
     * Find all campaigns for a workspace
     */
    async findByWorkspace(workspaceId: string, limit: number = 50) {
        return prisma.campaign.findMany({
            where: { workspaceId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    /**
     * Update campaign
     */
    async update(id: string, data: UpdateCampaignDto) {
        return prisma.campaign.update({
            where: { id },
            data,
        });
    }

    /**
     * Delete campaign
     */
    async delete(id: string) {
        return prisma.campaign.delete({
            where: { id },
        });
    }

    /**
     * Get campaign statistics for a workspace
     */
    async getStats(workspaceId: string) {
        const result = await prisma.$queryRaw<Array<{
            total: bigint;
            draft: bigint;
            active: bigint;
            completed: bigint;
            totalSent: bigint;
            totalOpened: bigint;
            totalReplied: bigint;
        }>>`
            SELECT 
                COUNT(*) as total,
                COUNT(CASE WHEN status = 'DRAFT' THEN 1 END) as draft,
                COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) as active,
                COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
                COALESCE(SUM(sent), 0) as "totalSent",
                COALESCE(SUM(opened), 0) as "totalOpened",
                COALESCE(SUM(replied), 0) as "totalReplied"
            FROM campaigns
            WHERE "workspaceId" = ${workspaceId}
        `;

        const stats = result[0];
        return {
            total: Number(stats.total),
            draft: Number(stats.draft),
            active: Number(stats.active),
            completed: Number(stats.completed),
            totalSent: Number(stats.totalSent),
            totalOpened: Number(stats.totalOpened),
            totalReplied: Number(stats.totalReplied),
            openRate: stats.totalSent > 0
                ? Math.round((Number(stats.totalOpened) / Number(stats.totalSent)) * 100)
                : 0,
            replyRate: stats.totalSent > 0
                ? Math.round((Number(stats.totalReplied) / Number(stats.totalSent)) * 100)
                : 0,
        };
    }
}
