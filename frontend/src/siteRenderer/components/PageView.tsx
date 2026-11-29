import { useEffect } from "react";
import { useSite } from "./SiteContext";
import { SectionRenderer } from "./SectionRenderer";
import type { Page } from "../blueprint/types";

export function PageView({ page }: { page: Page }) {
  const { blueprint } = useSite();

  useEffect(() => {
    document.title = page.title || blueprint.seo?.title || blueprint.website.name;
    const desc = blueprint.seo?.description ?? blueprint.website.description;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = desc;
    window.scrollTo({ top: 0 });
  }, [page, blueprint]);

  return (
    <>
      {page.sections.map((s) => (
        <SectionRenderer key={s.id} section={s} pageId={page.id} />
      ))}
    </>
  );
}
