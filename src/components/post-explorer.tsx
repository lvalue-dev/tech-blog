"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PostCard } from "./post-card";
import { loadPagefind, normalizePagefindUrl, type PagefindResult } from "@/lib/pagefind";
import type { PostMeta } from "@/lib/content-types";

interface Props {
  posts: PostMeta[];
  tags: { tag: string; count: number }[];
}

/** 어떤 검색어에 대한 결과인지 함께 들고 있어야 "검색 중" 을 파생시킬 수 있다. */
type SearchOutcome =
  | { kind: "unavailable" }
  | { kind: "done"; results: PagefindResult[] };

type SearchState = (SearchOutcome & { term: string }) | null;

export function PostExplorer({ posts, tags }: Props) {
  const [query, setQuery] = useState("");
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [search, setSearch] = useState<SearchState>(null);
  const searchId = useId();
  // 늦게 도착한 응답이 최신 결과를 덮어쓰지 않도록 요청 순번을 센다.
  const requestSeq = useRef(0);

  const filtered = useMemo(() => {
    if (activeTags.length === 0) return posts;
    // 여러 태그를 고르면 교집합(AND)으로 좁힌다.
    return posts.filter((post) =>
      activeTags.every((tag) => post.tags.some((t) => t.toLowerCase() === tag.toLowerCase())),
    );
  }, [posts, activeTags]);

  useEffect(() => {
    const term = query.trim();
    if (term === "") return;

    const seq = ++requestSeq.current;

    // setState 는 전부 비동기 콜백 안에서만 일어난다. effect 본문에서 동기로
    // 호출하면 렌더가 연쇄로 도는 대신, "검색 중" 은 아래에서 파생시킨다.
    void (async () => {
      const pagefind = await loadPagefind();
      if (seq !== requestSeq.current) return;

      if (!pagefind) {
        setSearch({ kind: "unavailable", term });
        return;
      }

      const response = await pagefind.debouncedSearch(term);
      // debouncedSearch 는 뒤이은 호출에 밀리면 null 을 반환한다.
      if (response === null || seq !== requestSeq.current) return;

      const results = await Promise.all(response.results.slice(0, 20).map((r) => r.data()));
      if (seq !== requestSeq.current) return;
      setSearch({ kind: "done", results, term });
    })();
  }, [query]);

  const toggleTag = (tag: string) =>
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );

  const term = query.trim();
  const searching = term !== "";
  // 아직 이 검색어의 결과가 도착하지 않았으면 로딩 상태다.
  const outcome = search?.term === term ? search : null;

  return (
    <>
      <div className="mt-6">
        <label htmlFor={searchId} className="sr-only">
          글 검색
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="글 검색…"
          autoComplete="off"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm outline-none placeholder:text-[var(--fg-muted)] focus-visible:border-[var(--accent)]"
        />
      </div>

      {tags.length > 0 && (
        <fieldset className="mt-4" disabled={searching}>
          <legend className="sr-only">태그로 거르기</legend>
          <ul
            className={`flex flex-wrap gap-2 transition-opacity ${searching ? "opacity-40" : ""}`}
          >
            {tags.map(({ tag, count }) => {
              const active = activeTags.includes(tag);
              return (
                <li key={tag}>
                  <button
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    }`}
                  >
                    {tag}
                    <span className="ml-1.5 opacity-60">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}

      <div className="mt-4" aria-live="polite">
        {searching ? (
          <SearchResults outcome={outcome} />
        ) : (
          <>
            <p className="border-b border-[var(--border)] pb-3 text-sm text-[var(--fg-muted)]">
              {activeTags.length > 0
                ? `${activeTags.join(", ")} · ${filtered.length}편`
                : `전체 ${filtered.length}편`}
            </p>
            {filtered.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
            {filtered.length === 0 && (
              <p className="py-10 text-sm text-[var(--fg-muted)]">
                선택한 태그를 모두 포함하는 글이 없습니다.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}

function SearchResults({ outcome }: { outcome: SearchState }) {
  if (outcome === null) {
    return <p className="py-10 text-sm text-[var(--fg-muted)]">검색 중…</p>;
  }

  if (outcome.kind === "unavailable") {
    return (
      <p className="py-10 text-sm text-[var(--fg-muted)]">
        검색 인덱스는 프로덕션 빌드에서 생성됩니다. 로컬에서 확인하려면{" "}
        <code className="rounded bg-[var(--bg-subtle)] px-1 py-0.5">npm run preview</code> 로
        실행하세요.
      </p>
    );
  }

  if (outcome.results.length === 0) {
    return <p className="py-10 text-sm text-[var(--fg-muted)]">검색 결과가 없습니다.</p>;
  }

  return (
    <>
      <p className="border-b border-[var(--border)] pb-3 text-sm text-[var(--fg-muted)]">
        검색 결과 {outcome.results.length}건
      </p>
      <ul>
        {outcome.results.map((result) => (
          <li
            key={result.id}
            className="border-b border-[var(--border)] py-5 last:border-0"
          >
            <h2 className="font-semibold tracking-tight">
              <Link
                href={normalizePagefindUrl(result.url)}
                className="hover:text-[var(--accent)]"
              >
                {result.meta.title ?? normalizePagefindUrl(result.url)}
              </Link>
            </h2>
            {/* excerpt 는 Pagefind 가 만든 HTML(<mark> 강조 포함)이다. 인덱스는
                우리 빌드 산출물에서만 생성되므로 외부 입력이 아니다. */}
            <p
              className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)] [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-[var(--accent)]"
              dangerouslySetInnerHTML={{ __html: result.excerpt }}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
