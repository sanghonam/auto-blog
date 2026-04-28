"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="h-8 w-8" />;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="p-2 text-[var(--color-muted)] hover:text-[var(--color-fg)]"
      aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isDark ? (
          // Sun icon
          <>
            <circle cx="9" cy="9" r="4" />
            <line x1="9" y1="1" x2="9" y2="3" />
            <line x1="9" y1="15" x2="9" y2="17" />
            <line x1="1" y1="9" x2="3" y2="9" />
            <line x1="15" y1="9" x2="17" y2="9" />
            <line x1="3.34" y1="3.34" x2="4.75" y2="4.75" />
            <line x1="13.25" y1="13.25" x2="14.66" y2="14.66" />
            <line x1="3.34" y1="14.66" x2="4.75" y2="13.25" />
            <line x1="13.25" y1="4.75" x2="14.66" y2="3.34" />
          </>
        ) : (
          // Moon icon
          <path d="M15.5 10.5A7 7 0 1 1 7.5 2.5a5.5 5.5 0 0 0 8 8Z" />
        )}
      </svg>
    </button>
  );
}
