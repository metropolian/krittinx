import { createFileRoute } from "@tanstack/react-router";
import { loadCatalogFromDb } from "@/lib/content/catalog.server";
import { strapiList, toStrapiEntry, toStrapiMedia } from "@/lib/content/present";
import { isCollection, type Collection } from "@/lib/content/types";

export const Route = createFileRoute("/api/strapi/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const url = new URL(request.url);
        const parts = (params._splat ?? "").split("/").filter(Boolean);
        const collection = parts[0] ?? "";
        const key = parts[1];
        const headers = { "access-control-allow-origin": "*", "cache-control": "no-store" };

        let catalog;
        try {
          catalog = await loadCatalogFromDb();
        } catch (err) {
          console.error("[api/strapi]", err);
          return Response.json(
            { data: null, error: { status: 500, message: "Database error" } },
            { status: 500, headers },
          );
        }

        if (collection === "upload" && key === "files") {
          return Response.json({ data: catalog.media.map(toStrapiMedia) }, { headers });
        }

        const categoryFilter = url.searchParams.get("filters[category][$eq]");
        const pool =
          collection === "posts"
            ? catalog.entries.filter((entry) => !categoryFilter || entry.category === categoryFilter)
            : isCollection(collection)
              ? catalog.entries.filter((entry) => entry.category === (collection as Collection))
              : null;

        if (!pool) {
          return Response.json(
            { data: null, error: { status: 404, name: "NotFoundError", message: "Unknown Strapi collection" } },
            { status: 404, headers },
          );
        }

        if (key) {
          const entry = pool.find(
            (item) => item.slug === key || item.documentId === key || String(item.id) === key,
          );
          if (!entry) {
            return Response.json(
              { data: null, error: { status: 404, name: "NotFoundError", message: "Not found" } },
              { status: 404, headers },
            );
          }
          return Response.json({ data: toStrapiEntry(entry, catalog.media), meta: {} }, { headers });
        }

        const page = Number(url.searchParams.get("pagination[page]") ?? "1") || 1;
        const pageSize = Number(url.searchParams.get("pagination[pageSize]") ?? "25") || 25;
        return Response.json(strapiList(pool, catalog.media, page, pageSize), { headers });
      },
    },
  },
});
