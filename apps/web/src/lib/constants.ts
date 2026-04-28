/**
 * Site-wide constants.
 * SITE_URL is read from the environment at build time (Cloudflare Pages sets this).
 */

export const SITE_NAME = "Log";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://localhost:3000";

export const SITE_DESCRIPTION =
  "기술, 생각, 그리고 기록.";

export const SITE_LOCALE = "ko_KR";
