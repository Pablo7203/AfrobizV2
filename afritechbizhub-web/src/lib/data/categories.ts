import { categories } from "@/data/content";
import type { Category } from "@/types/content";

export async function getCategories(): Promise<Category[]> {
  return [...categories];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return categories.find((category) => category.slug === slug) ?? null;
}
