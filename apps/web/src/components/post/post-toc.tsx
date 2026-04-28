"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function PostToc() {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const article = document.querySelector("article");
    if (!article) return;

    const elements = article.querySelectorAll("h2, h3");
    const items: TocItem[] = [];

    elements.forEach((el) => {
      if (!el.id) {
        el.id = el.textContent?.replace(/\s+/g, "-").toLowerCase() ?? "";
      }
      items.push({
        id: el.id,
        text: el.textContent ?? "",
        level: el.tagName === "H2" ? 2 : 3,
      });
    });

    setHeadings(items);

    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -80% 0px", threshold: 0 },
    );

    elements.forEach((el) => observerRef.current?.observe(el));

    return () => observerRef.current?.disconnect();
  }, []);

  if (headings.length === 0) return null;

  return (
    <>
      {/* Mobile toggle */}
      <div className="lg:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full border border-[var(--color-border)] rounded px-4 py-2 text-sm text-left text-[var(--color-muted)]"
          aria-expanded={isOpen}
        >
          {isOpen ? "목차 접기" : "목차 보기"}
        </button>
        {isOpen && (
          <nav aria-label="목차" className="mt-2 border border-[var(--color-border)] rounded p-4">
            <TocList headings={headings} activeId={activeId} />
          </nav>
        )}
      </div>

      {/* Desktop sidebar */}
      <nav
        aria-label="목차"
        className="hidden lg:block"
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">
          목차
        </p>
        <TocList headings={headings} activeId={activeId} />
      </nav>
    </>
  );
}

function TocList({
  headings,
  activeId,
}: {
  headings: TocItem[];
  activeId: string;
}) {
  return (
    <ul className="space-y-1.5 text-sm">
      {headings.map((heading) => (
        <li key={heading.id} className={heading.level === 3 ? "pl-3" : ""}>
          <a
            href={`#${heading.id}`}
            className={cn(
              "block no-underline leading-snug",
              activeId === heading.id
                ? "text-[var(--color-accent)] font-medium"
                : "text-[var(--color-muted)] hover:text-[var(--color-fg)]",
            )}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ul>
  );
}
