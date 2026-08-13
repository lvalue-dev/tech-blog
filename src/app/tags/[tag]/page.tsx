import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllTags, getPostsByTag, tagToSlug } from "@/lib/posts";
import { PostCard } from "@/components/post-card";
import { JsonLd, breadcrumbSchema } from "@/components/json-ld";

interface Params {
  params: Promise<{ tag: string }>;
}

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag: tagToSlug(tag) }));
}

export const dynamicParams = false;

/**
 * URL 세그먼트를 원래 태그 문자열로 되돌린다(대소문자·한글 표기 보존).
 * Next 가 이미 디코드해 넘겨주는 경우가 있어 디코딩은 실패해도 무시한다.
 */
function resolveTag(segment: string): string | undefined {
  let decoded = segment;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    // 잘못된 percent-encoding → 원문 그대로 비교하고 매칭 실패 시 404
  }
  const needle = decoded.toLowerCase();
  return getAllTags().find(({ tag }) => tagToSlug(tag) === needle)?.tag;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { tag: segment } = await params;
  const tag = resolveTag(segment);
  if (!tag) return {};

  const count = getPostsByTag(tag).length;
  return {
    title: `${tag} 태그의 글`,
    description: `${tag} 태그가 달린 글 ${count}편입니다.`,
    alternates: { canonical: `/tags/${tagToSlug(tag)}` },
  };
}

export default async function TagPage({ params }: Params) {
  const { tag: segment } = await params;
  const tag = resolveTag(segment);
  if (!tag) notFound();

  const posts = getPostsByTag(tag);

  return (
    <>
      <div className="mx-auto max-w-3xl">
        <JsonLd
          schema={breadcrumbSchema([
            { name: "홈", path: "/" },
            { name: "글", path: "/posts" },
            { name: tag, path: `/tags/${tagToSlug(tag)}` },
          ])}
        />

        <p className="text-sm text-[var(--fg-muted)]">
          <Link
            href="/posts"
            className="hover:text-[var(--accent)] hover:underline"
          >
            ← 전체 글
          </Link>
        </p>

        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
          <span className="text-[var(--fg-muted)]">#</span>
          {tag}
        </h1>
        <p className="mt-2 border-b border-[var(--border)] pb-4 text-sm text-[var(--fg-muted)]">
          {posts.length}편
        </p>

        <div className="mt-2">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </>
  );
}
