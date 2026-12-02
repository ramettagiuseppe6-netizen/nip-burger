import { NextRequest } from 'next/server';
import { authenticateRequest, getClientIp } from '@/lib/auth';
import { createContactMessage, getContactMessages } from '@/lib/catalog';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';
import { consumeRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user || user.role !== 'superadmin') {
    return jsonNoStore({ error: 'Richiesto ruolo Superadmin' }, 403);
  }
  const messages = await getContactMessages();
  return jsonNoStore({ success: true, messages }, 200);
}

export async function POST(req: NextRequest) {
  const rl = await consumeRateLimit(`contact:${getClientIp(req)}`, 6, 900, 300);
  if (!rl.allowed) {
    return jsonNoStore(
      { error: `Troppi messaggi inviati. Riprova tra ${rl.retryAfterSecs} secondi.` },
      429
    );
  }
  const body = await parseJsonBody(req);
  const res = await createContactMessage(body);
  return jsonNoStore(res, 'error' in res ? 400 : 201);
}
