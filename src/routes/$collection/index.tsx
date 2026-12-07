import { createFileRoute } from "@tanstack/react-router";
import { SiteChrome } from "@/components/SiteChrome";
import { EntryList } from "@/components/ContentViews";
import { COLLECTIONS, isCollection } from "@/lib/content/types";
import { entriesIn } from "@/lib/content/store";
import { useCatalog } from "@/lib/content/use-catalog";

export const Route = createFileRoute("/$collection/")({
  component: CollectionPage,
});

function CollectionPage() {
  const { collection } = Route.useParams();
  const { catalog, mediaOf } = useCatalog();

  if (!isCollection(collection)) {
    return (
      <SiteChrome active="">
        <div className="container py-5">
          <h1 className="h3">ไม่พบหน้านี้</h1>
        </div>
      </SiteChrome>
    );
  }

  const entries = entriesIn(catalog, collection);

  return (
    <SiteChrome active={collection}>
      <div className="container py-4">
        <h1 className="k-display">
          <span className="k-rule">{COLLECTIONS[collection].label}</span>
        </h1>
        <EntryList collection={collection} entries={entries} mediaOf={mediaOf} />
      </div>
    </SiteChrome>
  );
}
