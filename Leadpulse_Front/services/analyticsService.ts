const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api/v1';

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

/**
 * Get auth token from localStorage
 */
function getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
}

/**
 * Get overview statistics
 */
export async function getOverviewStats(): Promise<OverviewStats> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/analytics/overview`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch overview stats');
    }

    return response.json();
}

/**
 * Get platform distribution for pie chart
 */
export async function getPlatformDistribution(): Promise<PlatformDistribution[]> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/analytics/platform-distribution`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch platform distribution');
    }

    return response.json();
}

/**
 * Get lead velocity for the last N days
 */
export async function getLeadVelocity(days: number = 7): Promise<LeadVelocityData[]> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/analytics/lead-velocity?days=${days}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch lead velocity');
    }

    return response.json();
}

/**
 * Get detailed analytics metrics
 */
export async function getAnalyticsMetrics(): Promise<AnalyticsMetrics> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/analytics/metrics`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch analytics metrics');
    }

    return response.json();
}
