/**
 * Re-export shared catalog hook from CatalogProvider.
 * Public pages and Studio all share the same in-memory catalog after load/save.
 */
export { useCatalog, CatalogProvider } from "./catalog-context";
