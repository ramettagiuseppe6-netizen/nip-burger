import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { createContactMessage, getContactMessages } from '@/lib/catalog';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';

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
  const body = await parseJsonBody(req);
  const res = await createContactMessage(body);
  return jsonNoStore(res, 'error' in res ? 400 : 201);
}
