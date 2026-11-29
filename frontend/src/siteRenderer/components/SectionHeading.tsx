export function SectionHeading({
  heading, subheading, align = "center", as: Tag = "h2",
}: { heading?: string; subheading?: string; align?: "center" | "left"; as?: "h1" | "h2" }) {
  if (!heading && !subheading) return null;
  return (
    <div className={`sb-heading sb-heading--${align}`}>
      {heading && <Tag>{heading}</Tag>}
      {subheading && <p>{subheading}</p>}
    </div>
  );
}
