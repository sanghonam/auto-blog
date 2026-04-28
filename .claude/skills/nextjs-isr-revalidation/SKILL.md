---
name: nextjs-isr-revalidation
description: "Next.js 15의 ISR 및 on-demand revalidation 전략 스킬. 라우트별 revalidate 설정, revalidatePath/revalidateTag, 캐시 태그 설계, Cloudflare Pages에서의 ISR 동작, 외부 콘텐츠 파이프라인의 revalidation webhook. ISR 설정, 캐시 전략, revalidation 구현 시 반드시 이 스킬을 사용할 것."
---

# Next.js 15 ISR & Revalidation Strategy

## 라우트별 ISR 전략

| 라우트 | revalidate | 이유 | 캐시 태그 |
|--------|-----------|------|----------|
| `/` | 3600 | 홈은 최신 포스트 목록. 1시간 캐시로 충분 | `home`, `posts-list` |
| `/posts/[slug]` | 86400 | 개별 포스트는 자주 안 변함. on-demand로 보완 | `post-{slug}` |
| `/category/[slug]` | 3600 | 카테고리별 목록. 새 포스트 시 on-demand | `category-{slug}` |
| `/tags/[tag]` | 3600 | 태그별 목록 | `tag-{tag}` |
| `/search` | 0 (dynamic) | 실시간 검색 결과 | - |
| `/sitemap.xml` | 86400 | 사이트맵. 새 포스트 시 on-demand | `sitemap` |

## 페이지 설정 패턴

```typescript
// src/app/(blog)/posts/[slug]/page.tsx
export const revalidate = 86400; // 24시간

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((s) => ({ slug: s.slug }));
}
```

## On-Demand Revalidation Endpoint

외부 콘텐츠 파이프라인(Python)이 새 포스트를 DB에 쓴 후 이 endpoint를 호출하여 관련 페이지를 즉시 갱신한다:

```typescript
// src/app/api/revalidate/route.ts
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.REVALIDATION_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { type, slug, categorySlug, tagSlugs } = body;

  switch (type) {
    case "post.created":
    case "post.updated":
      revalidateTag(`post-${slug}`);
      revalidateTag("posts-list");
      revalidateTag("home");
      revalidateTag("sitemap");
      if (categorySlug) revalidateTag(`category-${categorySlug}`);
      if (tagSlugs) tagSlugs.forEach((t: string) => revalidateTag(`tag-${t}`));
      break;
    case "post.deleted":
      revalidatePath(`/posts/${slug}`);
      revalidateTag("posts-list");
      revalidateTag("home");
      revalidateTag("sitemap");
      break;
  }

  return NextResponse.json({ revalidated: true });
}
```

## 캐시 태그 사용법

Next.js 15에서 `fetch`의 `next.tags` 또는 `unstable_cache`의 태그를 사용한다:

```typescript
import { unstable_cache } from "next/cache";

export const getCachedPost = unstable_cache(
  async (slug: string) => getPostBySlug(slug),
  ["post"],
  { tags: ["posts-list"], revalidate: 86400 }
);

// 특정 포스트 태그는 동적으로
export async function getPostWithCache(slug: string) {
  return unstable_cache(
    async () => getPostBySlug(slug),
    [`post-${slug}`],
    { tags: [`post-${slug}`], revalidate: 86400 }
  )();
}
```

## Cloudflare Pages 고려사항

`@cloudflare/next-on-pages`에서 ISR은 Cloudflare의 캐시 API를 통해 동작한다. 표준 Next.js ISR과 약간 다를 수 있으므로:

- `revalidate` 값은 Cloudflare CDN의 `s-maxage`로 매핑된다
- on-demand revalidation은 Cloudflare의 cache purge API를 내부적으로 사용한다
- `generateStaticParams`는 빌드 시 정적 생성. 이후 요청은 ISR로 처리된다
- 엣지에서 실행되므로 Node.js 전용 API 사용에 주의한다
