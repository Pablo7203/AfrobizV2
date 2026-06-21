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
import type {
  DirectusArticle,
  DirectusArticleTag,
  DirectusAuthor,
  DirectusCategory,
  DirectusFundingItem,
  DirectusHomepageSection,
  DirectusHomepageSectionArticle,
  DirectusListResponse,
  DirectusMarketItem,
  DirectusQueryParams,
  DirectusReport,
  DirectusTag,
  DirectusEvent,
  HomepageData,
  PaginatedResult,
  PaginationOptions,
  SearchResult,
} from "@/types/directus";
import { safeDirectusFetch } from "@/lib/directus/client";
import {
  mapDirectusArticle,
  mapDirectusAuthor,
  mapDirectusCategory,
  mapDirectusEvent,
  mapDirectusFundingItem,
  mapDirectusMarketItem,
  mapDirectusReport,
  mapDirectusTag,
} from "@/lib/directus/mappers";

const articleFields = [
  "id",
  "status",
  "title",
  "slug",
  "summary",
  "body",
  "featured_image",
  "author.id",
  "author.name",
  "author.slug",
  "author.role",
  "author.bio",
  "author.photo",
  "category.id",
  "category.name",
  "category.slug",
  "category.description",
  "is_featured",
  "is_breaking",
  "reading_time",
  "published_at",
  "seo_title",
  "seo_description",
  "og_image",
  "canonical_url",
  "no_index",
].join(",");

const categoryFields = [
  "id",
  "name",
  "slug",
  "description",
  "color",
  "sort_order",
  "is_active",
  "seo_title",
  "seo_description",
  "og_image",
  "canonical_url",
  "no_index",
].join(",");

const authorFields = [
  "id",
  "name",
  "slug",
  "role",
  "bio",
  "photo",
  "x_url",
  "linkedin_url",
  "seo_title",
  "seo_description",
  "og_image",
  "canonical_url",
  "no_index",
].join(",");

const eventFields = [
  "id",
  "status",
  "title",
  "slug",
  "description",
  "event_date",
  "location",
  "country",
  "category.id",
  "category.name",
  "category.slug",
  "registration_url",
  "featured_image",
  "is_featured",
  "seo_title",
  "seo_description",
  "og_image",
  "canonical_url",
  "no_index",
].join(",");

const reportFields = [
  "id",
  "status",
  "title",
  "slug",
  "summary",
  "cover_image",
  "category.id",
  "category.name",
  "category.slug",
  "country",
  "year",
  "page_count",
  "download_url",
  "is_premium",
  "published_at",
  "seo_title",
  "seo_description",
  "og_image",
  "canonical_url",
  "no_index",
].join(",");

function paginationParams({ limit = 12, page, offset }: PaginationOptions = {}) {
  return {
    limit,
    ...(page ? { page } : {}),
    ...(offset !== undefined ? { offset } : {}),
  };
}

async function fetchArticleTags(articleIds: string[]) {
  const ids = articleIds.filter(Boolean);
  if (ids.length === 0) return new Map<string, Tag[]>();

  const response = await safeDirectusFetch<DirectusListResponse<DirectusArticleTag>>(
    "/items/articles_tags",
    {
      fields: "articles_id,tags_id.id,tags_id.name,tags_id.slug",
      "filter[articles_id][_in]": ids.join(","),
      limit: 500,
    },
    { data: [] },
  );

  return response.data.reduce((tagMap, row) => {
    const articleId = String(row.articles_id);
    const tag = typeof row.tags_id === "object" && row.tags_id ? mapDirectusTag(row.tags_id) : "";
    if (!tag) return tagMap;

    tagMap.set(articleId, [...(tagMap.get(articleId) ?? []), tag]);
    return tagMap;
  }, new Map<string, Tag[]>());
}

async function fetchArticles(params: DirectusQueryParams = {}) {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusArticle>>(
    "/items/articles",
    {
      fields: articleFields,
      sort: "-published_at",
      "filter[status][_eq]": "published",
      ...params,
    },
    { data: [] },
  );

  const tagMap = await fetchArticleTags(response.data.map((article) => String(article.id)));
  return response.data.map((article) =>
    mapDirectusArticle(article, tagMap.get(String(article.id)) ?? []),
  );
}

export async function getArticles(limit = 12) {
  return fetchArticles({ limit });
}

export async function getPublishedArticles(limit = 12) {
  return getArticles(limit);
}

function paginated<T>(
  items: T[],
  { limit = 12, page = 1 }: PaginationOptions = {},
): PaginatedResult<T> {
  return {
    items,
    page,
    limit,
    hasMore: items.length === limit,
  };
}

