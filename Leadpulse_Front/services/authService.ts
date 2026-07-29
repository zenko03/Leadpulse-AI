const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:3001/api/v1';

export interface RegisterRequest {
    email: string;
    password: string;
    name?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface User {
    id: string;
    email: string;
    name: string | null;
    role: 'USER' | 'ADMIN';
}

export interface Workspace {
    id: string;
    name: string;
    plan?: 'FREE' | 'PRO' | 'ENTERPRISE';
}

export interface AuthResponse {
    user: User;
    tokens: AuthTokens;
    workspace?: Workspace;
}

export interface UserProfile {
    id: string;
    email: string;
    name: string | null;
    role: 'USER' | 'ADMIN';
    createdAt: string;
    workspace: Workspace | null;
}

class AuthService {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    /**
     * Register a new user
     */
    async register(data: RegisterRequest): Promise<AuthResponse> {
        const response = await fetch(`${this.baseUrl}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Registration failed' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        const authResponse: AuthResponse = await response.json();

        // Store tokens in localStorage
        this.setTokens(authResponse.tokens);

        // Store workspaceId if available
        if (authResponse.workspace?.id) {
            localStorage.setItem('workspaceId', authResponse.workspace.id);
        }

        return authResponse;
    }

    /**
     * Login user
     */
    async login(data: LoginRequest): Promise<AuthResponse> {
        const response = await fetch(`${this.baseUrl}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Invalid credentials' }));
            throw new Error(error.message || 'Login failed');
        }

        const authResponse: AuthResponse = await response.json();

        // Store tokens in localStorage
        this.setTokens(authResponse.tokens);

        // Store workspaceId if available
        if (authResponse.workspace?.id) {
            localStorage.setItem('workspaceId', authResponse.workspace.id);
        }

        return authResponse;
    }

    /**
     * Refresh access token
     */
    async refreshToken(): Promise<AuthTokens> {
        const refreshToken = this.getRefreshToken();
        if (!refreshToken) {
            throw new Error('No refresh token available');
        }

        const response = await fetch(`${this.baseUrl}/auth/refresh`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refreshToken }),
        });

        if (!response.ok) {
            // Clear tokens if refresh fails
            this.clearTokens();
            throw new Error('Session expired. Please login again.');
        }

        const tokens: AuthTokens = await response.json();
        this.setTokens(tokens);

        return tokens;
    }

    /**
     * Get current user profile
     */
    async getProfile(): Promise<UserProfile> {
        const response = await this.authenticatedFetch(`${this.baseUrl}/auth/me`);
        return response.json();
    }

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        try {
            await this.authenticatedFetch(`${this.baseUrl}/auth/logout`, {
                method: 'POST',
            });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.clearTokens();
        }
    }

    /**
     * Make authenticated fetch request with automatic token refresh
     */
    async authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
        const accessToken = this.getAccessToken();

        if (!accessToken) {
            throw new Error('Not authenticated');
        }

        const headers = {
            ...options.headers,
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        };

        let response = await fetch(url, { ...options, headers });

        // If 401, try to refresh token and retry
        if (response.status === 401) {
            try {
                await this.refreshToken();
                const newAccessToken = this.getAccessToken();

                if (newAccessToken) {
                    headers['Authorization'] = `Bearer ${newAccessToken}`;
                    response = await fetch(url, { ...options, headers });
                }
            } catch (error) {
                this.clearTokens();
                throw new Error('Session expired. Please login again.');
            }
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Request failed' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response;
    }

    /**
     * Store tokens in localStorage
     */
    private setTokens(tokens: AuthTokens): void {
        localStorage.setItem('accessToken', tokens.accessToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
    }

    /**
     * Get access token from localStorage
     */
    getAccessToken(): string | null {
        return localStorage.getItem('accessToken');
    }

    /**
     * Get refresh token from localStorage
     */
    private getRefreshToken(): string | null {
        return localStorage.getItem('refreshToken');
    }

    /**
     * Clear tokens from localStorage
     */
    clearTokens(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('workspaceId');
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        return !!this.getAccessToken();
    }
}

export const authService = new AuthService();
