/**
 * Renders a single <script type="application/ld+json"> tag.
 * Sanitizes `<` characters to prevent XSS injection per Next.js recommendation.
 */
export function JsonLdScript({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
