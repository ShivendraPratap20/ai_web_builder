import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { findPage, joinPath, safeHref } from "../blueprint/utils";
import type { ContactSplitContent } from "../blueprint/types";
import { useSite } from "./SiteContext";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { blueprint: bp, basePath } = useSite();
  const [open, setOpen] = useState(false);
  const home = joinPath(basePath, "/");

  const links = bp.navigation.links
    .map((l) => ({ label: l.label, page: findPage(bp, l.page) }))
    .filter((l): l is { label: string; page: NonNullable<typeof l.page> } => !!l.page);

  // Footer contact details come from the contact_split section, if the site has one.
  const contact = bp.pages
    .flatMap((p) => p.sections)
    .find((s) => s.type === "contact_split")?.content as ContactSplitContent | undefined;
  const info = contact?.contactInfo;

  return (
    <>
      <a className="sb-skip" href="#sb-main">Skip to content</a>
      <header className="sb-header">
        <div className="sb-container sb-header-inner">
          <Link to={home} className="sb-brand" onClick={() => setOpen(false)}>
            <span className="sb-mark" aria-hidden="true" />
            {bp.website.name}
          </Link>
          <button
            type="button"
            className="sb-menu-btn"
            aria-expanded={open}
            aria-controls="sb-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
          <nav id="sb-nav" className={`sb-nav${open ? " is-open" : ""}`} aria-label="Main">
            {links.map(({ label, page }) => (
              <NavLink
                key={page.id}
                to={joinPath(basePath, page.path)}
                end={page.path === "/"}
                className={({ isActive }) => (isActive ? "is-active" : undefined)}
                onClick={() => setOpen(false)}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="sb-main">{children}</main>

      <footer className="sb-footer">
        <div className="sb-container sb-footer-grid">
          <div>
            <strong className="sb-footer-name">{bp.website.name}</strong>
            <p>{bp.website.description}</p>
          </div>
          <nav aria-label="Footer">
            {links.map(({ label, page }) => (
              <Link key={page.id} to={joinPath(basePath, page.path)}>
                {label}
              </Link>
            ))}
          </nav>
          {info && (
            <div className="sb-footer-contact">
              {info.address && <span>{info.address}</span>}
              {info.email && <a href={`mailto:${info.email}`}>{info.email}</a>}
              {info.phone && <a href={`tel:${info.phone.replace(/[^\d+]/g, "")}`}>{info.phone}</a>}
              {info.socialMedia?.map((s) => {
                const href = safeHref(s.url);
                return href ? (
                  <a key={s.platform} href={href} target="_blank" rel="noopener noreferrer">
                    {s.platform}
                  </a>
                ) : null;
              })}
            </div>
          )}
        </div>
        <div className="sb-container sb-copy">
          © {new Date().getFullYear()} {bp.website.name}. All rights reserved.
        </div>
      </footer>
    </>
  );
}
