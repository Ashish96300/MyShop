import { defineConfig } from "drizzle-kit";

// drizzle-kit does not read .env.local by itself.
for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // File not present; fall back to the real environment.
  }
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    // Not needed for `db:generate`; required for `db:migrate` and `db:studio`.
    url: process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});
