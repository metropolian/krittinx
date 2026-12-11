/**
 * Shared catalog provider — server API only (no localStorage).
 * Studio + public pages share one in-memory tree after load/save.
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

type SaveMeta = { backend: string; durable: boolean };

type CatalogContextValue = {
  catalog: Catalog;
  loading: boolean;
  error: string | null;
  lastSaveBackend: string | null;
  mediaOf: (id: number | null) => MediaFile | null;
  replace: (next: Catalog) => Promise<SaveMeta>;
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
  const [lastSaveBackend, setLastSaveBackend] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchCatalog();
      setCatalog(data);
      setError(null);
    } catch (err) {
      console.warn("[CatalogProvider] load failed", err);
      setError(err instanceof Error ? err.message : "load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const replace = useCallback(async (next: Catalog): Promise<SaveMeta> => {
    const res = await fetch("/api/catalog", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(next),
      cache: "no-store",
    });
    let body: {
      ok?: boolean;
      backend?: string;
      durable?: boolean;
      catalog?: Catalog;
      error?: string;
      detail?: string;
    } = {};
    try {
      body = (await res.json()) as typeof body;
    } catch {
      /* ignore */
    }
    if (!res.ok) {
      const msg =
        body.detail || body.error
          ? `Save failed (${res.status}): ${body.detail || body.error}`
          : `Save failed (${res.status})`;
      setError(msg);
      throw new Error(msg);
    }
    const confirmed =
      body.catalog &&
      Array.isArray(body.catalog.entries) &&
      Array.isArray(body.catalog.media)
        ? body.catalog
        : next;
    setCatalog(confirmed);
    const backend = body.backend ?? "unknown";
    const durable = !!body.durable;
    setLastSaveBackend(backend);
    setError(null);
    return { backend, durable };
  }, []);

  const reset = useCallback(async () => {
    await replace(structuredClone(SEED));
  }, [replace]);

  const value = useMemo<CatalogContextValue>(
    () => ({
      catalog,
      loading,
      error,
      lastSaveBackend,
      mediaOf: (id) => mediaOfStore(catalog, id),
      replace,
      reset,
      refresh,
    }),
    [catalog, loading, error, lastSaveBackend, replace, reset, refresh],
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
