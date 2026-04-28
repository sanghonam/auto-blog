---
name: trust-signals-blog
description: "블로그 에디토리얼 신뢰 신호 구현 스킬. 작성자 바이라인, 발행일/최종 수정일, 읽기 시간, 목차(TOC), 카테고리 표시, 인용/출처 스타일링, 'Last Updated' 스탬프. 블로그 포스트 메타 정보, 작성자 영역, 목차, 읽기 시간, 신뢰감 있는 포스트 레이아웃 구현 시 반드시 이 스킬을 사용할 것."
---

# Trust Signals — Editorial Credibility Elements

## 원칙

진지한 독립 출판물은 독자에게 "이 콘텐츠를 신뢰해도 된다"는 신호를 보낸다. NYT, Stratechery, 학술 논문에서 공통으로 발견되는 패턴:

1. **누가 썼는지** — 작성자 이름과 프로필
2. **언제 썼는지** — 최초 발행일 + 최종 수정일
3. **얼마나 걸리는지** — 읽기 시간 예상
4. **어떤 주제인지** — 카테고리, 태그
5. **어디까지 읽었는지** — 목차(TOC)
6. **근거가 있는지** — 인용, 출처 링크

## 포스트 헤더 구조

```
[카테고리명]

포스트 제목
(text-3xl, font-bold, tracking-tight, max-width: 20ch 정도가 이상적)

작성자명 · 2024년 3월 15일 · 5분 읽기
최종 수정: 2024년 3월 20일
```

### 구현

```tsx
function PostHeader({ post, author }: { post: Post; author: Author }) {
  return (
    <header className="mb-12">
      <Link
        href={`/category/${post.category.slug}`}
        className="text-sm text-accent font-medium uppercase tracking-wide"
      >
        {post.category.name}
      </Link>

      <h1 className="mt-3 text-3xl md:text-4xl font-bold tracking-tight text-text-primary leading-tight">
        {post.title}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-text-secondary">
        <span>{author.name}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={post.publishedAt.toISOString()}>
          {formatDate(post.publishedAt)}
        </time>
        <span aria-hidden="true">·</span>
        <span>{post.readingTimeMinutes}분 읽기</span>
      </div>

      {post.updatedAt > post.publishedAt && (
        <p className="mt-1 text-xs text-text-tertiary">
          최종 수정: <time dateTime={post.updatedAt.toISOString()}>
            {formatDate(post.updatedAt)}
          </time>
        </p>
      )}
    </header>
  );
}
```

## 읽기 시간 계산

```typescript
// src/domain/services/reading-time.ts
export function calculateReadingTime(content: string): number {
  // 한국어: 분당 약 500자 (영어 200-250 단어보다 빠름)
  // 혼합 콘텐츠이므로 분당 400자로 보수적 추정
  const charCount = content.replace(/\s/g, "").length;
  const minutes = Math.ceil(charCount / 400);
  return Math.max(1, minutes);
}
```

## 목차 (Table of Contents)

```tsx
// Server Component: 마크다운에서 헤딩 추출
function extractToc(content: string): TocItem[] {
  const headingRegex = /^(#{2,3})\s+(.+)$/gm;
  const items: TocItem[] = [];
  let match;
  while ((match = headingRegex.exec(content))) {
    items.push({
      level: match[1].length,
      text: match[2],
      id: slugify(match[2]),
    });
  }
  return items;
}

// 데스크톱: 사이드바에 sticky
// 모바일: 접히는 아코디언
function TableOfContents({ items }: { items: TocItem[] }) {
  return (
    <nav aria-label="목차" className="hidden lg:block sticky top-24">
      <h2 className="text-sm font-semibold text-text-secondary mb-3">목차</h2>
      <ul className="space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
            <a
              href={`#${item.id}`}
              className="text-text-tertiary hover:text-text-primary transition-colors"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

## 날짜 포맷

```typescript
// 한국어 로케일 기반 날짜 포맷
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
  // 결과: "2024년 3월 15일"
}
```

## 작성자 영역

포스트 하단에 간단한 작성자 소개:

```
───────────────────────────
[아바타]  작성자명
          한 줄 소개
───────────────────────────
```

화려하지 않게. 아바타는 작고(40px) 둥글며, 텍스트 위주.

## 태그 표시

```tsx
// 포스트 하단, 작성자 영역 위에 배치
<div className="flex flex-wrap gap-2 mt-8">
  {tags.map((tag) => (
    <Link
      key={tag.slug}
      href={`/tags/${tag.slug}`}
      className="text-xs px-2.5 py-1 rounded-full border border-border text-text-secondary hover:border-border-strong hover:text-text-primary transition-colors"
    >
      {tag.name}
    </Link>
  ))}
</div>
```

태그는 작고 절제된 pill 스타일. 배경색 없이 경계선만.
