import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Post, PostMeta } from "./content-types";

/**
 * 콘텐츠 레이어.
 *
 * 이 모듈의 함수는 전부 빌드 타임(프리렌더)에만 호출됩니다. Cloudflare Workers
 * 런타임에는 파일 시스템이 없으므로, 여기에 의존하는 페이지는 반드시
 * generateStaticParams 로 전부 정적 생성되어야 합니다.
 */

export type { Post, PostMeta, PostFrontmatter } from "./content-types";
export { formatDate, tagToSlug } from "./content-types";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

function assertString(value: unknown, field: string, slug: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(
      `[content] content/posts/${slug}.mdx: 프론트매터 "${field}" 는 비어 있지 않은 문자열이어야 합니다.`,
    );
  }
  return value;
}

function estimateReadingMinutes(content: string): number {
  // 한글은 공백 기준 단어 수가 실제 분량을 과소평가하므로 글자 수도 함께 본다.
  const words = content.trim().split(/\s+/).length;
  const chars = content.replace(/\s/g, "").length;
  const minutes = Math.max(words / 300, chars / 500);
  return Math.max(1, Math.round(minutes));
}

/**
 * 날짜 정규화.
 *
 * YAML 은 따옴표 없는 2026-08-13 을 Date 객체로 파싱한다. CMS 로 작성한 글은
 * 따옴표가 없어 Date 로, 손으로 쓴 글은 따옴표가 있어 문자열로 들어온다.
 * 양쪽 다 받아 YYYY-MM-DD 문자열로 통일한다.
 */
function normalizeDate(value: unknown, slug: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
    return value;
  }
  throw new Error(
    `[content] content/posts/${slug}.mdx: "date" 를 읽을 수 없습니다 (받은 값: ${String(value)}). YYYY-MM-DD 형식을 사용하세요.`,
  );
}

function parsePost(fileName: string): Post {
  const slug = fileName.replace(/\.mdx$/, "");
  const raw = fs.readFileSync(path.join(POSTS_DIR, fileName), "utf8");
  const { data, content } = matter(raw);

  const date = normalizeDate(data.date, slug);

  return {
    slug,
    title: assertString(data.title, "title", slug),
    description: assertString(data.description, "description", slug),
    date,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    draft: data.draft === true,
    content,
    readingMinutes: estimateReadingMinutes(content),
  };
}

/** draft 는 개발 모드에서만 보입니다. 프로덕션 빌드에서는 완전히 제외됩니다. */
function isVisible(post: Post): boolean {
  return process.env.NODE_ENV === "development" || !post.draft;
}

let cache: Post[] | undefined;

function loadAll(): Post[] {
  if (cache) return cache;
  if (!fs.existsSync(POSTS_DIR)) {
    cache = [];
    return cache;
  }
  cache = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map(parsePost)
    .filter(isVisible)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return cache;
}

const toMeta = ({ content: _content, ...meta }: Post): PostMeta => meta;

export function getAllPosts(): PostMeta[] {
  return loadAll().map(toMeta);
}

export function getPost(slug: string): Post | undefined {
  return loadAll().find((p) => p.slug === slug);
}

export function getPostsByTag(tag: string): PostMeta[] {
  const needle = tag.toLowerCase();
  return getAllPosts().filter((p) => p.tags.some((t) => t.toLowerCase() === needle));
}

/** 태그를 글 개수 내림차순, 동률이면 가나다순으로 반환합니다. */
export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of loadAll()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "ko"));
}
