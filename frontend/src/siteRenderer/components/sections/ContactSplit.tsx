import type { ContactSplitContent, SectionProps } from "../../blueprint/types";
import { safeHref } from "../../blueprint/utils";
import { ContactFormView } from "../ContactFormView";
import { Mail, MapPin, Phone } from "../Icon";

export function ContactSplit({ section, pageId }: SectionProps<ContactSplitContent>) {
  const { contactInfo: info, form } = section.content;
  return (
    <div className="sb-container sb-contact-grid">
      {info && (
        <div className="sb-contact-info">
          {info.heading && <h2>{info.heading}</h2>}
          <ul>
            {info.address && (
              <li>
                <MapPin size={20} aria-hidden="true" />
                <span>{info.address}</span>
              </li>
            )}
            {info.email && (
              <li>
                <Mail size={20} aria-hidden="true" />
                <a href={`mailto:${info.email}`}>{info.email}</a>
              </li>
            )}
            {info.phone && (
              <li>
                <Phone size={20} aria-hidden="true" />
                <a href={`tel:${info.phone.replace(/[^\d+]/g, "")}`}>{info.phone}</a>
              </li>
            )}
          </ul>
          {!!info.socialMedia?.length && (
            <div className="sb-social">
              {info.socialMedia.map((s) => {
                const href = safeHref(s.url);
                return href ? (
                  <a key={s.platform} href={href} target="_blank" rel="noopener noreferrer">
                    {s.platform}
                  </a>
                ) : null;
              })}
            </div>
          )}
        </div>
      )}
      {form && (
        <div className="sb-panel">
          {form.heading && <h2>{form.heading}</h2>}
          <ContactFormView idPrefix={section.id} pageId={pageId} sectionId={section.id} fields={form.fields ?? []} submitLabel={form.submitLabel} />
        </div>
      )}
    </div>
  );
}
