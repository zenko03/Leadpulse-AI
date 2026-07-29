// Stripe Payment Links configuration
// Generated automatically via Stripe MCP
export const STRIPE_PAYMENT_LINKS = {
    PRO: 'https://buy.stripe.com/test_7sY14g4tw0xsgx20KBbfO00',
    ENTERPRISE: 'https://buy.stripe.com/test_3cIcMYbVY3JE0y4ctjbfO01',
} as const;

export type StripePlan = keyof typeof STRIPE_PAYMENT_LINKS;

// Success and cancel URLs
export const PAYMENT_URLS = {
    SUCCESS: `${window.location.origin}/#/dashboard?payment=success`,
    CANCEL: `${window.location.origin}/#/dashboard?payment=cancelled`,
} as const;
