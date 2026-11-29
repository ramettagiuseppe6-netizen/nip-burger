import { NextRequest } from 'next/server';
import { jsonNoStore } from '@/lib/api-helpers';
import { handleStripeWebhook } from '@/lib/orders-service';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const sig = req.headers.get('stripe-signature');
  const res = await handleStripeWebhook(rawBody, sig);
  return jsonNoStore(res, 'error' in res ? 400 : 200);
}
