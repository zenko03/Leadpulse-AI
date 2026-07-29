import { Controller, Post, Body, Get, Req, UseGuards, Inject } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';

@Controller('payment')
export class PaymentController {
    constructor(
        @Inject(PaymentService) private readonly paymentService: PaymentService,
    ) {
        console.log('🏗️ PaymentController initialized');
        console.log('   - PaymentService:', !!this.paymentService);
    }

    /**
     * Create a Stripe checkout session
     * POST /api/v1/payment/create-checkout-session
     */
    @Post('create-checkout-session')
    @UseGuards(JwtAuthGuard)
    async createCheckoutSession(
        @Body() body: {
            workspaceId: string;
            plan: 'PRO' | 'ENTERPRISE';
            successUrl?: string;
            cancelUrl?: string;
        },
        @Req() req: Request,
    ) {
        const origin = req.get('origin') || 'http://localhost:5173';

        // Use provided URLs or default ones
        const successUrl = body.successUrl || `${origin}/#/dashboard?payment=success`;
        const cancelUrl = body.cancelUrl || `${origin}/#/dashboard?payment=cancelled`;

        const session = await this.paymentService.createCheckoutSession({
            workspaceId: body.workspaceId,
            plan: body.plan,
            successUrl,
            cancelUrl,
        });

        return session;
    }

    /**
     * Créer une session Customer Portal pour gérer l'abonnement
     * POST /api/v1/payment/create-portal-session
     */
    @Post('create-portal-session')
    @UseGuards(JwtAuthGuard)
    async createPortalSession(
        @Body() body: { workspaceId: string },
        @Req() req: Request,
    ) {
        const origin = req.get('origin') || 'http://localhost:5173';

        const session = await this.paymentService.createPortalSession({
            workspaceId: body.workspaceId,
            returnUrl: `${origin}/#/dashboard`,
        });

        return session;
    }

    /**
     * Endpoint pour setup initial des produits Stripe (à exécuter une seule fois)
     * GET /api/v1/payment/setup-products
     */
    @Get('setup-products')
    async setupProducts() {
        await this.paymentService.setupStripeProducts();
        return { message: 'Stripe products created successfully! Check logs for Price IDs.' };
    }
}
