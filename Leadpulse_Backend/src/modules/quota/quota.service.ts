import { Injectable, Inject } from '@nestjs/common';
import { prisma } from '@/config/database.config';
import { Plan } from '@prisma/client';
import { Logger } from '@/utils/logger';

export interface QuotaLimits {
    scrapes: number;
    emails: number;
}

export interface QuotaUsage {
    scrapesUsed: number;
    scrapesLimit: number;
    scrapesRemaining: number;
    emailsUsed: number;
    emailsLimit: number;
    emailsRemaining: number;
    plan: Plan;
    isUnlimited: boolean;
}

@Injectable()
export class QuotaService {
    private readonly logger = new Logger('QuotaService');

    private readonly PLAN_LIMITS: Record<Plan, QuotaLimits> = {
        FREE: { scrapes: 50, emails: 100 },
        PRO: { scrapes: 500, emails: 1000 },
        ENTERPRISE: { scrapes: -1, emails: -1 },
    };

    constructor() {
        this.logger.log('✅ QuotaService initialized');
    }

    async getQuotaUsage(workspaceId: string): Promise<QuotaUsage> {
        // Utiliser raw SQL pour éviter complètement les problèmes de types Prisma
        const result = await prisma.$queryRaw<Array<{
            plan: Plan;
            scrapesUsed: number;
            scrapesLimit: number;
            emailsUsed: number;
            emailsLimit: number;
        }>>`
            SELECT 
                plan,
                "scrapesUsed",
                "scrapesLimit",
                "emailsUsed",
                "emailsLimit"
            FROM workspaces
            WHERE id = ${workspaceId}
        `;

        if (!result || result.length === 0) {
            throw new Error('Workspace not found');
        }

        const workspace = result[0];
        const isUnlimited = workspace.plan === 'ENTERPRISE';

        return {
            scrapesUsed: workspace.scrapesUsed,
            scrapesLimit: workspace.scrapesLimit,
            scrapesRemaining: isUnlimited ? -1 : Math.max(0, workspace.scrapesLimit - workspace.scrapesUsed),
            emailsUsed: workspace.emailsUsed,
            emailsLimit: workspace.emailsLimit,
            emailsRemaining: isUnlimited ? -1 : Math.max(0, workspace.emailsLimit - workspace.emailsUsed),
            plan: workspace.plan,
            isUnlimited,
        };
    }

    async canScrape(workspaceId: string, count: number = 1): Promise<boolean> {
        const usage = await this.getQuotaUsage(workspaceId);
        return usage.isUnlimited || usage.scrapesRemaining >= count;
    }

    async canSendEmail(workspaceId: string, count: number = 1): Promise<boolean> {
        const usage = await this.getQuotaUsage(workspaceId);
        return usage.isUnlimited || usage.emailsRemaining >= count;
    }

    async incrementScrapeUsage(workspaceId: string, count: number = 1): Promise<void> {
        // Utiliser raw SQL pour éviter les limitations de types Prisma
        await prisma.$executeRaw`
            UPDATE workspaces 
            SET "scrapesUsed" = "scrapesUsed" + ${count}
            WHERE id = ${workspaceId}
        `;
        this.logger.log(`Incremented scrape usage for workspace ${workspaceId} by ${count}`);
    }

    async incrementEmailUsage(workspaceId: string, count: number = 1): Promise<void> {
        // Utiliser raw SQL pour éviter les limitations de types Prisma
        await prisma.$executeRaw`
            UPDATE workspaces 
            SET "emailsUsed" = "emailsUsed" + ${count}
            WHERE id = ${workspaceId}
        `;
        this.logger.log(`Incremented email usage for workspace ${workspaceId} by ${count}`);
    }

    async upgradePlan(workspaceId: string, newPlan: Plan): Promise<void> {
        const limits = this.PLAN_LIMITS[newPlan];

        // Utiliser raw SQL pour éviter les limitations de types Prisma
        await prisma.$executeRaw`
            UPDATE workspaces 
            SET 
                plan = ${newPlan}::"Plan",
                "scrapesLimit" = ${limits.scrapes},
                "emailsLimit" = ${limits.emails}
            WHERE id = ${workspaceId}
        `;

        this.logger.log(`Upgraded workspace ${workspaceId} to ${newPlan}`);
    }

    async resetMonthlyQuotas(): Promise<void> {
        const now = new Date();
        const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());

        // Utiliser raw SQL pour éviter les limitations de types Prisma
        const result = await prisma.$executeRaw`
            UPDATE workspaces 
            SET "scrapesUsed" = 0, "emailsUsed" = 0, "lastResetAt" = ${now}
            WHERE "lastResetAt" < ${oneMonthAgo}
        `;

        this.logger.log(`✅ Reset quotas for workspaces (raw SQL executed)`);
    }

    getPlanLimits(plan: Plan): QuotaLimits {
        return this.PLAN_LIMITS[plan];
    }
}
