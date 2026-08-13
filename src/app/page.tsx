import Link from "next/link";
import { siteConfig } from "@/../site.config";
import { getAllPosts } from "@/lib/posts";
import { PostCard } from "@/components/post-card";
import { JsonLd, personSchema, websiteSchema } from "@/components/json-ld";

export default function HomePage() {
  const posts = getAllPosts();
  const recent = posts.slice(0, siteConfig.recentPostCount);
  const { author } = siteConfig;

  return (
    <>
      <div className="mx-auto max-w-3xl">
        <JsonLd schema={[websiteSchema(), personSchema()]} />

        <section aria-labelledby="intro-heading">
          <h1
            id="intro-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {author.name}
          </h1>
          <p className="mt-2 text-[var(--fg-muted)]">{author.tagline}</p>
          <p className="mt-4 leading-relaxed">{author.bio}</p>
          <p className="mt-5">
            <Link
              href="/about"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              소개와 경력 자세히 보기 <span aria-hidden="true">→</span>
            </Link>
          </p>
        </section>

        <section aria-labelledby="recent-heading" className="mt-14">
          <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] pb-3">
            <h2
              id="recent-heading"
              className="text-lg font-semibold tracking-tight"
            >
              최근 글
            </h2>
            <Link
              href="/posts"
              className="text-sm text-[var(--fg-muted)] hover:text-[var(--accent)] hover:underline"
            >
              전체 {posts.length}편 <span aria-hidden="true">→</span>
            </Link>
          </div>

          {recent.length > 0 ? (
            <div className="mt-2">
              {recent.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          ) : (
            <p className="py-10 text-sm text-[var(--fg-muted)]">
              아직 발행한 글이 없습니다. <code>content/posts</code> 에 첫 글을
              추가해 보세요.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
