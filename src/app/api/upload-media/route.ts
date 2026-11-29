import { NextRequest } from 'next/server';
import path from 'path';
import { authenticateRequest } from '@/lib/auth';
import { isValidMediaBytes, jsonNoStore, persistUploadedMedia } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

const ALLOWED_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'webm', 'mov', 'm4v', 'ogv']);

function extFromContentType(ctype: string): string {
  const c = ctype.toLowerCase();
  if (c.includes('video/mp4')) return 'mp4';
  if (c.includes('video/webm')) return 'webm';
  if (c.includes('video/quicktime')) return 'mov';
  if (c.includes('video/x-m4v')) return 'm4v';
  if (c.includes('video/ogg')) return 'ogv';
  if (c.includes('image/jpeg')) return 'jpg';
  if (c.includes('image/png')) return 'png';
  if (c.includes('image/webp')) return 'webp';
  if (c.includes('image/gif')) return 'gif';
  return '';
}

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user || user.role !== 'superadmin') {
    return jsonNoStore({ error: 'Richiesto ruolo Superadmin' }, 403);
  }

  const qname = req.nextUrl.searchParams.get('filename') || '';
  const extFromName = path.extname(qname).toLowerCase().replace(/^\./, '');
  const extFromType = extFromContentType(req.headers.get('content-type') || '');
  const ext = extFromType || extFromName;

  const arrBuf = await req.arrayBuffer();
  const bytes = Buffer.from(arrBuf);

  if (bytes.length === 0 || !ALLOWED_EXTS.has(ext) || !isValidMediaBytes(ext, bytes)) {
    return jsonNoStore(
      {
        error:
          'File vuoto, firma binaria non valida o formato non supportato (MP4, WEBM, MOV, JPG, PNG, WEBP, GIF)',
      },
      400
    );
  }

  const isVid = ['mp4', 'webm', 'mov', 'm4v', 'ogv'].includes(ext);
  const res = await persistUploadedMedia(ext, isVid ? 'VIDEO' : 'IMAGE', bytes);
  return jsonNoStore(res, 'error' in res ? 400 : 200);
}
