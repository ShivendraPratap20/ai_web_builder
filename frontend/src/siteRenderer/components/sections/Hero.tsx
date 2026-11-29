import type { HeroContent, SectionProps } from "../../blueprint/types";
import { CtaLink } from "../CtaLink";
import { Media } from "../Media";

export function Hero({ section }: SectionProps<HeroContent>) {
  const c = section.content;
  const centered = section.layout === "centered";
  return (
    <div className="sb-container sb-hero-grid">
      <div className="sb-hero-copy">
        {c.badge && <span className="sb-badge">{c.badge}</span>}
        <h1>{c.heading}</h1>
        {c.subheading && <p className="sb-lead">{c.subheading}</p>}
        <div className="sb-actions">
          <CtaLink cta={c.primaryCta} variant="primary" />
          <CtaLink cta={c.secondaryCta} variant="ghost" />
        </div>
      </div>
      {!centered && <Media src={c.media?.imageUrl} alt={c.media?.alt} className="sb-hero-media" />}
    </div>
  );
}
