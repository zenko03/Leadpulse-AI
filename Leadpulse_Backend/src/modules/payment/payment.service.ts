import { Injectable, Logger, Inject, Optional } from '@nestjs/common';
import Stripe from 'stripe';
import { QuotaService } from '../quota/quota.service';
import { prisma } from '../../config/database.config';
import { Plan } from '@prisma/client';

@Injectable()
export class PaymentService {
    private readonly logger = new Logger('PaymentService');
    private readonly stripe: Stripe;

    // Mapping des plans vers les price IDs Stripe
    private readonly STRIPE_PRICE_IDS: Record<Exclude<Plan, 'FREE'>, string> = {
        PRO: process.env.STRIPE_PRO_PRICE_ID || '',
        ENTERPRISE: process.env.STRIPE_ENTERPRISE_PRICE_ID || '',
    };

    constructor(
        @Optional() @Inject(QuotaService) private readonly quotaService: QuotaService,
    ) {
        this.logger.log('PaymentService constructor called');

        if (!quotaService) {
            this.logger.warn('QuotaService not injected - plan upgrades will use direct DB update');
        }

        const stripeKey = process.env.STRIPE_SECRET_KEY;
        if (!stripeKey) {
            this.logger.error('❌ STRIPE_SECRET_KEY not found in environment variables');
            throw new Error('STRIPE_SECRET_KEY is required');
        }

        this.logger.log(`🔑 Stripe key found: ${stripeKey.substring(0, 20)}...`);

        try {
            this.stripe = new Stripe(stripeKey, {
                apiVersion: '2026-01-28.clover',
            });
            this.logger.log('✅ PaymentService initialized with Stripe API');
        } catch (error: any) {
            this.logger.error(`❌ Failed to initialize Stripe: ${error.message}`);
            throw error;
        }
    }

