"use client";

import { useReadingProgress } from "@/hooks/use-reading-progress";

export function PostProgress() {
  const progress = useReadingProgress();

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="읽기 진행률"
      className="fixed top-0 left-0 z-50 h-0.5 bg-[var(--color-accent)]"
      style={{ width: `${progress * 100}%` }}
    />
  );
}
