import type { ComponentType } from "react";
import type { SectionProps } from "../../blueprint/types";
import { About } from "./About";
import { ContactForm } from "./ContactForm";
import { ContactSplit } from "./ContactSplit";
import { CtaBanner } from "./CtaBanner";
import { Features } from "./Features";
import { FeaturedProduct } from "./FeaturedProduct";
import { Hero } from "./Hero";
import { PageHeader } from "./PageHeader";
import { ProductCatalog } from "./ProductCatalog";

/**
 * Section type (exactly as the AI emits it) -> React component.
 * To support a new section: build the component, add it here, and list the
 * type + its content shape in the AI prompt. Nothing else changes.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const sectionRegistry: Record<string, ComponentType<SectionProps<any>>> = {
  hero: Hero,
  featured_product: FeaturedProduct,
  features: Features,
  cta: CtaBanner,
  page_header: PageHeader,
  product_catalog: ProductCatalog,
  contact_form: ContactForm,
  about: About,
  contact_split: ContactSplit,
};
