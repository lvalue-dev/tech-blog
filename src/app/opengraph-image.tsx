import { siteConfig } from "@/../site.config";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = `${siteConfig.title} — ${siteConfig.description}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  return renderOgImage({
    title: siteConfig.author.name,
    subtitle: siteConfig.description,
    badge: siteConfig.author.tagline,
  });
}