    /**
     * Créer une session Stripe Checkout pour un abonnement
     */
    async createCheckoutSession(dto: {
        workspaceId: string;
        plan: 'PRO' | 'ENTERPRISE';
        successUrl: string;
        cancelUrl: string;
    }): Promise<{ sessionId: string; url: string }> {
        try {
            const workspace = await prisma.workspace.findUnique({
                where: { id: dto.workspaceId },
                include: {
                    members: {
                        where: { role: 'OWNER' },
                        include: { user: true }
                    }
                },
            });

            if (!workspace) {
                throw new Error('Workspace not found');
            }

            // Vérifier si le workspace a déjà un customer Stripe
            let customerId = workspace.stripeCustomerId;

            if (!customerId) {
                // Créer un nouveau customer Stripe
                const owner = workspace.members[0]?.user;
                if (!owner) {
                    throw new Error('Workspace owner not found');
                }

                const customer = await this.stripe.customers.create({
                    email: owner.email,
                    metadata: {
                        workspaceId: workspace.id,
                        userId: owner.id,
                    },
                });
                customerId = customer.id;

                // Sauvegarder dans la DB
                await prisma.workspace.update({
                    where: { id: workspace.id },
                    data: { stripeCustomerId: customerId },
                });
            }

            const priceId = this.STRIPE_PRICE_IDS[dto.plan];
            if (!priceId) {
                throw new Error(`Price ID not configured for plan: ${dto.plan}`);
            }

            // Créer la session Checkout
            const session = await this.stripe.checkout.sessions.create({
                customer: customerId,
                mode: 'subscription',
                payment_method_types: ['card'],
                line_items: [
                    {
                        price: priceId,
                        quantity: 1,
                    },
                ],
                success_url: `${dto.successUrl}?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: dto.cancelUrl,
                metadata: {
                    workspaceId: workspace.id,
                    plan: dto.plan,
                },
                // Ajouter une période d'essai de 14 jours pour Pro
                subscription_data: dto.plan === 'PRO' ? {
                    trial_period_days: 14,
                    metadata: {
                        workspaceId: workspace.id,
                    },
                } : {
                    metadata: {
                        workspaceId: workspace.id,
                    },
                },
            });

            this.logger.log(`✅ Checkout session created: ${session.id} for workspace ${workspace.id}`);

            return {
                sessionId: session.id,
                url: session.url!,
            };
        } catch (error: any) {
            this.logger.error(`Failed to create checkout session: ${error.message}`);
            throw error;
        }
    }

    /**
     * Créer une session Customer Portal pour gérer l'abonnement
     */
    async createPortalSession(dto: {
        workspaceId: string;
        returnUrl: string;
    }): Promise<{ url: string }> {
        try {
            const workspace = await prisma.workspace.findUnique({
                where: { id: dto.workspaceId },
            });

            if (!workspace || !workspace.stripeCustomerId) {
                throw new Error('No Stripe customer found for this workspace');
            }

            const session = await this.stripe.billingPortal.sessions.create({
                customer: workspace.stripeCustomerId,
                return_url: dto.returnUrl,
            });

            return { url: session.url };
        } catch (error: any) {
            this.logger.error(`Failed to create portal session: ${error.message}`);
            throw error;
        }
    }

    /**
     * Gérer les événements Stripe Webhook
     */
    async handleWebhookEvent(event: Stripe.Event): Promise<void> {
        this.logger.log(`📩 Received Stripe webhook: ${event.type}`);

        try {
            switch (event.type) {
                case 'checkout.session.completed':
                    await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
                    break;

                case 'customer.subscription.updated':
                    await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
                    break;

                case 'customer.subscription.deleted':
                    await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
                    break;

                case 'invoice.payment_succeeded':
                    await this.handlePaymentSucceeded(event.data.object as Stripe.Invoice);
                    break;

                case 'invoice.payment_failed':
                    await this.handlePaymentFailed(event.data.object as Stripe.Invoice);
                    break;

                default:
                    this.logger.log(`Unhandled event type: ${event.type}`);
            }
        } catch (error: any) {
            this.logger.error(`Webhook handler error: ${error.message}`);
            throw error;
        }
    }

    private async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
        let workspaceId = session.metadata?.workspaceId || session.client_reference_id;
        let plan = session.metadata?.plan as Plan;

        // Fallback: get plan from line_items if not in metadata
        if (!plan) {
            try {
                const lineItems = await this.stripe.checkout.sessions.listLineItems(session.id);
                const priceId = lineItems.data[0]?.price?.id;
                if (priceId) {
                    plan = this.getPlanFromPriceId(priceId) as Plan;
                }
            } catch (error) {
                this.logger.error(`Failed to retrieve line items for session ${session.id}`);
            }
        }

        if (!workspaceId || !plan) {
            this.logger.error(`Missing data in checkout session: workspaceId=${workspaceId}, plan=${plan}`);
            return;
        }

        // Update workspace plan
        if (this.quotaService) {
            // Use QuotaService to update plan + limits
            await this.quotaService.upgradePlan(workspaceId, plan);
        } else {
            // Fallback: direct DB update if QuotaService is not available
            this.logger.warn('QuotaService unavailable, updating plan directly in DB');
            const planLimits: Record<string, { scrapes: number; emails: number }> = {
                FREE: { scrapes: 50, emails: 100 },
                PRO: { scrapes: 500, emails: 1000 },
                ENTERPRISE: { scrapes: -1, emails: -1 },
            };
            const limits = planLimits[plan] || planLimits.FREE;
            await prisma.$executeRaw`
                UPDATE workspaces 
                SET plan = ${plan}::"Plan",
                    "scrapesLimit" = ${limits.scrapes},
                    "emailsLimit" = ${limits.emails}
                WHERE id = ${workspaceId}
            `;
        }

        // Save stripe subscription ID
        const subscriptionId = session.subscription as string;
        if (subscriptionId) {
            await prisma.workspace.update({
                where: { id: workspaceId },
                data: { stripeSubscriptionId: subscriptionId },
            });
        }

        this.logger.log(`Workspace ${workspaceId} upgraded to ${plan}`);
    }

    private async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
        const workspaceId = subscription.metadata?.workspaceId;

        if (!workspaceId) {
            this.logger.error('Missing workspaceId in subscription metadata');
            return;
        }

        // Get plan from price ID
        const priceId = subscription.items.data[0]?.price.id;
        const plan = this.getPlanFromPriceId(priceId);

        if (!plan) {
            this.logger.error(`Could not determine plan from priceId: ${priceId}`);
            return;
        }

        if (this.quotaService) {
            await this.quotaService.upgradePlan(workspaceId, plan);
        } else {
            // Fallback direct DB
            const planLimits: Record<string, { scrapes: number; emails: number }> = {
                FREE: { scrapes: 50, emails: 100 },
                PRO: { scrapes: 500, emails: 1000 },
                ENTERPRISE: { scrapes: -1, emails: -1 },
            };
            const limits = planLimits[plan] || planLimits.FREE;
            await prisma.$executeRaw`
                UPDATE workspaces 
                SET plan = ${plan}::"Plan",
                    "scrapesLimit" = ${limits.scrapes},
                    "emailsLimit" = ${limits.emails}
                WHERE id = ${workspaceId}
            `;
        }

        this.logger.log(`Subscription updated for workspace ${workspaceId} to ${plan}`);
    }

    private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
        const workspaceId = subscription.metadata?.workspaceId;

        if (!workspaceId) {
            this.logger.error('Missing workspaceId in subscription metadata');
            return;
        }

        // Downgrade to FREE
        if (this.quotaService) {
            await this.quotaService.upgradePlan(workspaceId, 'FREE');
        } else {
            // Fallback direct DB
            await prisma.$executeRaw`
                UPDATE workspaces 
                SET plan = 'FREE'::"Plan",
                    "scrapesLimit" = 50,
                    "emailsLimit" = 100
                WHERE id = ${workspaceId}
            `;
        }

        // Remove subscription ID
        await prisma.workspace.update({
            where: { id: workspaceId },
            data: { stripeSubscriptionId: null },
        });

        this.logger.log(`Subscription cancelled for workspace ${workspaceId}, downgraded to FREE`);
    }

    private async handlePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
        this.logger.log(`✅ Payment succeeded for invoice ${invoice.id}`);
        // Optionnel : Envoyer un email de confirmation
    }

    private async handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
        this.logger.error(`❌ Payment failed for invoice ${invoice.id}`);
        // Optionnel : Notifier l'utilisateur
    }

    private getPlanFromPriceId(priceId: string): Plan | null {
        const entries = Object.entries(this.STRIPE_PRICE_IDS) as [Exclude<Plan, 'FREE'>, string][];
        for (const [plan, id] of entries) {
            if (id === priceId) return plan;
        }
        return null;
    }

    /**
     * Utilitaire pour créer les produits et prix dans Stripe (à exécuter une seule fois)
     */
    async setupStripeProducts(): Promise<void> {
        try {
            // Créer le produit Pro
            const proProduct = await this.stripe.products.create({
                name: 'LeadPulse AI - Pro Plan',
                description: 'Professional plan with 500 scrapes/month, 1,000 emails/month, 3 workspaces, advanced AI personalization, and priority support',
            });

            const proPrice = await this.stripe.prices.create({
                product: proProduct.id,
                unit_amount: 4900, // $49.00
                currency: 'usd',
                recurring: {
                    interval: 'month',
                },
            });

            // Créer le produit Enterprise
            const enterpriseProduct = await this.stripe.products.create({
                name: 'LeadPulse AI - Enterprise Plan',
                description: 'Enterprise plan with unlimited scrapes, unlimited emails, unlimited workspaces, custom AI models, dedicated success manager, and API access',
            });

            const enterprisePrice = await this.stripe.prices.create({
                product: enterpriseProduct.id,
                unit_amount: 19900, // $199.00
                currency: 'usd',
                recurring: {
                    interval: 'month',
                },
            });

            this.logger.log('✅ Stripe products and prices created successfully!');
            this.logger.log(`Pro Price ID: ${proPrice.id}`);
            this.logger.log(`Enterprise Price ID: ${enterprisePrice.id}`);
            this.logger.log('⚠️  Add these to your .env file:');
            this.logger.log(`STRIPE_PRO_PRICE_ID=${proPrice.id}`);
            this.logger.log(`STRIPE_ENTERPRISE_PRICE_ID=${enterprisePrice.id}`);

        } catch (error: any) {
            this.logger.error(`Failed to setup Stripe products: ${error.message}`);
            throw error;
        }
    }
}
