/**
 * FOUC 방지용 인라인 스크립트.
 *
 * React 하이드레이션 이전, <head> 파싱 시점에 동기 실행되어 <html> 에 .dark 를
 * 붙인다. 따라서 첫 페인트부터 올바른 테마로 그려진다.
 * 저장된 값이 없으면 'system' 으로 간주하고 prefers-color-scheme 를 따른다.
 */
export const THEME_STORAGE_KEY = "theme";

const script = `
(function () {
  try {
    var stored = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    var theme = stored === "light" || stored === "dark" ? stored : "system";
    var dark =
      theme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    /* localStorage 차단 환경(사파리 프라이빗 등)에서는 조용히 기본값 사용 */
  }
})();
`;

export function ThemeScript() {
  return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script }} />;
}
