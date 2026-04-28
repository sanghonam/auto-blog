import type { Post } from "@/server/domain/entities/post";
import type { Category } from "@/server/domain/entities/category";
import type { Tag } from "@/server/domain/entities/tag";

/**
 * Framework-agnostic metadata result.
 * Matches the shape of Next.js `Metadata` so the presentation layer can
 * spread it directly into `generateMetadata` return values.
 */
export interface MetadataResult {
  title: string;
  description: string;
  openGraph?: {
    title: string;
    description: string;
    url: string;
    images?: { url: string; width: number; height: number; alt: string }[];
    type: string;
    locale?: string;
    siteName?: string;
  };
  twitter?: {
    card: string;
    title: string;
    description: string;
  };
  alternates?: {
    canonical: string;
  };
  robots?: {
    index: boolean;
    follow: boolean;
  };
  other?: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function truncateTitle(str: string, max = 60): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + "\u2026";
}

function truncateDescription(str: string, max = 160): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + "\u2026";
}

// ---------------------------------------------------------------------------
// Post metadata
// ---------------------------------------------------------------------------

export function generatePostMetadata(
  post: Post,
  siteUrl: string,
  siteName?: string,
): MetadataResult {
  const title = truncateTitle(post.meta?.metaTitle ?? post.title);
  const description = truncateDescription(
    post.meta?.metaDescription ?? post.excerpt ?? "",
  );
  const canonicalUrl = post.meta?.canonicalUrl ?? `${siteUrl}/blog/${post.slug}`;
  const ogImageUrl = `${siteUrl}/blog/${post.slug}/opengraph-image`;

  const result: MetadataResult = {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [
        { url: ogImageUrl, width: 1200, height: 630, alt: post.title },
      ],
      type: "article",
      locale: "ko_KR",
      siteName: siteName,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: canonicalUrl,
    },
    other: {
      "article:published_time": (
        post.publishedAt ?? post.createdAt
      ).toISOString(),
      "article:modified_time": post.updatedAt.toISOString(),
      ...(post.category ? { "article:section": post.category.name } : {}),
    },
  };

  if (post.meta?.noIndex) {
    result.robots = { index: false, follow: true };
  }

  return result;
}

// ---------------------------------------------------------------------------
// Category metadata
// ---------------------------------------------------------------------------

export function generateCategoryMetadata(
  category: Category,
  siteUrl: string,
  siteName?: string,
): MetadataResult {
  const title = truncateTitle(category.name);
  const description = truncateDescription(
    category.description ?? `${category.name} 카테고리의 글 모음`,
  );
  const canonicalUrl = `${siteUrl}/category/${category.slug}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      locale: "ko_KR",
      siteName,
      ...(category.ogImageUrl
        ? {
            images: [
              {
                url: category.ogImageUrl,
                width: 1200,
                height: 630,
                alt: category.name,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

// ---------------------------------------------------------------------------
// Tag metadata
// ---------------------------------------------------------------------------

export function generateTagMetadata(
  tag: Tag,
  siteUrl: string,
  siteName?: string,
): MetadataResult {
  const title = truncateTitle(tag.name);
  const description = truncateDescription(
    `${tag.name} 태그가 달린 글 모음`,
  );
  const canonicalUrl = `${siteUrl}/tag/${tag.slug}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      locale: "ko_KR",
      siteName,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

// ---------------------------------------------------------------------------
// Blog list metadata
// ---------------------------------------------------------------------------

export function generateBlogListMetadata(
  siteUrl: string,
  siteName?: string,
  page?: number,
): MetadataResult {
  const title = page && page > 1 ? `Blog - ${page}` : "Blog";
  const description = truncateDescription(
    "최신 글과 기술 이야기를 만나보세요.",
  );
  const canonicalUrl =
    page && page > 1 ? `${siteUrl}/blog?page=${page}` : `${siteUrl}/blog`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      locale: "ko_KR",
      siteName,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

// ---------------------------------------------------------------------------
// Search metadata
// ---------------------------------------------------------------------------

export function generateSearchMetadata(
  siteUrl: string,
  siteName?: string,
  query?: string,
): MetadataResult {
  const title = query ? `"${query}" 검색 결과` : "검색";
  const description = query
    ? `"${query}"에 대한 검색 결과`
    : "블로그에서 원하는 글을 검색하세요.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${siteUrl}/search`,
      type: "website",
      locale: "ko_KR",
      siteName,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}
