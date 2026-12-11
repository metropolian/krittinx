/**
 * SiteChrome — shared shell for every public page.
 *
 * Layout:
 *  1. Modern sticky top navbar (logo + links + studio)
 *  2. Page content (`children`)
 *  3. Footer
 *
 * `active` highlights the matching nav item (e.g. "home", "courses", "profile").
 */
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AUTHOR } from "@/lib/content/seed";

/** Primary nav items in the top navbar. */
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

  return (
    <div className="k-site">
      {/* Sticky modern top navbar — replaces the old large k-brand block */}
      <header className="k-navbar sticky-top">
        <div className="container">
          <nav className="navbar navbar-expand-lg k-navbar-inner py-2">
            <Link to="/" className="k-navbar-brand" onClick={() => setOpen(false)}>
              <img src="/media/logo.png" width={40} height={40} alt="Krittin" className="k-navbar-logo" />
              <span className="k-navbar-title">
                <span className="k-navbar-title-main">Krittin</span>
                <span className="k-navbar-title-sub d-none d-md-inline">IOD Consulting</span>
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
                    className="btn btn-k-cta btn-sm k-navbar-cta"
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
