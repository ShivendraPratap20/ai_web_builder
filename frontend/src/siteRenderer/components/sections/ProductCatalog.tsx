import type { ProductCatalogContent, SectionProps } from "../../blueprint/types";
import { CtaLink } from "../CtaLink";
import { Check } from "../Icon";
import { Media } from "../Media";
import { SectionHeading } from "../SectionHeading";
import { formatPrice } from "./productUtils";

export function ProductCatalog({ section }: SectionProps<ProductCatalogContent>) {
  const { heading, subheading, products } = section.content;
  return (
    <div className="sb-container">
      <SectionHeading heading={heading} subheading={subheading} />
      <div className="sb-products">
        {products?.map((p, i) => {
          const price = formatPrice(p.price, p.priceLabel);
          return (
            <article className="sb-product" key={p.id ?? `${p.name}-${i}`}>
              <Media src={p.imageUrl} alt={p.name} />
              <div className="sb-product-body">
                {p.category && <span className="sb-chip">{p.category}</span>}
                <h3>{p.name}</h3>
                {p.description && <p>{p.description}</p>}
                {!!p.features?.length && (
                  <ul className="sb-checklist">
                    {p.features.map((f) => (
                      <li key={f}>
                        <Check size={16} aria-hidden="true" /> {f}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="sb-product-foot">
                  {price && <span className="sb-price">{price}</span>}
                  <CtaLink cta={p.cta} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
