import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/**
 * 이 사이트는 모든 라우트가 빌드 타임에 프리렌더된다(SSR·ISR·revalidate 없음).
 *
 * incrementalCache 를 지정하지 않으면 워커가 프리렌더 결과를 찾지 못해 페이지를
 * 런타임에 다시 실행한다. 워커에는 content/posts 파일이 없으므로 글 목록이 비고
 * 상세 페이지는 404 가 된다.
 *
 * staticAssetsIncrementalCache 는 프리렌더 산출물을 Workers Static Assets 에서
 * 읽어온다. KV·R2 같은 별도 리소스가 필요 없어 비용이 0원으로 유지된다.
 * (revalidation 이 필요 없는 순수 정적 사이트 전용 오버라이드다.)
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
