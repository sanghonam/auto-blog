---
name: clean-architecture-nextjs
description: "Next.js 15 App Router에 Clean Architecture를 적용하는 스킬. domain/application/infrastructure/presentation 4개 레이어 경계 설계, 폴더 구조, 의존성 방향 규칙, ESLint boundary 플러그인 설정. 아키텍처 설계, 폴더 구조 결정, 레이어 분리, 의존성 규칙 수립 시 반드시 이 스킬을 사용할 것."
---

# Clean Architecture for Next.js 15 App Router

## 레이어 구조

```
src/
├── domain/           # 순수 비즈니스 로직 — 프레임워크 무관
│   ├── entities/     # Post, Category, Tag, Author 타입 정의
│   ├── value-objects/ # Slug, ReadingTime 등 값 객체
│   └── services/     # 순수 함수: calculateReadingTime, generateSlug
│
├── application/      # 유스케이스 — domain 조합, 외부 의존성 인터페이스
│   ├── use-cases/    # getPublishedPosts, getPostBySlug, searchPosts
│   └── ports/        # Repository 인터페이스 (domain이 정의, infra가 구현)
│
├── infrastructure/   # 외부 시스템 연결 — Drizzle, Supabase, 외부 API
│   ├── db/           # Drizzle 스키마, 연결, query helpers
│   ├── seo/          # JSON-LD 빌더, sitemap 헬퍼
│   └── cache/        # Revalidation 헬퍼
│
├── presentation/     # UI — React 컴포넌트, 훅
│   ├── components/   # 재사용 UI 컴포넌트
│   ├── layouts/      # 레이아웃 컴포넌트
│   └── hooks/        # Client-side 훅 (최소화)
│
└── app/              # Next.js App Router — presentation의 라우팅 레이어
    ├── (blog)/       # 블로그 라우트 그룹
    ├── api/          # API routes (revalidation endpoint 등)
    ├── sitemap.ts
    ├── robots.ts
    ├── layout.tsx
    └── globals.css
```

## 의존성 방향 규칙

```
presentation → application → domain
infrastructure → domain (ports 구현)
app/ → presentation + infrastructure + application
```

**허용:**
- `app/` 페이지가 `infrastructure/db` query helper를 직접 호출 (Server Component이므로)
- `app/` 페이지가 `application/use-cases`를 호출
- `presentation/components`가 `domain/entities` 타입을 import

**금지:**
- `domain/*`이 `infrastructure/*`, `presentation/*`, `app/*`을 import
- `application/*`이 `infrastructure/*`를 직접 import (ports를 통해서만)
- `presentation/components`가 `infrastructure/db`를 직접 import

## ESLint 경계 규칙

`eslint-plugin-boundaries`를 사용하여 의존성 방향을 강제한다:

```js
// .eslintrc.js 경계 설정 예시
{
  settings: {
    "boundaries/elements": [
      { type: "domain", pattern: "src/domain/*" },
      { type: "application", pattern: "src/application/*" },
      { type: "infrastructure", pattern: "src/infrastructure/*" },
      { type: "presentation", pattern: "src/presentation/*" },
      { type: "app", pattern: "src/app/*" },
    ],
  },
  rules: {
    "boundaries/element-types": [2, {
      default: "disallow",
      rules: [
        { from: "domain", allow: [] },
        { from: "application", allow: ["domain"] },
        { from: "infrastructure", allow: ["domain"] },
        { from: "presentation", allow: ["domain", "application"] },
        { from: "app", allow: ["domain", "application", "infrastructure", "presentation"] },
      ],
    }],
  },
}
```

## Next.js App Router 특수 고려사항

### Server Components와 Clean Architecture

Server Components는 서버에서만 실행되므로 infrastructure 직접 접근이 가능하다. 이는 Clean Architecture를 위반하는 것이 아니라, App Router의 설계 의도에 맞는 현실적 선택이다.

```typescript
// src/app/(blog)/posts/[slug]/page.tsx — Server Component
// infrastructure를 직접 사용 가능 (서버 전용)
import { getPostBySlug } from "@/infrastructure/db/queries/posts";

export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await getPostBySlug(params.slug);
  // presentation 컴포넌트에 domain entity를 전달
  return <PostArticle post={post} />;
}
```

### 어디까지 분리할 것인가

블로그는 비교적 단순한 도메인이다. 과설계하지 않는다:
- Repository 인터페이스는 선택사항 — Drizzle query helper가 충분히 추상화된 경우 생략 가능
- Use-case 레이어는 복잡한 조합이 필요할 때만 (예: getPostWithRelatedPosts)
- 단순 CRUD는 app/ → infrastructure 직접 호출 허용

## ISR 라우트 설계

| 라우트 | 렌더링 전략 | revalidate |
|--------|-----------|------------|
| `/` (홈) | ISR | 3600 (1시간) |
| `/posts/[slug]` | ISR | 86400 (24시간) + on-demand |
| `/category/[slug]` | ISR | 3600 |
| `/tags/[tag]` | ISR | 3600 |
| `/search` | Dynamic (SSR) | - |
| `/sitemap.xml` | ISR | 86400 + on-demand |
