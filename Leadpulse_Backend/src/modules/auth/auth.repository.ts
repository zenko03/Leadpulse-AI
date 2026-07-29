import { Injectable } from '@nestjs/common';
import { prisma } from '@/config/database.config';

@Injectable()
export class AuthRepository {
    /**
     * Find user by email
     */
    async findUserByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
            include: {
                workspaces: {
                    include: {
                        workspace: true,
                    },
                },
            },
        });
    }

    /**
     * Find user by ID
     */
    async findUserById(id: string) {
        return prisma.user.findUnique({
            where: { id },
            include: {
                workspaces: {
                    include: {
                        workspace: true,
                    },
                },
            },
        });
    }

    /**
     * Create new user
     */
    async createUser(data: {
        email: string;
        password: string;
        name?: string;
    }) {
        return prisma.user.create({
            data: {
                email: data.email,
                password: data.password,
                name: data.name,
                role: 'USER',
            },
        });
    }

    /**
     * Create default workspace for user
     */
    async createWorkspaceForUser(userId: string, workspaceName: string) {
        const workspace = await prisma.workspace.create({
            data: {
                name: workspaceName,
                plan: 'FREE',
            },
        });

        // Add user as owner of workspace
        await prisma.workspaceMember.create({
            data: {
                userId,
                workspaceId: workspace.id,
                role: 'OWNER',
            },
        });

        return workspace;
    }

    /**
     * Get user's primary workspace
     */
    async getUserPrimaryWorkspace(userId: string) {
        const membership = await prisma.workspaceMember.findFirst({
            where: { userId },
            include: {
                workspace: true,
            },
            orderBy: {
                createdAt: 'asc', // First workspace created
            },
        });

        return membership?.workspace;
    }

    /**
     * Update user's last login
     */
    async updateLastLogin(userId: string) {
        return prisma.user.update({
            where: { id: userId },
            data: { updatedAt: new Date() },
        });
    }
}
