import { useCallback, useEffect, useState } from "react";
import { DEFAULT_SETTINGS } from "./default-settings";
import type { SiteSettings } from "./types";

/** Site settings from the server database (`/api/settings`). */
export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/settings/");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as SiteSettings;
      setSettings({
        ...DEFAULT_SETTINGS,
        ...data,
        socials: Array.isArray(data.socials) ? data.socials : DEFAULT_SETTINGS.socials,
      });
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

  const save = useCallback(async (next: SiteSettings) => {
    setSettings(next);
    const res = await fetch("/api/settings/", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(next),
    });
    if (!res.ok) {
      let detail = "";
      try {
        const body = (await res.json()) as { detail?: string; error?: string };
        detail = body.detail || body.error || "";
      } catch { /* ignore */ }
      const msg = detail ? `Save failed (${res.status}): ${detail}` : `Save failed (${res.status})`;
      setError(msg);
      throw new Error(msg);
    }
    setError(null);
  }, []);

  const patch = useCallback(
    async (partial: Partial<SiteSettings>) => {
      const next = { ...settings, ...partial };
      await save(next);
    },
    [save, settings],
  );

  const reset = useCallback(async () => {
    const next = { ...DEFAULT_SETTINGS, socials: [...DEFAULT_SETTINGS.socials] };
    await save(next);
  }, [save]);

  return {
    settings,
    loading,
    error,
    save,
    patch,
    reset,
    refresh,
  };
}
