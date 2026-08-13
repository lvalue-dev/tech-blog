import { siteConfig } from "@/../site.config";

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

/**
 * 태그 → URL 세그먼트.
 *
 * 한글 태그도 그대로 쓸 수 있다(정적 익스포트 + Cloudflare 정적 자산 조합에서
 * percent-encoded 경로가 정상 동작하는 것을 확인했다). site.config 의 tagSlugs 는
 * "백엔드" → "backend" 처럼 주소를 더 읽기 좋게 만들고 싶을 때만 쓰는 선택적
 * 별칭이고, 등록하지 않아도 동작한다.
 */
export function tagToSlug(tag: string): string {
  return siteConfig.tagSlugs[tag] ?? tag.toLowerCase().trim().replace(/\s+/g, "-");
}

export function formatDate(date: string, locale = "ko-KR"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}
