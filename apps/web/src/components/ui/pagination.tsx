import Link from "next/link";
import { cn } from "@/lib/cn";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  /** Base path without page param, e.g. "/blog" or "/category/react" */
  basePath: string;
  /** Additional search params to preserve */
  searchParams?: Record<string, string>;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath,
  searchParams,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  function buildHref(page: number): string {
    const params = new URLSearchParams(searchParams);
    if (page > 1) {
      params.set("page", String(page));
    } else {
      params.delete("page");
    }
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  // Show a window of pages around the current page
  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <nav aria-label="페이지 탐색" className="flex items-center justify-center gap-1 pt-8">
      {currentPage > 1 ? (
        <Link
          href={buildHref(currentPage - 1)}
          className="px-3 py-2 text-sm no-underline text-[var(--color-muted)] hover:text-[var(--color-fg)]"
        >
          이전
        </Link>
      ) : (
        <span className="px-3 py-2 text-sm text-[var(--color-border)]">
          이전
        </span>
      )}

      {start > 1 && (
        <>
          <Link
            href={buildHref(1)}
            className="px-3 py-2 text-sm no-underline text-[var(--color-muted)] hover:text-[var(--color-fg)]"
          >
            1
          </Link>
          {start > 2 && (
            <span className="px-1 text-sm text-[var(--color-muted)]">...</span>
          )}
        </>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={buildHref(page)}
          className={cn(
            "px-3 py-2 text-sm no-underline",
            page === currentPage
              ? "font-semibold text-[var(--color-accent)]"
              : "text-[var(--color-muted)] hover:text-[var(--color-fg)]",
          )}
          aria-current={page === currentPage ? "page" : undefined}
        >
          {page}
        </Link>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && (
            <span className="px-1 text-sm text-[var(--color-muted)]">...</span>
          )}
          <Link
            href={buildHref(totalPages)}
            className="px-3 py-2 text-sm no-underline text-[var(--color-muted)] hover:text-[var(--color-fg)]"
          >
            {totalPages}
          </Link>
        </>
      )}

      {currentPage < totalPages ? (
        <Link
          href={buildHref(currentPage + 1)}
          className="px-3 py-2 text-sm no-underline text-[var(--color-muted)] hover:text-[var(--color-fg)]"
        >
          다음
        </Link>
      ) : (
        <span className="px-3 py-2 text-sm text-[var(--color-border)]">
          다음
        </span>
      )}
    </nav>
  );
}
