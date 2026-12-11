/**
 * SiteChrome — shared shell for every public page.
 *
 * Layout:
 *  1. Sticky top navbar (navy, matches footer) with clickable category menus
 *  2. Page content (`children`)
 *  3. Footer driven by site Settings
 */
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useSettings } from "@/lib/content/use-settings";

/** Primary nav — each category is a real Link so it stays clickable. */
const NAV = [
  { id: "home", label: "Home", to: "/" as const },
  { id: "courses", label: "Courses", to: "/$collection" as const, params: { collection: "courses" } },
  { id: "books", label: "Book", to: "/$collection" as const, params: { collection: "books" } },
  { id: "news", label: "ข่าว", to: "/$collection" as const, params: { collection: "news" } },
  { id: "profile", label: "Profile", to: "/profile" as const },
  { id: "articles", label: "บทความ", to: "/$collection" as const, params: { collection: "articles" } },
  { id: "gallery", label: "Gallery", to: "/$collection" as const, params: { collection: "gallery" } },
  { id: "contact", label: "Contact", to: "/contact" as const },
];

export function SiteChrome({ active, children }: { active: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { settings } = useSettings();

  return (
    <div className="k-site">
      <header className="k-navbar sticky-top">
        <div className="container">
          <nav className="navbar navbar-expand-lg k-navbar-inner py-2">
            <Link to="/" className="k-navbar-brand" onClick={() => setOpen(false)}>
              <img src="/media/logo.png" width={40} height={40} alt={settings.title} className="k-navbar-logo" />
              <span className="k-navbar-title">
                <span className="k-navbar-title-main">{settings.title || "Krittin"}</span>
                <span className="k-navbar-title-sub d-none d-md-inline">
                  {settings.subtitle || "IOD Consulting"}
                </span>
              </span>
            </Link>

            <button
              className="navbar-toggler k-navbar-toggler"
              type="button"
              aria-expanded={open}
              aria-label="เมนู"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="navbar-toggler-icon" />
            </button>

            <div className={`collapse navbar-collapse ${open ? "show" : ""}`}>
              <ul className="navbar-nav ms-lg-auto align-items-lg-center gap-lg-1">
                {NAV.map((item) => (
                  <li className="nav-item" key={item.id}>
                    {"params" in item ? (
                      <Link
                        to={item.to}
                        params={item.params}
                        className={`nav-link k-navbar-link${active === item.id ? " is-active" : ""}`}
                        onClick={() => setOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <Link
                        to={item.to}
                        className={`nav-link k-navbar-link${active === item.id ? " is-active" : ""}`}
                        onClick={() => setOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
                <li className="nav-item ms-lg-2">
                  <Link
                    to="/studio"
                    className={`btn btn-sm k-navbar-cta${active === "studio" ? " is-active" : ""}`}
                    onClick={() => setOpen(false)}
                  >
                    Studio
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </header>

      {children}

      <footer className="k-footer pt-4">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4 text-center text-md-start">
              <img src="/media/logo.png" width={72} height={72} alt="" className="k-footer-logo" />
              <p className="mt-2 mb-0 small">
                {settings.company_th}
                <br />
                {settings.company_en}
              </p>
            </div>
            <div className="col-md-4">
              <h2>Contact</h2>
              <p className="mb-1">
                <i className="bi bi-telephone me-2" />
                {settings.phone}
              </p>
              <p className="mb-1">
                <i className="bi bi-envelope me-2" />
                {settings.email}
              </p>
              <p>
                <i className="bi bi-geo-alt me-2" />
                {settings.address}
              </p>
            </div>
            <div className="col-md-4">
              <h2>ในเว็บนี้</h2>
              <p className="mb-1">
                <Link to="/$collection" params={{ collection: "news" }}>
                  ข่าว
                </Link>
              </p>
              <p className="mb-1">
                <Link to="/$collection" params={{ collection: "articles" }}>
                  บทความ HR
                </Link>
              </p>
              {settings.line_id ? <p className="mb-1">Line: {settings.line_id}</p> : null}
              {settings.facebook_url ? (
                <p className="mb-1">
                  <a href={settings.facebook_url} target="_blank" rel="noreferrer">
                    Facebook
                  </a>
                </p>
              ) : null}
              {settings.socials?.map((s) =>
                s.url ? (
                  <p className="mb-1" key={s.label + s.url}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.label || s.url}
                    </a>
                  </p>
                ) : null,
              )}
              <p className="mb-0">
                <Link to="/studio">คลังเนื้อหา Strapi</Link>
              </p>
            </div>
          </div>
        </div>
        <div className="k-copy mt-3">
          <div className="container py-3">
            Copyright © {new Date().getFullYear()} {settings.title || "Krittin"}
          </div>
        </div>
      </footer>
    </div>
  );
}
