import { useState, type FormEvent } from "react";
import type { FormFieldDef } from "../blueprint/types";
import { useSite } from "./SiteContext";

interface Props {
  idPrefix: string;
  pageId: string;
  sectionId: string;
  fields: FormFieldDef[];
  submitLabel?: string;
}

export function ContactFormView({ idPrefix, pageId, sectionId, fields, submitLabel = "Submit" }: Props) {
  const { onFormSubmit } = useSite();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      if (typeof v === "string") values[k] = v;
    });
    setStatus("sending");
    try {
      await onFormSubmit?.({ pageId, sectionId, values });
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="sb-form-success" role="status">
        <strong>Thank you!</strong>
        <span>Your message has been sent. We'll get back to you soon.</span>
        <button type="button" className="sb-btn sb-btn--ghost" onClick={() => setStatus("idle")}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form className="sb-form" onSubmit={handleSubmit}>
      {fields.map((f) => {
        const id = `${idPrefix}-${f.name}`;
        return (
          <div className="sb-field" key={f.name}>
            <label htmlFor={id}>
              {f.label}
              {f.required && <span aria-hidden="true"> *</span>}
            </label>
            {f.type === "textarea" ? (
              <textarea id={id} name={f.name} rows={5} required={f.required} defaultValue={f.defaultValue} placeholder={f.placeholder} />
            ) : (
              <input
                id={id}
                name={f.name}
                type={["email", "tel", "number"].includes(f.type) ? f.type : "text"}
                required={f.required}
                defaultValue={f.defaultValue}
                placeholder={f.placeholder}
                autoComplete={f.type === "email" ? "email" : f.type === "tel" ? "tel" : undefined}
              />
            )}
          </div>
        );
      })}
      {status === "error" && (
        <p className="sb-form-error" role="alert">
          Something went wrong. Please try again.
        </p>
      )}
      <button className="sb-btn sb-btn--primary" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
