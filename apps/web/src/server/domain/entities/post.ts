import type { ContentType } from "../value-objects/content-type";
import type { PostStatus } from "../value-objects/post-status";
import type { Category } from "./category";
import type { Tag } from "./tag";
import type { Author } from "./author";

export interface PostMeta {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  contentMarkdown: string;
  excerpt: string | null;
  contentType: ContentType;
  status: PostStatus;
  categoryId: string | null;
  thumbnailUrl: string | null;
  jsonld: Record<string, unknown> | null;
  meta: PostMeta | null;
  readingTimeMinutes: number | null;
  wordCount: number | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  // Populated via joins (optional depending on query)
  category?: Category;
  tags?: Tag[];
  authors?: Author[];
}

export interface PostListItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  contentType: ContentType;
  thumbnailUrl: string | null;
  readingTimeMinutes: number | null;
  publishedAt: Date | null;
  category: { slug: string; name: string } | null;
  authors: { slug: string; name: string; avatarUrl: string | null }[];
  tags: { slug: string; name: string }[];
}
