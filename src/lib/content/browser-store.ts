/**
 * Browser durable mirror for catalog + settings.
 * Used when the server runs without DATABASE_URL (ephemeral PGLite / memory
 * per serverless isolate). Survives reload in the same browser.
 */
import type { Catalog, SiteSettings } from "./types";

const CATALOG_KEY = "krittin.catalog.v1";
const SETTINGS_KEY = "krittin.settings.v1";

type CatalogEnvelope = {
  savedAt: number;
  catalog: Catalog;
};

type SettingsEnvelope = {
  savedAt: number;
  settings: SiteSettings;
};

function canUseStorage(): boolean {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

export function readLocalCatalog(): CatalogEnvelope | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(CATALOG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CatalogEnvelope;
    if (!parsed?.catalog || !Array.isArray(parsed.catalog.entries) || !Array.isArray(parsed.catalog.media)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeLocalCatalog(catalog: Catalog): void {
  if (!canUseStorage()) return;
  try {
    const envelope: CatalogEnvelope = { savedAt: Date.now(), catalog };
    window.localStorage.setItem(CATALOG_KEY, JSON.stringify(envelope));
  } catch (err) {
    console.warn("[browser-store] catalog write failed", err);
  }
}

export function readLocalSettings(): SettingsEnvelope | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SettingsEnvelope;
    if (!parsed?.settings || typeof parsed.settings !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeLocalSettings(settings: SiteSettings): void {
  if (!canUseStorage()) return;
  try {
    const envelope: SettingsEnvelope = { savedAt: Date.now(), settings };
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(envelope));
  } catch (err) {
    console.warn("[browser-store] settings write failed", err);
  }
}

/** Prefer the catalog that looks more edited (more entries / higher ids / newer). */
export function pickRicherCatalog(a: Catalog, b: Catalog | null): Catalog {
  if (!b) return a;
  const score = (c: Catalog) => {
    const maxId = c.entries.reduce((m, e) => Math.max(m, e.id), 0);
    return c.entries.length * 1_000_000 + maxId * 1_000 + c.media.length;
  };
  return score(b) > score(a) ? b : a;
}
