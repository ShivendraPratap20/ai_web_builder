/**
 * The blueprint has no currency field yet. Numbers are shown as plain locale-formatted
 * values; add `website.currency` to the prompt and use Intl currency formatting here.
 */
export function formatPrice(price?: number | string | null, label?: string | null): string | null {
  if (price !== null && price !== undefined && price !== "") {
    return typeof price === "number" ? price.toLocaleString() : String(price);
  }
  return label ?? null;
}
