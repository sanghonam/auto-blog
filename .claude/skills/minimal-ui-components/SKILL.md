---
name: minimal-ui-components
description: "절제된 에디토리얼 UI 컴포지션 스킬. shadcn/ui를 editorial 스타일로 커스터마이징, 그림자 대신 경계선, 단일 악센트 컬러 시스템, 그레이스케일 팔레트, 넉넉한 여백. 컴포넌트 디자인, UI 스타일링, 색상 시스템, shadcn/ui 커스터마이징 시 반드시 이 스킬을 사용할 것."
---

# Minimal UI Components — Editorial Design System

## 색상 시스템

그레이스케일 + 단일 악센트. 두 번째 악센트는 절대 추가하지 않는다.

```css
:root {
  /* 그레이스케일 */
  --color-bg-primary: #ffffff;
  --color-bg-subtle: #f8f9fa;
  --color-bg-code: #f1f3f5;
  --color-text-primary: #1a1a1a;
  --color-text-secondary: #6b7280;
  --color-text-tertiary: #9ca3af;
  --color-border: #e5e7eb;
  --color-border-strong: #d1d5db;

  /* 단일 악센트 — 차분한 블루 */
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

  --color-accent: #60a5fa;
  --color-accent-hover: #93bbfd;
  --color-accent-subtle: #172554;
}
```

## 경계선 vs 그림자 원칙

**경계선 사용 (기본):**
- 카드, 섹션 구분, 코드 블록, 이미지
- `border: 1px solid var(--color-border)`

**그림자 허용 (예외):**
- 네비게이션 바 스크롤 시 미세한 elevation 1단계만
- `box-shadow: 0 1px 3px rgba(0,0,0,0.05)` — 이것이 최대치

**금지:**
- `box-shadow`에 blur 8px 초과
- 여러 레이어의 중첩 그림자
- `drop-shadow` 필터

## shadcn/ui 커스터마이징

shadcn/ui의 기본 컴포넌트에서 장식을 제거하고 editorial 스타일로 조정한다:

### Button

```tsx
// 기본: ghost 또는 outline 변형만 사용
// filled 버튼은 CTA 1곳에만 (예: 뉴스레터 구독)
<Button variant="ghost" size="sm">
  카테고리 전체 보기
</Button>
```

### Card

```tsx
// 그림자 제거, 경계선만 사용
<div className="border border-border rounded-lg p-6">
  {/* 카드 내용 */}
</div>
```

### Navigation

```tsx
// 로고(텍스트) + 카테고리 링크 + 다크모드 토글
// sticky top-0, 스크롤 시 미세한 하단 경계선 추가
<nav className="sticky top-0 z-50 bg-bg-primary/95 backdrop-blur-sm border-b border-transparent data-[scrolled=true]:border-border transition-colors">
  {/* ... */}
</nav>
```

## 여백 시스템

넉넉한 여백이 신뢰감을 준다. 답답하면 콘텐츠 팜처럼 보인다.

```css
/* 페이지 수준 */
.page-container {
  max-width: 1200px;
  margin-inline: auto;
  padding-inline: 1.5rem;
}

/* 본문 영역 — 더 좁은 max-width */
.content-container {
  max-width: 68ch;
  margin-inline: auto;
}

/* 섹션 간 간격 */
.section-gap { margin-top: 4rem; }

/* 포스트 목록 아이템 간격 */
.post-item + .post-item {
  margin-top: 2.5rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--color-border);
}
```

## 컴포넌트 패턴

### 포스트 카드 (목록 아이템)

텍스트만. 이미지 썸네일은 선택적이고 작게.

```
[카테고리]                    [날짜]
제목 (text-xl, font-semibold)
발췌 2줄 (text-secondary, line-clamp-2)
[태그1] [태그2]        [읽기 시간]
─────────────────────────────────
```

### 네비게이션

```
로고(텍스트)   카테고리1  카테고리2  카테고리3   [검색]  [☀/🌙]
──────────────────────────────────────────────────────────
```

로고는 텍스트. 아이콘/이미지 로고 대신 사이트 이름을 서체로 표현한다.

### 포스트 상세 헤더

```
[카테고리]
제목 (text-3xl, font-bold, letter-spacing tight)

작성자 · 2024.03.15 · 5분 읽기
최종 수정: 2024.03.20
───────────────────────────
```

## 반응형 전략

모바일 퍼스트. 브레이크포인트에서 변경되는 것:

| 요소 | 모바일 | 데스크톱 |
|------|--------|---------|
| 본문 크기 | 16px | 16px (변경 없음) |
| 헤딩 크기 | 스케일 축소 | 기본 스케일 |
| 여백 | 1rem | 1.5rem |
| 읽기 폭 | 100% - padding | 68ch |
| 네비게이션 | 햄버거 메뉴 | 인라인 링크 |
| TOC | 접히는 아코디언 | 사이드바 (sticky) |
