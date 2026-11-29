import { NextRequest } from 'next/server';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';
import { getStripeClient } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await parseJsonBody(req);
  const amount = Number(body.amount || 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    return jsonNoStore({ error: 'Importo non valido' }, 400);
  }
  if (!getStripeClient()) {
    return jsonNoStore({ error: 'Stripe non configurato' }, 400);
  }
  return jsonNoStore({
    success: true,
    mode: 'checkout_session_required',
    amount,
    currency: 'eur',
  });
}
