import { Controller, Post, Req, Headers, RawBodyRequest, Logger, Inject } from '@nestjs/common';
import { Request } from 'express';
import { PaymentService } from './payment.service';
import Stripe from 'stripe';

@Controller('webhooks')
export class WebhookController {
    private readonly logger = new Logger('WebhookController');
    private readonly stripe: Stripe;

    constructor(
        @Inject(PaymentService) private readonly paymentService: PaymentService
    ) {
        this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
            apiVersion: '2026-01-28.clover',
        });
        this.logger.log('🏗️ WebhookController initialized');
    }

    /**
     * Receive Stripe webhook events
     * POST /api/v1/webhooks/stripe
     */
    @Post('stripe')
    async handleStripeWebhook(
        @Req() req: RawBodyRequest<Request>,
        @Headers('stripe-signature') signature: string,
    ) {
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        let event: Stripe.Event;

        if (webhookSecret) {
            // Production mode: verify webhook signature
            try {
                event = this.stripe.webhooks.constructEvent(
                    req.rawBody || req.body,
                    signature,
                    webhookSecret,
                );
            } catch (err: any) {
                this.logger.error(`Webhook signature verification failed: ${err.message}`);
                return { received: false, error: 'Invalid signature' };
            }
        } else if (process.env.NODE_ENV === 'development') {
            // Dev mode without webhook secret: parse body directly
            // WARNING: only for local testing, never in production
            this.logger.warn('No STRIPE_WEBHOOK_SECRET set - skipping signature verification (dev mode)');
            try {
                const body = req.rawBody ? JSON.parse(req.rawBody.toString()) : req.body;
                event = body as Stripe.Event;
            } catch (err: any) {
                this.logger.error(`Failed to parse webhook body: ${err.message}`);
                return { received: false, error: 'Invalid body' };
            }
        } else {
            // Production mode without secret: reject
            this.logger.error('STRIPE_WEBHOOK_SECRET not configured in production');
            return { received: false, error: 'Webhook secret not configured' };
        }

        // Process the event
        try {
            this.logger.log(`Processing webhook event: ${event.type}`);
            await this.paymentService.handleWebhookEvent(event);
            return { received: true };
        } catch (error: any) {
            this.logger.error(`Webhook processing error: ${error.message}`);
            return { received: false, error: 'Processing failed' };
        }
    }
}
