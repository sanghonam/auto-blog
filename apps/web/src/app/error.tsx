"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[60vh] w-full max-w-[var(--content-width)] flex-col items-center justify-center px-6 text-center"
    >
      <h1 className="text-[var(--font-size-h1)] font-semibold leading-[var(--line-height-heading)]">
        문제가 발생했습니다
      </h1>
      <p className="mt-4 text-[var(--color-muted)]">
        요청을 처리하는 중 오류가 발생했습니다.
      </p>
      <button
        onClick={() => unstable_retry()}
        className="mt-6 rounded border border-[var(--color-border)] px-4 py-2 text-sm text-[var(--color-fg)] hover:border-[var(--color-fg)]"
      >
        다시 시도
      </button>
    </main>
  );
}
