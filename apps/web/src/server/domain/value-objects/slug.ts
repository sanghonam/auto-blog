/** Branded type for validated slugs */
export type Slug = string & { readonly __brand: unique symbol };

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function createSlug(raw: string): Slug {
  const normalized = raw.toLowerCase().trim();
  if (!SLUG_RE.test(normalized)) {
    throw new Error(`Invalid slug: "${raw}"`);
  }
  return normalized as Slug;
}

export function isValidSlug(raw: string): boolean {
  return SLUG_RE.test(raw);
}
