import Link from "next/link";
import { SITE_NAME } from "@/lib/constants";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--color-border)]">
      <div className="mx-auto flex max-w-[var(--page-width)] flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-[var(--color-muted)] sm:flex-row">
        <p>
          &copy; {year} {SITE_NAME}
        </p>
        <nav aria-label="푸터 탐색" className="flex gap-4">
          <Link
            href="/sitemap.xml"
            className="text-[var(--color-muted)] no-underline hover:text-[var(--color-fg)]"
          >
            사이트맵
          </Link>
          <Link
            href="/rss.xml"
            className="text-[var(--color-muted)] no-underline hover:text-[var(--color-fg)]"
          >
            RSS
          </Link>
        </nav>
      </div>
    </footer>
  );
}
