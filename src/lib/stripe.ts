import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
if (!stripeSecretKey && process.env.NODE_ENV === 'production') {
  throw new Error('STRIPE_SECRET_KEY must be configured in production');
}

export const stripe = new Stripe(stripeSecretKey || 'sk_test_unconfigured', {
  apiVersion: '2024-06-20',
  typescript: true,
});
