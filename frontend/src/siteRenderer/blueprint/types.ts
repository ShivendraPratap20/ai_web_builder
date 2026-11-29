export interface CtaContent {
  label: string;
  targetPage?: string | null; // a page id from the blueprint
  url?: string | null; // optional external link
}

export interface MediaContent {
  imageUrl?: string | null;
  alt?: string | null;
}

export interface FormFieldDef {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "number" | "textarea" | string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
}

export interface Section<C = Record<string, unknown>> {
  id: string;
  type: string;
  layout?: string;
  content: C;
}

export interface Page {
  id: string;
  name: string;
  path: string;
  title: string;
  sections: Section[];
}

export interface Blueprint {
  version: string;
  website: {
    name: string;
    description: string;
    websiteType?: string;
    industry?: string;
  };
  designSystem: {
    theme?: string;
    visualStyle?: string;
    colors: {
      primary: string;
      secondary: string;
      background: string;
      surface: string;
      text: string;
    };
    typography: { headingFont: string; bodyFont: string };
  };
  navigation: { links: { label: string; page: string }[] };
  pages: Page[];
  seo?: { title?: string; description?: string; keywords?: string[] };
}

/* ---------- per-section content shapes ---------- */

export interface HeroContent {
  badge?: string;
  heading: string;
  subheading?: string;
  primaryCta?: CtaContent;
  secondaryCta?: CtaContent;
  logo?: { description?: string; imageUrl?: string | null };
  media?: MediaContent;
}

export interface ProductData {
  id?: string;
  name: string;
  category?: string;
  description?: string;
  features?: string[];
  price?: number | string | null;
  priceLabel?: string | null;
  imageUrl?: string | null;
  cta?: CtaContent;
}

export interface FeaturedProductContent {
  heading?: string;
  subheading?: string;
  product: ProductData;
  cta?: CtaContent;
}

export interface FeaturesContent {
  heading?: string;
  subheading?: string;
  description?: string;
  items: { title: string; description?: string; icon?: string }[];
}

export interface CtaSectionContent {
  heading: string;
  description?: string;
  primaryCta?: CtaContent;
  secondaryCta?: CtaContent;
}

export interface PageHeaderContent {
  heading: string;
  subheading?: string;
}

export interface ProductCatalogContent {
  heading?: string;
  subheading?: string;
  products: ProductData[];
}

export interface ContactFormContent {
  heading?: string;
  subheading?: string;
  fields: FormFieldDef[];
  submitLabel?: string;
}

export interface AboutContent {
  heading?: string;
  description?: string;
  imageUrl?: string | null;
  highlights?: string[];
}

export interface ContactSplitContent {
  contactInfo?: {
    heading?: string;
    address?: string;
    email?: string;
    phone?: string;
    socialMedia?: { platform: string; url: string }[];
  };
  form?: {
    heading?: string;
    fields: FormFieldDef[];
    submitLabel?: string;
  };
}

export interface SectionProps<C = Record<string, unknown>> {
  section: Section<C>;
  pageId: string;
}

export interface FormSubmitPayload {
  pageId: string;
  sectionId: string;
  values: Record<string, string>;
}
