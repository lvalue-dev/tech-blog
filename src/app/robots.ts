import type { MetadataRoute } from "next";
import { siteConfig } from "@/../site.config";

/** 정적 익스포트에서는 메타데이터 라우트도 정적임을 명시해야 한다. */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // /admin 은 글 관리 화면이라 색인될 이유가 없다.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin"] }],
    sitemap: new URL("/sitemap.xml", siteConfig.url).toString(),
    host: siteConfig.url,
  };
}
