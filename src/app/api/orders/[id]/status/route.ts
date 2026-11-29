import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';
import { updateOrderStatus } from '@/lib/orders-service';

export const dynamic = 'force-dynamic';

async function handleStatusUpdate(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const user = await authenticateRequest(req);
  if (!user) {
    return jsonNoStore({ error: 'Autenticazione staff richiesta' }, 401);
  }
  const orderId = decodeURIComponent(context.params.id || '');
  const body = await parseJsonBody(req);
  const newStatus = String(body.status || req.nextUrl.searchParams.get('status') || '');
  const res = await updateOrderStatus(orderId, newStatus, user);
  const code = 'notFound' in res ? 404 : 'forbidden' in res ? 403 : 'error' in res ? 400 : 200;
  return jsonNoStore(res, code);
}

export async function PATCH(req: NextRequest, context: { params: { id: string } }) {
  return handleStatusUpdate(req, context);
}

export async function POST(req: NextRequest, context: { params: { id: string } }) {
  return handleStatusUpdate(req, context);
}
