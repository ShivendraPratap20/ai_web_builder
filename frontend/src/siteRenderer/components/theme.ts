import { useEffect, useMemo } from "react";
import type { CSSProperties } from "react";
import type { Blueprint } from "../blueprint/types";
import { readableOn, safeColor } from "../blueprint/utils";

const safeFont = (name?: string) => (name ?? "").replace(/[^a-zA-Z0-9 \-]/g, "").trim();

/** Turn the blueprint design system into CSS custom properties. */
export function useThemeVars(bp: Blueprint): CSSProperties {
  const { colors, typography } = bp.designSystem;
  return useMemo(() => {
    const primary = safeColor(colors.primary, "#4f46e5");
    const secondary = safeColor(colors.secondary, primary);
    const heading = safeFont(typography.headingFont) || "system-ui";
    const body = safeFont(typography.bodyFont) || "system-ui";
    return {
      "--sb-primary": primary,
      "--sb-secondary": secondary,
      "--sb-bg": safeColor(colors.background, "#ffffff"),
      "--sb-surface": safeColor(colors.surface, "#ffffff"),
      "--sb-text": safeColor(colors.text, "#0f172a"),
      "--sb-on-primary": readableOn(primary),
      "--sb-font-heading": `"${heading}", system-ui, sans-serif`,
      "--sb-font-body": `"${body}", system-ui, sans-serif`,
    } as CSSProperties;
  }, [colors, typography]);
}

/** Load the Google Fonts the AI picked (falls back to system fonts if unavailable). */
export function useGoogleFonts(bp: Blueprint) {
  const { headingFont, bodyFont } = bp.designSystem.typography;
  useEffect(() => {
    const families = Array.from(new Set([safeFont(headingFont), safeFont(bodyFont)])).filter(Boolean);
    if (!families.length) return;
    const qs = families
      .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@400;500;600;700;800`)
      .join("&");
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${qs}&display=swap`;
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, [headingFont, bodyFont]);
}
