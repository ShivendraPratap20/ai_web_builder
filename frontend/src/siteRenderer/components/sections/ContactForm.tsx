import type { ContactFormContent, SectionProps } from "../../blueprint/types";
import { ContactFormView } from "../ContactFormView";
import { SectionHeading } from "../SectionHeading";

export function ContactForm({ section, pageId }: SectionProps<ContactFormContent>) {
  const c = section.content;
  return (
    <div className="sb-container sb-narrow">
      <SectionHeading heading={c.heading} subheading={c.subheading} />
      <div className="sb-panel">
        <ContactFormView idPrefix={section.id} pageId={pageId} sectionId={section.id} fields={c.fields ?? []} submitLabel={c.submitLabel} />
      </div>
    </div>
  );
}
