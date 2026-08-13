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
 * 비-ASCII 태그는 site.config 의 tagSlugs 에 등록된 ASCII 슬러그를 쓴다.
 * percent-encoding 된 경로는 프리렌더 키와 런타임 조회 키가 어긋나 404 가 나므로
 * 등록되지 않았다면 빌드를 세운다(프로덕션에서 조용히 깨지는 것보다 낫다).
 */
export function tagToSlug(tag: string): string {
  const mapped = siteConfig.tagSlugs[tag];
  if (mapped) return mapped;

  const slug = tag.toLowerCase().trim().replace(/\s+/g, "-");
  if (!/^[a-z0-9._~-]+$/.test(slug)) {
    throw new Error(
      `[content] 태그 "${tag}" 는 URL 에 쓸 수 없는 문자를 포함합니다. ` +
        `site.config.ts 의 tagSlugs 에 ASCII 슬러그를 추가하세요. ` +
        `예: "${tag}": "my-slug"`,
    );
  }
  return slug;
}

export function formatDate(date: string, locale = "ko-KR"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}
