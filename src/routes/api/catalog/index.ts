/**
 * GET  /api/catalog  — load entries + media from the database
 * PUT  /api/catalog  — replace catalog (studio save)
 */
import { createFileRoute } from "@tanstack/react-router";
import { loadCatalogFromDb, saveCatalogToDb } from "@/lib/content/catalog.server";
import type { Catalog } from "@/lib/content/types";

const headers = {
  "access-control-allow-origin": "*",
  "content-type": "application/json",
};

export const Route = createFileRoute("/api/catalog/")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const catalog = await loadCatalogFromDb();
          return Response.json(catalog, { headers });
        } catch (err) {
          console.error("[api/catalog GET]", err);
          return Response.json(
            { error: "Failed to load catalog" },
            { status: 500, headers },
          );
        }
      },
      PUT: async ({ request }) => {
        try {
          const body = (await request.json()) as Catalog;
          if (!body || !Array.isArray(body.entries) || !Array.isArray(body.media)) {
            return Response.json({ error: "Invalid catalog body" }, { status: 400, headers });
          }
          await saveCatalogToDb(body);
          return Response.json({ ok: true }, { headers });
        } catch (err) {
          console.error("[api/catalog PUT]", err);
          return Response.json(
            { error: "Failed to save catalog" },
            { status: 500, headers },
          );
        }
      },
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            ...headers,
            "access-control-allow-methods": "GET, PUT, OPTIONS",
            "access-control-allow-headers": "content-type",
          },
        }),
    },
  },
});
