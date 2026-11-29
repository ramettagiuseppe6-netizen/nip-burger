import { getStores } from '@/lib/catalog';
import { jsonNoStore } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stores = await getStores();
  return jsonNoStore({ success: true, stores }, 200);
}
