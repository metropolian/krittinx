/**
 * Server-side catalog + settings persistence.
 *
 * Backends (in order):
 *  1. Postgres when DATABASE_URL is set (durable across deploys)
 *  2. PGLite in-process (dev / same isolate only)
 *  3. Process memory fallback
 *
 * Always update memory first so same-isolate GET after PUT sees the write.
 * API handlers should return { backend, durable } so the client can be honest.
 */
import { dbSource, getSql } from "@/lib/db";
import { DEFAULT_SETTINGS } from "./default-settings";
import { SEED } from "./seed";
import type { Catalog, SiteSettings } from "./types";

export type PersistMeta = {
  backend: "neon" | "pglite" | "memory";
  durable: boolean;
};

type Store = {
  catalog: Catalog | null;
  settings: SiteSettings | null;
};

const g = globalThis as typeof globalThis & { __krittinContentStore__?: Store };
function mem(): Store {
  g.__krittinContentStore__ ??= { catalog: null, settings: null };
  return g.__krittinContentStore__;
}

let schemaReady: Promise<boolean> | null = null;
let dbUsable: boolean | null = null;

function currentMeta(): PersistMeta {
  if (dbUsable === true) {
    return {
      backend: dbSource === "neon" ? "neon" : "pglite",
      durable: dbSource === "neon",
    };
  }
  return { backend: "memory", durable: false };
}

async function ensureSchema(): Promise<boolean> {
  if (dbUsable === false) return false;
  if (!schemaReady) {
    schemaReady = (async () => {
      try {
        const sql = await getSql();
        await sql.query(
          `CREATE TABLE IF NOT EXISTS content_catalog (
             id INTEGER PRIMARY KEY,
             payload TEXT NOT NULL,
             updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
           )`,
        );
        await sql.query(
          `CREATE TABLE IF NOT EXISTS site_settings (
             id INTEGER PRIMARY KEY,
             payload TEXT NOT NULL,
             updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
           )`,
        );
        dbUsable = true;
        return true;
      } catch (err) {
        console.error("[catalog.server] DB schema failed, using memory store:", err);
        dbUsable = false;
        schemaReady = null;
        return false;
      }
    })();
  }
  return schemaReady;
}

function parseJson<T>(value: unknown): T | null {
  if (value == null) return null;
  if (typeof value === "object") return value as T;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }
  return null;
}

export async function loadCatalogFromDb(): Promise<Catalog> {
  if (mem().catalog) {
    return structuredClone(mem().catalog!);
  }

  const ok = await ensureSchema();
  if (!ok) {
    mem().catalog = structuredClone(SEED);
    return structuredClone(mem().catalog!);
  }

  try {
    const sql = await getSql();
    const rows = await sql.query<{ payload: unknown }>(
      "SELECT payload FROM content_catalog WHERE id = 1",
    );
    if (!rows.length) {
      await saveCatalogToDb(SEED);
      return structuredClone(SEED);
    }
    const parsed = parseJson<Catalog>(rows[0]!.payload);
    if (!parsed || !Array.isArray(parsed.entries) || !Array.isArray(parsed.media)) {
      await saveCatalogToDb(SEED);
      return structuredClone(SEED);
    }
    mem().catalog = parsed;
    return parsed;
  } catch (err) {
    console.error("[catalog.server] loadCatalog failed:", err);
    if (!mem().catalog) mem().catalog = structuredClone(SEED);
    return structuredClone(mem().catalog!);
  }
}

export async function saveCatalogToDb(catalog: Catalog): Promise<PersistMeta> {
  mem().catalog = catalog;
  const ok = await ensureSchema();
  if (!ok) return currentMeta();

  try {
    const sql = await getSql();
    const payload = JSON.stringify(catalog);
    await sql.query(
      `INSERT INTO content_catalog (id, payload, updated_at)
       VALUES (1, $1, now())
       ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()`,
      [payload],
    );
    return currentMeta();
  } catch (err) {
    console.error("[catalog.server] saveCatalog DB write failed (kept in memory):", err);
    dbUsable = false;
    return currentMeta();
  }
}

export async function loadSettingsFromDb(): Promise<SiteSettings> {
  if (mem().settings) {
    return {
      ...mem().settings!,
      socials: [...(mem().settings!.socials ?? [])],
    };
  }

  const ok = await ensureSchema();
  const fallback = (): SiteSettings => {
    if (!mem().settings) {
      mem().settings = { ...DEFAULT_SETTINGS, socials: [...DEFAULT_SETTINGS.socials] };
    }
    return { ...mem().settings!, socials: [...(mem().settings!.socials ?? [])] };
  };

  if (!ok) return fallback();

  try {
    const sql = await getSql();
    const rows = await sql.query<{ payload: unknown }>(
      "SELECT payload FROM site_settings WHERE id = 1",
    );
    if (!rows.length) {
      await saveSettingsToDb(DEFAULT_SETTINGS);
      return fallback();
    }
    const parsed = parseJson<Partial<SiteSettings>>(rows[0]!.payload);
    if (!parsed) {
      await saveSettingsToDb(DEFAULT_SETTINGS);
      return fallback();
    }
    const next = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      socials: Array.isArray(parsed.socials) ? parsed.socials : DEFAULT_SETTINGS.socials,
    };
    mem().settings = next;
    return next;
  } catch (err) {
    console.error("[catalog.server] loadSettings failed:", err);
    return fallback();
  }
}

export async function saveSettingsToDb(settings: SiteSettings): Promise<PersistMeta> {
  mem().settings = settings;
  const ok = await ensureSchema();
  if (!ok) return currentMeta();

  try {
    const sql = await getSql();
    const payload = JSON.stringify(settings);
    await sql.query(
      `INSERT INTO site_settings (id, payload, updated_at)
       VALUES (1, $1, now())
       ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()`,
      [payload],
    );
    return currentMeta();
  } catch (err) {
    console.error("[catalog.server] saveSettings DB write failed (kept in memory):", err);
    dbUsable = false;
    return currentMeta();
  }
}
