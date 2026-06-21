import Image from "next/image";
import Link from "next/link";

import type { Article } from "@/types/content";
import { Badge } from "@/components/ui/badge";
import { AuthorBadge } from "@/components/content/author-badge";
import { formatDate } from "@/lib/utils";

export function ArticleCard({
  article,
  priority = false,
  variant = "default",
}: {
  article: Article;
  priority?: boolean;
  variant?: "default" | "compact" | "feature";
}) {
  const isFeature = variant === "feature";
  const imageSizes = isFeature
    ? "(min-width: 1024px) 58vw, 100vw"
    : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

  return (
    <article className="group">
      <Link
        href={`/articles/${article.slug}`}
        className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-4"
        aria-label={`Read article: ${article.title}`}
      >
        <div className="relative overflow-hidden rounded-md border border-[#E5E7EB] bg-neutral-100">
          {article.image ? (
            <Image
              src={article.image}
              alt={article.imageAlt}
              width={isFeature ? 1100 : 720}
              height={isFeature ? 720 : 460}
              priority={priority}
              sizes={imageSizes}
              className="aspect-[16/10] h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div className="grid aspect-[16/10] place-items-center bg-neutral-900 p-6 text-center text-sm font-black uppercase tracking-[0.16em] text-white">
              {article.category.name}
            </div>
          )}
          {article.isPremium ? (
            <Badge className="absolute left-3 top-3 border-orange-200 bg-orange-50 text-[#B54800]">
              Premium
            </Badge>
          ) : null}
        </div>
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#FF6B00]">
            <span>{article.category.name}</span>
            <span className="text-[#6B7280]">/</span>
            <time className="text-[#6B7280]" dateTime={article.publishedAt}>
              {formatDate(article.publishedAt)}
            </time>
          </div>
          <h2
            className={
              isFeature
                ? "mt-2 text-3xl font-black leading-tight tracking-tight text-[#0B0B0B] sm:text-4xl"
                : "mt-2 text-xl font-black leading-tight tracking-tight text-[#0B0B0B]"
            }
          >
            {article.title}
          </h2>
          {variant !== "compact" ? (
            <p className="mt-2 text-sm leading-6 text-[#6B7280]">{article.excerpt}</p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}

export function FeaturedArticleCard({
  article,
  priority = false,
}: {
  article: Article;
  priority?: boolean;
}) {
  return (
    <article className="grid overflow-hidden rounded-md border border-[#E5E7EB] bg-white lg:grid-cols-[1.15fr_0.85fr]">
      <Link
        href={`/articles/${article.slug}`}
        className="relative block min-h-[260px] bg-neutral-100 outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-4"
        aria-label={`Read article: ${article.title}`}
      >
        {article.image ? (
          <Image
            src={article.image}
            alt={article.imageAlt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 52vw, 100vw"
            className="object-cover"
          />
        ) : null}
      </Link>
      <div className="flex flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#FF6B00]">
            <span>{article.category.name}</span>
            <span className="text-[#6B7280]">/</span>
            <time className="text-[#6B7280]" dateTime={article.publishedAt}>
              {formatDate(article.publishedAt)}
            </time>
          </div>
          <Link href={`/articles/${article.slug}`}>
            <h2 className="mt-3 text-3xl font-black leading-[1.02] tracking-tight text-[#0B0B0B] sm:text-4xl">
              {article.title}
            </h2>
          </Link>
          <p className="mt-4 text-base leading-7 text-[#6B7280]">{article.dek}</p>
        </div>
        <div className="mt-8 border-t border-[#E5E7EB] pt-4">
          <AuthorBadge author={article.author} publishedAt={`${article.readingTime} min read`} />
        </div>
      </div>
    </article>
  );
}
