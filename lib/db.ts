import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Database } from "@/types";

/**
 * A small file-backed database (JSON) so the site works out of the box on localhost.
 * Everything lives in `.data/` at the project root, which is git-ignored.
 * For production at scale, swap these two functions for a real database.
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
});

export async function readDb(): Promise<Database> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return { ...emptyDb(), ...(JSON.parse(raw) as Partial<Database>) };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return emptyDb();
    throw err;
  }
}

async function writeDb(db: Database) {
  // Only the server's own user can read or write the data folder and database file.
  await fs.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  const tmp = `${DB_FILE}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  await fs.rename(tmp, DB_FILE);
}

// Serialize read-modify-write cycles so concurrent requests can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

export function updateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await writeDb(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export const newId = () => randomUUID();
export const now = () => new Date().toISOString();
