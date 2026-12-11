import { useCallback, useEffect, useState } from "react";
import { DEFAULT_SETTINGS } from "./default-settings";
import type { SiteSettings } from "./types";

function normalize(data: Partial<SiteSettings> | null | undefined): SiteSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...(data ?? {}),
    socials: Array.isArray(data?.socials) ? data!.socials! : DEFAULT_SETTINGS.socials,
  };
}

type SaveResult = { backend: string; durable: boolean };

/**
 * Site settings — server API only (no localStorage).
 * Values come from GET /api/settings and persist via PUT /api/settings.
 */
export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastBackend, setLastBackend] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as SiteSettings;
      setSettings(normalize(data));
      setError(null);
    } catch (err) {
      console.warn("[useSettings] load failed", err);
      setError(err instanceof Error ? err.message : "load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const save = useCallback(async (next: SiteSettings): Promise<SaveResult> => {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(next),
      cache: "no-store",
    });
    let body: {
      ok?: boolean;
      backend?: string;
      durable?: boolean;
      settings?: SiteSettings;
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
    const confirmed = normalize(body.settings ?? next);
    setSettings(confirmed);
    const backend = body.backend ?? "unknown";
    const durable = !!body.durable;
    setLastBackend(backend);
    setError(null);
    return { backend, durable };
  }, []);

  const patch = useCallback(
    async (partial: Partial<SiteSettings>) => {
      const next = { ...settings, ...partial };
      return save(next);
    },
    [save, settings],
  );

  const reset = useCallback(async () => {
    const next = { ...DEFAULT_SETTINGS, socials: [...DEFAULT_SETTINGS.socials] };
    return save(next);
  }, [save]);

  return {
    settings,
    loading,
    error,
    lastBackend,
    save,
    patch,
    reset,
    refresh,
  };
}
