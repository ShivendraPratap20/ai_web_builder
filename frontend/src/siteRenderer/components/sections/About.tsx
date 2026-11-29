import type { AboutContent, SectionProps } from "../../blueprint/types";
import { Media } from "../Media";
import { SectionHeading } from "../SectionHeading";

/** "Industry: Robotics" -> label/value pair; plain strings stay as-is. */
function splitHighlight(h: string): [string | null, string] {
  const i = h.indexOf(":");
  return i > 0 && i < 30 ? [h.slice(0, i).trim(), h.slice(i + 1).trim()] : [null, h];
}

export function About({ section }: SectionProps<AboutContent>) {
  const c = section.content;
  return (
    <div className="sb-container sb-about-grid">
      <div>
        <SectionHeading heading={c.heading} align="left" />
        {c.description && <p className="sb-body-lg">{c.description}</p>}
        {!!c.highlights?.length && (
          <dl className="sb-facts">
            {c.highlights.map((h) => {
              const [label, value] = splitHighlight(h);
              return (
                <div key={h}>
                  {label && <dt>{label}</dt>}
                  <dd>{value}</dd>
                </div>
              );
            })}
          </dl>
        )}
      </div>
      <Media src={c.imageUrl} alt={c.heading} />
    </div>
  );
}
