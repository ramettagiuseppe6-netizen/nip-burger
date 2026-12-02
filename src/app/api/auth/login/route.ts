import { NextRequest, NextResponse } from 'next/server';
import { buildSessionCookie, getClientIp, loginUser } from '@/lib/auth';
import { jsonNoStore, parseJsonBody } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await parseJsonBody(req);
  const res = await loginUser(
    body.pin,
    getClientIp(req),
    body.loginTab,
    body.storeId
  );

  if ('error' in res) {
    const status = res.rateLimited ? 429 : 401;
    return jsonNoStore(res, status);
  }

  const { token, ...publicResult } = res;
  const response = NextResponse.json(publicResult, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
  if (token) {
    response.headers.append('Set-Cookie', buildSessionCookie(token, 604800));
  }
  return response;
}
