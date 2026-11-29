import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';
import { refundOrder } from '@/lib/orders-service';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const user = await authenticateRequest(req);
  if (!user) {
    return jsonNoStore({ error: 'Autenticazione staff richiesta' }, 401);
  }
  const orderId = decodeURIComponent(context.params.id || '');
  const body = await parseJsonBody(req);

  const res = await refundOrder(orderId, body.amount, body.reason, user, null);
  const code =
    'notFound' in res ? 404 : 'forbidden' in res ? 403 : 'error' in res ? 400 : 200;
  return jsonNoStore(res, code);
}
