import { articles } from "@/data/content";
import type { Article } from "@/types/content";

export async function getArticles(limit = 12): Promise<Article[]> {
  const sorted = [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  return limit === -1 ? sorted : sorted.slice(0, limit);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  return articles.find((article) => article.slug === slug) ?? null;
}

export async function getArticlesByCategory(slug: string): Promise<Article[]> {
  return (await getArticles(-1)).filter((article) => article.category.slug === slug);
}

export async function getFeaturedArticles(): Promise<Article[]> {
  const featured = (await getArticles(-1)).filter((article) => article.isFeatured);

  return featured.length > 0 ? featured : getArticles(6);
}

export async function getBreakingArticles(): Promise<Article[]> {
  return (await getArticles(-1)).filter((article) => article.isBreaking).slice(0, 5);
}

export async function getRelatedArticles(article: Article, limit = 3): Promise<Article[]> {
  const related = (await getArticlesByCategory(article.category.slug)).filter(
    (item) => item.id !== article.id,
  );

  if (related.length > 0) {
    return related.slice(0, limit);
  }

  const fallback = await getArticles(limit + 1);
  return fallback.filter((item) => item.id !== article.id).slice(0, limit);
}
