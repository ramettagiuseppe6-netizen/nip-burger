import crypto from 'crypto';
import { NextRequest } from 'next/server';
import {
  ensureDbReady,
  getMemoryState,
  getPool,
  hashPinPbkdf2,
  secureCompare,
  USER_SEED_DEFINITIONS,
  verifyPinHash,
} from './db';
import { checkRateLimit, clearRateLimit, consumeRateLimit } from './rate-limit';
import { normalizeStoreId } from './store-schedules';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: string;
  storeId: string | null;
}

const MAX_LOGIN_FAILURES = 6;
const LOGIN_WINDOW_SECS = 300;
const LOGIN_LOCKOUT_SECS = 120;
const GLOBAL_LOGIN_MAX_FAILURES = 24;
const GLOBAL_LOGIN_LOCKOUT_SECS = 60;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

declare global {
  // eslint-disable-next-line no-var
  var __nipEphemeralSessionSecret: string | undefined;
}

function getSessionSecret(): string {
  const configured = process.env.NIP_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;

  if (!globalThis.__nipEphemeralSessionSecret) {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[SECURITY] NIP_SESSION_SECRET non impostato: uso una chiave casuale temporanea di processo. Imposta NIP_SESSION_SECRET nelle variabili d ambiente.'
      );
    }
    globalThis.__nipEphemeralSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__nipEphemeralSessionSecret;
}

interface TokenPayload {
  jti: string;
  uid: string;
  exp: number; // unix ms
}

function signSessionToken(payload: TokenPayload): string {
  const b64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`v1.${b64}`)
    .digest('hex');
  return `v1.${b64}.${sig}`;
}

function verifySignedToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return null;
  const [, b64, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`v1.${b64}`)
    .digest('hex');
  if (!secureCompare(sig, expected)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded?.uid || !decoded?.jti || typeof decoded.exp !== 'number') return null;
    if (Date.now() > decoded.exp) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function extractAuthToken(req: NextRequest | Request): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader) {
    const cleaned = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (cleaned) return cleaned;
  }

  const cookieHeader = req.headers.get('cookie');
  if (cookieHeader) {
    const match = cookieHeader.match(/(?:^|;\s*)nip_session=([^;]+)/);
    if (match?.[1]) {
      try {
        const decoded = decodeURIComponent(match[1].trim());
        if (decoded) return decoded;
      } catch {
        return match[1].trim();
      }
    }
  }
  return null;
}

export function getClientIp(req: NextRequest | Request): string {
  // Prefer platform-set single-IP headers that cannot be appended to by the caller
  const platformIp =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-vercel-forwarded-for')?.split(',')[0] ||
    req.headers.get('x-real-ip');
  if (platformIp?.trim()) {
    return platformIp.trim().slice(0, 64);
  }
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) {
    // Rightmost address is appended by the nearest trusted reverse proxy
    const parts = fwd.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1].slice(0, 64);
    }
  }
  return 'unknown';
}

export function buildSessionCookie(token: string, maxAgeSecs = 604800): string {
  const isSecure =
    process.env.FORCE_SECURE_COOKIE === 'true' ||
    (process.env.NODE_ENV === 'production' && process.env.FORCE_SECURE_COOKIE !== 'false');
  const secureAttr = isSecure ? '; Secure' : '';
  return `nip_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSecs}${secureAttr}`;
}

function doesUserMatchTabAndStore(
  user: AuthUser,
  loginTab?: string | null,
  requestedStoreId?: string | null
): boolean {
  const tab = String(loginTab || '').trim();
  if (tab === 'superadmin' && user.role !== 'superadmin') {
    return false;
  }
  if (tab === 'staff' && user.role !== 'superadmin') {
    const userStore = normalizeStoreId(user.storeId);
    const reqStore = normalizeStoreId(requestedStoreId);
    if (reqStore && userStore && userStore !== reqStore) {
      return false;
    }
  }
  return true;
}

export async function loginUser(
  pin: string,
  clientIp = 'unknown',
  loginTab?: string | null,
  requestedStoreId?: string | null
): Promise<
  | { success: true; token: string; user: AuthUser }
  | { error: string; rateLimited?: boolean }