export async function getBreakingNews(limit = 4) {
  return fetchArticles({
    "filter[is_breaking][_eq]": true,
    limit,
  });
}

export async function getFeaturedArticles(limit = 6) {
  return fetchArticles({
    "filter[is_featured][_eq]": true,
    limit,
  });
}

export async function getTopStories(limit = 6) {
  return fetchArticles({ limit });
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const articles = await fetchArticles({
    "filter[slug][_eq]": slug,
    limit: 1,
  });

  return articles[0] ?? null;
}

export async function getRelatedArticles(
  categoryId: string,
  articleId: string,
  limit = 3,
) {
  return fetchArticles({
    "filter[category][_eq]": categoryId,
    "filter[id][_neq]": articleId,
    limit,
  });
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusCategory>>(
    "/items/categories",
    {
      fields: categoryFields,
      "filter[slug][_eq]": slug,
      "filter[is_active][_eq]": true,
      limit: 1,
    },
    { data: [] },
  );

  return response.data[0] ? mapDirectusCategory(response.data[0]) : null;
}

export async function getCategories(limit = 50): Promise<Category[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusCategory>>(
    "/items/categories",
    {
      fields: categoryFields,
      "filter[is_active][_eq]": true,
      sort: "sort_order",
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusCategory);
}

export async function getArticlesByCategory(
  slug: string,
  options: PaginationOptions = {},
) {
  const category = await getCategoryBySlug(slug);
  if (!category) return paginated<Article>([], options);

  const articles = await fetchArticles({
    "filter[category][_eq]": category.id,
    ...paginationParams(options),
  });

  return paginated(articles, options);
}

export async function getEvents(limit = 12): Promise<Event[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusEvent>>(
    "/items/events",
    {
      fields: eventFields,
      sort: "event_date",
      "filter[status][_eq]": "published",
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusEvent);
}

export async function getUpcomingEvents(limit = 8): Promise<Event[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusEvent>>(
    "/items/events",
    {
      fields: eventFields,
      sort: "event_date",
      "filter[status][_eq]": "published",
      "filter[event_date][_gte]": new Date().toISOString(),
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusEvent);
}

export async function getFeaturedEvents(limit = 4): Promise<Event[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusEvent>>(
    "/items/events",
    {
      fields: eventFields,
      sort: "event_date",
      "filter[status][_eq]": "published",
      "filter[is_featured][_eq]": true,
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusEvent);
}

export async function getReports(limit = 12): Promise<Report[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusReport>>(
    "/items/reports",
    {
      fields: reportFields,
      sort: "-published_at",
      "filter[status][_eq]": "published",
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusReport);
}

export async function getFeaturedReports(limit = 3): Promise<Report[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusReport>>(
    "/items/reports",
    {
      fields: reportFields,
      sort: "-published_at",
      "filter[status][_eq]": "published",
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusReport);
}

export async function getPremiumReports(limit = 6): Promise<Report[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusReport>>(
    "/items/reports",
    {
      fields: reportFields,
      sort: "-published_at",
      "filter[status][_eq]": "published",
      "filter[is_premium][_eq]": true,
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusReport);
}

export async function getMarketItems(limit = 20): Promise<MarketItem[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusMarketItem>>(
    "/items/market_items",
    {
      fields:
        "id,name,symbol,market_type,current_value,change_value,change_percent,trend,display_order,updated_at",
      sort: "display_order",
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusMarketItem);
}

export async function getFundingItems(limit = 10): Promise<FundingItem[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusFundingItem>>(
    "/items/funding_items",
    {
      fields:
        "id,company_name,country,amount,sector,funding_stage,funding_date,investors,source_url,is_featured",
      sort: "-funding_date",
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusFundingItem);
}

export async function getFeaturedFundingItems(limit = 5): Promise<FundingItem[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusFundingItem>>(
    "/items/funding_items",
    {
      fields:
        "id,company_name,country,amount,sector,funding_stage,funding_date,investors,source_url,is_featured",
      sort: "-funding_date",
      "filter[is_featured][_eq]": true,
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusFundingItem);
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusAuthor>>(
    "/items/authors",
    {
      fields: authorFields,
      "filter[slug][_eq]": slug,
      limit: 1,
    },
    { data: [] },
  );

  return response.data[0] ? mapDirectusAuthor(response.data[0]) : null;
}

export async function getAuthors(limit = 50): Promise<Author[]> {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusAuthor>>(
    "/items/authors",
    {
      fields: authorFields,
      sort: "name",
      limit,
    },
    { data: [] },
  );

  return response.data.map(mapDirectusAuthor);
}

export async function getArticlesByAuthor(
  authorId: string,
  options: PaginationOptions = {},
) {
  const articles = await fetchArticles({
    "filter[author][_eq]": authorId,
    ...paginationParams(options),
  });

  return paginated(articles, options);
}

export async function searchContent(query: string, limit = 8): Promise<SearchResult> {
  const searchTerm = query.trim();
  if (!searchTerm) {
    return { articles: [], authors: [], categories: [], tags: [] };
  }

  const [articles, authorsResponse, categoriesResponse, tagsResponse] = await Promise.all([
    fetchArticles({
      "filter[_or][0][title][_icontains]": searchTerm,
      "filter[_or][1][summary][_icontains]": searchTerm,
      limit,
    }),
    safeDirectusFetch<DirectusListResponse<DirectusAuthor>>(
      "/items/authors",
      {
        fields: authorFields,
        "filter[_or][0][name][_icontains]": searchTerm,
        "filter[_or][1][role][_icontains]": searchTerm,
        limit,
      },
      { data: [] },
    ),
    safeDirectusFetch<DirectusListResponse<DirectusCategory>>(
      "/items/categories",
      {
        fields: categoryFields,
        "filter[is_active][_eq]": true,
        "filter[_or][0][name][_icontains]": searchTerm,
        "filter[_or][1][description][_icontains]": searchTerm,
        limit,
      },
      { data: [] },
    ),
    safeDirectusFetch<DirectusListResponse<DirectusTag>>(
      "/items/tags",
      {
        fields: "id,name,slug",
        "filter[_or][0][name][_icontains]": searchTerm,
        "filter[_or][1][slug][_icontains]": searchTerm,
        limit,
      },
      { data: [] },
    ),
  ]);

  return {
    articles,
    authors: authorsResponse.data.map(mapDirectusAuthor),
    categories: categoriesResponse.data.map(mapDirectusCategory),
    tags: tagsResponse.data.map(mapDirectusTag).filter(Boolean),
  };
}

export async function getHomepageSections() {
  const response = await safeDirectusFetch<DirectusListResponse<DirectusHomepageSection>>(
    "/items/homepage_sections",
    {
      fields: "id,section_key,title,subtitle,visual,layout_type,sort_order,is_active",
      "filter[is_active][_eq]": true,
      sort: "sort_order",
      limit: 20,
    },
    { data: [] },
  );

  return response.data;
}

export async function getHomepageSectionArticles(sectionIds: string[]) {
  if (sectionIds.length === 0) return new Map<string, Article[]>();

  const response = await safeDirectusFetch<
    DirectusListResponse<DirectusHomepageSectionArticle>
  >(
    "/items/homepage_sections_articles",
    {
      fields: `homepage_sections_id,articles_id.${articleFields.replaceAll(",", ",articles_id.")}`,
      "filter[homepage_sections_id][_in]": sectionIds.join(","),
      limit: 100,
    },
    { data: [] },
  );

  const articles = response.data
    .map((row) => (typeof row.articles_id === "object" && row.articles_id ? row.articles_id : null))
    .filter((article): article is DirectusArticle => Boolean(article));
  const tagMap = await fetchArticleTags(articles.map((article) => String(article.id)));

  return response.data.reduce((sectionMap, row) => {
    if (typeof row.articles_id !== "object" || !row.articles_id) return sectionMap;
    if (row.articles_id.status !== "published") return sectionMap;

    const sectionId = String(row.homepage_sections_id);
    const article = mapDirectusArticle(
      row.articles_id,
      tagMap.get(String(row.articles_id.id)) ?? [],
    );

    sectionMap.set(sectionId, [...(sectionMap.get(sectionId) ?? []), article]);
    return sectionMap;
  }, new Map<string, Article[]>());
}

export async function getHomepageData(): Promise<HomepageData> {
  const [
    breakingNews,
    featuredArticles,
    topStories,
    marketItems,
    fundingItems,
    technologyArticles,
    africaBriefArticles,
    upcomingEvents,
    featuredReports,
  ] = await Promise.all([
    getBreakingNews(4),
    getFeaturedArticles(5),
    getTopStories(6),
    getMarketItems(10),
    getFundingItems(10),
    getArticlesByCategory("technology", { limit: 4 }).then((result) => result.items),
    getArticlesByCategory("africa-brief", { limit: 4 }).then((result) => result.items),
    getEvents(4),
    getReports(3),
  ]);

  return {
    breakingNews,
    heroArticle: featuredArticles[0] ?? topStories[0] ?? null,
    secondaryHeroStories: featuredArticles.slice(1, 5),
    topStories,
    marketItems,
    fundingItems,
    technologySpotlight: technologyArticles,
    africaBrief: africaBriefArticles,
    upcomingEvents,
    featuredReports,
  };
}
