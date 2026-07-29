import { StripePlan } from '../config/stripe';

/**
 * Service for handling Stripe Checkout Session integration
 * Uses Stripe Checkout API for PCI compliance and dynamic URL configuration
 */
class StripePaymentService {
    private readonly API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

    /**
     * Redirect user to Stripe Checkout via Checkout Session API
     * @param plan - The subscription plan (PRO or ENTERPRISE)
     * @param workspaceId - Workspace ID to associate with the payment
     */
    async redirectToCheckout(plan: StripePlan, workspaceId: string): Promise<void> {
        try {
            // Build return URLs (put params BEFORE hash for best Stripe compatibility)
            const baseUrl = window.location.origin;
            const successUrl = `${baseUrl}/?payment=success&plan=${plan}&session_id={CHECKOUT_SESSION_ID}#/dashboard`;
            const cancelUrl = `${baseUrl}/?payment=cancelled#/dashboard`;

            console.log(`Creating Checkout Session for ${plan} plan (Workspace: ${workspaceId})`);

            // Get auth token
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Authentication required. Please log in.');
            }

            // Call backend to create Checkout Session
            const response = await fetch(`${this.API_URL}/api/v1/payment/create-checkout-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    workspaceId,
                    plan,
                    successUrl,
                    cancelUrl,
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({ message: 'Failed to create checkout session' }));
                throw new Error(error.message || 'Payment system error');
            }

            const { url } = await response.json();

            if (!url) {
                throw new Error('No checkout URL received');
            }

            console.log(`Redirecting to Stripe Checkout...`);

            // Redirect to Stripe hosted checkout page
            window.location.href = url;

        } catch (error) {
            console.error('Checkout error:', error);
            const message = error instanceof Error ? error.message : 'Payment system temporarily unavailable';
            alert(message);
        }
    }

    /**
     * Handle successful payment callback
     * @param sessionId - Stripe checkout session ID
     * @param plan - The subscription plan
     */
    handlePaymentSuccess(sessionId: string, plan: string): void {
        console.log(`✅ Payment success confirmed for plan: ${plan}`, { sessionId });

        // Show success notification
        this.showSuccessNotification(plan);

        // No need to redirect as the hook handles URL cleaning via hash update
    }

    /**
     * Handle payment cancellation
     */
    handlePaymentCancelled(): void {
        console.log('Payment cancelled by user');
        this.showCancelNotification();
    }

    /**
     * Show success notification to user
     */
    private showSuccessNotification(plan: string): void {
        const planName = plan.charAt(0).toUpperCase() + plan.slice(1).toLowerCase();

        // Simple alert - replace with your UI notification system
        const message = `Successfully subscribed to ${planName} plan! Your account will be upgraded shortly.`;
        alert(message);
    }

    /**
     * Show cancellation notification to user
     */
    private showCancelNotification(): void {
        const message = 'Payment cancelled. You can upgrade your plan anytime from the dashboard.';
        alert(message);
    }

    /**
     * Open Stripe Customer Portal for subscription management
     * Note: This requires backend endpoint to be working
     */
    async openCustomerPortal(workspaceId: string): Promise<void> {
        try {
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${this.API_URL}/api/v1/payment/create-portal-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ workspaceId }),
            });

            if (!response.ok) {
                throw new Error('Failed to create portal session');
            }

            const { url } = await response.json();
            window.location.href = url;
        } catch (error) {
            console.error('Error opening customer portal:', error);
            alert('Unable to open billing portal. Please try again later.');
        }
    }
}

// Export singleton instance
export const stripePaymentService = new StripePaymentService();
