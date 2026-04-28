import type { MetadataRoute } from "next";

export interface SitemapEntry {
  slug: string;
  updatedAt: Date;
}

export interface SitemapInput {
  siteUrl: string;
  posts: SitemapEntry[];
  categories: { slug: string }[];
  tags: { slug: string }[];
}

/**
 * Assemble the full sitemap URL array from repository data.
 */
export function buildSitemapEntries(input: SitemapInput): MetadataRoute.Sitemap {
  const { siteUrl, posts, categories, tags } = input;

  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  for (const post of posts) {
    entries.push({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const category of categories) {
    entries.push({
      url: `${siteUrl}/category/${category.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  for (const tag of tags) {
    entries.push({
      url: `${siteUrl}/tag/${tag.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    });
  }

  return entries;
}
