import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { Pool, type PoolConfig } from "pg";
import { SCHEMA_SQL } from "@/lib/schema-sql";
import { SUPABASE_ROOT_CA } from "@/lib/certs/supabase-ca";
import { attachDatabasePool } from "@vercel/functions";
import type { Database } from "@/types";

/**
 * The site's data is one JSON document with every table in it.
 *
 * - **Production (Vercel):** stored in Postgres: Supabase (or Neon), via `DATABASE_URL`.
 *   Writes lock the row, so several servers can't overwrite each other's changes.
 * - **Your computer:** with no `DATABASE_URL`, it lives in `.data/db.json` (git-ignored), so
 *   `npm run dev` works with no setup.
 */
export const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const emptyDb = (): Database => ({
  users: [],
  sessions: [],
  properties: [],
  builderProfiles: [],
  projects: [],
  enquiries: [],
  favorites: [],
  subscribers: [],
  pendingUploads: [],
});

const withDefaults = (data: Partial<Database> | null | undefined): Database => ({ ...emptyDb(), ...(data ?? {}) });

// ---------- Postgres ----------

const rawUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
let pool: Pool | null = null;
let ready: Promise<void> | null = null;

/**
 * Encrypted connections that check the server's certificate.
 * Supabase signs its certificates with its own root CA, which isn't in Node's
 * trusted list, so it ships with the app (`lib/certs/supabase-ca.ts`). Other hosts such as Neon use
 * public certificates. `DATABASE_CA_CERT` can supply a different CA if ever needed.
 */
function poolConfig(url: string): PoolConfig {
  const u = new URL(url);
  const isLocal = ["localhost", "127.0.0.1", "::1"].includes(u.hostname);
  const isSupabase = /(^|\.)supabase\.(co|com)$/.test(u.hostname);
  const customCa = process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n");
  if (isLocal && !customCa) return { connectionString: url };
  // Our ssl settings replace whatever sslmode the URL asks for.
  for (const k of ["sslmode", "sslrootcert", "sslcert", "sslkey", "uselibpqcompat"]) u.searchParams.delete(k);
  const ca = customCa || (isSupabase ? SUPABASE_ROOT_CA : undefined);
  return { connectionString: u.toString(), ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } };
}

/** The shared Postgres pool, or null when running on local files. */
export function sqlPool(): Pool | null {
  if (!rawUrl) return null;
  if (!pool) {
    pool = new Pool({ ...poolConfig(rawUrl), max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 });
    pool.on("error", (err) => console.error("50 Bigha: idle database connection failed:", err.message));
    // Closes idle connections before a Vercel instance is suspended.
    attachDatabasePool(pool);
  }
  return pool;
}

/**
 * Creates the tables on first use. Everything runs in one transaction with a
 * transaction-scoped lock, so it also works through Supabase's connection pooler.
 */
export function ensureSchema(): Promise<void> {
  const p = sqlPool();
  if (!p) return Promise.resolve();
  ready ??= (async () => {
    const client = await p.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(50501994)");
      await client.query(SCHEMA_SQL);
      await client.query("INSERT INTO app_state (id, data) VALUES (1, $1) ON CONFLICT (id) DO NOTHING", [
        JSON.stringify(emptyDb()),
      ]);
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }
  })().catch((err) => {
    ready = null; // try again on the next request
    throw err;
  });
  return ready;
}

// ---------- Local file ----------

/** On Vercel the disk is read-only and temporary, so local files must never be used there. */
function assertLocalAllowed() {
  if (process.env.VERCEL) {
    throw new Error(
      "No database connected. In Vercel → Settings → Environment Variables, add DATABASE_URL (your Supabase connection string), then redeploy."
    );
  }
}

async function readFileDb(): Promise<Database> {
  try {
    return withDefaults(JSON.parse(await fs.readFile(DB_FILE, "utf8")));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return emptyDb();
    throw err;
  }
}

async function writeFileDb(db: Database) {
  // Only the server's own user can read or write the data folder and database file.
  await fs.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  const tmp = `${DB_FILE}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  await fs.rename(tmp, DB_FILE);
}

// ---------- Public API ----------

export async function readDb(): Promise<Database> {
  const p = sqlPool();
  if (p) {
    await ensureSchema();
    const { rows } = await p.query<{ data: Database }>("SELECT data FROM app_state WHERE id = 1");
    return withDefaults(rows[0]?.data);
  }
  if (process.env.VERCEL) {
    console.error("50 Bigha: DATABASE_URL is not set — showing an empty site until a database is connected.");
    return emptyDb();
  }
  return readFileDb();
}

// Serialise local writes within this process (Postgres uses a row lock instead).
let queue: Promise<unknown> = Promise.resolve();

/** Read-modify-write the database. The callback's changes are saved; its return value is passed back. */
export function updateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const p = sqlPool();
  if (p) return updatePg(p, fn);
  const run = queue.then(async () => {
    assertLocalAllowed();
    const db = await readFileDb();
    const result = await fn(db);
    await writeFileDb(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

async function updatePg<T>(p: Pool, fn: (db: Database) => T | Promise<T>): Promise<T> {
  await ensureSchema();
  const client = await p.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<{ data: Database }>("SELECT data FROM app_state WHERE id = 1 FOR UPDATE");
    const db = withDefaults(rows[0]?.data);
    const result = await fn(db);
    await client.query("UPDATE app_state SET data = $1, updated_at = now() WHERE id = 1", [JSON.stringify(db)]);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export const newId = () => randomUUID();
export const now = () => new Date().toISOString();
