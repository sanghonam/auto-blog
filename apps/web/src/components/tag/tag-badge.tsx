import Link from "next/link";
import { cn } from "@/lib/cn";

interface TagBadgeProps {
  slug: string;
  name: string;
  className?: string;
}

export function TagBadge({ slug, name, className }: TagBadgeProps) {
  return (
    <Link
      href={`/tag/${slug}`}
      className={cn(
        "inline-block rounded-full border border-[var(--color-border)] px-2 py-0.5 text-xs no-underline",
        "text-[var(--color-muted)] hover:border-[var(--color-fg)] hover:text-[var(--color-fg)]",
        className,
      )}
    >
      {name}
    </Link>
  );
}
