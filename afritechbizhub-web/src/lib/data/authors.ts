import { authors } from "@/data/content";
import type { Author } from "@/types/content";

export async function getAuthors(): Promise<Author[]> {
  return [...authors];
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  return authors.find((author) => author.slug === slug) ?? null;
}
