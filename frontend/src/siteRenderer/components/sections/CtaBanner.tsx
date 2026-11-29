import type { CtaSectionContent, SectionProps } from "../../blueprint/types";
import { CtaLink } from "../CtaLink";

export function CtaBanner({ section }: SectionProps<CtaSectionContent>) {
  const c = section.content;
  return (
    <div className="sb-container">
      <div className="sb-cta-panel">
        <h2>{c.heading}</h2>
        {c.description && <p>{c.description}</p>}
        <div className="sb-actions">
          <CtaLink cta={c.primaryCta} variant="inverse" />
          <CtaLink cta={c.secondaryCta} variant="outline-inverse" />
        </div>
      </div>
    </div>
  );
}
