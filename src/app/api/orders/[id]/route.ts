import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { jsonNoStore } from '@/lib/api-helpers';
import { getOrderById } from '@/lib/orders-service';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const orderId = decodeURIComponent(context.params.id || '');
  const token = req.nextUrl.searchParams.get('token');
  const sessionId = req.nextUrl.searchParams.get('session_id');
  const user = await authenticateRequest(req);

  const res = await getOrderById(orderId, user, token, sessionId);
  if ('notFound' in res) {
    return jsonNoStore({ error: 'Ordine non trovato' }, 404);
  }
  if ('forbidden' in res) {
    return jsonNoStore({ error: res.error || 'Accesso negato' }, 403);
  }
  if ('unauthorized' in res) {
    return jsonNoStore({ error: res.error || 'Non autorizzato' }, 401);
  }
  return jsonNoStore({ success: true, order: res.order }, 200);
}
