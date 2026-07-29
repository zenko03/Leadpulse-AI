const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api/v1';

export interface Campaign {
    id: string;
    name: string;
    status: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
    progress: number;
    sent: number;
    openRate: string;
    replyRate: string;
    createdAt: string;
    updatedAt: string;
}

export interface CampaignStats {
    total: number;
    draft: number;
    active: number;
    completed: number;
    totalSent: number;
    totalOpened: number;
    totalReplied: number;
    openRate: number;
    replyRate: number;
}

export interface CreateCampaignDto {
    name: string;
    status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
}

export interface UpdateCampaignDto {
    name?: string;
    status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
    sent?: number;
    opened?: number;
    replied?: number;
}

/**
 * Get auth token from localStorage
 */
function getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
}

/**
 * Get all campaigns
 */
export async function getCampaigns(limit?: number): Promise<Campaign[]> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const url = limit
        ? `${API_URL}/campaigns?limit=${limit}`
        : `${API_URL}/campaigns`;

    const response = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch campaigns');
    }

    return response.json();
}

/**
 * Get campaign statistics
 */
export async function getCampaignStats(): Promise<CampaignStats> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/campaigns/stats`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch campaign stats');
    }

    return response.json();
}

/**
 * Get campaign by ID
 */
export async function getCampaign(id: string): Promise<Campaign> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/campaigns/${id}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch campaign');
    }

    return response.json();
}

/**
 * Create a new campaign
 */
export async function createCampaign(data: CreateCampaignDto): Promise<Campaign> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/campaigns`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error('Failed to create campaign');
    }

    return response.json();
}

/**
 * Update a campaign
 */
export async function updateCampaign(id: string, data: UpdateCampaignDto): Promise<Campaign> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/campaigns/${id}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error('Failed to update campaign');
    }

    return response.json();
}

/**
 * Delete a campaign
 */
export async function deleteCampaign(id: string): Promise<void> {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/campaigns/${id}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to delete campaign');
    }
}
