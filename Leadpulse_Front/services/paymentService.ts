// Helper to make authenticated fetch calls
const authFetch = (url: string, options: RequestInit = {}): Promise<Response> => {
    const token = localStorage.getItem('accessToken');
    return fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
    });
};

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface CheckoutSessionResponse {
    sessionId: string;
    url: string;
}

export interface PortalSessionResponse {
    url: string;
}

export const paymentService = {
    /**
     * Créer une session Stripe Checkout pour upgrader vers un plan payant
     */
    async createCheckoutSession(workspaceId: string, plan: 'PRO' | 'ENTERPRISE'): Promise<CheckoutSessionResponse> {
        const response = await authFetch(`${API_BASE_URL}/api/v1/payment/create-checkout-session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                workspaceId,
                plan,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to create checkout session');
        }

        return response.json();
    },

    /**
     * Créer une session Stripe Customer Portal pour gérer l'abonnement
     * (annulation, changement de carte, factures)
     */
    async createPortalSession(workspaceId: string): Promise<PortalSessionResponse> {
        const response = await authFetch(`${API_BASE_URL}/api/v1/payment/create-portal-session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                workspaceId,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to create portal session');
        }

        return response.json();
    },

    /**
     * Rediriger vers Stripe Checkout pour un upgrade
     */
    async redirectToCheckout(workspaceId: string, plan: 'PRO' | 'ENTERPRISE'): Promise<void> {
        try {
            const { url } = await this.createCheckoutSession(workspaceId, plan);
            window.location.href = url;
        } catch (error: any) {
            console.error('Failed to redirect to checkout:', error);
            throw error;
        }
    },

    /**
     * Rediriger vers Stripe Customer Portal
     */
    async redirectToPortal(workspaceId: string): Promise<void> {
        try {
            const { url } = await this.createPortalSession(workspaceId);
            window.location.href = url;
        } catch (error: any) {
            console.error('Failed to redirect to portal:', error);
            throw error;
        }
    },
};
