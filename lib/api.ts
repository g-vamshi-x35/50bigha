import "server-only";
import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";
import type { PublicUser, Role } from "@/types";

export const ok = (data: unknown = { ok: true }, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Block cross-site form posts: the request must come from this site. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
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

export const str = (form: FormData, key: string, max = 2000) =>
  String(form.get(key) ?? "").trim().slice(0, max);

export function int(form: FormData, key: string): number | null {
  const raw = str(form, key, 20).replace(/,/g, "");
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : NaN;
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPhone = (v: string) => /^\+?[\d\s-]{8,16}$/.test(v);
