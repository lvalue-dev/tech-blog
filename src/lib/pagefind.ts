/**
 * Pagefind JS API 얇은 래퍼.
 *
 * /pagefind/pagefind.js 는 빌드 후 인덱싱 단계에서 생성되므로 번들러가 해석하면
 * 안 된다. webpackIgnore/turbopackIgnore 로 런타임 동적 import 를 강제한다.
 * dev 서버에는 파일이 없으므로 로드 실패를 정상 상태로 취급한다.
 */

export interface PagefindResult {
  id: string;
  url: string;
  meta: { title?: string; image?: string };
  excerpt: string;
}

interface PagefindApi {
  options(opts: Record<string, unknown>): Promise<void>;
  init(): Promise<void>;
  debouncedSearch(
    term: string,
    options?: Record<string, unknown>,
    debounceMs?: number,
  ): Promise<{ results: { id: string; data(): Promise<PagefindResult> }[] } | null>;
}

/**
 * Pagefind 는 빌드 산출 HTML 의 파일 경로를 그대로 URL 로 기록한다
 * (`.next/server/app/posts/foo.html` → `/posts/foo.html`).
 * 라우트 주소로 되돌린다.
 */
export function normalizePagefindUrl(url: string): string {
  const path = url.replace(/\.html$/, "").replace(/\/index$/, "");
  return path === "" ? "/" : path;
}

let loader: Promise<PagefindApi | null> | undefined;

export function loadPagefind(): Promise<PagefindApi | null> {
  loader ??= (async () => {
    try {
      // 이 파일은 빌드 후 인덱싱 단계에서 생성되므로 타입 체크·번들 시점에는
      // 존재하지 않는다. 해석을 건너뛰고 런타임에만 로드한다.
      const mod = (await import(
        // @ts-expect-error - 빌드 산출물이라 정적으로 해석할 수 없다
        /* webpackIgnore: true */ /* turbopackIgnore: true */ "/pagefind/pagefind.js"
      )) as unknown as PagefindApi;
      await mod.options({ excerptLength: 24 });
      await mod.init();
      return mod;
    } catch {
      // 인덱스가 아직 없음(dev) → 검색 UI 는 안내 문구를 보여준다.
      return null;
    }
  })();
  return loader;
}
