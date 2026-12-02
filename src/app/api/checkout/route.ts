import { jsonNoStore } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

// Legacy unauthenticated checkout endpoint disabled: all orders must go through /api/orders
// where catalog prices, store schedules, inventory, and delivery zones are verified server-side.
export async function POST() {
  return jsonNoStore(
    { error: 'Endpoint disabilitato per sicurezza. Usa POST /api/orders.' },
    410
  );
}
