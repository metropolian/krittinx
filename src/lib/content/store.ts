import { SEED } from "./seed";
import type { Catalog, Collection, Entry, MediaFile } from "./types";

export const CATALOG_KEY = "krittin-strapi-catalog-v1";

export function loadCatalog(): Catalog {
  if (typeof localStorage === "undefined") return SEED;
  try {
    const raw = localStorage.getItem(CATALOG_KEY);
    if (!raw) return SEED;
    const parsed = JSON.parse(raw) as Catalog;
    if (!Array.isArray(parsed.entries) || !Array.isArray(parsed.media)) return SEED;
    return parsed;
  } catch {
    return SEED;
  }
}

export function saveCatalog(catalog: Catalog) {
  localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
}

export function nextId(items: Array<{ id: number }>): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

export function entriesIn(catalog: Catalog, category: Collection): Entry[] {
  return catalog.entries
    .filter((entry) => entry.category === category)
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

export function findEntry(catalog: Catalog, category: Collection, slug: string): Entry | undefined {
  return catalog.entries.find((entry) => entry.category === category && entry.slug === slug);
}

export function mediaOf(catalog: Catalog, id: number | null): MediaFile | null {
  if (id == null) return null;
  return catalog.media.find((file) => file.id === id) ?? null;
}

export async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxEdge = 1400;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}
