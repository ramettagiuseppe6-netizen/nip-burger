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
  const orderId = decodeURIComponent(context.params.id || '');
  const body = await parseJsonBody(req);
  const token = String(body.trackingToken || req.nextUrl.searchParams.get('token') || '').trim() || null;

  const res = await refundOrder(orderId, null, body.reason, user, token);
  const code =
    'notFound' in res
      ? 404
      : 'forbidden' in res
      ? 403
      : 'unauthorized' in res
      ? 401
      : 'error' in res
      ? 400
      : 200;
  return jsonNoStore(res, code);
}
