import { siteConfig } from "@/../site.config";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = `${siteConfig.title} — ${siteConfig.description}`;
/** 정적 익스포트에서는 이미지 라우트도 정적임을 명시해야 한다. */
export const dynamic = "force-static";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  return renderOgImage({
    title: siteConfig.author.name,
    subtitle: siteConfig.description,
    badge: siteConfig.author.tagline,
  });
}
