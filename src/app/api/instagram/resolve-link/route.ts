import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { resolveInstagramPostUrl } from '@/lib/catalog';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user || user.role !== 'superadmin') {
    return jsonNoStore({ error: 'Richiesto ruolo Superadmin' }, 403);
  }
  const body = await parseJsonBody(req);
  const res = await resolveInstagramPostUrl(String(body.url || ''));
  return jsonNoStore(res, 'error' in res ? 400 : 200);
}
