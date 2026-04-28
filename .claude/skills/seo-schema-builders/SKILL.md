---
name: seo-schema-builders
description: "타입 안전한 JSON-LD 구조화 데이터 빌더 스킬. BlogPosting, HowTo, FAQPage, BreadcrumbList 스키마를 Zod로 검증하고 @graph로 합성한다. 페이지별 템플릿, Google Rich Results Test 규칙, 네이버 서치어드바이저 대응. JSON-LD, 구조화 데이터, 스키마 마크업, Rich Results, SEO 메타데이터 구현 시 반드시 이 스킬을 사용할 것."
---

# SEO Schema Builders — JSON-LD with Zod Validation

## 아키텍처

```
src/infrastructure/seo/
├── schemas/          # Zod 스키마 정의
│   ├── blog-posting.ts
│   ├── how-to.ts
│   ├── faq-page.ts
│   └── breadcrumb.ts
├── builders/         # JSON-LD 객체 빌더
│   ├── blog-posting-ld.ts
│   ├── how-to-ld.ts
│   ├── faq-page-ld.ts
│   └── breadcrumb-ld.ts
├── graph.ts          # @graph 합성기
└── json-ld.tsx       # React 컴포넌트 (script 태그 렌더링)
```

## @graph 합성 패턴

한 페이지에 여러 스키마가 필요하면 @graph로 합성한다. 별도의 `<script type="application/ld+json">` 태그를 여러 개 만들지 않는다:

```typescript
// src/infrastructure/seo/graph.ts
import { z } from "zod";

type JsonLdNode = Record<string, unknown>;

export function buildGraph(siteUrl: string, nodes: JsonLdNode[]) {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}
```

```typescript
// 포스트 페이지에서의 사용
const graph = buildGraph(SITE_URL, [
  buildBlogPostingLd(post, author, SITE_URL),
  buildBreadcrumbLd([
    { name: "홈", url: SITE_URL },
    { name: post.category.name, url: `${SITE_URL}/category/${post.category.slug}` },
    { name: post.title, url: `${SITE_URL}/posts/${post.slug}` },
  ]),
]);
```

## BlogPosting 빌더

```typescript
// src/infrastructure/seo/builders/blog-posting-ld.ts
import { z } from "zod";
import type { Post, Author } from "@/domain/entities";

const BlogPostingSchema = z.object({
  "@type": z.literal("BlogPosting"),
  headline: z.string().max(110),  // Google 권장 110자 이내
  description: z.string(),
  datePublished: z.string().datetime(),
  dateModified: z.string().datetime(),
  author: z.object({
    "@type": z.literal("Person"),
    name: z.string(),
    url: z.string().url().optional(),
  }),
  image: z.string().url().optional(),
  mainEntityOfPage: z.object({
    "@type": z.literal("WebPage"),
    "@id": z.string().url(),
  }),
  wordCount: z.number().int().positive().optional(),
  inLanguage: z.literal("ko-KR"),
});

export function buildBlogPostingLd(post: Post, author: Author, siteUrl: string) {
  const ld = {
    "@type": "BlogPosting" as const,
    headline: post.seoMeta?.metaTitle || post.title,
    description: post.excerpt || "",
    datePublished: post.publishedAt!.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Person" as const,
      name: author.name,
      ...(author.slug && { url: `${siteUrl}/author/${author.slug}` }),
    },
    ...(post.coverImageUrl && { image: post.coverImageUrl }),
    mainEntityOfPage: {
      "@type": "WebPage" as const,
      "@id": `${siteUrl}/posts/${post.slug}`,
    },
    inLanguage: "ko-KR" as const,
  };

  // 빌드 타임 검증 — 잘못된 구조화 데이터는 없는 것보다 나쁘다
  BlogPostingSchema.parse(ld);
  return ld;
}
```

## BreadcrumbList 빌더

```typescript
export function buildBreadcrumbLd(items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
```

## JSON-LD React 컴포넌트

```tsx
// src/infrastructure/seo/json-ld.tsx
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
```

## 네이버 서치어드바이저

네이버는 Google과 다른 점:
- `<meta name="naver-site-verification" content="..." />` 필요
- 사이트맵 URL을 네이버 서치어드바이저에 직접 제출
- 네이버 봇(Yeti)은 JSON-LD보다 Open Graph 메타 태그를 더 잘 인식한다
- 따라서 JSON-LD와 OG 메타 태그를 모두 제공해야 한다

## Google Rich Results 검증 규칙

- `headline`은 110자 이내
- `datePublished`와 `dateModified`는 ISO 8601 형식
- `author`에는 반드시 `name` 필드
- `image`는 가능하면 포함 (Rich Results 노출 확률 증가)
- FAQPage는 최소 2개 이상의 질문-답변 쌍
