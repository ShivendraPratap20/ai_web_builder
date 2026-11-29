import type { FeaturedProductContent, SectionProps } from "../../blueprint/types";
import { CtaLink } from "../CtaLink";
import { Check } from "../Icon";
import { Media } from "../Media";
import { SectionHeading } from "../SectionHeading";
import { formatPrice } from "./productUtils";

export function FeaturedProduct({ section }: SectionProps<FeaturedProductContent>) {
  const { heading, subheading, product, cta } = section.content;
  const price = formatPrice(product.price, product.priceLabel);
  return (
    <div className="sb-container">
      <SectionHeading heading={heading} subheading={subheading} />
      <article className="sb-feature-card">
        <Media src={product.imageUrl} alt={product.name} />
        <div className="sb-feature-body">
          {product.category && <span className="sb-chip">{product.category}</span>}
          <h3>{product.name}</h3>
          {product.description && <p>{product.description}</p>}
          {!!product.features?.length && (
            <ul className="sb-checklist">
              {product.features.map((f) => (
                <li key={f}>
                  <Check size={18} aria-hidden="true" /> {f}
                </li>
              ))}
            </ul>
          )}
          {price && <p className="sb-price">{price}</p>}
          <div className="sb-actions">
            <CtaLink cta={cta ?? product.cta} />
          </div>
        </div>
      </article>
    </div>
  );
}
