import { eq, desc, and, sql, ne, count } from "drizzle-orm";
import { db } from "../drizzle/client";
import {
  posts,
  categories,
  tags,
  authors,
  postsTags,
  postAuthors,
} from "../drizzle/schema";
import type { IPostRepository } from "@/server/domain/repositories/post-repository";
import type {
  PaginationParams,
  PaginatedResult,
} from "@/server/domain/repositories/post-repository";
import type { Post, PostListItem } from "@/server/domain/entities/post";
import type { ContentType } from "@/server/domain/value-objects/content-type";
import type { PostStatus } from "@/server/domain/value-objects/post-status";

// ─── Helpers ─────────────────────────────────────────────────

const publishedCondition = and(
  eq(posts.status, "published"),
  sql`${posts.publishedAt} <= now()`,
);

function buildPaginatedResult<T>(
  items: T[],
  total: number,
  params: PaginationParams,
): PaginatedResult<T> {
  return {
    items,
    total,
    page: params.page,
    perPage: params.perPage,
    totalPages: Math.ceil(total / params.perPage),
  };
}

/**
 * Given a list of post IDs, fetch their associated tags and authors
 * and return lookup maps.
 */
async function fetchTagsAndAuthorsForPosts(postIds: string[]) {
  if (postIds.length === 0) {
    return {
      tagsMap: new Map<string, { slug: string; name: string }[]>(),
      authorsMap: new Map<
        string,
        { slug: string; name: string; avatarUrl: string | null }[]
      >(),
    };
  }

  const [tagRows, authorRows] = await Promise.all([
    db
      .select({
        postId: postsTags.postId,
        slug: tags.slug,
        name: tags.name,
      })
      .from(postsTags)
      .innerJoin(tags, eq(postsTags.tagId, tags.id))
      .where(sql`${postsTags.postId} IN ${postIds}`),
    db
      .select({
        postId: postAuthors.postId,
        slug: authors.slug,
        name: authors.name,
        avatarUrl: authors.avatarUrl,
        sortOrder: postAuthors.sortOrder,
      })
      .from(postAuthors)
      .innerJoin(authors, eq(postAuthors.authorId, authors.id))
      .where(sql`${postAuthors.postId} IN ${postIds}`)
      .orderBy(postAuthors.sortOrder),
  ]);

  const tagsMap = new Map<string, { slug: string; name: string }[]>();
  for (const row of tagRows) {
    const existing = tagsMap.get(row.postId) ?? [];
    existing.push({ slug: row.slug, name: row.name });
    tagsMap.set(row.postId, existing);
  }

  const authorsMap = new Map<
    string,
    { slug: string; name: string; avatarUrl: string | null }[]
  >();
  for (const row of authorRows) {
    const existing = authorsMap.get(row.postId) ?? [];
    existing.push({
      slug: row.slug,
      name: row.name,
      avatarUrl: row.avatarUrl,
    });
    authorsMap.set(row.postId, existing);
  }

  return { tagsMap, authorsMap };
}

function mapRowToPostListItem(
  row: {
    id: string;
    slug: string;
    title: string;
    excerpt: string | null;
    contentType: string;
    thumbnailUrl: string | null;
    readingTimeMinutes: number | null;
    publishedAt: Date | null;
    categorySlug: string | null;
    categoryName: string | null;
  },
  tagsMap: Map<string, { slug: string; name: string }[]>,
  authorsMap: Map<
    string,
    { slug: string; name: string; avatarUrl: string | null }[]
  >,
): PostListItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    contentType: row.contentType as ContentType,
    thumbnailUrl: row.thumbnailUrl,
    readingTimeMinutes: row.readingTimeMinutes,
    publishedAt: row.publishedAt,
    category:
      row.categorySlug && row.categoryName
        ? { slug: row.categorySlug, name: row.categoryName }
        : null,
    tags: tagsMap.get(row.id) ?? [],
    authors: authorsMap.get(row.id) ?? [],
  };
}

// ─── Post list select columns (shared across queries) ────────

const postListColumns = {
  id: posts.id,
  slug: posts.slug,
  title: posts.title,
  excerpt: posts.excerpt,
  contentType: posts.contentType,
  thumbnailUrl: posts.thumbnailUrl,
  readingTimeMinutes: posts.readingTimeMinutes,
  publishedAt: posts.publishedAt,
  categorySlug: categories.slug,
  categoryName: categories.name,
} as const;

