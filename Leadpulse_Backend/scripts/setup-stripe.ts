import Stripe from 'stripe';
import * as dotenv from 'dotenv';
dotenv.config();

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

if (!STRIPE_SECRET_KEY) {
    console.error('STRIPE_SECRET_KEY is missing in .env');
    process.exit(1);
}

console.log(`Using Stripe key: ${STRIPE_SECRET_KEY.substring(0, 20)}...`);

const stripe = new Stripe(STRIPE_SECRET_KEY);

async function setup() {
    try {
        // Create Pro product
        console.log('Creating Pro product...');
        const proProduct = await stripe.products.create({
            name: 'LeadPulse AI - Pro Plan',
            description: '500 scrapes/month, 1000 emails/month, 3 workspaces, advanced AI, priority support',
        });
        console.log(`Pro Product ID: ${proProduct.id}`);

        // Create Pro price
        const proPrice = await stripe.prices.create({
            product: proProduct.id,
            unit_amount: 4900,
            currency: 'usd',
            recurring: { interval: 'month' },
        });
        console.log(`Pro Price ID: ${proPrice.id}`);

        // Create Enterprise product
        console.log('Creating Enterprise product...');
        const enterpriseProduct = await stripe.products.create({
            name: 'LeadPulse AI - Enterprise Plan',
            description: 'Unlimited scrapes, unlimited emails, unlimited workspaces, custom AI, API access',
        });
        console.log(`Enterprise Product ID: ${enterpriseProduct.id}`);

        // Create Enterprise price
        const enterprisePrice = await stripe.prices.create({
            product: enterpriseProduct.id,
            unit_amount: 19900,
            currency: 'usd',
            recurring: { interval: 'month' },
        });
        console.log(`Enterprise Price ID: ${enterprisePrice.id}`);

        console.log('\n========================================');
        console.log('Add these to your .env file:');
        console.log('========================================');
        console.log(`STRIPE_PRO_PRICE_ID=${proPrice.id}`);
        console.log(`STRIPE_ENTERPRISE_PRICE_ID=${enterprisePrice.id}`);
        console.log('========================================\n');

    } catch (error: any) {
        console.error('Failed:', error.message);
        process.exit(1);
    }
}

setup();
