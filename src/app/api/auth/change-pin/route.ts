import { NextRequest } from 'next/server';
import { authenticateRequest, changeUserPin } from '@/lib/auth';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) {
    return jsonNoStore({ error: 'Non autorizzato' }, 401);
  }
  const body = await parseJsonBody(req);
  const res = await changeUserPin(user, body.targetUserId, body.newPin);
  return jsonNoStore(res, 'error' in res ? 400 : 200);
}
