/**
 * Entry detail (`/$collection/$slug`) — single post with featured image
 * and sanitized HTML body via ContentViews.EntryArticle.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteChrome } from "@/components/SiteChrome";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EntryArticle } from "@/components/ContentViews";
import { COLLECTIONS, isCollection } from "@/lib/content/types";
import { findEntry } from "@/lib/content/store";
import { useCatalog } from "@/lib/content/use-catalog";

export const Route = createFileRoute("/$collection/$slug")({
  component: EntryPage,
});

function EntryPage() {
  const { collection, slug } = Route.useParams();
  const { catalog, mediaOf } = useCatalog();
  const entry = isCollection(collection) ? findEntry(catalog, collection, slug) : undefined;

  if (!isCollection(collection) || !entry) {
    return (
      <SiteChrome active="">
        <div className="container py-5">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "ไม่พบเนื้อหา" }]} />
          <h1 className="h3">ไม่พบเนื้อหา</h1>
          <Link to="/">กลับหน้าแรก</Link>
        </div>
      </SiteChrome>
    );
  }

  const collectionLabel = COLLECTIONS[collection].label;

  return (
    <SiteChrome active={collection}>
      <div className="container py-4" style={{ maxWidth: 980 }}>
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: collectionLabel, to: "/$collection", params: { collection } },
            { label: entry.title },
          ]}
        />
        <EntryArticle entry={entry} featured={mediaOf(entry.featuredImageId)} />
      </div>
    </SiteChrome>
  );
}
