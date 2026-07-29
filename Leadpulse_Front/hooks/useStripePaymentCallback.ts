import { useEffect } from 'react';
import { stripePaymentService } from '../services/stripePaymentService';

/**
 * Custom hook to handle Stripe payment callbacks
 * Automatically detects payment success/cancellation from URL parameters
 * 
 * Usage: Add this hook to your Dashboard component
 * Example: useStripePaymentCallback();
 */
export const useStripePaymentCallback = () => {
    useEffect(() => {
        // Parse parameters from both search (standard) and hash (fallback)
        const params = new URLSearchParams(window.location.search);

        // Also check hash if search is empty (for backward compatibility)
        if (!params.has('payment') && window.location.hash.includes('?')) {
            const hashQuery = window.location.hash.split('?')[1];
            new URLSearchParams(hashQuery).forEach((value, key) => params.set(key, value));
        }

        const paymentStatus = params.get('payment');
        const sessionId = params.get('session_id');
        const plan = params.get('plan');

        if (paymentStatus === 'success' && sessionId) {
            stripePaymentService.handlePaymentSuccess(sessionId, plan || 'unknown');

            // Clean URL: Remove search params and stay on dashboard
            const cleanUrl = window.location.origin + window.location.pathname + '#dashboard';
            window.history.replaceState({}, '', cleanUrl);
        }

        else if (paymentStatus === 'cancelled') {
            stripePaymentService.handlePaymentCancelled();

            // Clean URL: Remove search params and stay on dashboard
            const cleanUrl = window.location.origin + window.location.pathname + '#dashboard';
            window.history.replaceState({}, '', cleanUrl);
        }
    }, []); // Run only on mount
};
