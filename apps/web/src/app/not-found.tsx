import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[60vh] w-full max-w-[var(--content-width)] flex-col items-center justify-center px-6 text-center"
    >
      <h1 className="text-[var(--font-size-h1)] font-semibold leading-[var(--line-height-heading)]">
        404
      </h1>
      <p className="mt-4 text-[var(--color-muted)]">
        페이지를 찾을 수 없습니다.
      </p>
      <Link
        href="/"
        className="mt-6 text-sm"
      >
        홈으로 돌아가기
      </Link>
    </main>
  );
}
