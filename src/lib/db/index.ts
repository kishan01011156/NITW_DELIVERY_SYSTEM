import type { DatabaseAdapter } from "@/lib/db/interface";
import { FileDatabaseAdapter } from "@/lib/db/file-adapter";

/**
 * Central database singleton.
 * When connecting Postgres / Prisma / Supabase / MongoDB,
 * replace FileDatabaseAdapter with your production adapter here.
 */
const globalForDb = globalThis as unknown as {
  __nitwParcelDb?: DatabaseAdapter;
};

export const db: DatabaseAdapter =
  globalForDb.__nitwParcelDb ?? new FileDatabaseAdapter();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__nitwParcelDb = db;
}
