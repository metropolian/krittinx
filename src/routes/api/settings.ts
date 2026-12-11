/**
 * GET/PUT /api/settings — site settings (database only, no client localStorage)
 */
import { createFileRoute } from "@tanstack/react-router";
import { loadSettingsFromDb, saveSettingsToDb } from "@/lib/content/catalog.server";
import type { SiteSettings } from "@/lib/content/types";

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

export const Route = createFileRoute("/api/settings")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const settings = await loadSettingsFromDb();
          return json(settings);
        } catch (err) {
          console.error("[api/settings GET]", err);
          return json(
            {
              error: "Failed to load settings",
              detail: err instanceof Error ? err.message : String(err),
            },
            500,
          );
        }
      },
      PUT: async ({ request }) => {
        try {
          const body = (await request.json()) as SiteSettings;
          if (!body || typeof body !== "object") {
            return json({ error: "Invalid settings body" }, 400);
          }
          const meta = await saveSettingsToDb(body);
          return json({ ok: true, ...meta, settings: body });
        } catch (err) {
          console.error("[api/settings PUT]", err);
          return json(
            {
              error: "Failed to save settings",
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
