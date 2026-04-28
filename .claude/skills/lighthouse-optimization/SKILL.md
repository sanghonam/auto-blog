---
name: lighthouse-optimization
description: "Lighthouse 95+ 점수 달성을 위한 최적화 스킬. 이미지 전략, 폰트 로딩(FOUT 방지), 지연 AdSense, CLS 방지, LCP/FID/CLS Core Web Vitals 최적화, 번들 크기 제어. 성능 최적화, Lighthouse 점수, Core Web Vitals, 로딩 속도 개선 시 반드시 이 스킬을 사용할 것."
---

# Lighthouse Optimization — 95+ Target

## Core Web Vitals 목표

| 메트릭 | 목표 | 전략 |
|--------|------|------|
| LCP (Largest Contentful Paint) | < 2.5s | 폰트 preload, 이미지 priority, SSR |
| INP (Interaction to Next Paint) | < 200ms | 클라이언트 JS 최소화, Server Components |
| CLS (Cumulative Layout Shift) | < 0.1 | 폰트 메트릭 매칭, 이미지 크기 명시 |

## 폰트 전략 (FOUT/FOIT 방지)

```typescript
// next/font/local로 서브셋 폰트 로컬 로딩
// display: "swap" — 폴백 폰트로 즉시 텍스트 표시
// preload: true — 폰트 파일을 <link rel="preload">

const pretendard = localFont({
  src: "../fonts/PretendardVariable.subset.woff2",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",  // 폴백 폰트 메트릭 자동 조정
});
```

**CLS 방지 핵심:** 폴백 폰트와 실제 폰트의 메트릭 차이가 CLS를 유발한다. `adjustFontFallback`으로 자동 보정하거나, 수동으로 `size-adjust`를 설정한다.

## 이미지 전략

```tsx
import Image from "next/image";

// LCP 후보 이미지는 priority 속성 추가
<Image
  src={post.coverImageUrl}
  alt={post.title}
  width={800}
  height={420}
  priority={isAboveFold}  // 첫 화면에 보이는 이미지만 true
  sizes="(max-width: 768px) 100vw, 800px"
/>

// 목록 페이지의 썸네일은 lazy loading (기본)
<Image
  src={thumbnail}
  alt=""
  width={200}
  height={105}
  loading="lazy"
/>
```

**규칙:**
- 모든 `<Image>`에 `width`와 `height` 명시 → CLS 방지
- 첫 화면(above-the-fold) 이미지만 `priority`
- 데코레이션 이미지는 최소화 (디자인 철학에 따라)

## JavaScript 번들 최소화

블로그는 대부분 정적 콘텐츠이므로 클라이언트 JS를 극도로 줄인다:

1. **Server Components 기본** — `"use client"` 없는 컴포넌트는 JS 번들에 포함 안 됨
2. **Client Component 최소화** — 필요한 것만:
   - 다크모드 토글 (next-themes)
   - 모바일 네비게이션 토글
   - 검색 입력 폼
   - TOC 활성 헤딩 추적 (IntersectionObserver)
3. **dynamic import** — 코드 블록 하이라이터 등 무거운 라이브러리는 `next/dynamic`으로 지연 로딩

```typescript
// 코드 하이라이팅은 포스트 상세에서만, 지연 로딩
const CodeBlock = dynamic(() => import("@/presentation/components/code-block"), {
  loading: () => <pre className="animate-pulse bg-bg-subtle rounded-lg h-32" />,
});
```

## AdSense 지연 로딩 (향후)

AdSense를 추가할 경우, 성능에 미치는 영향을 최소화한다:

```tsx
// AdSense 스크립트를 IntersectionObserver로 지연 로딩
// 광고 영역이 뷰포트에 진입할 때만 스크립트 로드
// 초기 로딩에서 Lighthouse 점수에 영향 없음
```

## 빌드 시 번들 분석

```bash
# next/bundle-analyzer로 번들 크기 확인
ANALYZE=true pnpm build
```

## Lighthouse 검증 자동화

```bash
# CI에서 Lighthouse CI 실행
npx lhci autorun --config=lighthouserc.json

# lighthouserc.json
{
  "ci": {
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.95 }],
        "categories:accessibility": ["error", { "minScore": 0.95 }],
        "categories:best-practices": ["error", { "minScore": 0.95 }],
        "categories:seo": ["error", { "minScore": 0.95 }]
      }
    }
  }
}
```
