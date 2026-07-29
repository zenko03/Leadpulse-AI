import { authService } from './authService';

const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:3001/api/v1';

// Helper function to get JWT token from localStorage
function getAuthToken(): string | null {
  try {
    // authService stores token directly as 'accessToken'
    const accessToken = localStorage.getItem('accessToken');
    return accessToken || null;
  } catch (error) {
    console.error('Error reading auth token:', error);
    return null;
  }
}

export interface ScrapingJobTarget {
  platform: 'tiktok' | 'instagram';
  input: string; // username like @nike
}

export interface CreateJobRequest {
  targets: ScrapingJobTarget[];
  // workspaceId is now automatically extracted from JWT token
}

export interface ScrapingJob {
  id: string;
  workspaceId: string;
  platform: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress: number;
  foundLeads: number;
  createdAt: string;
  completedAt?: string;
  error?: string;
}

export interface Lead {
  id: string;
  workspaceId: string;
  jobId: string;
  storeName: string;
  email: string;
  platform: string;
  source: string;
  bio?: string;
  website?: string;
  followerCount?: number;
  followingCount?: number;
  totalLikes?: number;
  verified?: boolean;
  status: 'NEW' | 'CONTACTED' | 'REPLIED' | 'QUALIFIED' | 'CONVERTED' | 'LOST';
  createdAt: string;
}

export interface JobResultsResponse {
  job: ScrapingJob;
  leads: Lead[];
}

class ApiClient {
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

  async createScrapingJob(request: CreateJobRequest): Promise<ScrapingJob> {
    const response = await fetch(`${this.baseUrl}/scraping/jobs`, {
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

  async getJob(jobId: string): Promise<ScrapingJob> {
    const response = await fetch(`${this.baseUrl}/scraping/jobs/${jobId}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText || 'Job not found'}`);
    }

    const text = await response.text();
    if (!text) {
      throw new Error('Empty response from server');
    }

    return JSON.parse(text);
  }

  async getJobResults(jobId: string): Promise<JobResultsResponse> {
    const response = await fetch(`${this.baseUrl}/scraping/jobs/${jobId}/results`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
  }

  async getAllJobs(workspaceId?: string): Promise<ScrapingJob[]> {
    const url = workspaceId
      ? `${this.baseUrl}/scraping/jobs?workspaceId=${workspaceId}`
      : `${this.baseUrl}/scraping/jobs`;

    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
  }

  // Poll job until completed
  async waitForJobCompletion(
    jobId: string,
    onProgress?: (job: ScrapingJob) => void,
    maxAttempts: number = 60,
    intervalMs: number = 2000
  ): Promise<ScrapingJob> {
    for (let i = 0; i < maxAttempts; i++) {
      const job = await this.getJob(jobId);

      if (onProgress) {
        onProgress(job);
      }

      if (job.status === 'COMPLETED' || job.status === 'FAILED') {
        return job;
      }

      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error('Job polling timeout');
  }
}

export const apiClient = new ApiClient();
