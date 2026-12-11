/**
 * Shared catalog provider — one fetch for the whole app.
 * Studio saves update this context so homepage / list / detail show new posts immediately.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SEED } from "./seed";
import { mediaOf as mediaOfStore } from "./store";
import type { Catalog, MediaFile } from "./types";

type CatalogContextValue = {
  catalog: Catalog;
  loading: boolean;
  error: string | null;
  mediaOf: (id: number | null) => MediaFile | null;
  replace: (next: Catalog) => Promise<void>;
  reset: () => Promise<void>;
  refresh: () => Promise<void>;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

async function fetchCatalog(): Promise<Catalog> {
  const res = await fetch("/api/catalog", { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as Catalog;
  if (!Array.isArray(data.entries) || !Array.isArray(data.media)) {
    throw new Error("Invalid catalog payload");
  }
  return data;
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>(SEED);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchCatalog();
      setCatalog(data);
      setError(null);
    } catch (err) {
      console.warn("[CatalogProvider] load failed, keeping current/seed", err);
      setError(err instanceof Error ? err.message : "load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") void refresh();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  const replace = useCallback(async (next: Catalog) => {
    setCatalog(next);
    const res = await fetch("/api/catalog", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(next),
      cache: "no-store",
    });
    if (!res.ok) {
      const msg = `Save failed (${res.status})`;
      setError(msg);
      throw new Error(msg);
    }
    setError(null);
    try {
      const confirmed = await fetchCatalog();
      setCatalog(confirmed);
    } catch {
      /* keep optimistic next */
    }
  }, []);

  const reset = useCallback(async () => {
    await replace(structuredClone(SEED));
  }, [replace]);

  const value = useMemo<CatalogContextValue>(
    () => ({
      catalog,
      loading,
      error,
      mediaOf: (id) => mediaOfStore(catalog, id),
      replace,
      reset,
      refresh,
    }),
    [catalog, loading, error, replace, reset, refresh],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used within CatalogProvider");
  }
  return ctx;
}
