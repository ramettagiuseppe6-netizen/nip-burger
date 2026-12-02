import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { getPublicSiteConfig, updateSiteConfig } from '@/lib/catalog';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req).catch(() => null);
  const isAdmin = Boolean(user && user.role === 'superadmin');
  const config = await getPublicSiteConfig(isAdmin);
  return jsonNoStore({ success: true, config }, 200);
}

async function handleSaveConfig(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user || user.role !== 'superadmin') {
    return jsonNoStore({ error: 'Richiesto ruolo Superadmin' }, 403);
  }
  const body = await parseJsonBody(req);
  const res = await updateSiteConfig(body);
  return jsonNoStore(res, 'error' in res ? 400 : 200);
}

export async function POST(req: NextRequest) {
  return handleSaveConfig(req);
}

export async function PUT(req: NextRequest) {
  return handleSaveConfig(req);
}
