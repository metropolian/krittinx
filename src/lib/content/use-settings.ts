import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS } from "./default-settings";
import { loadSettings, saveSettings } from "./store";
import type { SiteSettings } from "./types";

/** Load/save site-wide single settings from localStorage. */
export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  return {
    settings,
    save(next: SiteSettings) {
      saveSettings(next);
      setSettings(next);
    },
    patch(partial: Partial<SiteSettings>) {
      const next = { ...settings, ...partial };
      saveSettings(next);
      setSettings(next);
    },
    reset() {
      localStorage.removeItem("krittin-site-settings-v1");
      setSettings(DEFAULT_SETTINGS);
    },
  };
}
