---
name: drizzle-supabase-setup
description: "Supabase Postgres + Drizzle ORM으로 블로그 DB를 구축하는 스킬. posts/categories/tags/authors/audit_logs 스키마, 인덱스 전략, RLS 정책, 한국어 전문 검색(pg_trgm + GIN), jsonb 메타데이터, query helper 패턴. DB 스키마 설계, 마이그레이션, 쿼리 최적화 시 반드시 이 스킬을 사용할 것."
---

# Drizzle + Supabase Blog Schema

## 스키마 설계

### 핵심 테이블

```typescript
// src/infrastructure/db/schema.ts
import { pgTable, text, timestamp, integer, boolean, jsonb, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";

export const authors = pgTable("authors", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
});

export const posts = pgTable("posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),          // 마크다운 원문
  contentHtml: text("content_html"),            // 렌더링된 HTML (선택)
  authorId: uuid("author_id").references(() => authors.id).notNull(),
  categoryId: uuid("category_id").references(() => categories.id).notNull(),
  coverImageUrl: text("cover_image_url"),
  status: text("status", { enum: ["draft", "published", "archived"] }).default("draft").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  readingTimeMinutes: integer("reading_time_minutes"),
  seoMeta: jsonb("seo_meta").$type<{
    metaTitle?: string;
    metaDescription?: string;
    ogImageUrl?: string;
    canonicalUrl?: string;
    schemaType?: "BlogPosting" | "HowTo" | "FAQPage";
  }>(),
}, (table) => [
  uniqueIndex("posts_slug_idx").on(table.slug),
  index("posts_published_at_idx").on(table.publishedAt),
  index("posts_category_id_idx").on(table.categoryId),
  index("posts_status_idx").on(table.status),
  index("posts_author_id_idx").on(table.authorId),
]);

export const postTags = pgTable("post_tags", {
  postId: uuid("post_id").references(() => posts.id, { onDelete: "cascade" }).notNull(),
  tagId: uuid("tag_id").references(() => tags.id, { onDelete: "cascade" }).notNull(),
}, (table) => [
  uniqueIndex("post_tags_unique_idx").on(table.postId, table.tagId),
]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  action: text("action").notNull(),  // "post.created", "post.published" 등
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  payload: jsonb("payload"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
```

## 한국어 전문 검색

Postgres 내장 한국어 사전이 없으므로 pg_trgm(trigram) 기반 유사도 검색을 사용한다:

```sql
-- 마이그레이션에서 실행
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX posts_title_trgm_idx ON posts USING GIN (title gin_trgm_ops);
CREATE INDEX posts_content_trgm_idx ON posts USING GIN (content gin_trgm_ops);
```

```typescript
// query helper
import { sql } from "drizzle-orm";

export async function searchPosts(query: string, limit = 20) {
  return db.select()
    .from(posts)
    .where(sql`(
      similarity(${posts.title}, ${query}) > 0.1
      OR similarity(${posts.content}, ${query}) > 0.05
    )`)
    .orderBy(sql`greatest(
      similarity(${posts.title}, ${query}),
      similarity(${posts.content}, ${query})
    ) DESC`)
    .limit(limit);
}
```

## Query Helper 패턴

```typescript
// src/infrastructure/db/queries/posts.ts
export async function getPublishedPosts(options: {
  page?: number;
  perPage?: number;
  categorySlug?: string;
  tagSlug?: string;
}) {
  const { page = 1, perPage = 10, categorySlug, tagSlug } = options;
  // ... Drizzle query with joins, where, orderBy, limit, offset
}

export async function getPostBySlug(slug: string) {
  // ... single post with author, category, tags
}

export async function getRelatedPosts(postId: string, categoryId: string, limit = 3) {
  // ... same category, excluding current, newest first
}

export async function getAllSlugs() {
  // For sitemap generation
  return db.select({ slug: posts.slug, updatedAt: posts.updatedAt })
    .from(posts)
    .where(eq(posts.status, "published"));
}
```

## RLS 정책

블로그는 공개 읽기 + 인증된 쓰기 패턴이다:

```sql
-- 모든 테이블에 RLS 활성화
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- 공개 읽기 (published 상태만)
CREATE POLICY "Published posts are viewable by everyone"
  ON posts FOR SELECT
  USING (status = 'published');

-- 인증된 쓰기 (content pipeline용 — service_role key 사용)
-- Supabase service_role은 RLS를 우회하므로 별도 정책 불필요
```

## DB 연결 설정

```typescript
// src/infrastructure/db/index.ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString, { prepare: false }); // Supabase Transaction Mode
export const db = drizzle(client, { schema });
```

`prepare: false` — Supabase의 Transaction Mode pooler를 사용할 때 prepared statements를 비활성화해야 한다. Session Mode라면 불필요.
