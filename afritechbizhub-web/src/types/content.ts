export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

export type Author = {
  id: string;
  name: string;
  slug: string;
  role: string;
  avatar?: string;
  bio: string;
};

export type Tag = string;

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  dek: string;
  category: Category;
  author: Author;
  publishedAt: string;
  readingTime: number;
  image?: string;
  imageAlt: string;
  isPremium?: boolean;
  isBreaking?: boolean;
  isFeatured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  tags: Tag[];
  bodyHtml: string;
};

export type Event = {
  id: string;
  title: string;
  slug: string;
  date: string;
  startAt: string;
  location: string;
  type: string;
  summary: string;
  audience: string;
};

export type Report = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  pages: number;
  image?: string;
  imageAlt: string;
  isPremium?: boolean;
};

export type MarketItem = {
  id: string;
  group: "Currencies" | "Indices" | "Commodities" | "Bonds";
  label: string;
  value: string;
  change: string;
  direction: "up" | "down";
};

export type FundingItem = {
  id: string;
  company: string;
  country: string;
  amount: string;
  sector: string;
  date: string;
};

export type FundingRound = FundingItem;

export type AfricaBriefCountry = {
  id: string;
  country: string;
  headlines: string[];
};

export type BreakingHeadline = {
  id: string;
  title: string;
  href: string;
  time: string;
};
