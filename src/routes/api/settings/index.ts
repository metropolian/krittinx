/**
 * GET  /api/settings  — load site settings from the database
 * PUT  /api/settings  — save site settings (studio Settings panel)
 */
import { createFileRoute } from "@tanstack/react-router";
import { loadSettingsFromDb, saveSettingsToDb } from "@/lib/content/catalog.server";
import type { SiteSettings } from "@/lib/content/types";

const headers = {
  "access-control-allow-origin": "*",
  "content-type": "application/json",
};

export const Route = createFileRoute("/api/settings/")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const settings = await loadSettingsFromDb();
          return Response.json(settings, { headers });
        } catch (err) {
          console.error("[api/settings GET]", err);
          return Response.json(
            { error: "Failed to load settings" },
            { status: 500, headers },
          );
        }
      },
      PUT: async ({ request }) => {
        try {
          const body = (await request.json()) as SiteSettings;
          if (!body || typeof body !== "object") {
            return Response.json({ error: "Invalid settings body" }, { status: 400, headers });
          }
          await saveSettingsToDb(body);
          return Response.json({ ok: true }, { headers });
        } catch (err) {
          console.error("[api/settings PUT]", err);
          return Response.json(
            { error: "Failed to save settings" },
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
