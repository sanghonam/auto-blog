/**
 * Korean date formatting utilities.
 * Uses Intl.DateTimeFormat for locale-aware formatting.
 */

const fullFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const compactFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Format a date in full Korean style.
 * Example: "2026년 4월 28일"
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return fullFormatter.format(d);
}

/**
 * Format a date in compact dot-separated style.
 * Example: "2026.04.28"
 */
export function formatDateCompact(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  // Intl returns "2026. 04. 28." for ko-KR -- normalize to "2026.04.28"
  return compactFormatter
    .format(d)
    .replace(/\.\s*/g, ".")
    .replace(/\.$/, "");
}
