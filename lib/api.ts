import "server-only";
import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";
import { rateLimit } from "./rate-limit";
import type { PublicUser, Role } from "@/types";

export const ok = (data: unknown = { ok: true }, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export const tooMany = (retryAfter: number) =>
  NextResponse.json(
    { error: "Too many attempts. Please wait a little and try again." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );

/**
 * Block cross-site requests (CSRF): the request must come from this site.
 * Browsers always send `Origin` on fetch POST/PUT/PATCH/DELETE and `Sec-Fetch-Site` on modern versions.
 */
export function sameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/** Visitor's IP address (first hop of X-Forwarded-For when behind a proxy/CDN). */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

/** Applies a per-IP limit. Returns a 429 response when exceeded, otherwise null. */
export async function limitByIp(request: Request, name: string, limit: number, windowMs: number) {
  const r = await rateLimit(`${name}:ip:${clientIp(request)}`, limit, windowMs);
  return r.ok ? null : tooMany(r.retryAfter);
}

/** Rejects request bodies larger than `maxBytes` before reading them. */
export function bodyTooLarge(request: Request, maxBytes: number) {
  const size = Number(request.headers.get("content-length") ?? 0);
  return size > maxBytes ? fail("That upload is too large.", 413) : null;
}

/** Listing / project / profile forms carry text and photo names only (photos upload separately). */
export const MAX_FORM_BYTES = 256 * 1024;
/** JSON forms (sign-in, enquiries…) are tiny. */
export const MAX_JSON_BYTES = 32 * 1024;

/** Reads a small JSON body safely; returns null when missing, too large or invalid. */
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  if (bodyTooLarge(request, MAX_JSON_BYTES)) return null;
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
}

type Guard = { user: PublicUser; error?: never } | { user?: never; error: NextResponse };

/** Checks origin + login (+ role). Returns either the user or a ready error response. */
export async function guard(request: Request, roles?: Role[]): Promise<Guard> {
  if (!sameOrigin(request)) return { error: fail("Request blocked.", 403) };
  const user = await getCurrentUser();
  if (!user) return { error: fail("Please sign in first.", 401) };
  if (roles && !roles.includes(user.role)) {
    return { error: fail("Your account type can't do this.", 403) };
  }
  return { user };
}

/**
 * Cleans user text: removes invisible control characters (keeps new lines and tabs),
 * trims, and caps the length. Output is always shown through React, which escapes HTML,
 * so tags typed by users appear as plain text and never run.
 */
export function clean(value: unknown, max = 2000): string {
  return String(value ?? "")
    .normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "")
    .trim()
    .slice(0, max);
}

export const str = (form: FormData, key: string, max = 2000) => {
  const v = form.get(key);
  return typeof v === "string" ? clean(v, max) : "";
};

export function int(form: FormData, key: string): number | null {
  const raw = str(form, key, 20).replace(/,/g, "");
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 1e12 ? Math.round(n) : NaN;
}

/** Plain email address only: no spaces, quotes, angle brackets or URL characters. */
export const isEmail = (v: string) =>
  v.length <= 120 && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v);
export const isPhone = (v: string) => /^\+?[\d\s-]{8,16}$/.test(v);

/** Passwords: 8–128 characters (the upper limit stops very long inputs slowing the server). */
export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 128;

/** For photo-upload forms: login/role check, size cap and 60 saves per hour per account. */
export async function uploadGuard(request: Request, roles?: Role[]): Promise<Guard> {
  const g = await guard(request, roles);
  if (g.error) return g;
  const big = bodyTooLarge(request, MAX_FORM_BYTES);
  if (big) return { error: big };
  const r = await rateLimit(`upload:user:${g.user.id}`, 60, 60 * 60_000);
  if (!r.ok) return { error: tooMany(r.retryAfter) };
  return g;
}
