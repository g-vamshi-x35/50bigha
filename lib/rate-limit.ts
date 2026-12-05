import "server-only";

/**
 * Small in-memory rate limiter (sliding window). Good for a single server process.
 * If the site runs on several servers, move these counters to a shared store (e.g. Redis).
 */
const hits = new Map<string, number[]>();
let lastSweep = Date.now();

function sweep(now: number) {
  // Drop old entries every few minutes so memory can't grow without limit.
  if (now - lastSweep < 5 * 60_000) return;
  lastSweep = now;
  for (const [key, times] of hits) {
    if (!times.length || now - times[times.length - 1] > 24 * 60 * 60_000) hits.delete(key);
  }
}

/**
 * Records one hit for `key` and says whether it is still within `limit` hits per `windowMs`.
 * Returns the seconds to wait when the limit is reached.
 */
export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  sweep(now);
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)) };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true, retryAfter: 0 };
}

/** Checks a limit without recording a hit (used for "failed attempts only" limits). */
export function isLimited(key: string, limit: number, windowMs: number): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length < limit) return { limited: false, retryAfter: 0 };
  return { limited: true, retryAfter: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)) };
}

/** Records a hit without checking (pairs with `isLimited`). */
export function recordHit(key: string) {
  const list = hits.get(key) ?? [];
  list.push(Date.now());
  hits.set(key, list);
}

/** Clears a key, e.g. failed logins after a successful sign-in. */
export function resetLimit(key: string) {
  hits.delete(key);
}
