import type { PageHeaderContent, SectionProps } from "../../blueprint/types";

export function PageHeader({ section }: SectionProps<PageHeaderContent>) {
  const c = section.content;
  return (
    <div className="sb-container">
      <h1>{c.heading}</h1>
      {c.subheading && <p className="sb-lead">{c.subheading}</p>}
    </div>
  );
}
