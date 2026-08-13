import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="font-mono text-sm text-[var(--fg-muted)]">404</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">페이지를 찾을 수 없습니다</h1>
      <p className="mt-3 text-[var(--fg-muted)]">
        주소가 바뀌었거나 삭제된 글일 수 있습니다.
      </p>
      <p className="mt-8 flex justify-center gap-3 text-sm">
        <Link
          href="/"
          className="rounded-lg border border-[var(--border)] px-4 py-2 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          홈으로
        </Link>
        <Link
          href="/posts"
          className="rounded-lg border border-[var(--border)] px-4 py-2 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          글 목록
        </Link>
      </p>
    </div>
  );
}
