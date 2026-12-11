/**
 * Breadcrumbs — navigation trail for category lists and content pages.
 * Example: Home / Courses / Online Training
 */
import { Link } from "@tanstack/react-router";

export type Crumb = {
  label: string;
  /** When omitted, the crumb is the current page (not linked). */
  to?: "/" | "/$collection" | "/$collection/$slug" | "/profile" | "/contact" | "/studio";
  params?: { collection?: string; slug?: string };
};

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  if (!items.length) return null;

  return (
    <nav className="k-breadcrumb" aria-label="breadcrumb">
      <ol className="k-breadcrumb-list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="k-breadcrumb-item">
              {index > 0 ? <span className="k-breadcrumb-sep" aria-hidden="true">/</span> : null}
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  params={item.params as { collection: string; slug?: string }}
                  className="k-breadcrumb-link"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="k-breadcrumb-current" aria-current={isLast ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
