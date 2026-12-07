import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type Database = ReturnType<typeof createDb>;

function createDb(url: string) {
  return drizzle(neon(url), { schema });
}

let cached: Database | undefined;

/**
 * Lazily creates the Neon HTTP client so importing this module never fails at build time.
 * Server-side only: DATABASE_URL must never be exposed to the browser.
 */
export function getDb(): Database {
  if (cached) return cached;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and add your Neon connection string.");
  cached = createDb(url);
  return cached;
}

export * from "./schema";
