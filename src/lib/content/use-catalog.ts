import { useCallback, useEffect, useState } from "react";
import { SEED } from "./seed";
import { mediaOf } from "./store";
import type { Catalog } from "./types";

/**
 * Catalog state backed by the server database (`/api/catalog`).
 * Falls back to SEED while loading or if the request fails.
 */
export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog>(SEED);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog/");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as Catalog;
      if (!Array.isArray(data.entries) || !Array.isArray(data.media)) {
        throw new Error("Invalid catalog payload");
      }
      setCatalog(data);
      setError(null);
    } catch (err) {
      console.warn("[useCatalog] load failed, using seed", err);
      setError(err instanceof Error ? err.message : "load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    catalog,
    loading,
    error,
    mediaOf: (id: number | null) => mediaOf(catalog, id),
    async replace(next: Catalog) {
      setCatalog(next);
      const res = await fetch("/api/catalog/", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) {
        const msg = `Save failed (${res.status})`;
        setError(msg);
        throw new Error(msg);
      }
      setError(null);
    },
    async reset() {
      await fetch("/api/catalog/", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(SEED),
      });
      setCatalog(structuredClone(SEED));
      setError(null);
    },
    refresh,
  };
}
