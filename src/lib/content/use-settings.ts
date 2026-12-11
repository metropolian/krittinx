import { useCallback, useEffect, useState } from "react";
import { readLocalSettings, writeLocalSettings } from "./browser-store";
import { DEFAULT_SETTINGS } from "./default-settings";
import type { SiteSettings } from "./types";

function normalize(data: Partial<SiteSettings> | null | undefined): SiteSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...(data ?? {}),
    socials: Array.isArray(data?.socials) ? data!.socials : DEFAULT_SETTINGS.socials,
  };
}

/** Site settings: server + browser localStorage mirror. */
export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings>(() =>
    normalize(readLocalSettings()?.settings),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastBackend, setLastBackend] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as SiteSettings;
      const remote = normalize(data);
      const local = readLocalSettings()?.settings;
      const filled = (s: SiteSettings) =>
        [s.email, s.phone, s.address, s.line_id, s.facebook_url, s.subtitle].filter(Boolean).length;
      const next =
        local && filled(normalize(local)) > filled(remote) ? normalize(local) : remote;
      setSettings(next);
      writeLocalSettings(next);
      if (local && filled(normalize(local)) > filled(remote)) {
        void fetch("/api/settings", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(normalize(local)),
          cache: "no-store",
        }).catch(() => undefined);
      }
      setError(null);
    } catch (err) {
      console.warn("[useSettings] load failed", err);
      const local = readLocalSettings()?.settings;
      if (local) setSettings(normalize(local));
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
    writeLocalSettings(next);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(next),
      cache: "no-store",
    });
    if (!res.ok) {
      let detail = "";
      try {
        const body = (await res.json()) as { detail?: string; error?: string };
        detail = body.detail || body.error || "";
      } catch {
        /* ignore */
      }
      const msg = detail ? `Save failed (${res.status}): ${detail}` : `Save failed (${res.status})`;
      setError(msg);
      throw new Error(msg);
    }
    try {
      const body = (await res.json()) as { backend?: string; durable?: boolean };
      setLastBackend(body.backend ?? null);
    } catch {
      /* ignore */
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
    lastBackend,
    save,
    patch,
    reset,
    refresh,
  };
}
