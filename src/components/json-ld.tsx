import { siteConfig } from "@/../site.config";
import type { PostMeta } from "@/lib/content-types";

const abs = (path: string) => new URL(path, siteConfig.url).toString();

function sameAs(): string[] {
  const { author } = siteConfig;
  return [
    author.github && `https://github.com/${author.github}`,
    author.linkedin || null,
    author.x || null,
  ].filter((v): v is string => Boolean(v));
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": abs("/#website"),
    url: siteConfig.url,
    name: siteConfig.title,
    description: siteConfig.description,
    inLanguage: siteConfig.locale,
    publisher: { "@id": abs("/#person") },
  };
}

export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": abs("/#person"),
    name: siteConfig.author.name,
    url: siteConfig.url,
    email: siteConfig.author.email || undefined,
    jobTitle: siteConfig.author.tagline,
    description: siteConfig.author.bio,
    sameAs: sameAs(),
  };
}

export function blogPostingSchema(post: PostMeta) {
  const url = abs(`/posts/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    datePublished: new Date(post.date).toISOString(),
    dateModified: new Date(post.date).toISOString(),
    keywords: post.tags.join(", "),
    inLanguage: siteConfig.locale,
    image: [abs(`/posts/${post.slug}/opengraph-image`)],
    author: { "@id": abs("/#person") },
    publisher: { "@id": abs("/#person") },
    isPartOf: { "@id": abs("/#website") },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

/**
 * JSON-LD 주입.
 * schema 는 빌드 타임에 우리가 만든 객체이므로 사용자 입력이 섞이지 않는다.
 * 그래도 </script> 로 스크립트 컨텍스트를 탈출하는 경우를 막기 위해 이스케이프한다.
 */
export function JsonLd({ schema }: { schema: object | object[] }) {
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
