import "server-only";
import { ensureSchema, sqlPool } from "./db";

/**
 * Sliding-window rate limiter.
 * - With Postgres (production): counts live in the `rate_hits` table, so every server instance
 *   on Vercel shares the same limits.
 * - Without (your computer): counts live in memory.
 */
type Result = { ok: boolean; retryAfter: number };
const secondsUntil = (firstMs: number, windowMs: number) =>
  Math.max(1, Math.ceil((firstMs + windowMs - Date.now()) / 1000));

// ---------- memory ----------
const hits = new Map<string, number[]>();
let lastSweep = Date.now();
function recent(key: string, windowMs: number) {
  const now = Date.now();
  if (now - lastSweep > 5 * 60_000) {
    lastSweep = now;
    for (const [k, times] of hits) if (!times.length || now - times[times.length - 1] > 24 * 60 * 60_000) hits.delete(k);
  }
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  hits.set(key, list);
  return list;
}

// ---------- postgres ----------
async function pgWindow(key: string, windowMs: number) {
  const p = sqlPool()!;
  await ensureSchema();
  // Now and then, drop hits older than a day.
  if (Math.random() < 0.01) await p.query("DELETE FROM rate_hits WHERE at < now() - interval '1 day'").catch(() => undefined);
  const { rows } = await p.query<{ n: number; first: Date | null }>(
    "SELECT count(*)::int AS n, min(at) AS first FROM rate_hits WHERE key = $1 AND at > now() - make_interval(secs => $2)",
    [key, windowMs / 1000]
  );
  return { count: rows[0].n, first: rows[0].first?.getTime() ?? Date.now() };
}

/** Records one hit for `key` if it is still within `limit` hits per `windowMs`. */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<Result> {
  if (sqlPool()) {
    const w = await pgWindow(key, windowMs);
    if (w.count >= limit) return { ok: false, retryAfter: secondsUntil(w.first, windowMs) };
    await recordHit(key);
    return { ok: true, retryAfter: 0 };
  }
  const list = recent(key, windowMs);
  if (list.length >= limit) return { ok: false, retryAfter: secondsUntil(list[0], windowMs) };
  list.push(Date.now());
  return { ok: true, retryAfter: 0 };
}

/** Checks a limit without recording a hit (used for "failed attempts only" limits). */
export async function isLimited(key: string, limit: number, windowMs: number): Promise<{ limited: boolean; retryAfter: number }> {
  if (sqlPool()) {
    const w = await pgWindow(key, windowMs);
    return w.count >= limit ? { limited: true, retryAfter: secondsUntil(w.first, windowMs) } : { limited: false, retryAfter: 0 };
  }
  const list = recent(key, windowMs);
  return list.length >= limit ? { limited: true, retryAfter: secondsUntil(list[0], windowMs) } : { limited: false, retryAfter: 0 };
}

/** Records a hit without checking (pairs with `isLimited`). */
export async function recordHit(key: string): Promise<void> {
  const p = sqlPool();
  if (p) {
    await ensureSchema();
    await p.query("INSERT INTO rate_hits (key) VALUES ($1)", [key]);
    return;
  }
  const list = hits.get(key) ?? [];
  list.push(Date.now());
  hits.set(key, list);
}

/** Clears a key, e.g. failed logins after a successful sign-in. */
export async function resetLimit(key: string): Promise<void> {
  const p = sqlPool();
  if (p) {
    await p.query("DELETE FROM rate_hits WHERE key = $1", [key]);
    return;
  }
  hits.delete(key);
}
