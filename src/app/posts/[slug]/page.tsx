import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { siteConfig } from "@/../site.config";
import { formatDate, getAllPosts, getPost, tagToSlug } from "@/lib/posts";
import { extractToc } from "@/lib/toc";
import { Mdx } from "@/components/mdx";
import { TableOfContents } from "@/components/table-of-contents";
import { Comments } from "@/components/comments";
import { JsonLd, blogPostingSchema, breadcrumbSchema } from "@/components/json-ld";

interface Params {
  params: Promise<{ slug: string }>;
}

/** 모든 글을 빌드 타임에 생성한다. Workers 런타임에는 파일 시스템이 없다. */
export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

/** generateStaticParams 밖의 slug 는 404. 런타임 렌더링을 막는다. */
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const url = `/posts/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: new Date(post.date).toISOString(),
      tags: post.tags,
      authors: [siteConfig.author.name],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const toc = extractToc(post.content);
  const { content: _content, ...meta } = post;

  return (
    <>
      <JsonLd
        schema={[
          blogPostingSchema(meta),
          breadcrumbSchema([
            { name: "홈", path: "/" },
            { name: "글", path: "/posts" },
            { name: post.title, path: `/posts/${post.slug}` },
          ]),
        ]}
      />

      {/* data-pagefind-body: 이 영역만 검색 인덱스에 포함된다(헤더·푸터 제외) */}
      <article data-pagefind-body>
        <header className="border-b border-[var(--border)] pb-6">
          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
            {post.title}
          </h1>
          <p className="mt-3 leading-relaxed text-[var(--fg-muted)]">{post.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[var(--fg-muted)]">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{post.readingMinutes}분 읽기</span>
          </div>
          {post.tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" data-pagefind-ignore>
              {post.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/tags/${tagToSlug(tag)}`}
                    className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </header>

        {/* 넓은 화면에서는 목차를 왼쪽 여백에 띄운다 */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-10">
          <div className="order-1 min-w-0 lg:col-start-1">
            <div className="prose mt-8">
              <Mdx source={post.content} />
            </div>
          </div>
          <aside
            className="order-first mt-8 lg:col-start-2 lg:row-start-1"
            data-pagefind-ignore
          >
            <TableOfContents entries={toc} />
          </aside>
        </div>
      </article>

      <section aria-labelledby="comments-heading" className="mt-16" data-pagefind-ignore>
        <h2
          id="comments-heading"
          className="mb-6 border-t border-[var(--border)] pt-8 text-lg font-semibold tracking-tight"
        >
          댓글
        </h2>
        <Comments />
      </section>
    </>
  );
}
