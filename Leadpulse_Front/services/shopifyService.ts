import { authService } from './authService';

const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:3001/api/v1';

// Helper function to get JWT token from localStorage
function getAuthToken(): string | null {
    try {
        const accessToken = localStorage.getItem('accessToken');
        return accessToken || null;
    } catch (error) {
        console.error('Error reading auth token:', error);
        return null;
    }
}

export interface ShopifyStoreData {
    storeName: string;
    domain: string;
    emails: string[];
    socialLinks: {
        instagram?: string;
        facebook?: string;
        twitter?: string;
        tiktok?: string;
    };
    techStack: {
        hasKlaviyo: boolean;
        hasMailchimp: boolean;
        hasFacebookPixel: boolean;
        hasIntercom: boolean;
    };
    products: {
        count: number;
        avgPrice: number;
        categories: string[];
    };
    desperationScore: {
        score: number;
        opportunities: string[];
        bestPitch: string;
    };
    confidenceScore: number;
}

export interface ShopifyLead {
    id: string;
    workspaceId: string;
    storeName: string;
    ownerName: string | null;
    email: string;
    platform: string;
    instagram: string | null;
    niche: string;
    estimatedRevenue: string;
    hasActiveAds: boolean;
    followerCount: string | null;
    engagementRate: string | null;
    source: string;
    status: string;
    metadata: {
        domain: string;
        emails: string[];
        socialLinks: any;
        techStack: any;
        products: any;
        desperationScore: any;
        confidenceScore: number;
    };
    createdAt: string;
    avatarUrl?: string;
}

export interface ScrapeSingleStoreRequest {
    workspaceId: string;
    storeUrl: string;
    deepScan?: boolean;
}

export interface ScrapeSingleStoreResponse {
    success: boolean;
    lead: ShopifyLead;
    storeData: ShopifyStoreData;
}

export interface BulkScrapeRequest {
    workspaceId: string;
    storeUrls: string[];
    deepScan?: boolean;
}

export interface BulkScrapeResponse {
    jobId: string;
    status: string;
    totalStores: number;
    message: string;
}

export interface HighDesperationLead {
    id: string;
    storeName: string;
    email: string;
    desperationScore: number;
    opportunities: string[];
    bestPitch: string;
    techStack: any;
    createdAt: string;
}

export interface ShopifyAnalytics {
    totalStores: number;
    avgDesperationScore: number;
    topOpportunities: Record<string, number>;
    techStackDistribution: {
        hasKlaviyo: number;
        hasMailchimp: number;
        hasFacebookPixel: number;
        hasIntercom: number;
    };
    revenueDistribution: Record<string, number>;
}

class ShopifyService {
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
     * Scrape a single Shopify store immediately
     */
    async scrapeSingleStore(request: ScrapeSingleStoreRequest): Promise<ScrapeSingleStoreResponse> {
        const response = await fetch(`${this.baseUrl}/shopify/scrape`, {
            method: 'POST',
            headers: this.getAuthHeaders(true),
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }

    /**
     * Create a bulk scraping job for multiple Shopify stores
     */
    async scrapeBulkStores(request: BulkScrapeRequest): Promise<BulkScrapeResponse> {
        const response = await fetch(`${this.baseUrl}/shopify/bulk`, {
            method: 'POST',
            headers: this.getAuthHeaders(true),
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }

    /**
     * Get high desperation leads from workspace
     */
    async getHighDesperationLeads(workspaceId: string, minScore: number = 70): Promise<HighDesperationLead[]> {
        const response = await fetch(`${this.baseUrl}/shopify/high-desperation/${workspaceId}?minScore=${minScore}`, {
            headers: this.getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return response.json();
    }

    /**
     * Get analytics for Shopify leads
     */
    async getAnalytics(workspaceId: string): Promise<ShopifyAnalytics> {
        const response = await fetch(`${this.baseUrl}/shopify/analytics/${workspaceId}`, {
            headers: this.getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return response.json();
    }
}

export const shopifyService = new ShopifyService();