> {
  const cleanPin = String(pin || '').trim();
  if (!cleanPin) {
    return { error: 'PIN obbligatorio' };
  }

  const ipKey = `login:ip:${clientIp || 'unknown'}`;
  const targetScope = loginTab === 'superadmin' ? 'superadmin' : normalizeStoreId(requestedStoreId) || 'staff';
  const globalKey = `login:scope:${targetScope}`;

  const [ipCheck, globalCheck] = await Promise.all([
    checkRateLimit(ipKey, MAX_LOGIN_FAILURES, LOGIN_WINDOW_SECS),
    checkRateLimit(globalKey, GLOBAL_LOGIN_MAX_FAILURES, LOGIN_WINDOW_SECS),
  ]);

  if (!ipCheck.allowed) {
    return {
      error: `Troppi tentativi falliti. Riprova tra ${ipCheck.retryAfterSecs} secondi.`,
      rateLimited: true,
    };
  }
  if (!globalCheck.allowed) {
    return {
      error: `Accessi temporaneamente bloccati per sicurezza. Riprova tra ${globalCheck.retryAfterSecs} secondi.`,
      rateLimited: true,
    };
  }

  const mode = await ensureDbReady();
  let matchedUser: (AuthUser & { salt: string; pinHash: string }) | null = null;

  if (mode === 'postgres') {
    const pool = getPool()!;
    await pool.query('DELETE FROM sessions WHERE expires_at <= NOW()');
    const res = await pool.query<{
      id: string;
      username: string;
      display_name: string;
      pin_hash: string;
      salt: string;
      role: string;
      store_id: string | null;
    }>('SELECT id, username, display_name, pin_hash, salt, role, store_id FROM users');

    for (const row of res.rows) {
      if (verifyPinHash(cleanPin, row.salt, row.pin_hash)) {
        matchedUser = {
          id: row.id,
          username: row.username,
          displayName: row.display_name,
          role: row.role,
          storeId: row.store_id,
          salt: row.salt,
          pinHash: row.pin_hash,
        };
        break;
      }
    }
  } else {
    const mem = getMemoryState();
    for (const u of mem.users) {
      if (verifyPinHash(cleanPin, u.salt, u.pinHash)) {
        matchedUser = { ...u };
        break;
      }
    }
  }

  // Fallback check against active ENV overrides (useful if ENV pins are added after first seed)
  if (!matchedUser) {
    for (const def of USER_SEED_DEFINITIONS) {
      const envPin = process.env[def.envKey]?.trim();
      if (envPin && secureCompare(cleanPin, envPin)) {
        const tempUser: AuthUser = {
          id: def.id,
          username: def.username,
          displayName: def.displayName,
          role: def.role,
          storeId: def.storeId,
        };
        if (doesUserMatchTabAndStore(tempUser, loginTab, requestedStoreId)) {
          const newSalt = crypto.randomBytes(16).toString('hex');
          const newHash = hashPinPbkdf2(cleanPin, newSalt);
          if (mode === 'postgres') {
            await getPool()!.query(
              'UPDATE users SET salt = $1, pin_hash = $2 WHERE id = $3',
              [newSalt, newHash, def.id]
            );
          } else {
            const mem = getMemoryState();
            const found = mem.users.find((u) => u.id === def.id);
            if (found) {
              found.salt = newSalt;
              found.pinHash = newHash;
            }
          }
          matchedUser = { ...tempUser, salt: newSalt, pinHash: newHash };
          break;
        }
      }
    }
  }

  if (matchedUser && !doesUserMatchTabAndStore(matchedUser, loginTab, requestedStoreId)) {
    matchedUser = null;
  }

  if (!matchedUser) {
    const [ipRes, scopeRes] = await Promise.all([
      consumeRateLimit(ipKey, MAX_LOGIN_FAILURES, LOGIN_WINDOW_SECS, LOGIN_LOCKOUT_SECS),
      consumeRateLimit(globalKey, GLOBAL_LOGIN_MAX_FAILURES, LOGIN_WINDOW_SECS, GLOBAL_LOGIN_LOCKOUT_SECS),
    ]);
    if (!ipRes.allowed || !scopeRes.allowed) {
      const wait = !ipRes.allowed ? ipRes.retryAfterSecs : (!scopeRes.allowed ? scopeRes.retryAfterSecs : LOGIN_LOCKOUT_SECS);
      return {
        error: `Troppi tentativi falliti. Riprova tra ${wait} secondi.`,
        rateLimited: true,
      };
    }
    return { error: 'PIN non valido' };
  }

  await Promise.all([clearRateLimit(ipKey), clearRateLimit(globalKey)]);

  // Transparent PBKDF2 upgrade for legacy SHA-256 hashes
  if (!matchedUser.pinHash.startsWith('pbkdf2_sha256$')) {
    const newSalt = crypto.randomBytes(16).toString('hex');
    const newHash = hashPinPbkdf2(cleanPin, newSalt);
    if (mode === 'postgres') {
      await getPool()!.query('UPDATE users SET salt = $1, pin_hash = $2 WHERE id = $3', [
        newSalt,
        newHash,
        matchedUser.id,
      ]);
    } else {
      const mem = getMemoryState();
      const found = mem.users.find((u) => u.id === matchedUser!.id);
      if (found) {
        found.salt = newSalt;
        found.pinHash = newHash;
      }
    }
  }

  const expMs = Date.now() + SESSION_TTL_MS;
  const jti = crypto.randomBytes(16).toString('hex');
  const token = signSessionToken({ jti, uid: matchedUser.id, exp: expMs });

  if (mode === 'postgres') {
    await getPool()!.query(
      'INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)',
      [jti, matchedUser.id, new Date(expMs).toISOString()]
    );
  }

  return {
    success: true,
    token,
    user: {
      id: matchedUser.id,
      username: matchedUser.username,
      displayName: matchedUser.displayName,
      role: matchedUser.role,
      storeId: matchedUser.storeId,
    },
  };
}

