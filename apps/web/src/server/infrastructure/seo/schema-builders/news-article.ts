import type { Post } from "@/server/domain/entities/post";
import type { Author } from "@/server/domain/entities/author";

export interface NewsArticleSchema {
  "@type": "NewsArticle";
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
  author: { "@type": "Person"; name: string; url?: string }[];
  image?: string;
  mainEntityOfPage: { "@type": "WebPage"; "@id": string };
  inLanguage: "ko-KR";
  publisher: { "@type": "Organization"; name: string; url: string };
  articleSection?: string;
}

export function buildNewsArticle(
  post: Post,
  authors: Author[],
  siteUrl: string,
  siteName: string,
): NewsArticleSchema {
  const postUrl = `${siteUrl}/blog/${post.slug}`;

  return {
    "@type": "NewsArticle",
    headline: truncate(post.meta?.metaTitle ?? post.title, 110),
    description: truncate(
      post.meta?.metaDescription ?? post.excerpt ?? "",
      160,
    ),
    datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: authors.map((a) => ({
      "@type": "Person" as const,
      name: a.name,
      ...(a.socialLinks?.website ? { url: a.socialLinks.website } : {}),
    })),
    ...(post.thumbnailUrl ? { image: post.thumbnailUrl } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    inLanguage: "ko-KR",
    publisher: { "@type": "Organization", name: siteName, url: siteUrl },
    ...(post.category ? { articleSection: post.category.name } : {}),
  };
}

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + "\u2026";
}