// ─── Implementation ──────────────────────────────────────────

export class DrizzlePostRepository implements IPostRepository {
  async findBySlug(slug: string): Promise<Post | null> {
    const rows = await db
      .select()
      .from(posts)
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(and(eq(posts.slug, slug), publishedCondition))
      .limit(1);

    if (rows.length === 0) return null;

    const row = rows[0];
    const postId = row.posts.id;

    // Fetch tags and authors for this single post
    const [tagRows, authorRows] = await Promise.all([
      db
        .select({
          id: tags.id,
          slug: tags.slug,
          name: tags.name,
        })
        .from(postsTags)
        .innerJoin(tags, eq(postsTags.tagId, tags.id))
        .where(eq(postsTags.postId, postId)),
      db
        .select({
          id: authors.id,
          slug: authors.slug,
          name: authors.name,
          bio: authors.bio,
          avatarUrl: authors.avatarUrl,
          socialLinks: authors.socialLinks,
          sortOrder: postAuthors.sortOrder,
        })
        .from(postAuthors)
        .innerJoin(authors, eq(postAuthors.authorId, authors.id))
        .where(eq(postAuthors.postId, postId))
        .orderBy(postAuthors.sortOrder),
    ]);

    const post: Post = {
      id: row.posts.id,
      slug: row.posts.slug,
      title: row.posts.title,
      contentMarkdown: row.posts.contentMarkdown,
      excerpt: row.posts.excerpt,
      contentType: row.posts.contentType as ContentType,
      status: row.posts.status as PostStatus,
      categoryId: row.posts.categoryId,
      thumbnailUrl: row.posts.thumbnailUrl,
      jsonld: row.posts.jsonld,
      meta: row.posts.meta,
      readingTimeMinutes: row.posts.readingTimeMinutes,
      wordCount: row.posts.wordCount,
      publishedAt: row.posts.publishedAt,
      createdAt: row.posts.createdAt,
      updatedAt: row.posts.updatedAt,
      category: row.categories
        ? {
            id: row.categories.id,
            slug: row.categories.slug,
            name: row.categories.name,
            description: row.categories.description,
            ogImageUrl: row.categories.ogImageUrl,
          }
        : undefined,
      tags: tagRows.map((t) => ({ id: t.id, slug: t.slug, name: t.name })),
      authors: authorRows.map((a) => ({
        id: a.id,
        slug: a.slug,
        name: a.name,
        bio: a.bio,
        avatarUrl: a.avatarUrl,
        socialLinks: a.socialLinks,
      })),
    };

    return post;
  }

  async findPublished(
    params: PaginationParams,
  ): Promise<PaginatedResult<PostListItem>> {
    const offset = (params.page - 1) * params.perPage;

    const [rows, totalResult] = await Promise.all([
      db
        .select(postListColumns)
        .from(posts)
        .leftJoin(categories, eq(posts.categoryId, categories.id))
        .where(publishedCondition!)
        .orderBy(desc(posts.publishedAt))
        .limit(params.perPage)
        .offset(offset),
      db
        .select({ count: count() })
        .from(posts)
        .where(publishedCondition!),
    ]);

    const total = totalResult[0]?.count ?? 0;
    const postIds = rows.map((r) => r.id);
    const { tagsMap, authorsMap } = await fetchTagsAndAuthorsForPosts(postIds);

    const items = rows.map((row) =>
      mapRowToPostListItem(row, tagsMap, authorsMap),
    );

    return buildPaginatedResult(items, total, params);
  }

