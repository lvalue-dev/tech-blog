import type { Metadata } from "next";
import { getAllPosts, getAllTags } from "@/lib/posts";
import { PostExplorer } from "@/components/post-explorer";
import { JsonLd, breadcrumbSchema } from "@/components/json-ld";

export const metadata: Metadata = {
  title: "글",
  description:
    "지금까지 쓴 글 전체 목록입니다. 태그로 거르거나 본문을 검색할 수 있습니다.",
  alternates: { canonical: "/posts" },
};

export default function PostsPage() {
  const posts = getAllPosts();
  const tags = getAllTags();

  return (
    <>
      <div className="mx-auto max-w-3xl">
        <JsonLd
          schema={breadcrumbSchema([
            { name: "홈", path: "/" },
            { name: "글", path: "/posts" },
          ])}
        />

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">글</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          태그를 눌러 거르거나, 검색창에 입력해 본문 전체에서 찾을 수 있습니다.
        </p>

        {/* 목록 자체는 서버에서 생성된 HTML 로 존재하고, 필터·검색만 클라이언트가 맡는다. */}
        <PostExplorer posts={posts} tags={tags} />
      </div>
    </>
  );
}
