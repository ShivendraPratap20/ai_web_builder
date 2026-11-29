import { createContext, useContext } from "react";
import type { Blueprint, FormSubmitPayload } from "../blueprint/types";

export interface SiteContextValue {
  blueprint: Blueprint;
  /** URL prefix the site is mounted under, e.g. "/preview/abc123" or "". */
  basePath: string;
  onFormSubmit?: (payload: FormSubmitPayload) => Promise<void> | void;
}

export const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside <SiteRenderer>");
  return ctx;
}
