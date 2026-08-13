import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
