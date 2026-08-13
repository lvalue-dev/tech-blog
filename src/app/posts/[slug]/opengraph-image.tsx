import { getAllPosts, getPost } from "@/lib/posts";
import { formatDate } from "@/lib/posts";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** 글마다 OG 이미지를 빌드 타임에 PNG 로 생성한다. */
export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);

  return renderOgImage({
    title: post?.title ?? "글을 찾을 수 없습니다",
    subtitle: post?.description,
    badge: post ? formatDate(post.date) : undefined,
  });
}
