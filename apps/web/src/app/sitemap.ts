import type { MetadataRoute } from "next";
import { postRepository, categoryRepository, tagRepository } from "@/server/infrastructure/db/repositories";
import { buildSitemapEntries } from "@/server/infrastructure/seo/sitemap-helper";
import { SITE_URL } from "@/lib/constants";

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const [posts, categories, tags] = await Promise.all([
      postRepository.findAllPublishedSlugs(),
      categoryRepository.findAll(),
      tagRepository.findAll(),
    ]);

    return buildSitemapEntries({
      siteUrl: SITE_URL,
      posts,
      categories,
      tags,
    });
  } catch {
    // DB unavailable at build time — return static pages only
    return [
      { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
      { url: `${SITE_URL}/blog`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
      { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    ];
  }
}
