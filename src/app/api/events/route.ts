import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { jsonNoStore } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) {
    return jsonNoStore({ error: 'Autenticazione staff richiesta' }, 401);
  }
  const storeId = user.role === 'superadmin'
    ? (req.nextUrl.searchParams.get('store_id') || 'all')
    : (user.storeId || 'unknown');
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(
        encoder.encode(
          `retry: 5000\nevent: connected\ndata: ${JSON.stringify({ ok: true, storeId })}\n\n`
        )
      );
      const timer = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': keepalive\n\n'));
        } catch {
          clearInterval(timer);
        }
      }, 15000);

      // End cleanly after 25s on serverless platforms; EventSource reconnects automatically
      const closeTimer = setTimeout(() => {
        clearInterval(timer);
        try {
          controller.close();
        } catch {
          // already closed
        }
      }, 25000);

      req.signal.addEventListener('abort', () => {
        clearInterval(timer);
        clearTimeout(closeTimer);
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
