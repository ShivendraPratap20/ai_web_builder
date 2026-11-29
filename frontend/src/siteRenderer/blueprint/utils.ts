import type { Blueprint, CtaContent, Page } from "./types";

/** Only allow safe URL schemes for links. */
export function safeHref(url?: string | null): string | null {
  if (!url) return null;
  const v = url.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return v;
  return null;
}

/** Only allow https images or inline raster data URIs. */
export function safeImageUrl(url?: string | null): string | null {
  if (!url) return null;
  const v = url.trim();
  if (/^https:\/\//i.test(v)) return v;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(v)) return v;
  return null;
}

export function findPage(bp: Blueprint, id?: string | null): Page | undefined {
  return id ? bp.pages.find((p) => p.id === id) : undefined;
}

/** "/catalog" -> "catalog" (for nested <Route>). */
export const relativePath = (path: string) => path.replace(/^\/+/, "");

export function joinPath(base: string, path: string) {
  const b = base.replace(/\/+$/, "");
  const p = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `${b}${p}` || "/";
}

export function resolveCta(
  bp: Blueprint,
  basePath: string,
  cta?: CtaContent | null
): { href: string; external: boolean } | null {
  if (!cta) return null;
  const page = findPage(bp, cta.targetPage);
  if (page) return { href: joinPath(basePath, page.path), external: false };
  const ext = safeHref(cta.url);
  return ext ? { href: ext, external: true } : null;
}

/** Pick dark/white text that is readable on the given hex background. */
export function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#ffffff";
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 0.4 ? "#0f172a" : "#ffffff";
}

/** Accept only plain colour values (#hex / rgb() / hsl() / names). */
export function safeColor(v: string | undefined, fallback: string): string {
  if (!v) return fallback;
  const s = v.trim();
  return /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/]+\)|[a-z]+)$/i.test(s) ? s : fallback;
}

/** Light sanity checks - returns a list of problems (empty = fine). */
export function validateBlueprint(bp: Blueprint): string[] {
  const problems: string[] = [];
  const pageIds = new Set<string>();
  const sectionIds = new Set<string>();
  if (!bp?.pages?.length) return ["Blueprint has no pages"];
  for (const p of bp.pages) {
    if (pageIds.has(p.id)) problems.push(`Duplicate page id: ${p.id}`);
    pageIds.add(p.id);
    for (const s of p.sections ?? []) {
      if (sectionIds.has(s.id)) problems.push(`Duplicate section id: ${s.id}`);
      sectionIds.add(s.id);
    }
  }
  for (const l of bp.navigation?.links ?? []) {
    if (!pageIds.has(l.page)) problems.push(`Nav link "${l.label}" -> unknown page "${l.page}"`);
  }
  return problems;
}
