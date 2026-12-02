import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { NextResponse } from 'next/server';

export function jsonNoStore(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export function resolveSafeOriginBaseUrl(req: Request): string {
  const configuredAppUrl = (process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || '').trim();
  if (configuredAppUrl) {
    try {
      const u = new URL(configuredAppUrl);
      if (u.protocol === 'https:' || u.protocol === 'http:') {
        return `${u.protocol}//${u.host}`;
      }
    } catch {
      // ignore invalid env URL
    }
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
  }

  const allowedOriginsRaw = process.env.ALLOWED_ORIGINS || '';
  const allowedHosts = new Set(
    allowedOriginsRaw
      .split(',')
      .map((s) => {
        try {
          return new URL(s.trim()).host.toLowerCase();
        } catch {
          return s.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
        }
      })
      .filter(Boolean)
  );

  const reqHost = (req.headers.get('host') || '').trim();
  if (/^[a-z0-9.-]+(:\d{1,5})?$/i.test(reqHost)) {
    const lowerHost = reqHost.toLowerCase();
    const isLocal = lowerHost.startsWith('localhost:') || lowerHost === 'localhost' || lowerHost.startsWith('127.0.0.1:') || lowerHost === '127.0.0.1';
    if (isLocal || allowedHosts.has(lowerHost)) {
      const proto = isLocal ? 'http' : 'https';
      return `${proto}://${reqHost}`;
    }
  }

  return 'http://localhost:3000';
}

export async function parseJsonBody(req: Request): Promise<Record<string, any>> {
  try {
    const parsed = await req.json();
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, any>;
    }
    return {};
  } catch {
    return {};
  }
}

export function isValidMediaBytes(ext: string, buf: Buffer): boolean {
  if (!buf || buf.length === 0) return false;
  switch (ext) {
    case 'png':
      return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'jpg':
    case 'jpeg':
      return buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    case 'gif': {
      const h = buf.subarray(0, 6).toString('ascii');
      return h === 'GIF87a' || h === 'GIF89a';
    }
    case 'webp':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'mp4':
    case 'm4v':
    case 'mov':
      return buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'webm':
      return buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
    case 'ogv':
      return buf.subarray(0, 4).toString('ascii') === 'OggS';
    default:
      return false;
  }
}

export async function persistUploadedMedia(
  ext: string,
  kind: 'IMAGE' | 'VIDEO',
  bytes: Buffer,
  originalDataUrl?: string
): Promise<{ success: true; url: string; mediaType: 'IMAGE' | 'VIDEO' } | { error: string }> {
  const prefix = kind === 'VIDEO' ? 'video' : 'media';
  const fname = `${prefix}_${Math.floor(Date.now() / 1000)}_${crypto.randomBytes(4).toString('hex')}.${ext}`;

  // 1. Optional Vercel Blob storage if BLOB_READ_WRITE_TOKEN is configured
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (blobToken) {
    try {
      const mimeMap: Record<string, string> = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        webp: 'image/webp',
        gif: 'image/gif',
        mp4: 'video/mp4',
        webm: 'video/webm',
        mov: 'video/quicktime',
        m4v: 'video/x-m4v',
        ogv: 'video/ogg',
      };
      const putRes = await fetch(`https://blob.vercel-storage.com/${encodeURIComponent(fname)}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${blobToken}`,
          'Content-Type': mimeMap[ext] || 'application/octet-stream',
          'x-api-version': '7',
        },
        body: new Uint8Array(bytes),
      });
      if (putRes.ok) {
        const blobJson = (await putRes.json()) as { url?: string };
        if (blobJson.url) {
          return { success: true, url: blobJson.url, mediaType: kind };
        }
      }
    } catch {
      // fall through to disk or data URL fallback
    }
  }

  // 2. Local disk under public/uploads (works in local dev / VPS)
  try {
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, fname), bytes);
    return { success: true, url: `/uploads/${fname}`, mediaType: kind };
  } catch {
    // Vercel serverless deployment has a read-only filesystem: fallback cleanly for images
    if (kind === 'IMAGE' && bytes.length <= 2 * 1024 * 1024) {
      const mime = ext === 'jpg' ? 'jpeg' : ext;
      const dataUrl = originalDataUrl || `data:image/${mime};base64,${bytes.toString('base64')}`;
      return { success: true, url: dataUrl, mediaType: 'IMAGE' };
    }
    return {
      error:
        'Filesystem serverless in sola lettura: configura BLOB_READ_WRITE_TOKEN su Vercel o incolla URL CDN esterno per file video/grandi.',
    };
  }
}
