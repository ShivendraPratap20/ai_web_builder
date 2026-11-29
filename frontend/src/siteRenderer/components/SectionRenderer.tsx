import type { Section } from "../blueprint/types";
import { SectionErrorBoundary } from "./SectionErrorBoundary";
import { sectionRegistry } from "./sections";

export function SectionRenderer({ section, pageId }: { section: Section; pageId: string }) {
  const Cmp = sectionRegistry[section.type];
  if (!Cmp) {
    if (import.meta.env?.DEV) console.warn(`[renderer] unknown section type "${section.type}" (${section.id})`);
    return null; // unknown types are skipped, never crash
  }
  const layout = (section.layout ?? "default").replace(/[^a-z0-9-]/gi, "");
  const type = section.type.replace(/[^a-z0-9_]/gi, "");
  return (
    <section id={section.id} className={`sb-section sb-type-${type} sb-layout-${layout}`}>
      <SectionErrorBoundary id={section.id}>
        <Cmp section={section} pageId={pageId} />
      </SectionErrorBoundary>
    </section>
  );
}
