"use client";

import { useEffect, useState } from "react";
import type { TocEntry } from "@/lib/toc";

/**
 * 목차.
 * 링크 자체는 순수 앵커라 JS 없이도 동작하고, 현재 위치 강조만 스크립트가 맡는다.
 */
export function TableOfContents({ entries }: { entries: TocEntry[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (entries.length === 0) return;

    const headings = entries
      .map((entry) => document.getElementById(entry.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      () => {
        // 뷰포트 상단(헤더 아래)을 이미 지난 헤딩 중 마지막 것을 현재 위치로 본다.
        // 교차 상태만으로 고르면 화면에 헤딩이 없는 긴 문단에서 강조가 사라진다.
        const offset = 88;
        const passed = headings.filter((el) => el.getBoundingClientRect().top <= offset);
        setActiveId((passed.at(-1) ?? headings[0]).id);
      },
      // 촘촘한 threshold 로 스크롤 중에도 자주 재평가되게 한다.
      { rootMargin: "-80px 0px 0px 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    for (const el of headings) observer.observe(el);
    return () => observer.disconnect();
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <nav
      aria-labelledby="toc-heading"
      className="mb-10 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:sticky lg:top-24 lg:mb-0 lg:border-0 lg:bg-transparent lg:p-0"
    >
      <h2
        id="toc-heading"
        className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]"
      >
        목차
      </h2>
      <ol className="mt-3 space-y-1.5 text-sm">
        {entries.map((entry) => {
          const active = entry.id === activeId;
          return (
            <li key={entry.id} className={entry.depth === 3 ? "pl-4" : undefined}>
              <a
                href={`#${entry.id}`}
                aria-current={active ? "location" : undefined}
                className={`block leading-snug transition-colors ${
                  active
                    ? "font-medium text-[var(--accent)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {entry.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
