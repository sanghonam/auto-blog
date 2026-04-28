---
name: editorial-typography
description: "에디토리얼 타이포그래피 구현 스킬. Pretendard 폰트 로딩(FOUT 방지), 타입 스케일(Major Third/Perfect Fourth), 수직 리듬, 읽기 폭 65-72ch, line-height 1.7+, prose 스타일링(마크다운 모든 요소), font-feature-settings, 한국어 텍스트 최적화. 폰트, 타이포그래피, 본문 스타일, 읽기 경험, prose 커스터마이징 시 반드시 이 스킬을 사용할 것."
---

# Editorial Typography

## 폰트 전략

### Pretendard

한국어 + 라틴을 모두 커버하는 가변 폰트. 별도의 영문 폰트 없이 일관된 느낌을 줄 수 있다.

```typescript
// src/app/layout.tsx
import localFont from "next/font/local";

const pretendard = localFont({
  src: [
    {
      path: "../fonts/PretendardVariable.subset.woff2",
      style: "normal",
    },
  ],
  variable: "--font-pretendard",
  display: "swap",             // FOUT 허용, FOIT 방지
  preload: true,
  fallback: [
    "-apple-system",
    "BlinkMacSystemFont",
    "system-ui",
    "Segoe UI",
    "Roboto",
    "sans-serif",
  ],
});
```

서브셋 폰트를 로컬에 포함하여 CDN 의존성을 제거한다. Pretendard의 가변 폰트 subset woff2는 약 1.5MB로, CDN보다 로컬 서빙이 Cloudflare Pages에서 더 안정적이다.

### 코드 폰트

```typescript
const monoFont = localFont({
  src: "../fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-mono",
  display: "swap",
});
```

## 타입 스케일

Perfect Fourth (1.333) 비율을 사용한다. 한국어 CJK 문자의 시각적 밀도를 고려하여 Major Third(1.25)보다 약간 넓은 비율이 적합하다:

```css
/* src/app/globals.css */
:root {
  --text-xs: 0.75rem;     /* 12px */
  --text-sm: 0.875rem;    /* 14px */
  --text-base: 1rem;      /* 16px — 본문 기준 */
  --text-lg: 1.125rem;    /* 18px */
  --text-xl: 1.333rem;    /* ~21px */
  --text-2xl: 1.777rem;   /* ~28px */
  --text-3xl: 2.369rem;   /* ~38px */
  --text-4xl: 3.157rem;   /* ~50px */
}
```

```typescript
// tailwind.config.ts
export default {
  theme: {
    fontSize: {
      xs: ["var(--text-xs)", { lineHeight: "1.5" }],
      sm: ["var(--text-sm)", { lineHeight: "1.6" }],
      base: ["var(--text-base)", { lineHeight: "1.8" }],
      lg: ["var(--text-lg)", { lineHeight: "1.75" }],
      xl: ["var(--text-xl)", { lineHeight: "1.6" }],
      "2xl": ["var(--text-2xl)", { lineHeight: "1.4" }],
      "3xl": ["var(--text-3xl)", { lineHeight: "1.3" }],
      "4xl": ["var(--text-4xl)", { lineHeight: "1.2" }],
    },
  },
};
```

## 수직 리듬

기본 단위(base unit)를 본문 line-height로 설정한다:

```css
:root {
  --rhythm: 1.8rem; /* 16px * 1.8 = 28.8px */
}

/* 단락 간격: 1 rhythm unit */
.prose p + p { margin-top: var(--rhythm); }

/* 헤딩 위 간격 > 아래 간격 (콘텐츠 그룹핑) */
.prose h2 { margin-top: calc(var(--rhythm) * 2); margin-bottom: var(--rhythm); }
.prose h3 { margin-top: calc(var(--rhythm) * 1.5); margin-bottom: calc(var(--rhythm) * 0.5); }
```

## 읽기 폭

```css
.prose {
  max-width: 68ch;  /* 65-72ch 범위의 중간값 */
  margin-inline: auto;
  padding-inline: 1.5rem;
}

/* 한국어는 ch 단위가 라틴과 다르게 동작할 수 있다.
   한글 1자 ≈ 2ch이므로 실제 한 줄에 약 34자 한글이 들어간다.
   이는 한국어 최적 읽기 폭(30-40자)에 부합한다. */
```

## Prose 스타일링 (마크다운 콘텐츠)

@tailwindcss/typography를 기반으로 커스터마이징한다:

```typescript
// tailwind.config.ts — typography 플러그인 커스텀
typography: {
  DEFAULT: {
    css: {
      "--tw-prose-body": "var(--color-text-primary)",
      "--tw-prose-headings": "var(--color-text-primary)",
      maxWidth: "68ch",
      lineHeight: "1.8",
      p: { marginTop: "1.8em", marginBottom: "0" },
      "h2": {
        marginTop: "2.4em", marginBottom: "0.8em",
        fontSize: "var(--text-2xl)", fontWeight: "700",
        letterSpacing: "-0.02em",
      },
      "h3": {
        marginTop: "1.8em", marginBottom: "0.6em",
        fontSize: "var(--text-xl)", fontWeight: "600",
      },
      "blockquote": {
        borderLeftWidth: "3px",
        borderLeftColor: "var(--color-border)",
        paddingLeft: "1.2em",
        fontStyle: "normal",  // 한국어에서 이탤릭은 가독성을 해침
        color: "var(--color-text-secondary)",
      },
      "code": {
        fontFamily: "var(--font-mono)",
        fontSize: "0.875em",
        backgroundColor: "var(--color-bg-subtle)",
        padding: "0.15em 0.35em",
        borderRadius: "0.25rem",
        fontWeight: "400",
      },
      "pre": {
        backgroundColor: "var(--color-bg-code)",
        borderRadius: "0.5rem",
        border: "1px solid var(--color-border)",
        padding: "1.2em 1.5em",
        overflow: "auto",
      },
      "a": {
        color: "var(--color-accent)",
        textDecoration: "underline",
        textUnderlineOffset: "0.15em",
        textDecorationThickness: "1px",
      },
      "a:hover": {
        textDecorationThickness: "2px",
      },
      "img": {
        borderRadius: "0.5rem",
        border: "1px solid var(--color-border)",
      },
      "hr": {
        borderColor: "var(--color-border)",
        marginTop: "2.4em",
        marginBottom: "2.4em",
      },
    },
  },
}
```

## 한국어 텍스트 최적화

- `word-break: keep-all` — 한국어 단어 단위 줄바꿈
- `overflow-wrap: break-word` — 긴 URL/코드가 컨테이너를 넘지 않도록
- `font-feature-settings: "palt"` — Pretendard의 프로포셔널 대안 사용 시 (선택)
- `letter-spacing: -0.01em` — 한국어 본문에 미세한 자간 조정 (Pretendard는 기본 자간이 넉넉)

```css
.prose {
  word-break: keep-all;
  overflow-wrap: break-word;
}
```

## CLS 방지

폰트 로딩으로 인한 레이아웃 시프트를 최소화한다:
- `display: swap`을 사용하여 폴백 폰트로 즉시 텍스트를 보여준다
- `size-adjust`, `ascent-override`, `descent-override`로 폴백 폰트의 메트릭을 맞춘다
- 폰트 파일을 `preload`하여 로딩 시간을 단축한다
