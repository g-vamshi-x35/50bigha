import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { newId, now, readDb, updateDb } from "./db";
import type { PublicUser, Role, User } from "@/types";

export const SESSION_COOKIE = "fb_session";
const SESSION_DAYS = 30;

/**
 * Passwords are hashed with scrypt (memory-hard, built into Node) and a random 16-byte salt per
 * password. Only "salt:hash" is stored — the password itself can never be read back.
 * Cost N=2^15, r=8, p=1 (about 32 MB and ~0.1 s per check): slow for attackers, fine for sign-ins.
 */
const SCRYPT = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64, SCRYPT).toString("hex");
  return `s2:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  // "s2:salt:hash" = current cost; "salt:hash" = older hashes made with Node's default cost (still accepted).
  const [salt, hash, options] =
    parts.length === 3 && parts[0] === "s2" ? [parts[1], parts[2], SCRYPT] : [parts[0], parts[1], {}];
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, 64, options);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** Older hashes are upgraded to the current cost the next time that user signs in. */
export const needsRehash = (stored: string) => !stored.startsWith("s2:");

/** Checked against when an email doesn't exist, so failed sign-ins take the same time either way. */
export const DUMMY_HASH = hashPassword(randomBytes(16).toString("hex"));

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function toPublicUser(user: User): PublicUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = user;
  return rest;
}

/** Creates a session for the user and sets the session cookie. Route Handlers only. */
export async function startSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await updateDb((db) => {
    const t = Date.now();
    db.sessions = db.sessions.filter((s) => new Date(s.expiresAt).getTime() > t);
    db.sessions.push({ tokenHash: hashToken(token), userId, expiresAt: expires.toISOString() });
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const tokenHash = hashToken(token);
    await updateDb((db) => {
      db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
    });
  }
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await readDb();
  const tokenHash = hashToken(token);
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session || new Date(session.expiresAt).getTime() < Date.now()) return null;
  const user = db.users.find((u) => u.id === session.userId);
  return user ? toPublicUser(user) : null;
}

/** For pages: sends visitors to the login page, and users with the wrong role to their dashboard. */
export async function requireUser(roles?: Role[]): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) redirect("/dashboard");
  return user;
}

/**
 * Keeps the admin account in line with ADMIN_EMAIL / ADMIN_PASSWORD in .env.local.
 * Admins can't sign up through the website — this is the only way to create one.
 *
 * Runs on every sign-in, but only changes anything when those two values are new or have changed:
 * - the account with ADMIN_EMAIL becomes the admin and gets ADMIN_PASSWORD (created if missing);
 * - any older admin account with a different email is locked (no admin rights, unknown password);
 * - everyone affected is signed out.
 * A password the admin later sets from the dashboard is kept until .env.local changes again.
 */
export async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (password.length < 12) {
    // Refuse to create an admin with a weak password.
    console.error("ADMIN_PASSWORD in .env.local must be at least 12 characters. Admin account not updated.");
    return;
  }
  const key = `${email}\n${password}`;
  const db = await readDb();
  const current = db.users.some((u) => u.email === email && u.role === "admin");
  if (current && db.adminKey && verifyPassword(key, db.adminKey)) return;

  await updateDb((d) => {
    const affected = new Set<string>();
    for (const u of d.users) {
      if (u.role === "admin" && u.email !== email) {
        // Lock the old admin login: no role rights and a random password nobody knows.
        u.role = "buyer";
        u.passwordHash = hashPassword(randomBytes(32).toString("hex"));
        affected.add(u.id);
      }
    }
    const existing = d.users.find((u) => u.email === email);
    if (existing) {
      existing.role = "admin";
      existing.passwordHash = hashPassword(password);
      affected.add(existing.id);
    } else {
      d.users.push({
        id: newId(),
        name: "Admin",
        email,
        phone: "",
        role: "admin",
        passwordHash: hashPassword(password),
        createdAt: now(),
      });
    }
    d.sessions = d.sessions.filter((s) => !affected.has(s.userId));
    d.adminKey = hashPassword(key);
  });
}
