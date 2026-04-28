---
name: cloudflare-pages-nextjs
description: "Cloudflare Pages에 Next.js 15를 배포하는 스킬. @cloudflare/next-on-pages 설정, wrangler.toml, 환경 변수, Edge Runtime vs Node.js Runtime 선택, 호환되지 않는 Next.js 기능 우회. Cloudflare 배포, wrangler, edge runtime, 빌드 설정 시 반드시 이 스킬을 사용할 것."
---

# Cloudflare Pages + Next.js 15

## 기본 설정

### @cloudflare/next-on-pages

```bash
pnpm add -D @cloudflare/next-on-pages
```

### next.config.ts

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloudflare Pages는 standalone 출력 불필요
  // @cloudflare/next-on-pages가 빌드를 처리
  images: {
    // Cloudflare Images 또는 외부 이미지 최적화 서비스 사용
    // 기본 Next.js 이미지 최적화는 Cloudflare에서 제한적
    unoptimized: true, // 또는 Cloudflare Image Resizing 사용
    // loader: "custom" + loaderFile 패턴도 가능
  },
};

export default nextConfig;
```

### wrangler.toml

```toml
name = "blog"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]
pages_build_output_dir = ".vercel/output/static"

[vars]
# 비밀이 아닌 환경 변수
NEXT_PUBLIC_SITE_URL = "https://yourblog.com"

# 비밀 환경 변수는 Cloudflare 대시보드에서 설정:
# DATABASE_URL, REVALIDATION_SECRET
```

### package.json scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "preview": "pnpm build && wrangler pages dev .vercel/output/static",
    "deploy": "pnpm build && wrangler pages deploy .vercel/output/static"
  }
}
```

## Runtime 결정

### Edge Runtime (기본)

Cloudflare Pages의 모든 서버 사이드 코드는 Edge Runtime에서 실행된다. Node.js API를 사용해야 하는 경우 `nodejs_compat` 플래그가 필요하다.

```typescript
// 대부분의 페이지/route에서 명시적 runtime 설정 불필요
// Cloudflare에서는 기본이 Edge

// Node.js API가 필요한 경우:
export const runtime = "edge"; // Cloudflare에서는 이것이 기본값
```

### 사용 가능/불가능 API

**사용 가능:**
- `fetch`, `Request`, `Response`
- `crypto`, `TextEncoder`/`TextDecoder`
- `URL`, `URLSearchParams`
- `setTimeout`, `setInterval` (제한적)
- `nodejs_compat` 플래그로 대부분의 Node.js API

**주의 필요:**
- `fs` — Edge Runtime에서 파일 시스템 접근 불가. 빌드 시에만 사용
- `sharp` — 이미지 처리에 사용 불가. Cloudflare Image Resizing 대안 사용
- `node:crypto` — `nodejs_compat`로 대부분 지원되나 일부 알고리즘 미지원

## 환경 변수

```typescript
// 서버 사이드 (runtime 환경 변수)
// Cloudflare Pages에서는 process.env 대신 getRequestContext() 사용이 권장되지만,
// @cloudflare/next-on-pages가 process.env를 자동으로 바인딩해줌
const dbUrl = process.env.DATABASE_URL;

// 클라이언트 사이드 (빌드 타임)
// NEXT_PUBLIC_ 접두사 필수
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
```

## 이미지 전략

Next.js의 `<Image>` 컴포넌트는 사용 가능하지만 서버 사이드 최적화는 제한적이다:

1. **옵션 A (간단):** `unoptimized: true` + Cloudflare Polish/Image Resizing
2. **옵션 B (커스텀):** 커스텀 이미지 로더로 Cloudflare Image Resizing URL 생성
3. **옵션 C (외부):** 외부 이미지 CDN (Cloudinary, imgix) 사용

블로그는 이미지가 주요 콘텐츠가 아니므로 옵션 A가 현실적이다.

## 빌드 & 배포

```bash
# 로컬 프리뷰
pnpm preview

# 프로덕션 배포
pnpm deploy

# GitHub 연동 시 자동 배포 (권장)
# Cloudflare 대시보드 → Pages → Git 연결
# Build command: pnpm build
# Build output: .vercel/output/static
```
