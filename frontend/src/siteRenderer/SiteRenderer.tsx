import { useMemo } from "react";
import { Navigate, Route, Routes } from "react-router";
import type { Blueprint, FormSubmitPayload } from "./blueprint/types";
import { relativePath, validateBlueprint } from "./blueprint/utils";
import { PageView } from "./components/PageView";
import { SiteContext } from "./components/SiteContext";
import { SiteLayout } from "./components/SiteLayout";
import { useGoogleFonts, useThemeVars } from "./components/theme";
import "./styles/site.css";

export interface SiteRendererProps {
  blueprint: Blueprint;
  basePath?: string;
  onFormSubmit?: (payload: FormSubmitPayload) => Promise<void> | void;
}

export function SiteRenderer({ blueprint, basePath = "", onFormSubmit }: SiteRendererProps) {
  const vars = useThemeVars(blueprint);
  useGoogleFonts(blueprint);

  const ctx = useMemo(() => ({ blueprint, basePath, onFormSubmit }), [blueprint, basePath, onFormSubmit]);

  if (import.meta.env?.DEV) {
    const problems = validateBlueprint(blueprint);
    if (problems.length) console.warn("[renderer] blueprint problems:\n" + problems.join("\n"));
  }


  return (
    <SiteContext.Provider value={ctx}>
      <div className="sb-site" style={vars}>
        <SiteLayout>
          <Routes>
            {blueprint.pages.map((page) =>
              page.path === "/" ? (
                <Route key={page.id} index element={<PageView page={page} />} />
              ) : (
                <Route key={page.id} path={relativePath(page.path)} element={<PageView page={page} />} />
              )
            )}
            <Route path="*" element={<Navigate to={basePath || "/"} replace />} />
          </Routes>
        </SiteLayout>
      </div>
    </SiteContext.Provider>
  );
}
