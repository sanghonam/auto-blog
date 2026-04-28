import { revalidateTag } from "next/cache";

/**
 * Orchestrates on-demand revalidation after a post update.
 * Revalidates: /, /blog, /blog/[slug], /category/[slug], /tag/[slug], /sitemap.xml
 */
export async function revalidatePost(
  postSlug: string,
  categorySlug: string | null,
  tagSlugs: string[],
): Promise<{ revalidated: string[] }> {
  const tags: string[] = [
    "home",
    "blog-list",
    `post:${postSlug}`,
    "sitemap",
  ];

  if (categorySlug) {
    tags.push(`category:${categorySlug}`);
  }

  for (const tagSlug of tagSlugs) {
    tags.push(`tag:${tagSlug}`);
  }

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  return { revalidated: tags };
}
