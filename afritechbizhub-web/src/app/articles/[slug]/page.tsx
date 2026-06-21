import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LinkIcon, Linkedin, Mail, Share2, Twitter } from "lucide-react";

import { ReadingProgress } from "@/components/article/reading-progress";
import { ArticleCard } from "@/components/content/article-card";
import { AuthorBadge } from "@/components/content/author-badge";
import { NewsletterCard } from "@/components/content/newsletter-card";
import { TagPill } from "@/components/content/tag-pill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/utils";
import {
  getArticleBySlug,
  getArticles,
  getRelatedArticles,
} from "@/lib/directus/articles";

// Articles are editorial pages where freshness matters, but not tick-by-tick.
// Five minutes balances CMS updates with stable cached reading pages.
export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const articles = await getArticles(100);

  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {};
  }

  const title = article.seoTitle ?? article.title;
  const description = article.seoDescription ?? article.excerpt;
  const image = article.ogImage ?? article.image;
  const canonical = article.canonicalUrl ?? `/articles/${article.slug}`;

  return {
    title,
    description,
    keywords: article.tags,
    authors: [{ name: article.author.name }],
    category: article.category.name,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: article.publishedAt,
      section: article.category.name,
      tags: article.tags,
      authors: [article.author.name],
      url: `${siteConfig.url}/articles/${article.slug}`,
      siteName: siteConfig.name,
      images: image ? [{ url: image, alt: article.imageAlt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
    robots: article.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const related = await getRelatedArticles(article.category.id, article.id, 3);
  const trending = (await getArticles(8))
    .filter((item) => item.id !== article.id)
    .slice(0, 5);
  const articleUrl = `${siteConfig.url}/articles/${article.slug}`;
  const encodedArticleUrl = encodeURIComponent(articleUrl);
  const encodedTitle = encodeURIComponent(article.title);
  const shareLinks = [
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedArticleUrl}`,
      icon: Linkedin,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedArticleUrl}&text=${encodedTitle}`,
      icon: Twitter,
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodedTitle}&body=${encodedArticleUrl}`,
      icon: Mail,
    },
    {
      label: "Link",
      href: articleUrl,
      icon: LinkIcon,
    },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    image: article.image ? [article.image] : undefined,
    datePublished: article.publishedAt,
    author: {
      "@type": "Person",
      name: article.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    articleSection: article.category.name,
    keywords: article.tags.join(", "),
    mainEntityOfPage: articleUrl,
    isAccessibleForFree: !article.isPremium,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ReadingProgress />
      <article>
        <header className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/category/${article.category.slug}`}>
              <Badge className="border-orange-200 text-[#B54800]">
                {article.category.name}
              </Badge>
            </Link>
            {article.isPremium ? (
              <Badge className="border-orange-200 bg-orange-50 text-[#B54800]">
                Premium
              </Badge>
            ) : null}
          </div>
          <h1 className="mt-5 text-4xl font-black leading-[1.02] tracking-tight text-[#0B0B0B] sm:text-5xl lg:text-6xl">
            {article.title}
          </h1>
          <p className="mt-5 text-lg leading-8 text-[#4B5563] sm:text-xl">
            {article.dek}
          </p>
          <div className="mt-6 flex flex-col gap-5 border-y border-[#E5E7EB] py-5 sm:flex-row sm:items-center sm:justify-between">
            <AuthorBadge
              author={article.author}
              publishedAt={`${formatDate(article.publishedAt)} / ${article.readingTime} min read`}
            />
            <div className="flex items-center gap-2" aria-label="Share article">
              <span className="mr-1 hidden text-xs font-black uppercase tracking-[0.16em] text-[#6B7280] sm:inline">
                Share
              </span>
              {shareLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    aria-label={`Share on ${item.label}`}
                    className="grid size-9 place-items-center rounded-full border border-[#E5E7EB] text-[#0B0B0B] transition hover:border-[#FF6B00] hover:text-[#FF6B00]"
                    href={item.href}
                    key={item.label}
                    rel="noreferrer"
                    target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </header>

        {article.image ? (
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Image
              src={article.image}
              alt={article.imageAlt}
              width={1400}
              height={780}
              priority
              sizes="(min-width: 1024px) 1152px, 100vw"
              className="aspect-[16/9] w-full rounded-md object-cover"
            />
          </div>
        ) : null}

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,760px)_340px] lg:px-8">
          <div className="min-w-0">
            <div className="mb-8 flex items-center gap-3 border-b border-[#E5E7EB] pb-5 text-sm text-[#6B7280]">
              <Share2 aria-hidden="true" className="size-4 text-[#FF6B00]" />
              <span>
                Published by {siteConfig.name} on {formatDate(article.publishedAt)}
              </span>
            </div>
            <div
              className="article-prose"
              dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
            />

            {article.tags.length > 0 ? (
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Article tags">
                {article.tags.map((tag) => (
                  <li key={tag}>
                    <TagPill>{tag}</TagPill>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-10">
              <NewsletterCard
                title="Stay Ahead"
                description="Get African business, technology, markets, and policy intelligence in your inbox every week."
              />
            </div>

            {article.isPremium ? (
              <div className="mt-10 rounded-md border border-orange-200 bg-orange-50 p-6">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#B54800]">
                  Premium Intelligence
                </p>
                <h2 className="mt-3 text-2xl font-black text-[#0B0B0B]">
                  Build your professional edge.
                </h2>
                <p className="mt-2 text-sm leading-6 text-neutral-700">
                  Subscriber access will unlock full archives, reports,
                  watchlists, and company intelligence when subscriptions are
                  enabled.
                </p>
                <Button asChild className="mt-4" variant="signal">
                  <Link href="/#newsletter">Subscribe</Link>
                </Button>
              </div>
            ) : null}

            <div className="mt-10 rounded-md border border-[#E5E7EB] bg-white p-6">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-[#FF6B00]">
                About The Author
              </p>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
                {article.author.avatar ? (
                  <Image
                    src={article.author.avatar}
                    alt={article.author.name}
                    width={72}
                    height={72}
                    sizes="72px"
                    className="size-18 rounded-full object-cover"
                  />
                ) : (
                  <div className="grid size-18 shrink-0 place-items-center rounded-full bg-[#0B0B0B] text-lg font-black text-white">
                    {article.author.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-black text-[#0B0B0B]">
                    {article.author.name}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-[#6B7280]">
                    {article.author.role}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[#4B5563]">
                    {article.author.bio}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <aside className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-md border border-[#E5E7EB] bg-white p-5">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[#0B0B0B]">
                  Share
                </h2>
                <Share2 aria-hidden="true" className="size-4 text-[#FF6B00]" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {shareLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <a
                      className="flex items-center justify-center gap-2 rounded-md border border-[#E5E7EB] px-3 py-2 text-xs font-black uppercase tracking-[0.08em] text-[#0B0B0B] transition hover:border-[#FF6B00] hover:text-[#FF6B00]"
                      href={item.href}
                      key={item.label}
                      rel="noreferrer"
                      target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                    >
                      <Icon aria-hidden="true" className="size-4" />
                      {item.label}
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-md border border-[#E5E7EB] bg-white p-5">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[#0B0B0B]">
                  Trending
                </h2>
                <Link
                  className="text-xs font-black text-[#FF6B00] hover:underline"
                  href="/"
                >
                  View all
                </Link>
              </div>
              <ol className="divide-y divide-[#E5E7EB]">
                {trending.map((item, index) => (
                  <li className="py-4" key={item.id}>
                    <Link className="group grid grid-cols-[32px_1fr] gap-3" href={`/articles/${item.slug}`}>
                      <span className="text-xl font-black text-[#FF6B00]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <span className="block text-[11px] font-black uppercase tracking-[0.12em] text-[#B54800]">
                          {item.category.name}
                        </span>
                        <span className="mt-1 block text-sm font-black leading-5 text-[#0B0B0B] group-hover:text-[#FF6B00]">
                          {item.title}
                        </span>
                        <span className="mt-2 block text-xs text-[#6B7280]">
                          {formatDate(item.publishedAt)} / {item.readingTime} min read
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 ? (
        <section
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
          aria-labelledby="related-articles-heading"
        >
          <h2
            id="related-articles-heading"
            className="border-b border-[#E5E7EB] pb-3 text-2xl font-black"
          >
            Related Articles
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <ArticleCard article={item} key={item.id} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
