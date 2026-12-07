/**
 * ContentViews — reusable display components for catalog entries.
 *
 * Used by collection list pages and single-entry pages:
 *  - Featured     → featured image (or placeholder)
 *  - EntryList    → grid/list of entries by collection type
 *  - EntryArticle → full article layout with sanitized HTML body
 */
import { Link } from "@tanstack/react-router";
import { COLLECTIONS, type Collection, type Entry } from "@/lib/content/types";
import { sanitizeHtml } from "@/lib/content/sanitize";
import type { MediaFile } from "@/lib/content/types";

/** Renders a featured image, or a neutral placeholder when media is missing. */
export function Featured({
  file,
  className,
  alt,
}: {
  file: MediaFile | null;
  className: string;
  alt: string;
}) {
  if (!file) {
    return <div className={className} style={{ background: "#e7eef6" }} />;
  }
  return <img src={file.url} alt={file.alternativeText || alt} className={className} />;
}

/**
 * Collection listing.
 * Layout adapts by collection:
 *  - books   → cover grid
 *  - gallery → image mosaic
 *  - other   → horizontal rows (thumbnail + title/excerpt)
 */
export function EntryList({
  collection,
  entries,
  mediaOf,
}: {
  collection: Collection;
  entries: Entry[];
  mediaOf: (id: number | null) => MediaFile | null;
}) {
  if (collection === "books") {
    return (
      <div className="row g-3">
        {entries.map((entry) => (
          <div className="col-6 col-md-3 k-book" key={entry.id}>
            <Link to="/$collection/$slug" params={{ collection, slug: entry.slug }}>
              <Featured file={mediaOf(entry.featuredImageId)} className="" alt={entry.title} />
              <span className="d-block mt-2">{entry.title}</span>
            </Link>
          </div>
        ))}
      </div>
    );
  }

  if (collection === "gallery") {
    return (
      <div className="row g-2">
        {entries.map((entry) => (
          <div className="col-6 col-md-3" key={entry.id}>
            <Link to="/$collection/$slug" params={{ collection, slug: entry.slug }}>
              <Featured file={mediaOf(entry.featuredImageId)} className="k-card-thumb" alt={entry.title} />
            </Link>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-3">
      {entries.map((entry) => (
        <article className="row g-0 border-bottom pb-3 k-course-row" key={entry.id}>
          <div className="col-4 col-md-3">
            <Link to="/$collection/$slug" params={{ collection, slug: entry.slug }}>
              <Featured file={mediaOf(entry.featuredImageId)} className="k-card-thumb" alt={entry.title} />
            </Link>
          </div>
          <div className="col-8 col-md-9 ps-3">
            <Link to="/$collection/$slug" params={{ collection, slug: entry.slug }}>
              {entry.title}
            </Link>
            <p>{entry.excerpt}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

/**
 * Single entry detail view: category label, title, meta, lead image, HTML body.
 * HTML is sanitized before inject to allow safe rich content from the studio.
 */
export function EntryArticle({
  entry,
  featured,
}: {
  entry: Entry;
  featured: MediaFile | null;
}) {
  return (
    <article>
      <p className="text-secondary mb-1">{COLLECTIONS[entry.category].label}</p>
      <h1 className="h2">{entry.title}</h1>
      <p className="text-secondary">
        {entry.author} ·{" "}
        {new Date(entry.publishedAt).toLocaleDateString("th-TH", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </p>
      {featured ? (
        <figure className="mb-4">
          <img src={featured.url} alt={featured.alternativeText || entry.title} className="k-lead-image" />
          <figcaption className="text-secondary small mt-1">{featured.alternativeText || entry.title}</figcaption>
        </figure>
      ) : null}
      <div className="k-prose" dangerouslySetInnerHTML={{ __html: sanitizeHtml(entry.content) }} />
    </article>
  );
}
