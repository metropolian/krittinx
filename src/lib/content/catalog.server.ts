/**
 * Server-side catalog + settings persistence (Postgres / PGLite via getSql).
 * Ensures tables exist, then seeds from SEED / DEFAULT_SETTINGS on first read.
 */
import { getSql } from "@/lib/db";
import { DEFAULT_SETTINGS } from "./default-settings";
import { SEED } from "./seed";
import type { Catalog, SiteSettings } from "./types";

let schemaReady: Promise<void> | null = null;

/** Create tables if migrations have not run yet (Neon without migrate, cold start). */
export async function ensureContentSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const sql = await getSql();
      await sql.query(`
        CREATE TABLE IF NOT EXISTS content_catalog (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          payload JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `);
      await sql.query(`
        CREATE TABLE IF NOT EXISTS site_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          payload JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `);
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  await schemaReady;
}

function asObject<T>(value: unknown): T | null {
  if (value == null) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }
  if (typeof value === "object") return value as T;
  return null;
}

export async function loadCatalogFromDb(): Promise<Catalog> {
  await ensureContentSchema();
  const sql = await getSql();
  const rows = await sql.query<{ payload: unknown }>(
    "SELECT payload FROM content_catalog WHERE id = 1",
  );
  if (!rows.length) {
    await saveCatalogToDb(SEED);
    return structuredClone(SEED);
  }
  const parsed = asObject<Catalog>(rows[0]!.payload);
  if (!parsed || !Array.isArray(parsed.entries) || !Array.isArray(parsed.media)) {
    await saveCatalogToDb(SEED);
    return structuredClone(SEED);
  }
  return parsed;
}

export async function saveCatalogToDb(catalog: Catalog): Promise<void> {
  await ensureContentSchema();
  const sql = await getSql();
  const payload = JSON.stringify(catalog);
  await sql.query(
    `INSERT INTO content_catalog (id, payload, updated_at)
     VALUES (1, $1::text::jsonb, now())
     ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()`,
    [payload],
  );
}

export async function loadSettingsFromDb(): Promise<SiteSettings> {
  await ensureContentSchema();
  const sql = await getSql();
  const rows = await sql.query<{ payload: unknown }>(
    "SELECT payload FROM site_settings WHERE id = 1",
  );
  if (!rows.length) {
    await saveSettingsToDb(DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, socials: [...DEFAULT_SETTINGS.socials] };
  }
  const parsed = asObject<Partial<SiteSettings>>(rows[0]!.payload);
  if (!parsed) {
    await saveSettingsToDb(DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, socials: [...DEFAULT_SETTINGS.socials] };
  }
  return {
    ...DEFAULT_SETTINGS,
    ...parsed,
    socials: Array.isArray(parsed.socials) ? parsed.socials : DEFAULT_SETTINGS.socials,
  };
}

export async function saveSettingsToDb(settings: SiteSettings): Promise<void> {
  await ensureContentSchema();
  const sql = await getSql();
  const payload = JSON.stringify(settings);
  await sql.query(
    `INSERT INTO site_settings (id, payload, updated_at)
     VALUES (1, $1::text::jsonb, now())
     ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()`,
    [payload],
  );
}
