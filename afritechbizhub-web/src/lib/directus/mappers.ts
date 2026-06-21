import type {
  DirectusArticle,
  DirectusAuthor,
  DirectusCategory,
  DirectusEvent,
  DirectusFundingItem,
  DirectusMarketItem,
  DirectusReport,
  DirectusTag,
} from "@/types/directus";
import type {
  Article,
  Author,
  Category,
  Event,
  FundingItem,
  MarketItem,
  Report,
  Tag,
} from "@/types/content";
import { getAssetUrl } from "@/lib/directus/assets";

const fallbackCategory: Category = {
  id: "uncategorized",
  name: "Business",
  slug: "business",
  description: "Business intelligence and market analysis.",
};

const fallbackAuthor: Author = {
  id: "editorial",
  name: "Afritechbizhub Editorial",
  slug: "editorial",
  role: "Editorial Desk",
  bio: "Afritechbizhub's editorial team.",
};

function relationObject<T extends object>(value: T | string | number | null | undefined) {
  return typeof value === "object" && value !== null ? value : null;
}

function formatDate(value?: string | null) {
  return value ?? new Date().toISOString();
}

function plainTextToHtml(value?: string | null) {
  if (!value) return "";
  if (value.includes("<p") || value.includes("<h")) return value;

  return value
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.trim()}</p>`)
    .join("");
}

export function mapDirectusCategory(category?: DirectusCategory | null): Category {
  if (!category) return fallbackCategory;

  return {
    id: String(category.id),
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
  };
}

export function mapDirectusAuthor(author?: DirectusAuthor | null): Author {
  if (!author) return fallbackAuthor;

  return {
    id: String(author.id),
    name: author.name,
    slug: author.slug,
    role: author.role ?? "Contributor",
    avatar: getAssetUrl(author.photo, { width: 160, height: 160, fit: "cover" }),
    bio: author.bio ?? "",
  };
}

export function mapDirectusTag(tag?: DirectusTag | null): Tag {
  return tag?.name ?? "";
}

export function mapDirectusArticle(
  article: DirectusArticle,
  tags: Tag[] = [],
): Article {
  const category = mapDirectusCategory(relationObject(article.category));
  const author = mapDirectusAuthor(relationObject(article.author));
  const summary = article.summary ?? "";

  return {
    id: String(article.id),
    title: article.title,
    slug: article.slug,
    excerpt: summary,
    dek: summary,
    category,
    author,
    publishedAt: formatDate(article.published_at),
    readingTime: article.reading_time ?? 4,
    image: getAssetUrl(article.featured_image, {
      width: 1280,
      height: 760,
      fit: "cover",
      quality: 82,
    }),
    imageAlt: article.title,
    isBreaking: Boolean(article.is_breaking),
    isFeatured: Boolean(article.is_featured),
    seoTitle: article.seo_title ?? undefined,
    seoDescription: article.seo_description ?? undefined,
    ogImage: article.og_image
      ? getAssetUrl(article.og_image, {
          width: 1200,
          height: 630,
          fit: "cover",
          quality: 82,
        })
      : undefined,
    canonicalUrl: article.canonical_url ?? undefined,
    noIndex: Boolean(article.no_index),
    tags: tags.filter(Boolean),
    bodyHtml: plainTextToHtml(article.body),
  };
}

export function mapDirectusEvent(event: DirectusEvent): Event {
  const eventDate = formatDate(event.event_date);
  const category = relationObject(event.category);

  return {
    id: String(event.id),
    title: event.title,
    slug: event.slug,
    date: eventDate,
    startAt: eventDate,
    location: [event.location, event.country].filter(Boolean).join(", "),
    type: category?.name ?? "Event",
    summary: event.description ?? "",
    audience: event.registration_url ?? "Registration details coming soon",
  };
}

export function mapDirectusReport(report: DirectusReport): Report {
  const category = relationObject(report.category);
  const categoryName =
    category?.name ?? (typeof report.category === "string" ? report.category : "Report");

  return {
    id: String(report.id),
    title: report.title,
    slug: report.slug,
    excerpt: report.summary ?? "",
    category: categoryName,
    publishedAt: formatDate(report.published_at),
    pages: report.page_count ?? 0,
    image: getAssetUrl(report.cover_image, {
      width: 560,
      height: 760,
      fit: "cover",
      quality: 82,
    }),
    imageAlt: report.title,
    isPremium: Boolean(report.is_premium),
  };
}

function marketGroup(type: DirectusMarketItem["market_type"]): MarketItem["group"] {
  if (type === "index") return "Indices";
  if (type === "commodity") return "Commodities";
  if (type === "bond") return "Bonds";
  return "Currencies";
}

export function mapDirectusMarketItem(item: DirectusMarketItem): MarketItem {
  const numericChange = Number(item.change_percent ?? item.change_value ?? 0);
  const direction = item.trend === "down" || numericChange < 0 ? "down" : "up";

  return {
    id: String(item.id),
    group: marketGroup(item.market_type),
    label: item.symbol || item.name,
    value: String(item.current_value),
    change: `${numericChange > 0 ? "+" : ""}${numericChange}%`,
    direction,
  };
}

export function mapDirectusFundingItem(item: DirectusFundingItem): FundingItem {
  return {
    id: String(item.id),
    company: item.company_name,
    country: item.country,
    amount: item.amount,
    sector: item.sector,
    date: formatDate(item.funding_date),
  };
}
