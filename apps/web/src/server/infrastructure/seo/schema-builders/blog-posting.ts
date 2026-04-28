import type { Post } from "@/server/domain/entities/post";
import type { Author } from "@/server/domain/entities/author";

export interface BlogPostingSchema {
  "@type": "BlogPosting";
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
  author: { "@type": "Person"; name: string; url?: string }[];
  image?: string;
  mainEntityOfPage: { "@type": "WebPage"; "@id": string };
  wordCount?: number;
  inLanguage: "ko-KR";
  publisher: { "@type": "Organization"; name: string; url: string };
  articleSection?: string;
}

export function buildBlogPosting(
  post: Post,
  authors: Author[],
  siteUrl: string,
  siteName: string,
): BlogPostingSchema {
  const postUrl = `${siteUrl}/blog/${post.slug}`;

  return {
    "@type": "BlogPosting",
    headline: truncate(post.meta?.metaTitle ?? post.title, 110),
    description: truncate(
      post.meta?.metaDescription ?? post.excerpt ?? "",
      160,
    ),
    datePublished: toISO(post.publishedAt ?? post.createdAt),
    dateModified: toISO(post.updatedAt),
    author: authors.map((a) => ({
      "@type": "Person" as const,
      name: a.name,
      ...(a.socialLinks?.website ? { url: a.socialLinks.website } : {}),
    })),
    ...(post.thumbnailUrl ? { image: post.thumbnailUrl } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    ...(post.wordCount ? { wordCount: post.wordCount } : {}),
    inLanguage: "ko-KR",
    publisher: { "@type": "Organization", name: siteName, url: siteUrl },
    ...(post.category ? { articleSection: post.category.name } : {}),
  };
}

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + "\u2026";
}

function toISO(date: Date): string {
  return date.toISOString();
}