  async findPublishedByCategory(
    categorySlug: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<PostListItem>> {
    const offset = (params.page - 1) * params.perPage;

    const condition = and(
      publishedCondition,
      eq(categories.slug, categorySlug),
    );

    const [rows, totalResult] = await Promise.all([
      db
        .select(postListColumns)
        .from(posts)
        .innerJoin(categories, eq(posts.categoryId, categories.id))
        .where(condition!)
        .orderBy(desc(posts.publishedAt))
        .limit(params.perPage)
        .offset(offset),
      db
        .select({ count: count() })
        .from(posts)
        .innerJoin(categories, eq(posts.categoryId, categories.id))
        .where(condition!),
    ]);

    const total = totalResult[0]?.count ?? 0;
    const postIds = rows.map((r) => r.id);
    const { tagsMap, authorsMap } = await fetchTagsAndAuthorsForPosts(postIds);

    const items = rows.map((row) =>
      mapRowToPostListItem(row, tagsMap, authorsMap),
    );

    return buildPaginatedResult(items, total, params);
  }

  async findPublishedByTag(
    tagSlug: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<PostListItem>> {
    const offset = (params.page - 1) * params.perPage;

    const tagCondition = and(publishedCondition, eq(tags.slug, tagSlug));

    const [rows, totalResult] = await Promise.all([
      db
        .select(postListColumns)
        .from(posts)
        .leftJoin(categories, eq(posts.categoryId, categories.id))
        .innerJoin(postsTags, eq(posts.id, postsTags.postId))
        .innerJoin(tags, eq(postsTags.tagId, tags.id))
        .where(tagCondition!)
        .orderBy(desc(posts.publishedAt))
        .limit(params.perPage)
        .offset(offset),
      db
        .select({ count: count() })
        .from(posts)
        .innerJoin(postsTags, eq(posts.id, postsTags.postId))
        .innerJoin(tags, eq(postsTags.tagId, tags.id))
        .where(tagCondition!),
    ]);

    const total = totalResult[0]?.count ?? 0;
    const postIds = rows.map((r) => r.id);
    const { tagsMap, authorsMap } = await fetchTagsAndAuthorsForPosts(postIds);

    const items = rows.map((row) =>
      mapRowToPostListItem(row, tagsMap, authorsMap),
    );

    return buildPaginatedResult(items, total, params);
  }

  async findLatest(limit: number): Promise<PostListItem[]> {
    const rows = await db
      .select(postListColumns)
      .from(posts)
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(publishedCondition!)
      .orderBy(desc(posts.publishedAt))
      .limit(limit);

    const postIds = rows.map((r) => r.id);
    const { tagsMap, authorsMap } = await fetchTagsAndAuthorsForPosts(postIds);

    return rows.map((row) => mapRowToPostListItem(row, tagsMap, authorsMap));
  }

  async findRelated(postId: string, limit: number): Promise<PostListItem[]> {
    // Find posts in the same category, excluding the current post
    const currentPost = await db
      .select({ categoryId: posts.categoryId })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (currentPost.length === 0 || !currentPost[0].categoryId) {
      return [];
    }

    const rows = await db
      .select(postListColumns)
      .from(posts)
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(
        and(
          publishedCondition,
          eq(posts.categoryId, currentPost[0].categoryId),
          ne(posts.id, postId),
        )!,
      )
      .orderBy(desc(posts.publishedAt))
      .limit(limit);

    const postIds = rows.map((r) => r.id);
    const { tagsMap, authorsMap } = await fetchTagsAndAuthorsForPosts(postIds);

    return rows.map((row) => mapRowToPostListItem(row, tagsMap, authorsMap));
  }

  async search(
    query: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<PostListItem>> {
    const offset = (params.page - 1) * params.perPage;

    const searchCondition = and(
      publishedCondition,
      sql`to_tsvector('simple', coalesce(${posts.title}, '') || ' ' || coalesce(${posts.contentMarkdown}, '')) @@ plainto_tsquery('simple', ${query})`,
    );

    const [rows, totalResult] = await Promise.all([
      db
        .select(postListColumns)
        .from(posts)
        .leftJoin(categories, eq(posts.categoryId, categories.id))
        .where(searchCondition!)
        .orderBy(desc(posts.publishedAt))
        .limit(params.perPage)
        .offset(offset),
      db
        .select({ count: count() })
        .from(posts)
        .where(searchCondition!),
    ]);

    const total = totalResult[0]?.count ?? 0;
    const postIds = rows.map((r) => r.id);
    const { tagsMap, authorsMap } = await fetchTagsAndAuthorsForPosts(postIds);

    const items = rows.map((row) =>
      mapRowToPostListItem(row, tagsMap, authorsMap),
    );

    return buildPaginatedResult(items, total, params);
  }

  async findAllPublishedSlugs(): Promise<
    { slug: string; updatedAt: Date }[]
  > {
    const rows = await db
      .select({
        slug: posts.slug,
        updatedAt: posts.updatedAt,
      })
      .from(posts)
      .where(publishedCondition!)
      .orderBy(desc(posts.publishedAt));

    return rows;
  }
}