export async function logoutToken(rawToken: string | null): Promise<{ success: true }> {
  if (!rawToken) return { success: true };
  const mode = await ensureDbReady();
  const parsed = verifySignedToken(rawToken);
  const sessionKey = parsed ? parsed.jti : rawToken;

  if (mode === 'postgres') {
    await getPool()!.query('DELETE FROM sessions WHERE token = $1', [sessionKey]);
  } else {
    getMemoryState().revokedTokens.add(sessionKey);
  }
  return { success: true };
}

export async function authenticateRequest(req: NextRequest | Request): Promise<AuthUser | null> {
  const rawToken = extractAuthToken(req);
  if (!rawToken) return null;

  const parsed = verifySignedToken(rawToken);
  const mode = await ensureDbReady();

  if (mode === 'postgres') {
    const pool = getPool()!;
    const lookupKey = parsed ? parsed.jti : rawToken;
    const res = await pool.query<{
      id: string;
      username: string;
      display_name: string;
      role: string;
      store_id: string | null;
    }>(
      `SELECT u.id, u.username, u.display_name, u.role, u.store_id
       FROM sessions s
       JOIN users u ON s.user_id = u.id
       WHERE s.token = $1 AND s.expires_at > NOW()`,
      [lookupKey]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      role: row.role,
      storeId: row.store_id,
    };
  }

  if (!parsed) return null;
  const mem = getMemoryState();
  if (mem.revokedTokens.has(parsed.jti)) return null;
  const user = mem.users.find((u) => u.id === parsed.uid);
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    storeId: user.storeId,
  };
}

export async function changeUserPin(
  callerUser: AuthUser,
  targetUserId: string | undefined,
  newPin: string
): Promise<{ success: true; userId: string } | { error: string }> {
  const cleanPin = String(newPin || '').trim();
  if (cleanPin.length < 4 || cleanPin.length > 16) {
    return { error: 'Il nuovo PIN deve essere lungo tra 4 e 16 caratteri' };
  }

  const targetId = String(targetUserId || '').trim() || callerUser.id;
  if (targetId !== callerUser.id && callerUser.role !== 'superadmin') {
    return { error: 'Solo il Superadmin può cambiare il PIN di altri account' };
  }

  const newSalt = crypto.randomBytes(16).toString('hex');
  const newHash = hashPinPbkdf2(cleanPin, newSalt);
  const mode = await ensureDbReady();

  if (mode === 'postgres') {
    const pool = getPool()!;
    const check = await pool.query('SELECT id FROM users WHERE id = $1', [targetId]);
    if (check.rowCount === 0) return { error: 'Utente non trovato' };
    await pool.query('UPDATE users SET salt = $1, pin_hash = $2 WHERE id = $3', [
      newSalt,
      newHash,
      targetId,
    ]);
    if (targetId !== callerUser.id) {
      await pool.query('DELETE FROM sessions WHERE user_id = $1', [targetId]);
    }
    return { success: true, userId: targetId };
  }

  const mem = getMemoryState();
  const found = mem.users.find((u) => u.id === targetId);
  if (!found) return { error: 'Utente non trovato' };
  found.salt = newSalt;
  found.pinHash = newHash;
  return { success: true, userId: targetId };
}
