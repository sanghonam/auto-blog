import type { Post, PostListItem } from "../entities/post";

export interface PaginationParams {
  page: number; // 1-based
  perPage: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface IPostRepository {
  findBySlug(slug: string): Promise<Post | null>;

  findPublished(
    params: PaginationParams,
  ): Promise<PaginatedResult<PostListItem>>;

  findPublishedByCategory(
    categorySlug: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<PostListItem>>;

  findPublishedByTag(
    tagSlug: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<PostListItem>>;

  findLatest(limit: number): Promise<PostListItem[]>;

  findRelated(postId: string, limit: number): Promise<PostListItem[]>;

  search(
    query: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<PostListItem>>;

  /** Return all published slugs for sitemap generation */
  findAllPublishedSlugs(): Promise<{ slug: string; updatedAt: Date }[]>;
}
