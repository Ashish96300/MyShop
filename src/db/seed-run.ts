// Usage: npm run db:seed  (needs DATABASE_URL in .env.local)
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { seedCatalogue } from "./seed.ts";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // File not present; use the real environment.
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add your Neon connection string to .env.local first.");
  process.exit(1);
}

const summary = await seedCatalogue(drizzle(neon(url)));
console.log("Seeded:", summary);
