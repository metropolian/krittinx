import { createFileRoute } from "@tanstack/react-router";
import { loadCatalogFromDb } from "@/lib/content/catalog.server";
import { toWordPressPost } from "@/lib/content/present";
import { isCollection } from "@/lib/content/types";

export const Route = createFileRoute("/api/wp/posts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const category = url.searchParams.get("categories") ?? url.searchParams.get("category");
        const slug = url.searchParams.get("slug");
        const catalog = await loadCatalogFromDb();
        let entries = catalog.entries;
        if (category && isCollection(category)) {
          entries = entries.filter((entry) => entry.category === category);
        }
        if (slug) entries = entries.filter((entry) => entry.slug === slug);
        const body = entries.map((entry) => toWordPressPost(entry, catalog.media));
        return Response.json(body, {
          headers: {
            "access-control-allow-origin": "*",
            "cache-control": "no-store",
            "x-wp-total": String(body.length),
          },
        });
      },
    },
  },
});
