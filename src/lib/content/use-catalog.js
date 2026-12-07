import { useEffect, useState } from "react";
import { SEED } from "./seed";
import { loadCatalog, mediaOf, saveCatalog } from "./store";
export function useCatalog() {
    const [catalog, setCatalog] = useState(SEED);
    useEffect(() => {
        setCatalog(loadCatalog());
    }, []);
    return {
        catalog,
        mediaOf: (id) => mediaOf(catalog, id),
        replace(next) {
            saveCatalog(next);
            setCatalog(next);
        },
        reset() {
            localStorage.removeItem("krittin-strapi-catalog-v1");
            setCatalog(SEED);
        },
    };
}
