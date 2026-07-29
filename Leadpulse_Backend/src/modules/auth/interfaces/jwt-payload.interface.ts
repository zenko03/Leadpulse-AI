export interface JwtPayload {
    sub: string; // User ID
    email: string;
    workspaceId?: string;
    role: 'USER' | 'ADMIN';
    iat?: number; // Issued at
    exp?: number; // Expiration
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface AuthResponse {
    user: {
        id: string;
        email: string;
        name: string | null;
        role: 'USER' | 'ADMIN';
    };
    tokens: AuthTokens;
    workspace?: {
        id: string;
        name: string;
    };
}
