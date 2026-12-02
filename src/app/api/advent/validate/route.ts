import { NextRequest } from 'next/server';
import { getClientIp } from '@/lib/auth';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';
import { getServerAdventTimeSnapshot } from '@/lib/advent';
import { validateAdventPromoServer } from '@/lib/orders-service';
import { consumeRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = await consumeRateLimit(`advent:validate:${ip}`, 40, 60, 30);
  if (!rl.allowed) {
    return jsonNoStore(
      { error: `Troppe richieste. Riprova tra ${rl.retryAfterSecs} secondi.` },
      429
    );
  }

  const body = await parseJsonBody(req);
  const result = await validateAdventPromoServer(body);
  return jsonNoStore(
    {
      ...result,
      serverTime: getServerAdventTimeSnapshot(),
    },
    200
  );
}
