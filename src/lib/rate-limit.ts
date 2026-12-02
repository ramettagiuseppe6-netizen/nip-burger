import { ensureDbReady, getPool } from './db';

interface MemoryRateRecord {
  count: number;
  windowStartMs: number;
  lockedUntilMs: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __nipRateLimits: Map<string, MemoryRateRecord> | undefined;
}

function getMemRateStore(): Map<string, MemoryRateRecord> {
  if (!globalThis.__nipRateLimits) {
    globalThis.__nipRateLimits = new Map();
  }
  return globalThis.__nipRateLimits;
}

export async function checkRateLimit(
  bucketKey: string,
  maxAttempts: number,
  windowSecs: number
): Promise<{ allowed: true } | { allowed: false; retryAfterSecs: number }> {
  const mode = await ensureDbReady();
  const nowMs = Date.now();

  if (mode === 'postgres') {
    const pool = getPool()!;
    const res = await pool.query<{
      count: number;
      window_start: Date;
      locked_until: Date | null;
    }>('SELECT count, window_start, locked_until FROM rate_limits WHERE bucket_key = $1', [
      bucketKey,
    ]);
    const row = res.rows[0];
    if (!row) return { allowed: true };

    if (row.locked_until && row.locked_until.getTime() > nowMs) {
      return {
        allowed: false,
        retryAfterSecs: Math.max(1, Math.ceil((row.locked_until.getTime() - nowMs) / 1000)),
      };
    }

    const elapsedSecs = (nowMs - row.window_start.getTime()) / 1000;
    if (elapsedSecs <= windowSecs && row.count >= maxAttempts) {
      return {
        allowed: false,
        retryAfterSecs: Math.max(1, Math.ceil(windowSecs - elapsedSecs)),
      };
    }

    return { allowed: true };
  }

  const rec = getMemRateStore().get(bucketKey);
  if (!rec) return { allowed: true };

  if (rec.lockedUntilMs > nowMs) {
    return {
      allowed: false,
      retryAfterSecs: Math.max(1, Math.ceil((rec.lockedUntilMs - nowMs) / 1000)),
    };
  }

  const elapsedSecs = (nowMs - rec.windowStartMs) / 1000;
  if (elapsedSecs <= windowSecs && rec.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSecs: Math.max(1, Math.ceil(windowSecs - elapsedSecs)),
    };
  }

  return { allowed: true };
}

export async function consumeRateLimit(
  bucketKey: string,
  maxAttempts: number,
  windowSecs: number,
  lockoutSecs = 0
): Promise<{ allowed: true; remaining: number } | { allowed: false; retryAfterSecs: number }> {
  const mode = await ensureDbReady();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  if (mode === 'postgres') {
    const pool = getPool()!;
    const res = await pool.query<{
      count: number;
      window_start: Date;
      locked_until: Date | null;
    }>(
      `INSERT INTO rate_limits (bucket_key, count, window_start, locked_until)
       VALUES ($1, 1, $2::timestamptz, NULL)
       ON CONFLICT (bucket_key) DO UPDATE SET
         count = CASE
           WHEN rate_limits.locked_until IS NOT NULL AND rate_limits.locked_until > $2::timestamptz THEN rate_limits.count
           WHEN EXTRACT(EPOCH FROM ($2::timestamptz - rate_limits.window_start)) > $3 THEN 1
           ELSE rate_limits.count + 1
         END,
         window_start = CASE
           WHEN rate_limits.locked_until IS NOT NULL AND rate_limits.locked_until > $2::timestamptz THEN rate_limits.window_start
           WHEN EXTRACT(EPOCH FROM ($2::timestamptz - rate_limits.window_start)) > $3 THEN $2::timestamptz
           ELSE rate_limits.window_start
         END,
         locked_until = CASE
           WHEN rate_limits.locked_until IS NOT NULL AND rate_limits.locked_until > $2::timestamptz THEN rate_limits.locked_until
           WHEN $5 > 0 AND (
             CASE
               WHEN EXTRACT(EPOCH FROM ($2::timestamptz - rate_limits.window_start)) > $3 THEN 1
               ELSE rate_limits.count + 1
             END
           ) >= $4 THEN ($2::timestamptz + ($5 || ' seconds')::interval)
           ELSE NULL
         END
       RETURNING count, window_start, locked_until`,
      [bucketKey, nowIso, windowSecs, maxAttempts, lockoutSecs]
    );

    const row = res.rows[0];
    if (row?.locked_until && row.locked_until.getTime() > nowMs) {
      return {
        allowed: false,
        retryAfterSecs: Math.max(1, Math.ceil((row.locked_until.getTime() - nowMs) / 1000)),
      };
    }
    if (row && row.count > maxAttempts) {
      const elapsedSecs = (nowMs - row.window_start.getTime()) / 1000;
      return {
        allowed: false,
        retryAfterSecs: Math.max(1, Math.ceil(windowSecs - elapsedSecs)),
      };
    }
    return { allowed: true, remaining: Math.max(0, maxAttempts - (row?.count || 1)) };
  }

  const store = getMemRateStore();
  if (store.size > 5000) store.clear();

  const prev = store.get(bucketKey);
  if (prev && prev.lockedUntilMs > nowMs) {
    return {
      allowed: false,
      retryAfterSecs: Math.max(1, Math.ceil((prev.lockedUntilMs - nowMs) / 1000)),
    };
  }

  const isExpired = !prev || (nowMs - prev.windowStartMs) / 1000 > windowSecs;
  const nextCount = isExpired ? 1 : prev.count + 1;
  const nextWindowStart = isExpired ? nowMs : prev.windowStartMs;
  const nextLocked =
    lockoutSecs > 0 && nextCount >= maxAttempts ? nowMs + lockoutSecs * 1000 : 0;

  store.set(bucketKey, {
    count: nextCount,
    windowStartMs: nextWindowStart,
    lockedUntilMs: nextLocked,
  });

  if (nextLocked > nowMs) {
    return { allowed: false, retryAfterSecs: lockoutSecs };
  }
  if (nextCount > maxAttempts) {
    return {
      allowed: false,
      retryAfterSecs: Math.max(1, Math.ceil(windowSecs - (nowMs - nextWindowStart) / 1000)),
    };
  }
  return { allowed: true, remaining: Math.max(0, maxAttempts - nextCount) };
}

export async function clearRateLimit(bucketKey: string): Promise<void> {
  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    await getPool()!.query('DELETE FROM rate_limits WHERE bucket_key = $1', [bucketKey]).catch(() => undefined);
  } else {
    getMemRateStore().delete(bucketKey);
  }
}
