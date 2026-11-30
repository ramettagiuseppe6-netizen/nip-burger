import { ensureDbReady, getStorageMode } from '@/lib/db';
import { jsonNoStore } from '@/lib/api-helpers';
import { isEmailConfigured } from '@/lib/email';
import { getStripeClient } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const mode = await ensureDbReady();
    return jsonNoStore({
      ok: true,
      storageMode: mode,
      postgresConfigured: getStorageMode() === 'postgres',
      stripeEnabled: Boolean(getStripeClient()),
      emailConfigured: isEmailConfigured(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return jsonNoStore(
      {
        ok: false,
        storageMode: getStorageMode(),
        error: err instanceof Error ? err.message : 'Database connection error',
      },
      500
    );
  }
}
