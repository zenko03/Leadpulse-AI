const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:3001/api/v1';

export interface SendEmailRequest {
    to: string;
    subject: string;
    body: string;
    leadId?: string;
    workspaceId?: string;
    recipientName?: string;
    storeName?: string;
}

export interface SendEmailResponse {
    success: boolean;
    emailId: string;
    error?: string;
    message: string;
}

export interface SendBulkEmailRequest {
    emails: SendEmailRequest[];
}

export interface SendBulkEmailResponse {
    total: number;
    success: number;
    failed: number;
    results: Array<{
        email: string;
        success: boolean;
        emailId?: string;
        error?: string;
    }>;
}

export interface EmailStats {
    totalSent: number;
    totalOpened: number;
    totalClicked: number;
    totalReplied: number;
    openRate: number;
    clickRate: number;
    replyRate: number;
}

class EmailService {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    /**
     * Get authentication headers
     */
    private getAuthHeaders(includeContentType = true): HeadersInit {
        const headers: HeadersInit = {};

        const token = localStorage.getItem('accessToken');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        if (includeContentType) {
            headers['Content-Type'] = 'application/json';
        }

        return headers;
    }

    /**
     * Send a single email
     */
    async sendEmail(request: SendEmailRequest): Promise<SendEmailResponse> {
        const response = await fetch(`${this.baseUrl}/emails/send`, {
            method: 'POST',
            headers: this.getAuthHeaders(true),
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to send email' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }

    /**
     * Send bulk emails
     */
    async sendBulkEmails(request: SendBulkEmailRequest): Promise<SendBulkEmailResponse> {
        const response = await fetch(`${this.baseUrl}/emails/send-bulk`, {
            method: 'POST',
            headers: this.getAuthHeaders(true),
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to send bulk emails' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }

    /**
     * Get email statistics for a workspace
     */
    async getEmailStats(workspaceId: string): Promise<EmailStats> {
        const response = await fetch(`${this.baseUrl}/emails/stats/${workspaceId}`, {
            method: 'GET',
            headers: this.getAuthHeaders(true),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to fetch email stats' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }
}

export const emailService = new EmailService();
