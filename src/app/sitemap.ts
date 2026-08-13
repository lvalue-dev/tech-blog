import type { MetadataRoute } from "next";
import { siteConfig } from "@/../site.config";
import { getAllPosts, getAllTags, tagToSlug } from "@/lib/posts";

const abs = (path: string) => new URL(path, siteConfig.url).toString();

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const latest = posts[0]?.date;

  return [
    { url: abs("/"), lastModified: latest, changeFrequency: "weekly", priority: 1 },
    { url: abs("/posts"), lastModified: latest, changeFrequency: "weekly", priority: 0.8 },
    { url: abs("/about"), changeFrequency: "monthly", priority: 0.7 },
    ...posts.map((post) => ({
      url: abs(`/posts/${post.slug}`),
      lastModified: post.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...getAllTags().map(({ tag }) => ({
      url: abs(`/tags/${tagToSlug(tag)}`),
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
  ];
}
