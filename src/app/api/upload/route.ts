import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import {
  isValidMediaBytes,
  jsonNoStore,
  parseJsonBody,
  persistUploadedMedia,
} from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

const ALLOWED_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'webm', 'mov', 'm4v', 'ogv']);

function mapSubtypeToExt(subtype: string): string {
  const s = subtype.toLowerCase();
  if (s === 'jpeg') return 'jpg';
  if (s === 'quicktime') return 'mov';
  if (s === 'x-m4v') return 'm4v';
  if (s === 'ogg') return 'ogv';
  return s;
}

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user || user.role !== 'superadmin') {
    return jsonNoStore({ error: 'Richiesto ruolo Superadmin' }, 403);
  }

  const body = await parseJsonBody(req);
  const rawData = String(body.image || body.media || body.video || '');
  const match = rawData.match(/^data:(image|video)\/([a-zA-Z0-9+\-.]+);base64,([\s\S]+)$/);
  if (!match) {
    return jsonNoStore(
      { error: 'Formato file non supportato (usa JPG, PNG, WEBP, GIF, MP4, WEBM, MOV)' },
      400
    );
  }

  const kind = match[1] === 'video' ? 'VIDEO' : 'IMAGE';
  const ext = mapSubtypeToExt(match[2]);
  const bytes = Buffer.from(match[3], 'base64');

  if (!ALLOWED_EXTS.has(ext) || !isValidMediaBytes(ext, bytes)) {
    return jsonNoStore(
      {
        error:
          'Contenuto o formato file non valido/non supportato (SVG bloccato; usa JPG, PNG, WEBP, GIF, MP4, WEBM, MOV)',
      },
      400
    );
  }

  const res = await persistUploadedMedia(ext, kind, bytes, rawData);
  return jsonNoStore(res, 'error' in res ? 400 : 200);
}
