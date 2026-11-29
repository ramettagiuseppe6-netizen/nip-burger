import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { getMenu, saveProduct } from '@/lib/catalog';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const storeId = req.nextUrl.searchParams.get('store_id');
  const menu = await getMenu(storeId);
  return jsonNoStore({ success: true, menu }, 200);
}

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user || user.role !== 'superadmin') {
    return jsonNoStore({ error: 'Richiesto ruolo Superadmin' }, 403);
  }
  const body = await parseJsonBody(req);
  const res = await saveProduct(body.product || body, body.prices);
  return jsonNoStore(res, 200);
}
