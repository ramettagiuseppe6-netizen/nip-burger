import { NextRequest } from 'next/server';
import { authenticateRequest, getClientIp } from '@/lib/auth';
import { jsonNoStore, parseJsonBody, resolveSafeOriginBaseUrl } from '@/lib/api-helpers';
import { createOrder, getOrders, updateOrderStatus } from '@/lib/orders-service';
import { consumeRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) {
    return jsonNoStore({ error: 'Autenticazione staff richiesta per leggere gli ordini' }, 401);
  }
  const storeId = req.nextUrl.searchParams.get('store_id');
  const limitParam = req.nextUrl.searchParams.get('limit');
  const limit = limitParam ? Number.parseInt(limitParam, 10) : 50;
  const orders = await getOrders(storeId, limit, user);
  return jsonNoStore({ success: true, orders }, 200);
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rl = await consumeRateLimit(`orders:create:${clientIp}`, 15, 600, 300);
  if (!rl.allowed) {
    return jsonNoStore(
      { error: `Troppe richieste in breve tempo. Riprova tra ${rl.retryAfterSecs} secondi.` },
      429
    );
  }
  const body = await parseJsonBody(req);
  const originBaseUrl = resolveSafeOriginBaseUrl(req);
  const res = await createOrder(body, originBaseUrl);
  return jsonNoStore(res, 'error' in res ? 400 : 201);
}

export async function PATCH(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) {
    return jsonNoStore({ error: 'Autenticazione staff richiesta' }, 401);
  }
  const body = await parseJsonBody(req);
  const orderId = String(body.id || body.orderId || '').trim();
  const status = String(body.status || '').trim();
  if (!orderId || !status) {
    return jsonNoStore({ error: 'ID ordine e stato richiesti' }, 400);
  }
  const res = await updateOrderStatus(orderId, status, user);
  const code = 'notFound' in res ? 404 : 'forbidden' in res ? 403 : 'error' in res ? 400 : 200;
  return jsonNoStore(res, code);
}
