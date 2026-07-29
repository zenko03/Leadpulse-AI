import { authService } from './authService';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api/v1';

export interface Lead {
    id: string;
    storeName: string;
    ownerName: string;
    email: string;
    platform: string;
    niche: string;
    estimatedRevenue: string;
    status: 'NEW' | 'CONTACTED' | 'CONVERTED' | 'LOST';
    hasActiveAds: boolean;
    followerCount: string;
    engagementRate: string;
    instagram: string;
    createdAt: string;
}

/**
 * Get auth token from localStorage
 */
function getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
}

/**
 * Fetch leads for the current workspace
 */
export async function getLeads(limit: number = 100): Promise<Lead[]> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/scraping/leads?limit=${limit}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch leads');
    }

    return response.json();
}
