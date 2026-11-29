import { NextRequest, NextResponse } from 'next/server';
import { buildSessionCookie, extractAuthToken, logoutToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

async function handleLogout(req: NextRequest) {
  const token = extractAuthToken(req);
  await logoutToken(token);
  const response = NextResponse.json(
    { success: true },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
  response.headers.append('Set-Cookie', buildSessionCookie('', 0));
  return response;
}

export async function POST(req: NextRequest) {
  return handleLogout(req);
}

export async function GET(req: NextRequest) {
  return handleLogout(req);
}
