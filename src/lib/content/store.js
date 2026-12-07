import { SEED } from "./seed";
export const CATALOG_KEY = "krittin-strapi-catalog-v1";
export function loadCatalog() {
    if (typeof localStorage === "undefined")
        return SEED;
    try {
        const raw = localStorage.getItem(CATALOG_KEY);
        if (!raw)
            return SEED;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.entries) || !Array.isArray(parsed.media))
            return SEED;
        return parsed;
    }
    catch {
        return SEED;
    }
}
export function saveCatalog(catalog) {
    localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
}
export function nextId(items) {
    return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}
export function entriesIn(catalog, category) {
    return catalog.entries
        .filter((entry) => entry.category === category)
        .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}
export function findEntry(catalog, category, slug) {
    return catalog.entries.find((entry) => entry.category === category && entry.slug === slug);
}
export function mediaOf(catalog, id) {
    if (id == null)
        return null;
    return catalog.media.find((file) => file.id === id) ?? null;
}
export async function fileToDataUrl(file) {
    const bitmap = await createImageBitmap(file);
    const maxEdge = 1400;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context)
        throw new Error("canvas");
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.82);
}
