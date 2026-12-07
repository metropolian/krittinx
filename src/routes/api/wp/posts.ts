import { createFileRoute } from "@tanstack/react-router";
import { toWordPressPost } from "@/lib/content/present";
import { SEED } from "@/lib/content/seed";
import { isCollection } from "@/lib/content/types";

export const Route = createFileRoute("/api/wp/posts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const category = url.searchParams.get("categories") ?? "";
        const slug = url.searchParams.get("slug") ?? "";
        let entries = SEED.entries;
        if (category && isCollection(category)) {
          entries = entries.filter((entry) => entry.category === category);
        }
        if (slug) entries = entries.filter((entry) => entry.slug === slug);
        const body = entries.map((entry) => toWordPressPost(entry, SEED.media));
        return Response.json(body, {
          headers: {
            "access-control-allow-origin": "*",
            "x-wp-total": String(body.length),
          },
        });
      },
    },
  },
});
