#!/usr/bin/env node
/**
 * Deploy-time migrator (node-postgres).
 *
 * Connection precedence:
 *   POSTGRES_URL_NON_POOLING → POSTGRES_URL → POSTGRES_PRISMA_URL →
 *   DATABASE_URL → POSTGRES_USER/HOST/PASSWORD/DATABASE
 *
 * No URL → skip (PGLite migrates itself at runtime).
 */
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import pg from "pg";
import { pendingMigrations } from "./migration-plan.mjs";

function trimEnv(key) {
  const v = process.env[key];
  if (v == null) return undefined;
  const t = String(v).trim();
  return t.length ? t : undefined;
}

function buildUrlFromParts() {
  const user = trimEnv("POSTGRES_USER");
  const password = trimEnv("POSTGRES_PASSWORD");
  const host = trimEnv("POSTGRES_HOST");
  const database = trimEnv("POSTGRES_DATABASE");
  if (!user || !password || !host || !database) return undefined;
  const port = trimEnv("POSTGRES_PORT") ?? "5432";
  const enc = encodeURIComponent;
  return `postgresql://${enc(user)}:${enc(password)}@${host}:${port}/${database}`;
}

const databaseUrl =
  trimEnv("POSTGRES_URL_NON_POOLING") ??
  trimEnv("POSTGRES_URL") ??
  trimEnv("POSTGRES_PRISMA_URL") ??
  trimEnv("DATABASE_URL") ??
  buildUrlFromParts();

if (!databaseUrl) {
  console.log(
    "[migrate] No Postgres URL (POSTGRES_URL / DATABASE_URL / …) — skipping (PGLite migrates itself).",
  );
  process.exit(0);
}

const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");

function needsSsl(url) {
  return (
    url.includes("supabase") ||
    url.includes("sslmode=require") ||
    url.includes("neon.tech") ||
    url.includes("amazonaws.com")
  );
}

async function main() {
  let entries;
  try {
    entries = await readdir(migrationsDir);
  } catch {
    console.log("[migrate] no migrations/ directory — nothing to do.");
    return;
  }
  if (pendingMigrations(entries, []).length === 0) {
    console.log("[migrate] no migrations — nothing to do.");
    return;
  }

  console.log("[migrate] connecting…");
  const pool = new pg.Pool({
    connectionString: databaseUrl,
    max: 1,
    ssl: needsSsl(databaseUrl) ? { rejectUnauthorized: false } : undefined,
  });
  const client = await pool.connect();
  try {
    await client.query(
      "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())",
    );
    const applied = (await client.query("SELECT name FROM _migrations")).rows.map(
      (r) => r.name,
    );

    let count = 0;
    for (const { name } of pendingMigrations(entries, applied)) {
      const text = await readFile(join(migrationsDir, name), "utf8");
      try {
        await client.query("BEGIN");
        await client.query(text);
        await client.query("INSERT INTO _migrations (name) VALUES ($1)", [name]);
        await client.query("COMMIT");
      } catch (err) {
        console.error(`[migrate] error applying ${name}`);
        try {
          await client.query("ROLLBACK");
        } catch {
          /* keep original */
        }
        throw err;
      }
      console.log(`[migrate] applied ${name}`);
      count += 1;
    }
    console.log(
      count
        ? `[migrate] done — ${count} migration(s) applied.`
        : "[migrate] up to date.",
    );
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("[migrate] failed:", err?.message || err);
  for (const key of ["code", "detail", "hint", "position", "where"]) {
    if (err?.[key] != null) console.error(`[migrate]   ${key}: ${err[key]}`);
  }
  process.exit(1);
});
