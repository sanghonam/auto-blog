import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Category } from "@/server/domain/entities/category";

interface CategoryFilterProps {
  categories: Category[];
  activeSlug?: string;
  basePath: string;
}

export function CategoryFilter({
  categories,
  activeSlug,
  basePath,
}: CategoryFilterProps) {
  const activeClass = "border-transparent bg-[var(--color-fg)] rounded-full px-3 py-1.5 text-sm transition-colors";
  const inactiveClass = "rounded-full border border-[var(--color-border)] px-3 py-1.5 text-sm text-[var(--color-muted)] transition-colors hover:border-[var(--color-fg)] hover:text-[var(--color-fg)]";

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="카테고리 필터">
      <Link
        href={basePath}
        className={cn(!activeSlug ? activeClass : inactiveClass)}
        {...(!activeSlug ? { style: { color: "var(--color-bg)" } } : {})}
      >
        전체
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`${basePath}?category=${cat.slug}`}
          className={cn(activeSlug === cat.slug ? activeClass : inactiveClass)}
          {...(activeSlug === cat.slug ? { style: { color: "var(--color-bg)" } } : {})}
        >
          {cat.name}
        </Link>
      ))}
    </div>
  );
}
