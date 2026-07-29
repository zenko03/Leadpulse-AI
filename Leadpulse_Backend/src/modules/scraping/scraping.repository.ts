import { Injectable } from '@nestjs/common';
import { prisma } from '../../config/database.config';

@Injectable()
export class ScrapingRepository {
    constructor() {
        console.log('✅ ScrapingRepository initialized');
        console.log('   - Prisma available:', !!prisma);
    }

    async createJob(data: {
        workspaceId: string;
        platform: string;
        query: string;
        status: string;
        totalItems?: number;
    }) {
        return prisma.scrapingJob.create({
            data: {
                ...data,
                status: data.status as any,
                totalItems: data.totalItems || 0,
            },
        });
    }

    async findJobById(id: string) {
        return prisma.scrapingJob.findUnique({
            where: { id },
        });
    }

    async findJobsByWorkspace(workspaceId: string, limit: number = 20) {
        return prisma.scrapingJob.findMany({
            where: { workspaceId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    async updateJobProgress(id: string, progress: number, foundLeads: number) {
        return prisma.scrapingJob.update({
            where: { id },
            data: { progress, foundLeads, updatedAt: new Date() },
        });
    }

    async completeJob(id: string, foundLeads: number) {
        return prisma.scrapingJob.update({
            where: { id },
            data: {
                status: 'COMPLETED',
                progress: 100,
                foundLeads,
                completedAt: new Date(),
            },
        });
    }

    async failJob(id: string, error: string) {
        return prisma.scrapingJob.update({
            where: { id },
            data: {
                status: 'FAILED',
                error,
                completedAt: new Date(),
            },
        });
    }

    async findLeadsByWorkspace(workspaceId: string, limit: number = 50) {
        return prisma.lead.findMany({
            where: { workspaceId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    async createLead(data: any) {
        console.log('📝 Creating lead with data:', JSON.stringify(data, null, 2));
        const lead = await prisma.lead.create({
            data: {
                ...data,
                status: data.status || 'NEW',
            }
        });
        console.log('✅ Lead created successfully:', lead.id, lead.email);
        return lead;
    }

    async updateLeadStatus(id: string, status: string) {
        return prisma.lead.update({
            where: { id },
            data: { status: status as any },
        });
    }
}
