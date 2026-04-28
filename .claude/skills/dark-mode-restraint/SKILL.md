---
name: dark-mode-restraint
description: "라이트 기본 + 다크 모드 토글 구현 스킬. next-themes 설정, CSS 변수 기반 색상 토큰, 라이트/다크 양쪽 모두 동일한 미적 품질, FOUC 방지, 시스템 설정 존중. 다크 모드, 테마 전환, 색상 토큰, next-themes 설정 시 반드시 이 스킬을 사용할 것."
---

# Dark Mode with Restraint

## 원칙

라이트 모드가 기본이다. 다크 모드는 "존재하되 타협하지 않는다" — 단순히 색상을 반전하는 것이 아니라, 양쪽 모두에서 동일한 미적 품질을 보장한다.

## next-themes 설정

```typescript
// src/app/layout.tsx
import { ThemeProvider } from "next-themes";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={`${pretendard.variable} font-sans`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={true}
          disableTransitionOnChange={false}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**`suppressHydrationWarning`**: next-themes가 `<html>`에 class를 주입하므로 hydration mismatch 경고를 억제한다.

**`enableSystem: true`**: 사용자의 OS 다크 모드 설정을 존중하되, 토글로 오버라이드 가능하다.

**`disableTransitionOnChange: false`**: 테마 전환 시 부드러운 전환 효과를 적용한다.

## CSS 변수 토큰

모든 색상은 CSS 변수로 정의한다. Tailwind의 기본 다크모드(`dark:` 접두사)와 함께 사용한다:

```css
/* src/app/globals.css */
:root {
  /* 배경 */
  --color-bg-primary: #ffffff;
  --color-bg-subtle: #f8f9fa;
  --color-bg-code: #f1f3f5;

  /* 텍스트 */
  --color-text-primary: #1a1a1a;
  --color-text-secondary: #6b7280;
  --color-text-tertiary: #9ca3af;

  /* 경계선 */
  --color-border: #e5e7eb;
  --color-border-strong: #d1d5db;

  /* 악센트 */
  --color-accent: #2563eb;
  --color-accent-hover: #1d4ed8;
  --color-accent-subtle: #eff6ff;
}

.dark {
  --color-bg-primary: #0f0f0f;
  --color-bg-subtle: #1a1a1a;
  --color-bg-code: #1e1e1e;

  --color-text-primary: #e5e5e5;
  --color-text-secondary: #9ca3af;
  --color-text-tertiary: #6b7280;

  --color-border: #2e2e2e;
  --color-border-strong: #404040;

  /* 다크 모드 악센트: 밝기를 올려 가독성 유지 */
  --color-accent: #60a5fa;
  --color-accent-hover: #93bbfd;
  --color-accent-subtle: #172554;
}
```

## Tailwind 통합

```typescript
// tailwind.config.ts
export default {
  darkMode: "class", // next-themes의 class 방식과 매칭
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "var(--color-bg-primary)",
          subtle: "var(--color-bg-subtle)",
          code: "var(--color-bg-code)",
        },
        text: {
          primary: "var(--color-text-primary)",
          secondary: "var(--color-text-secondary)",
          tertiary: "var(--color-text-tertiary)",
        },
        border: {
          DEFAULT: "var(--color-border)",
          strong: "var(--color-border-strong)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
          subtle: "var(--color-accent-subtle)",
        },
      },
    },
  },
};
```

## 테마 토글 컴포넌트

```tsx
"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="w-8 h-8" />; // placeholder to prevent CLS

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="p-2 rounded-md hover:bg-bg-subtle transition-colors"
      aria-label={theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"}
    >
      {theme === "dark" ? (
        <SunIcon className="w-5 h-5 text-text-secondary" />
      ) : (
        <MoonIcon className="w-5 h-5 text-text-secondary" />
      )}
    </button>
  );
}
```

**CLS 방지:** `mounted` 전에는 빈 placeholder를 보여주어 아이콘 크기만큼의 공간을 확보한다.

## FOUC 방지

next-themes는 `<script>`를 `<head>`에 주입하여 FOUC(Flash of Unstyled Content)를 방지한다. 별도 설정 불필요.

## 다크 모드 품질 체크리스트

- [ ] 배경이 순수 검정(#000)이 아닌 약간 밝은 톤(#0f0f0f)
- [ ] 텍스트가 순수 흰색(#fff)이 아닌 약간 어두운 톤(#e5e5e5) — 눈부심 방지
- [ ] 경계선이 다크 배경에서도 구분 가능
- [ ] 악센트 컬러가 다크 배경에서 충분한 대비를 가짐 (WCAG AA: 4.5:1)
- [ ] 코드 블록 배경이 본문 배경과 구분됨
- [ ] 이미지에 어두운 경계선이 추가되어 배경과 분리됨
- [ ] 인라인 코드의 배경색이 적절히 조정됨
