/**
 * Catalog helpers (client-safe). No localStorage — persistence is via /api/*.
 */
import type { Catalog, Collection, Entry, MediaFile } from "./types";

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

/** Compress an image file to a JPEG data URL for media library uploads. */
export async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxEdge = 1400;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}
