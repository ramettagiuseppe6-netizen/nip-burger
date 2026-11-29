import { NextRequest } from 'next/server';
import { getInstagramFeed } from '@/lib/catalog';
import { jsonNoStore } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get('refresh') === 'true';
  const res = await getInstagramFeed(forceRefresh);
  return jsonNoStore(res, 200);
}
