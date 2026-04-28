import Link from "next/link";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="브레드크럼" className="mb-6 text-sm text-[var(--color-muted)]">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link
            href="/"
            className="text-[var(--color-muted)] no-underline hover:text-[var(--color-fg)]"
          >
            홈
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            <span aria-hidden="true">&gt;</span>
            {item.href ? (
              <Link
                href={item.href}
                className="text-[var(--color-muted)] no-underline hover:text-[var(--color-fg)]"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-[var(--color-fg)]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
