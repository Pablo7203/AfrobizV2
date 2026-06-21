import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, SlidersHorizontal, TrendingUp } from "lucide-react";

import { ArticleCard } from "@/components/content/article-card";
import { TagPill } from "@/components/content/tag-pill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getArticles, getArticlesByCategory } from "@/lib/directus/articles";
import { getCategories, getCategoryBySlug } from "@/lib/directus/categories";
import { formatDate } from "@/lib/utils";

// Category archives change as editorial teams publish into each vertical.
// Five-minute revalidation keeps archive pages fresh without overfetching.
export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const categories = await getCategories();

  return categories.map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return {};
  }

  return {
    title: category.name,
    description: category.description,
    keywords: [
      category.name,
      "African business",
      "Africa technology",
      "Afritechbizhub",
    ],
    alternates: {
      canonical: `/category/${category.slug}`,
    },
    openGraph: {
      title: `${category.name} coverage`,
      description: category.description,
      url: `${siteConfig.url}/category/${category.slug}`,
      type: "website",
      siteName: siteConfig.name,
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.name} coverage`,
      description: category.description,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const categoryArticlesResult = await getArticlesByCategory(category.slug, { limit: 24 });
  const categoryArticles = categoryArticlesResult.items;
  const allArticles = await getArticles(24);
  const [lead, ...rest] = categoryArticles;
  const tags = Array.from(
    new Set(categoryArticles.flatMap((article) => article.tags)),
  ).slice(0, 8);
  const popularArticles = allArticles
    .filter((article) => article.id !== lead?.id)
    .slice(0, 5);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name} coverage`,
    description: category.description,
    url: `${siteConfig.url}/category/${category.slug}`,
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="grid gap-6 border-b border-[#E5E7EB] pb-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
        <div className="max-w-3xl">
          <Badge className="border-[#0B0B0B] bg-[#0B0B0B] text-white">
            Category
          </Badge>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-[#0B0B0B] sm:text-6xl">
            {category.name}
          </h1>
          <p className="mt-4 text-lg leading-8 text-[#6B7280]">
            {category.description}
          </p>
        </div>
        <aside className="rounded-md border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
            Coverage Desk
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-sm border border-[#E5E7EB] p-3">
              <p className="text-2xl font-black">{categoryArticles.length}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                Stories
              </p>
            </div>
            <div className="rounded-sm border border-[#E5E7EB] p-3">
              <p className="text-2xl font-black">{tags.length}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                Tags
              </p>
            </div>
          </div>
        </aside>
      </header>

      {lead ? (
        <section className="mt-10" aria-labelledby="featured-article-heading">
          <div className="mb-4 flex items-center gap-2">
            <span className="h-5 w-1 bg-[#FF6B00]" />
            <h2
              className="text-lg font-black uppercase tracking-[0.08em] text-[#0B0B0B]"
              id="featured-article-heading"
            >
              Featured Article
            </h2>
          </div>
          <ArticleCard article={lead} priority variant="feature" />
        </section>
      ) : (
        <section className="mt-10 rounded-md border border-[#E5E7EB] bg-white p-8">
          <h2 className="text-2xl font-black text-[#0B0B0B]">
            Coverage coming soon.
          </h2>
          <p className="mt-2 text-[#6B7280]">
            This category is ready for the next set of local dummy stories.
          </p>
        </section>
      )}

      <section className="mt-8 rounded-md border border-[#E5E7EB] bg-white p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
              <SlidersHorizontal className="size-4" />
              Filter Placeholder
            </div>
            <h2 className="mt-2 text-2xl font-black text-[#0B0B0B]">
              Browse by topic signal.
            </h2>
          </div>
          <Button variant="outline">Newest First</Button>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {(tags.length > 0 ? tags : [category.name, "Analysis", "Briefing"]).map(
            (tag) => (
              <TagPill key={tag}>{tag}</TagPill>
            ),
          )}
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="latest-articles-heading">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
            <div className="flex items-center gap-2">
              <span className="h-5 w-1 bg-[#FF6B00]" />
              <h2
                className="text-lg font-black uppercase tracking-[0.08em] text-[#0B0B0B]"
                id="latest-articles-heading"
              >
                Latest Articles
              </h2>
            </div>
            <span className="text-sm font-bold text-[#6B7280]">
              Page 1 of 1
            </span>
          </div>

          {rest.length > 0 ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {rest.map((article) => (
                <ArticleCard article={article} key={article.id} />
              ))}
            </div>
          ) : lead ? (
            <div className="mt-6 rounded-md border border-[#E5E7EB] bg-white p-6">
              <p className="text-sm leading-6 text-[#6B7280]">
                More {category.name.toLowerCase()} stories will appear here as
                the CMS archive expands.
              </p>
            </div>
          ) : null}

          <nav
            aria-label="Pagination"
            className="mt-8 flex flex-col gap-3 border-t border-[#E5E7EB] pt-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm font-bold text-[#6B7280]">
              Pagination placeholder for CMS-backed archives.
            </p>
            <div className="flex items-center gap-2">
              <Button disabled variant="outline">
                Previous
              </Button>
              <Button disabled variant="outline">
                Next
              </Button>
            </div>
          </nav>
        </section>

        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-md border border-[#E5E7EB] bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <div className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-[#0B0B0B]">
                <TrendingUp className="size-4 text-[#FF6B00]" />
                Popular
              </div>
              <Link
                className="text-xs font-black text-[#FF6B00] hover:underline"
                href="/"
              >
                View all
              </Link>
            </div>
            <ol className="divide-y divide-[#E5E7EB]">
              {popularArticles.map((article, index) => (
                <li className="py-4" key={article.id}>
                  <Link
                    className="group grid grid-cols-[32px_1fr] gap-3"
                    href={`/articles/${article.slug}`}
                  >
                    <span className="text-xl font-black text-[#FF6B00]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block text-[11px] font-black uppercase tracking-[0.12em] text-[#B54800]">
                        {article.category.name}
                      </span>
                      <span className="mt-1 block text-sm font-black leading-5 text-[#0B0B0B] group-hover:text-[#FF6B00]">
                        {article.title}
                      </span>
                      <span className="mt-2 block text-xs text-[#6B7280]">
                        {formatDate(article.publishedAt)} / {article.readingTime} min read
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            <Button asChild className="mt-5 w-full" variant="signal">
              <Link href="/#newsletter">
                Get Category Alerts <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </aside>
      </div>

      <section className="mt-10 rounded-md border border-[#E5E7EB] bg-orange-50 p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#B54800]">
              Afritechbizhub Intelligence
            </p>
            <h2 className="mt-3 text-2xl font-black text-[#0B0B0B]">
              Follow {category.name} coverage as the archive expands.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#4B5563]">
              The filters and pagination are ready for deeper CMS-backed
              archive browsing as the newsroom publishes more coverage.
            </p>
          </div>
          <Button asChild variant="signal">
            <Link href="/#newsletter">Subscribe</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
