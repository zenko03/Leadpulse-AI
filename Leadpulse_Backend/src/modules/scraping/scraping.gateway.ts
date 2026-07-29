import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@/utils/logger';

@WebSocketGateway({
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true,
    },
})
export class ScrapingGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger('ScrapingGateway');
    private jobSubscriptions = new Map<string, Set<string>>(); // jobId -> Set<socketId>

    handleConnection(client: Socket) {
        this.logger.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);

        // Clean up subscriptions
        this.jobSubscriptions.forEach((subscribers, jobId) => {
            subscribers.delete(client.id);
            if (subscribers.size === 0) {
                this.jobSubscriptions.delete(jobId);
            }
        });
    }

    @SubscribeMessage('subscribe_job')
    handleSubscribeJob(client: Socket, payload: { jobId: string }) {
        const { jobId } = payload;

        if (!this.jobSubscriptions.has(jobId)) {
            this.jobSubscriptions.set(jobId, new Set());
        }

        this.jobSubscriptions.get(jobId)!.add(client.id);
        this.logger.log(`Client ${client.id} subscribed to job ${jobId}`);

        client.emit('subscribed', { jobId, message: 'Successfully subscribed to job updates' });
    }

    @SubscribeMessage('unsubscribe_job')
    handleUnsubscribeJob(client: Socket, payload: { jobId: string }) {
        const { jobId } = payload;

        if (this.jobSubscriptions.has(jobId)) {
            this.jobSubscriptions.get(jobId)!.delete(client.id);
            this.logger.log(`Client ${client.id} unsubscribed from job ${jobId}`);
        }
    }

    emitJobProgress(jobId: string, data: {
        progress: number;
        foundLeads: number;
        message: string;
        timestamp: string;
    }) {
        const subscribers = this.jobSubscriptions.get(jobId);

        if (subscribers && subscribers.size > 0) {
            subscribers.forEach(socketId => {
                this.server.to(socketId).emit('job_progress', {
                    jobId,
                    ...data,
                });
            });
        }
    }

    emitJobCompleted(jobId: string, data: { leadsFound: number; message: string }) {
        const subscribers = this.jobSubscriptions.get(jobId);

        if (subscribers && subscribers.size > 0) {
            subscribers.forEach(socketId => {
                this.server.to(socketId).emit('job_completed', {
                    jobId,
                    ...data,
                    timestamp: new Date().toISOString(),
                });
            });
        }

        // Clean up subscriptions after completion
        this.jobSubscriptions.delete(jobId);
    }

    emitJobFailed(jobId: string, error: string) {
        const subscribers = this.jobSubscriptions.get(jobId);

        if (subscribers && subscribers.size > 0) {
            subscribers.forEach(socketId => {
                this.server.to(socketId).emit('job_failed', {
                    jobId,
                    error,
                    timestamp: new Date().toISOString(),
                });
            });
        }

        // Clean up subscriptions after failure
        this.jobSubscriptions.delete(jobId);
    }
}
