import { formatDate } from "@/lib/format-date";

interface PostMetaProps {
  publishedAt: Date | null;
  readingTimeMinutes: number | null;
  categoryName?: string | null;
  categorySlug?: string | null;
}

export function PostMeta({
  publishedAt,
  readingTimeMinutes,
  categoryName,
}: PostMetaProps) {
  const parts: string[] = [];

  if (publishedAt) {
    parts.push(formatDate(publishedAt));
  }

  if (readingTimeMinutes) {
    parts.push(`${readingTimeMinutes}분 읽기`);
  }

  if (categoryName) {
    parts.push(categoryName);
  }

  if (parts.length === 0) return null;

  return (
    <p className="text-sm text-[var(--color-muted)]">
      {parts.join(" · ")}
    </p>
  );
}
