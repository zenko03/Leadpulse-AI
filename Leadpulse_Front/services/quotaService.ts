const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api/v1';

export interface QuotaUsage {
    scrapesUsed: number;
    scrapesLimit: number;
    scrapesRemaining: number;
    emailsUsed: number;
    emailsLimit: number;
    emailsRemaining: number;
    plan: 'FREE' | 'PRO' | 'ENTERPRISE';
    isUnlimited: boolean;
}

export interface QuotaLimits {
    scrapes: number;
    emails: number;
}

/**
 * Get auth token from localStorage
 */
function getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
}

/**
 * Get quota usage for a workspace
 */
export async function getQuotaUsage(workspaceId: string): Promise<QuotaUsage> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/quotas/${workspaceId}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch quota usage');
    }

    return response.json();
}

/**
 * Get plan limits for a workspace
 */
export async function getPlanLimits(workspaceId: string): Promise<QuotaLimits> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/quotas/${workspaceId}/limits`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch plan limits');
    }

    return response.json();
}

/**
 * Calculate usage percentage
 */
export function getUsagePercentage(used: number, limit: number): number {
    if (limit === -1) return 0; // Unlimited
    if (limit === 0) return 100;
    return Math.min(100, Math.round((used / limit) * 100));
}

/**
 * Get color based on usage percentage
 */
export function getUsageColor(percentage: number): string {
    if (percentage >= 90) return 'red';
    if (percentage >= 75) return 'orange';
    if (percentage >= 50) return 'yellow';
    return 'green';
}
