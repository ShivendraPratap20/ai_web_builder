import type { FeaturesContent, SectionProps } from "../../blueprint/types";
import { Icon } from "../Icon";
import { SectionHeading } from "../SectionHeading";

export function Features({ section }: SectionProps<FeaturesContent>) {
  const { heading, subheading, description, items } = section.content;
  const layout = section.layout ?? "grid-3";
  const cols = Number(/grid-(\d)/.exec(layout)?.[1] ?? 3);
  const split = layout === "split";

  const list = (
    <div className={split ? "sb-feature-stack" : "sb-grid"} style={split ? undefined : ({ "--cols": cols } as React.CSSProperties)}>
      {items?.map((it) => (
        <div className="sb-feature" key={it.title}>
          <span className="sb-icon">
            <Icon name={it.icon} />
          </span>
          <h3>{it.title}</h3>
          {it.description && <p>{it.description}</p>}
        </div>
      ))}
    </div>
  );

  if (split) {
    return (
      <div className="sb-container sb-split">
        <SectionHeading heading={heading} subheading={subheading ?? description} align="left" />
        {list}
      </div>
    );
  }
  return (
    <div className="sb-container">
      <SectionHeading heading={heading} subheading={subheading ?? description} />
      {list}
    </div>
  );
}
