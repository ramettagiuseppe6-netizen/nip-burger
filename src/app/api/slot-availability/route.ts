import { NextRequest } from 'next/server';
import { jsonNoStore } from '@/lib/api-helpers';
import { getSlotAvailability } from '@/lib/orders-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const storeId = String(req.nextUrl.searchParams.get('store_id') || '').trim();
  if (!storeId) {
    return jsonNoStore({ error: 'store_id richiesto' }, 400);
  }
  const res = await getSlotAvailability(storeId);
  return jsonNoStore(res, 200);
}
