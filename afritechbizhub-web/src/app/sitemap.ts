import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { getArticles } from "@/lib/directus/articles";
import { getCategories } from "@/lib/directus/categories";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories] = await Promise.all([
    getArticles(100),
    getCategories(),
  ]);
  const now = new Date();
  const staticRoutes = ["", "/events", "/reports", "/search"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: now,
  }));
  const articleRoutes = articles.map((article) => ({
    url: `${siteConfig.url}/articles/${article.slug}`,
    lastModified: new Date(article.publishedAt),
  }));
  const categoryRoutes = categories.map((category) => ({
    url: `${siteConfig.url}/category/${category.slug}`,
    lastModified: now,
  }));

  return [...staticRoutes, ...articleRoutes, ...categoryRoutes];
}
