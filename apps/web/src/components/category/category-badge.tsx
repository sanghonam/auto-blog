import Link from "next/link";
import { cn } from "@/lib/cn";

interface CategoryBadgeProps {
  slug: string;
  name: string;
  className?: string;
}

export function CategoryBadge({ slug, name, className }: CategoryBadgeProps) {
  return (
    <Link
      href={`/category/${slug}`}
      className={cn(
        "inline-block rounded px-2 py-0.5 text-xs font-medium no-underline",
        "bg-[var(--color-border)] text-[var(--color-fg)]",
        "hover:bg-[var(--color-accent)] hover:text-white",
        className,
      )}
    >
      {name}
    </Link>
  );
}
