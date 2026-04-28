import Link from "next/link";
import { SITE_NAME } from "@/lib/constants";
import { Nav } from "./nav";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="relative mx-auto flex max-w-[var(--page-width)] items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-lg font-semibold text-[var(--color-fg)] no-underline tracking-tight"
        >
          {SITE_NAME}
        </Link>

        <div className="flex items-center gap-2">
          <Nav />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
