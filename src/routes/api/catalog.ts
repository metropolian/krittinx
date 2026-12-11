/**
 * GET/PUT /api/catalog — content catalog (database only, no client localStorage)
 */
import { createFileRoute } from "@tanstack/react-router";
import { loadCatalogFromDb, saveCatalogToDb } from "@/lib/content/catalog.server";
import type { Catalog } from "@/lib/content/types";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, PUT, OPTIONS",
  "access-control-allow-headers": "content-type",
  "cache-control": "no-store",
};

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { ...cors, "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/catalog")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const catalog = await loadCatalogFromDb();
          return json(catalog);
        } catch (err) {
          console.error("[api/catalog GET]", err);
          return json(
            {
              error: "Failed to load catalog",
              detail: err instanceof Error ? err.message : String(err),
            },
            500,
          );
        }
      },
      PUT: async ({ request }) => {
        try {
          const body = (await request.json()) as Catalog;
          if (!body || !Array.isArray(body.entries) || !Array.isArray(body.media)) {
            return json({ error: "Invalid catalog body" }, 400);
          }
          const meta = await saveCatalogToDb(body);
          return json({ ok: true, ...meta, catalog: body, entryCount: body.entries.length });
        } catch (err) {
          console.error("[api/catalog PUT]", err);
          return json(
            {
              error: "Failed to save catalog",
              detail: err instanceof Error ? err.message : String(err),
            },
            500,
          );
        }
      },
      OPTIONS: async () => new Response(null, { status: 204, headers: cors }),
    },
  },
});
