import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { setStoreAvailability } from '@/lib/catalog';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';
import { normalizeStoreId } from '@/lib/store-schedules';

export const dynamic = 'force-dynamic';

async function handleAvailability(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const user = await authenticateRequest(req);
  if (!user) {
    return jsonNoStore({ error: 'Autenticazione staff richiesta' }, 401);
  }

  const storeId = normalizeStoreId(context.params.id);
  const userStore = normalizeStoreId(user.storeId);
  if (user.role !== 'superadmin' && userStore && userStore !== storeId) {
    return jsonNoStore({ error: 'Non autorizzato per questa sede' }, 403);
  }

  const body = await parseJsonBody(req);
  const res = await setStoreAvailability(storeId, body.productId, Boolean(body.isAvailable));
  return jsonNoStore(res, 200);
}

export async function PATCH(req: NextRequest, context: { params: { id: string } }) {
  return handleAvailability(req, context);
}

export async function POST(req: NextRequest, context: { params: { id: string } }) {
  return handleAvailability(req, context);
}
