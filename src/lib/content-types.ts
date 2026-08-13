/**
 * 클라이언트에서도 안전하게 import 할 수 있는 콘텐츠 타입과 순수 헬퍼.
 *
 * 파일 시스템을 읽는 로직은 lib/posts.ts 에만 둔다. 클라이언트 컴포넌트가
 * 타입이나 포맷터 하나 때문에 lib/posts.ts 를 import 하면 node:fs 가 브라우저
 * 번들로 끌려 들어가 빌드가 깨진다.
 */

export interface PostFrontmatter {
  title: string;
  date: string;
  description: string;
  tags: string[];
  draft: boolean;
}

export interface Post extends PostFrontmatter {
  slug: string;
  /** MDX 본문 (프론트매터 제외) */
  content: string;
  /** 분당 300단어(한글은 500자) 기준 예상 읽기 시간, 분 단위 */
  readingMinutes: number;
}

export type PostMeta = Omit<Post, "content">;

/** URL 세그먼트로 안전하게 쓰기 위한 태그 인코딩. 한글 태그도 그대로 지원합니다. */
export const tagToSlug = (tag: string): string => encodeURIComponent(tag.toLowerCase());

export function formatDate(date: string, locale = "ko-KR"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}
