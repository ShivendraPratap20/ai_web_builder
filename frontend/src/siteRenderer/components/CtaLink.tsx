import { Link } from "react-router";
import type { CtaContent } from "../blueprint/types";
import { resolveCta } from "../blueprint/utils";
import { useSite } from "./SiteContext";

interface Props {
  cta?: CtaContent | null;
  variant?: "primary" | "ghost" | "inverse" | "outline-inverse";
}

export function CtaLink({ cta, variant = "primary" }: Props) {
  const { blueprint, basePath } = useSite();
  const target = resolveCta(blueprint, basePath, cta);
  if (!cta || !target) return null;
  const cls = `sb-btn sb-btn--${variant}`;
  return target.external ? (
    <a className={cls} href={target.href} target="_blank" rel="noopener noreferrer">
      {cta.label}
    </a>
  ) : (
    <Link className={cls} to={target.href}>
      {cta.label}
    </Link>
  );
}
