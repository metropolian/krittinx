/**
 * SiteChrome — shared shell for every public page.
 *
 * Layout (top → bottom):
 *  1. Top utility bar (phone, email, content studio link)
 *  2. Brand block (logo + company names) — hidden on the homepage because the
 *     hero slider embeds the same brand there
 *  3. Main navigation
 *  4. Page content (`children`)
 *  5. Footer with contact and secondary links
 *
 * `active` highlights the matching nav item (e.g. "home", "courses", "profile").
 */
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AUTHOR } from "@/lib/content/seed";

/** Primary nav items shown in the centered Bootstrap navbar. */
const NAV = [
  { id: "home", label: "Home", to: "/" as const },
  { id: "courses", label: "Courses", to: "/$collection" as const, params: { collection: "courses" } },
  { id: "books", label: "Book", to: "/$collection" as const, params: { collection: "books" } },
  { id: "profile", label: "Profile", to: "/profile" as const },
  { id: "articles", label: "บทความ", to: "/$collection" as const, params: { collection: "articles" } },
  { id: "gallery", label: "Gallery", to: "/$collection" as const, params: { collection: "gallery" } },
  { id: "contact", label: "Contact", to: "/contact" as const },
];

export function SiteChrome({ active, children }: { active: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // Homepage places logo + title inside the hero slider, so skip the separate brand strip.
  const showBrand = active !== "home";

  return (
    <div className="k-site">
      {/* Thin utility bar: contact shortcuts + studio entry */}
      <div className="k-topbar">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 py-2">
          <div className="d-flex flex-wrap gap-3">
            <a href={`tel:${AUTHOR.phone}`}>
              <i className="bi bi-telephone" />
              {AUTHOR.phone}
            </a>
            <a href={`mailto:${AUTHOR.email}`}>
              <i className="bi bi-envelope" />
              {AUTHOR.email}
            </a>
          </div>
          <Link to="/studio" className="btn btn-light btn-sm">
            จัดการเนื้อหา
          </Link>
        </div>
      </div>

      {/* Logo + bilingual company name — used on all pages except home */}
      {showBrand ? (
        <div className="k-brand container">
          <Link to="/">
            <img src="/media/logo.png" width={120} height={120} alt="Krittin" />
          </Link>
          <p>
            {AUTHOR.companyTh}
            <br />
            {AUTHOR.companyEn}
          </p>
        </div>
      ) : null}

      {/* Responsive main navigation */}
      <div className="k-nav">
        <div className="container">
          <nav className="navbar navbar-expand-lg p-0">
            <span className="navbar-brand d-lg-none fw-semibold">Krittin</span>
            <button
              className="navbar-toggler"
              type="button"
              aria-expanded={open}
              aria-label="เมนู"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="navbar-toggler-icon" />
            </button>
            <div className={`collapse navbar-collapse ${open ? "show" : ""}`}>
              <ul className="navbar-nav nav-justified w-100">
                {NAV.map((item) => (
                  <li className="nav-item" key={item.id}>
                    {"params" in item ? (
                      <Link
                        to={item.to}
                        params={item.params}
                        className={`nav-link${active === item.id ? " active" : ""}`}
                        onClick={() => setOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <Link
                        to={item.to}
                        className={`nav-link${active === item.id ? " active" : ""}`}
                        onClick={() => setOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
      </div>

      {/* Page-specific content */}
      {children}

      {/* Site footer */}
      <footer className="k-footer pt-4">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4 text-center text-md-start">
              <img src="/media/logo.png" width={100} height={100} alt="" />
              <p className="mt-3 mb-0">
                {AUTHOR.companyTh}
                <br />
                {AUTHOR.companyEn}
              </p>
            </div>
            <div className="col-md-4">
              <h2>Contact</h2>
              <p className="mb-1">
                <i className="bi bi-telephone me-2" />
                {AUTHOR.phone}
              </p>
              <p className="mb-1">
                <i className="bi bi-envelope me-2" />
                {AUTHOR.email}
              </p>
              <p>
                <i className="bi bi-geo-alt me-2" />
                {AUTHOR.address}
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
              <p className="mb-1">
                <Link to="/studio">คลังเนื้อหา Strapi</Link>
              </p>
              <p className="text-secondary mb-0">Line: {AUTHOR.line}</p>
            </div>
          </div>
        </div>
        <div className="k-copy mt-3">
          <div className="container py-3">Copyright © {new Date().getFullYear()} Krittin</div>
        </div>
      </footer>
    </div>
  );
}
