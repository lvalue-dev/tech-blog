import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";
import { CodeBlock } from "./code-block";

const prettyCodeOptions: PrettyCodeOptions = {
  // light/dark 두 테마를 CSS 변수로 함께 심는다. 테마 토글 시 재하이라이팅이 없다.
  theme: { light: "github-light", dark: "github-dark-dimmed" },
  defaultLang: "plaintext",
  // 빈 줄이 접히지 않도록 (복사 시 줄 구조 유지)
  keepBackground: true,
};

/** 내부 링크는 Link, 외부 링크는 새 탭 + rel 보안 속성 */
function Anchor({ href = "", ...props }: ComponentPropsWithoutRef<"a">) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  if (href.startsWith("#")) return <a href={href} {...props} />;
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
}

/**
 * 본문 이미지.
 * Cloudflare 무료 티어에는 이미지 리사이징이 없으므로 next.config 에서
 * unoptimized 로 두고, next/image 는 지연 로딩과 레이아웃 시프트 방지 용도로 쓴다.
 * 따라서 실제 크기를 알아야 한다. 마크다운 이미지 문법은 width/height 를 넘길 수
 * 없으므로 src 끝에 `#가로x세로` 를 붙여 표기한다.
 *
 *   ![설명](/images/posts/foo/bar.png#940x287)
 *
 * 표기가 없으면 16:9 (1600x900) 로 예약한다.
 */
function MdxImage({ src, alt, width, height, ...props }: ImageProps) {
  if (!src) return null;

  let dims = { width: Number(width) || 1600, height: Number(height) || 900 };
  let cleanSrc = String(src);
  const match = /#(\d+)x(\d+)$/.exec(cleanSrc);
  if (!width && !height && match) {
    dims = { width: Number(match[1]), height: Number(match[2]) };
    cleanSrc = cleanSrc.replace(match[0], "");
  }

  return (
    <Image
      src={cleanSrc}
      alt={alt ?? ""}
      width={dims.width}
      height={dims.height}
      sizes="(max-width: 768px) 100vw, 768px"
      className="h-auto w-full"
      {...props}
    />
  );
}

const components: MDXComponents = {
  a: Anchor,
  pre: CodeBlock,
  img: MdxImage as MDXComponents["img"],
};

export function Mdx({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={components}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          // rehype-slug 이 먼저 실행되어야 heading id 가 붙는다
          rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCodeOptions]],
        },
      }}
    />
  );
}
