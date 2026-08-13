import Link from "next/link";
import { formatDate, tagToSlug, type PostMeta } from "@/lib/content-types";

export function PostCard({ post }: { post: PostMeta }) {
  return (
    <article className="group border-b border-[var(--border)] py-6 first:pt-0 last:border-0">
      <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
        <Link
          href={`/posts/${post.slug}`}
          className="transition-colors group-hover:text-[var(--accent)]"
        >
          {post.title}
        </Link>
      </h2>

      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--fg-muted)]">
        {post.description}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--fg-muted)]">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes}분</span>
        {post.draft && (
          <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-medium text-[var(--accent)]">
            초안
          </span>
        )}
        {post.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`/tags/${tagToSlug(tag)}`}
                  className="rounded-full border border-[var(--border)] px-2 py-0.5 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
