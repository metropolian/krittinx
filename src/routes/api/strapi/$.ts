import { createFileRoute } from "@tanstack/react-router";
import { strapiList, toStrapiEntry, toStrapiMedia } from "@/lib/content/present";
import { SEED } from "@/lib/content/seed";
import { isCollection, type Collection } from "@/lib/content/types";

export const Route = createFileRoute("/api/strapi/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const url = new URL(request.url);
        const parts = (params._splat ?? "").split("/").filter(Boolean);
        const collection = parts[0] ?? "";
        const key = parts[1];
        const headers = { "access-control-allow-origin": "*", "cache-control": "public, max-age=60" };

        if (collection === "upload" && key === "files") {
          return Response.json(
            { data: SEED.media.map(toStrapiMedia) },
            { headers },
          );
        }

        const categoryFilter = url.searchParams.get("filters[category][$eq]");
        const pool =
          collection === "posts"
            ? SEED.entries.filter((entry) => !categoryFilter || entry.category === categoryFilter)
            : isCollection(collection)
              ? SEED.entries.filter((entry) => entry.category === (collection as Collection))
              : null;

        if (!pool) {
          return Response.json(
            { data: null, error: { status: 404, name: "NotFoundError", message: "Unknown Strapi collection" } },
            { status: 404, headers },
          );
        }

        if (key) {
          const entry = pool.find((item) => item.slug === key || item.documentId === key || String(item.id) === key);
          if (!entry) {
            return Response.json(
              { data: null, error: { status: 404, name: "NotFoundError", message: "Not found" } },
              { status: 404, headers },
            );
          }
          return Response.json({ data: toStrapiEntry(entry, SEED.media), meta: {} }, { headers });
        }

        const page = Number(url.searchParams.get("pagination[page]") ?? "1") || 1;
        const pageSize = Number(url.searchParams.get("pagination[pageSize]") ?? "25") || 25;
        return Response.json(strapiList(pool, SEED.media, page, pageSize), { headers });
      },
    },
  },
});
