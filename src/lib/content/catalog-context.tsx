/**
 * Shared catalog provider — one source of truth for Studio + public pages.
 *
 * Load order: server API, then merge with browser localStorage (whichever is richer).
 * Save order: localStorage first (always durable in-browser), then PUT /api/catalog.
 * Never let a poorer server response wipe a richer local catalog.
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
import {
  pickRicherCatalog,
  readLocalCatalog,
  writeLocalCatalog,
} from "./browser-store";
import { SEED } from "./seed";
import { mediaOf as mediaOfStore } from "./store";
import type { Catalog, MediaFile } from "./types";

type CatalogContextValue = {
  catalog: Catalog;
  loading: boolean;
  error: string | null;
  lastSaveBackend: string | null;
  mediaOf: (id: number | null) => MediaFile | null;
  replace: (next: Catalog) => Promise<{ backend: string; durable: boolean }>;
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
  const [catalog, setCatalog] = useState<Catalog>(() => {
    const local = readLocalCatalog();
    return local?.catalog ?? SEED;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSaveBackend, setLastSaveBackend] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const remote = await fetchCatalog();
      const local = readLocalCatalog()?.catalog ?? null;
      const merged = pickRicherCatalog(remote, local);
      setCatalog(merged);
      writeLocalCatalog(merged);
      if (local && pickRicherCatalog(remote, local) === local && local.entries.length > remote.entries.length) {
        void fetch("/api/catalog", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(local),
          cache: "no-store",
        }).catch(() => undefined);
      }
      setError(null);
    } catch (err) {
      console.warn("[CatalogProvider] load failed, using local/seed", err);
      const local = readLocalCatalog()?.catalog;
      if (local) setCatalog(local);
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
    writeLocalCatalog(next);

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

    let backend = "unknown";
    let durable = false;
    try {
      const body = (await res.json()) as { backend?: string; durable?: boolean };
      backend = body.backend ?? "unknown";
      durable = !!body.durable;
    } catch {
      /* ok */
    }
    setLastSaveBackend(backend);
    setError(null);

    try {
      const confirmed = await fetchCatalog();
      if (confirmed.entries.length >= next.entries.length) {
        setCatalog(confirmed);
        writeLocalCatalog(confirmed);
      }
    } catch {
      /* keep optimistic next */
    }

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
