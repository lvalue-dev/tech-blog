"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/../site.config";
import { THEME_STORAGE_KEY } from "./theme-script";

/**
 * giscus 댓글 (GitHub Discussions 기반, 서버·DB 불필요).
 *
 * 스크립트를 직접 주입하는 이유: giscus iframe 은 자기 테마를 알아야 하는데,
 * 이 사이트의 테마는 클라이언트에서만 확정된다. 마운트 후 실제 테마를 읽어
 * 넘기고, 이후 토글은 postMessage 로 iframe 에 전달한다.
 */

function currentGiscusTheme(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function Comments() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const { giscus } = siteConfig;
  const configured = giscus.repoId !== "" && giscus.categoryId !== "";

  useEffect(() => {
    if (!configured || !containerRef.current) return;
    const container = containerRef.current;

    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    Object.entries({
      "data-repo": giscus.repo,
      "data-repo-id": giscus.repoId,
      "data-category": giscus.category,
      "data-category-id": giscus.categoryId,
      "data-mapping": "pathname",
      "data-strict": "1",
      "data-reactions-enabled": "1",
      "data-emit-metadata": "0",
      "data-input-position": "top",
      "data-theme": currentGiscusTheme(),
      "data-lang": "ko",
      "data-loading": "lazy",
    }).forEach(([key, value]) => script.setAttribute(key, value));

    container.appendChild(script);
    setReady(true);

    return () => {
      container.innerHTML = "";
    };
  }, [configured, giscus]);

  // 사이트 테마가 바뀌면 iframe 테마도 맞춘다.
  useEffect(() => {
    if (!ready) return;

    const sync = () => {
      const iframe = document.querySelector<HTMLIFrameElement>("iframe.giscus-frame");
      iframe?.contentWindow?.postMessage(
        { giscus: { setConfig: { theme: currentGiscusTheme() } } },
        "https://giscus.app",
      );
    };

    // 토글은 <html> 의 class 를 바꾸고, 다른 탭에서의 변경은 storage 로 들어온다.
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) sync();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
    };
  }, [ready]);

  if (!configured) {
    return (
      <p className="rounded-lg border border-dashed border-[var(--border)] p-4 text-sm text-[var(--fg-muted)]">
        댓글이 아직 설정되지 않았습니다. <a href="https://giscus.app" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">giscus.app</a> 에서 발급받은 값을{" "}
        <code className="rounded bg-[var(--bg-subtle)] px-1 py-0.5">site.config.ts</code> 의{" "}
        <code className="rounded bg-[var(--bg-subtle)] px-1 py-0.5">giscus.repoId</code> 와{" "}
        <code className="rounded bg-[var(--bg-subtle)] px-1 py-0.5">categoryId</code> 에 넣으면
        활성화됩니다.
      </p>
    );
  }

  // giscus 가 이 div 안에 iframe 을 심는다.
  return <div ref={containerRef} />;
}
