"use client";

import { useSearch } from "@/hooks/use-search";

export function SearchForm() {
  const { query, handleChange } = useSearch();

  return (
    <div className="relative">
      <input
        type="search"
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="검색어를 입력하세요..."
        className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-[var(--color-fg)] placeholder:text-[var(--color-muted)]"
        aria-label="검색"
        autoFocus
      />
    </div>
  );
}
