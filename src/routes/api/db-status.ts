/**
 * GET /api/db-status — which DB backend is active (no secrets).
 * Useful to confirm Supabase/Postgres is wired after deploy.
 */
import { createFileRoute } from "@tanstack/react-router";
import { databaseUrl, dbSource, getSql, supabaseUrl } from "@/lib/db";

export const Route = createFileRoute("/api/db-status")({
  server: {
    handlers: {
      GET: async () => {
        const hasUrl = Boolean(databaseUrl);
        let ping: "ok" | "error" | "skipped" = "skipped";
        let detail: string | null = null;
        let tables: string[] = [];

        if (hasUrl || dbSource === "pglite") {
          try {
            const sql = await getSql();
            await sql.query(
              `CREATE TABLE IF NOT EXISTS content_catalog (
                 id INTEGER PRIMARY KEY,
                 payload TEXT NOT NULL,
                 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
               )`,
            );
            await sql.query(
              `CREATE TABLE IF NOT EXISTS site_settings (
                 id INTEGER PRIMARY KEY,
                 payload TEXT NOT NULL,
                 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
               )`,
            );
            const rows = await sql.query<{ n: number }>("SELECT 1::int AS n");
            ping = rows.length ? "ok" : "error";
            const cat = await sql.query("SELECT id FROM content_catalog LIMIT 1");
            const set = await sql.query("SELECT id FROM site_settings LIMIT 1");
            tables = [
              `content_catalog:${cat.length ? "has_row" : "empty"}`,
              `site_settings:${set.length ? "has_row" : "empty"}`,
            ];
          } catch (err) {
            ping = "error";
            detail = err instanceof Error ? err.message : String(err);
          }
        }

        return Response.json(
          {
            backend: dbSource,
            durable: dbSource === "postgres",
            hasConnectionUrl: hasUrl,
            hasSupabaseUrl: Boolean(supabaseUrl),
            ping,
            tables,
            detail,
            hint:
              dbSource === "postgres"
                ? "Using real Postgres (Supabase/POSTGRES_URL). Saves should persist across deploys."
                : "No POSTGRES_URL/DATABASE_URL — using PGLite (ephemeral). Set Supabase env vars for durable storage.",
          },
          {
            headers: {
              "cache-control": "no-store",
              "access-control-allow-origin": "*",
            },
          },
        );
      },
    },
  },
});
