import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";

import { ArticleCard } from "@/components/content/article-card";
import { TagPill } from "@/components/content/tag-pill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { searchContent } from "@/lib/directus/search";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search Afritechbizhub articles, authors, categories, and tags.",
  alternates: {
    canonical: "/search",
  },
};

type Props = {
  searchParams: Promise<{ q?: string }>;
};

function SearchEmptyState({ query }: { query: string }) {
  return (
    <div className="rounded-md border border-[#E5E7EB] bg-white p-8">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-[#FF6B00]">
        Search
      </p>
      <h2 className="mt-3 text-2xl font-black text-[#0B0B0B]">
        {query ? "No matching CMS results." : "Start with a topic, company, or market."}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7280]">
        {query
          ? "Try a broader term such as fintech, AI, markets, Ghana, or funding."
          : "Search returns published articles, public authors, active categories, and tags from Directus."}
      </p>
    </div>
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const results = await searchContent(query);
  const total =
    results.articles.length +
    results.authors.length +
    results.categories.length +
    results.tags.length;

  return (
    <main className="py-10 lg:py-14">
      <Container>
        <header className="border-b border-[#E5E7EB] pb-8">
          <Badge className="border-[#0B0B0B] bg-[#0B0B0B] text-white">
            Search
          </Badge>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-[#0B0B0B] sm:text-6xl">
            Search Afritechbizhub
          </h1>
          <form className="mt-6 flex max-w-2xl gap-3" action="/search">
            <label className="sr-only" htmlFor="q">
              Search query
            </label>
            <Input
              id="q"
              name="q"
              placeholder="Search articles, authors, categories..."
              defaultValue={query}
            />
            <Button type="submit" variant="signal">
              <Search className="size-4" />
              Search
            </Button>
          </form>
          {query ? (
            <p className="mt-4 text-sm font-bold text-[#6B7280]">
              {total} {total === 1 ? "result" : "results"} for “{query}”
            </p>
          ) : null}
        </header>

        {total === 0 ? (
          <section className="mt-8">
            <SearchEmptyState query={query} />
          </section>
        ) : (
          <div className="mt-10 grid gap-10">
            {results.articles.length > 0 ? (
              <section>
                <h2 className="border-b border-[#E5E7EB] pb-3 text-lg font-black uppercase tracking-[0.08em] text-[#0B0B0B]">
                  Articles
                </h2>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {results.articles.map((article) => (
                    <ArticleCard article={article} key={article.id} />
                  ))}
                </div>
              </section>
            ) : null}

            {results.authors.length > 0 ? (
              <section>
                <h2 className="border-b border-[#E5E7EB] pb-3 text-lg font-black uppercase tracking-[0.08em] text-[#0B0B0B]">
                  Authors
                </h2>
                <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {results.authors.map((author) => (
                    <Link
                      className="rounded-md border border-[#E5E7EB] bg-white p-5 transition hover:border-orange-200"
                      href={`/search?q=${encodeURIComponent(author.name)}`}
                      key={author.id}
                    >
                      <p className="text-xl font-black text-[#0B0B0B]">
                        {author.name}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#FF6B00]">
                        {author.role}
                      </p>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#6B7280]">
                        {author.bio}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {results.categories.length > 0 ? (
              <section>
                <h2 className="border-b border-[#E5E7EB] pb-3 text-lg font-black uppercase tracking-[0.08em] text-[#0B0B0B]">
                  Categories
                </h2>
                <div className="mt-5 flex flex-wrap gap-3">
                  {results.categories.map((category) => (
                    <Button asChild key={category.id} variant="outline">
                      <Link href={`/category/${category.slug}`}>{category.name}</Link>
                    </Button>
                  ))}
                </div>
              </section>
            ) : null}

            {results.tags.length > 0 ? (
              <section>
                <h2 className="border-b border-[#E5E7EB] pb-3 text-lg font-black uppercase tracking-[0.08em] text-[#0B0B0B]">
                  Tags
                </h2>
                <div className="mt-5 flex flex-wrap gap-2">
                  {results.tags.map((tag) => (
                    <TagPill key={tag}>{tag}</TagPill>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </Container>
    </main>
  );
}
