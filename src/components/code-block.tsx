"use client";

import { useRef, useState, type ComponentPropsWithoutRef } from "react";

type PreProps = ComponentPropsWithoutRef<"pre"> & {
  /** rehype-pretty-code 가 <pre> 에 심어주는 언어 식별자 */
  "data-language"?: string;
};

/** 표시용 언어 라벨. 매핑에 없으면 식별자를 그대로 대문자로 보여준다. */
const LANGUAGE_LABEL: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  jsx: "JSX",
  bash: "Shell",
  sh: "Shell",
  shell: "Shell",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  css: "CSS",
  html: "HTML",
  sql: "SQL",
  kotlin: "Kotlin",
  java: "Java",
  go: "Go",
  python: "Python",
  mdx: "MDX",
  md: "Markdown",
  diff: "Diff",
  toml: "TOML",
};

export function CodeBlock({ children, ...props }: PreProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const language = props["data-language"];
  const label = language ? (LANGUAGE_LABEL[language] ?? language.toUpperCase()) : null;

  // React Compiler 가 메모이제이션을 대신 하므로 useCallback 을 두지 않는다.
  const copy = async () => {
    const text = preRef.current?.textContent;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setFailed(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // 비보안 컨텍스트(http)나 권한 거부 시 클립보드 API 는 실패한다.
      setFailed(true);
      window.setTimeout(() => setFailed(false), 2000);
    }
  };

  return (
    <div className="group relative">
      <div className="pointer-events-none absolute right-2 top-2 flex items-center gap-2">
        {label && (
          <span className="rounded border border-[var(--border)] bg-[var(--bg)]/80 px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide text-[var(--fg-muted)]">
            {label}
          </span>
        )}
        <button
          type="button"
          onClick={copy}
          aria-label={`코드 복사${label ? ` (${label})` : ""}`}
          className="pointer-events-auto inline-flex size-7 items-center justify-center rounded border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] opacity-0 transition-opacity hover:text-[var(--fg)] focus-visible:opacity-100 group-hover:opacity-100"
        >
          <CopyIcon copied={copied} />
        </button>
      </div>

      <pre ref={preRef} {...props}>
        {children}
      </pre>

      {/* 스크린리더에 복사 결과를 알린다 */}
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "코드가 클립보드에 복사되었습니다" : failed ? "복사에 실패했습니다" : ""}
      </span>
    </div>
  );
}

function CopyIcon({ copied }: { copied: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {copied ? (
        <path d="M20 6 9 17l-5-5" />
      ) : (
        <>
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </>
      )}
    </svg>
  );
}
