import { authService } from './authService';

const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:3001/api/v1';

// Helper function to get JWT token
function getAuthToken(): string | null {
    try {
        const accessToken = localStorage.getItem('accessToken');
        return accessToken || null;
    } catch (error) {
        console.error('Error reading auth token:', error);
        return null;
    }
}

export enum DiscoveryMode {
    SINGLE = 'single',
    BULK = 'bulk-discovery',
}

export enum DiscoveryPlatform {
    SHOPIFY = 'shopify',
    TIKTOK = 'tiktok',
    INSTAGRAM = 'instagram',
}

export interface DiscoveryFilters {
    minFollowers?: number;
    maxFollowers?: number;
    hasEmail?: boolean;
    isVerified?: boolean;
    category?: string;
    location?: string;
}

export interface CreateDiscoveryJobDto {
    workspaceId: string;
    query: string;
    platform: DiscoveryPlatform;
    mode: DiscoveryMode;
    targetCount?: number;
    filters?: DiscoveryFilters;
}

export interface DiscoveryCandidate {
    name: string;
    handle: string;
    url: string;
    platform: 'shopify' | 'tiktok' | 'instagram';
    confidence: number;
    metadata: {
        followers?: number;
        verified?: boolean;
        category?: string;
        location?: string;
        bio?: string;
        website?: string;
        estimatedRevenue?: string;
    };
}

export interface DiscoveryResult {
    originalQuery: string;
    candidates: DiscoveryCandidate[];
    totalFound: number;
    confidence: number;
    suggestions: string[];
    searchStrategy: string;
}

export interface DiscoveryJobResponse {
    jobId: string;
    mode: 'single' | 'bulk';
    status?: string;
    result?: DiscoveryResult;
    message?: string;
}

export interface DiscoveryJobStatus {
    id: string;
    status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    progress: number;
    foundLeads: number;
    totalItems: number;
    query: string;
    platform: string;
    createdAt: string;
    completedAt: string | null;
}

export interface DiscoveryJobResults {
    jobId: string;
    status: string;
    query: string;
    platform: string;
    totalFound: number;
    leads: any[];
}

class DiscoveryService {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    private getAuthHeaders(includeContentType: boolean = false): Record<string, string> {
        const headers: Record<string, string> = {};

        if (includeContentType) {
            headers['Content-Type'] = 'application/json';
        }

        const token = getAuthToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        return headers;
    }

    /**
     * Create a new discovery job
     */
    async createDiscoveryJob(dto: CreateDiscoveryJobDto): Promise<DiscoveryJobResponse> {
        const response = await fetch(`${this.baseUrl}/discovery/jobs`, {
            method: 'POST',
            headers: this.getAuthHeaders(true),
            body: JSON.stringify(dto),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }

    /**
     * Get discovery job status
     */
    async getJobStatus(jobId: string): Promise<DiscoveryJobStatus> {
        const response = await fetch(`${this.baseUrl}/discovery/jobs/${jobId}`, {
            headers: this.getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return response.json();
    }

    /**
     * Get discovery job results
     */
    async getJobResults(jobId: string): Promise<DiscoveryJobResults> {
        const response = await fetch(`${this.baseUrl}/discovery/jobs/${jobId}/results`, {
            headers: this.getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return response.json();
    }

    /**
     * Wait for job completion with polling
     */
    async waitForJobCompletion(
        jobId: string,
        onProgress?: (status: DiscoveryJobStatus) => void,
        pollInterval: number = 2000
    ): Promise<DiscoveryJobStatus> {
        return new Promise((resolve, reject) => {
            const poll = async () => {
                try {
                    const status = await this.getJobStatus(jobId);

                    if (onProgress) {
                        onProgress(status);
                    }

                    if (status.status === 'COMPLETED' || status.status === 'FAILED') {
                        resolve(status);
                    } else {
                        setTimeout(poll, pollInterval);
                    }
                } catch (error) {
                    reject(error);
                }
            };

            poll();
        });
    }
}

export const discoveryService = new DiscoveryService();
