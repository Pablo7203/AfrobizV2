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

export type DirectusId = string | number;

export type DirectusFileReference =
  | string
  | {
      id: string;
      filename_download?: string | null;
      title?: string | null;
  }
  | null;

export type DirectusFile = {
  id: string;
  storage?: string | null;
  filename_disk?: string | null;
  filename_download?: string | null;
  title?: string | null;
  type?: string | null;
  filesize?: number | null;
  width?: number | null;
  height?: number | null;
};

export type DirectusAuthor = {
  id: DirectusId;
  name: string;
  slug: string;
  role?: string | null;
  bio?: string | null;
  photo?: DirectusFileReference;
  x_url?: string | null;
  linkedin_url?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  og_image?: DirectusFileReference;
  canonical_url?: string | null;
  no_index?: boolean | null;
};

export type DirectusCategory = {
  id: DirectusId;
  name: string;
  slug: string;
  description?: string | null;
  color?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
  seo_title?: string | null;
  seo_description?: string | null;
  og_image?: DirectusFileReference;
  canonical_url?: string | null;
  no_index?: boolean | null;
};

export type DirectusTag = {
  id: DirectusId;
  name: string;
  slug: string;
};

export type DirectusArticle = {
  id: DirectusId;
  status: "draft" | "review" | "published" | "archived";
  title: string;
  slug: string;
  summary?: string | null;
  body?: string | null;
  featured_image?: DirectusFileReference;
  author?: DirectusAuthor | DirectusId | null;
  category?: DirectusCategory | DirectusId | null;
  is_featured?: boolean | null;
  is_breaking?: boolean | null;
  reading_time?: number | null;
  published_at?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  og_image?: DirectusFileReference;
  canonical_url?: string | null;
  no_index?: boolean | null;
};

export type DirectusArticleTag = {
  articles_id: DirectusId;
  tags_id: DirectusTag | DirectusId | null;
};

export type DirectusEvent = {
  id: DirectusId;
  status?: "draft" | "review" | "published" | "archived" | string | null;
  title: string;
  slug: string;
  description?: string | null;
  event_date?: string | null;
  location?: string | null;
  country?: string | null;
  category?: DirectusCategory | DirectusId | null;
  registration_url?: string | null;
  featured_image?: DirectusFileReference;
  is_featured?: boolean | null;
  seo_title?: string | null;
  seo_description?: string | null;
  og_image?: DirectusFileReference;
  canonical_url?: string | null;
  no_index?: boolean | null;
};

export type DirectusReport = {
  id: DirectusId;
  status?: "draft" | "review" | "published" | "archived" | string | null;
  title: string;
  slug: string;
  summary?: string | null;
  cover_image?: DirectusFileReference;
  category?: DirectusCategory | DirectusId | string | null;
  country?: string | null;
  year?: number | null;
  page_count?: number | null;
  download_url?: string | null;
  is_premium?: boolean | null;
  published_at?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  og_image?: DirectusFileReference;
  canonical_url?: string | null;
  no_index?: boolean | null;
};

export type DirectusHomepageSection = {
  id: DirectusId;
  section_key: string;
  title: string;
  subtitle?: string | null;
  visual?: DirectusFileReference;
  layout_type?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
};

export type DirectusHomepageSectionArticle = {
  homepage_sections_id: DirectusId;
  articles_id: DirectusArticle | DirectusId | null;
};

export type DirectusMarketItem = {
  id: DirectusId;
  name: string;
  symbol: string;
  market_type: "currency" | "index" | "commodity" | "bond" | string;
  current_value: string | number;
  change_value?: string | number | null;
  change_percent?: string | number | null;
  trend?: "up" | "down" | "flat" | string | null;
  display_order?: number | null;
  updated_at?: string | null;
};

export type DirectusFundingItem = {
  id: DirectusId;
  company_name: string;
  country: string;
  amount: string;
  sector: string;
  funding_stage?: string | null;
  funding_date?: string | null;
  investors?: string | null;
  source_url?: string | null;
  is_featured?: boolean | null;
};

export type DirectusListResponse<T> = {
  data: T[];
};

export type DirectusSingleResponse<T> = {
  data: T;
};

export type DirectusQueryValue = string | number | boolean | null | undefined;

export type DirectusQueryParams = Record<string, DirectusQueryValue>;

export type PaginationOptions = {
  limit?: number;
  page?: number;
  offset?: number;
};

export type PaginatedResult<T> = {
  items: T[];
  page: number;
  limit: number;
  hasMore: boolean;
};

export type HomepageData = {
  breakingNews: Article[];
  heroArticle: Article | null;
  secondaryHeroStories: Article[];
  topStories: Article[];
  marketItems: MarketItem[];
  fundingItems: FundingItem[];
  technologySpotlight: Article[];
  africaBrief: Article[];
  upcomingEvents: Event[];
  featuredReports: Report[];
};

export type SearchResult = {
  articles: Article[];
  authors: Author[];
  categories: Category[];
  tags: Tag[];
};

export type NewsletterInterest =
  | "Business"
  | "Technology"
  | "Startups"
  | "Markets"
  | "Politics"
  | "Money"
  | "Industries"
  | "Reports"
  | "Events";

export type NewsletterSubscriptionInput = {
  email: string;
  firstName?: string;
  first_name?: string;
  lastName?: string;
  last_name?: string;
  source?: string;
  interests?: NewsletterInterest[];
  consent: boolean;
};

export type ContactMessageInput = {
  fullName: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  source?: string;
};

export type DirectusMutationResult = {
  ok: boolean;
  message: string;
};
