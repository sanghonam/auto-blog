import localFont from "next/font/local";

/**
 * Pretendard Variable -- Korean + Latin variable font.
 * File: public/fonts/PretendardVariable.subset.woff2
 *
 * Supports weight range 100-900 as a variable font.
 * Font-feature-settings "ss01" and "cv01" enable clean glyph variants.
 */
export const pretendard = localFont({
  src: "../../public/fonts/PretendardVariable.subset.woff2",
  display: "swap",
  preload: true,
  variable: "--font-pretendard",
  fallback: [
    "-apple-system",
    "BlinkMacSystemFont",
    "system-ui",
    "sans-serif",
  ],
  weight: "100 900",
});

/**
 * Monospace font for code blocks.
 * Uses system monospace stack; JetBrains Mono can be added as a local font
 * if a branded code experience is desired.
 */
export const MONOSPACE_STACK = [
  "'JetBrains Mono'",
  "'Fira Code'",
  "ui-monospace",
  "SFMono-Regular",
  "'SF Mono'",
  "Menlo",
  "Consolas",
  "'Liberation Mono'",
  "monospace",
].join(", ");
