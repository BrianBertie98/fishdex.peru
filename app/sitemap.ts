import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: "https://fishdex-peru.vercel.app",
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1
    },
    {
      url: "https://fishdex-peru.vercel.app/login",
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9
    },
    {
      url: "https://fishdex-peru.vercel.app/fishdex",
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9
    }
  ];
}
