import { useEffect, useState } from "react";
import { SEED } from "./seed";
import { loadCatalog, mediaOf, saveCatalog } from "./store";
import type { Catalog } from "./types";

export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog>(SEED);

  useEffect(() => {
    setCatalog(loadCatalog());
  }, []);

  return {
    catalog,
    mediaOf: (id: number | null) => mediaOf(catalog, id),
    replace(next: Catalog) {
      saveCatalog(next);
      setCatalog(next);
    },
    reset() {
      localStorage.removeItem("krittin-strapi-catalog-v1");
      setCatalog(SEED);
    },
  };
}
