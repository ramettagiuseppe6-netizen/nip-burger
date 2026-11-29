import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const storeId = req.nextUrl.searchParams.get('store_id') || 'all';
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
