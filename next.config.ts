import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * 정적 익스포트.
   *
   * 이 사이트는 SSR·ISR 이 전혀 없고 모든 라우트가 빌드 타임에 생성된다.
   * 그런데도 서버 어댑터(@opennextjs/cloudflare)를 쓰면 Next 서버 런타임과
   * @vercel/og 의 wasm 이 통째로 워커 번들에 들어가 3 MiB 무료 한도를 넘긴다
   * (실측 handler.mjs 18 MB). 쓰지 않는 서버 때문에 유료 플랜이 필요해지는 셈이다.
   *
   * out/ 을 그대로 정적 자산으로 올리면 워커 자체가 없어 크기 제한이 적용되지
   * 않고, Cloudflare 의 정적 자산 요청은 무과금이다.
   */
  output: "export",

  // Cloudflare 무료 티어에는 이미지 리사이징 서비스가 없다(유료 기능).
  // 최적화는 저장소에 넣기 전에 미리 하고, next/image 는 lazy loading 과
  // 레이아웃 시프트 방지 용도로만 사용한다.
  images: {
    unoptimized: true,
  },

  // 타입 오류는 빌드를 세운다. 잘못된 프론트매터나 깨진 참조가 조용히
  // 배포되는 상황을 막는다.
  typescript: { ignoreBuildErrors: false },

  // 프리렌더 결과에 페이지 소스 맵이 섞이지 않도록
  productionBrowserSourceMaps: false,
};

export default nextConfig;
