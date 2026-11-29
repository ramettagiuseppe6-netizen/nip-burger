import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';
import { createOrder, getOrders, updateOrderStatus } from '@/lib/orders-service';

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
  const body = await parseJsonBody(req);
  const proto = req.headers.get('x-forwarded-proto') || 'http';
  const host = req.headers.get('host');
  const originBaseUrl = host ? `${proto}://${host}` : undefined;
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
