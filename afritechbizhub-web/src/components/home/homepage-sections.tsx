import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  ChevronRight,
  Clock3,
  Cpu,
  Database,
  FileText,
  Globe2,
  Landmark,
  MapPin,
  RadioTower,
  ShieldCheck,
  Smartphone,
  Users,
  WalletCards,
  Zap,
} from "lucide-react";

import { africaBriefs, breakingHeadlines } from "@/lib/data/briefs";
import { fundingItems, marketData } from "@/lib/data/markets";
import { cn, formatDate } from "@/lib/utils";
import type { Article, Event, FundingItem, MarketItem, Report } from "@/types/content";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { NewsletterSignup } from "@/components/content/newsletter-signup";
import { SectionHeader } from "@/components/content/section-heading";
import { TagPill } from "@/components/content/tag-pill";
import { TradingViewScreener } from "@/components/content/tradingview-screener";

function MetaLine({ date, readingTime }: { date: string; readingTime: number }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.1em] text-[#6B7280]">
      <time dateTime={date}>{formatDate(date)}</time>
      <span className="inline-flex items-center gap-1">
        <Clock3 className="size-3.5" />
        {readingTime} min read
      </span>
    </div>
  );
}

export function BreakingNewsTicker() {
  return (
    <section className="border-b border-[#E5E7EB] bg-white" aria-label="Breaking news">
      <Container className="flex items-center gap-4 overflow-hidden py-2">
        <div className="flex shrink-0 items-center gap-2 rounded-sm bg-[#0B0B0B] px-2.5 py-1 text-xs font-black uppercase tracking-[0.14em] text-white">
          <Zap className="size-3.5 text-[#FF6B00]" />
          Breaking
        </div>
        <div className="flex min-w-0 flex-1 gap-6 overflow-x-auto whitespace-nowrap text-sm [scrollbar-width:none]">
          {breakingHeadlines.map((item) => (
            <Link
              href={item.href}
              key={item.id}
              className="inline-flex items-center gap-2 text-[#0B0B0B] transition hover:text-[#FF6B00]"
            >
              <span className="font-semibold">{item.title}</span>
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                {item.time}
              </span>
            </Link>
          ))}
        </div>
        <div className="hidden shrink-0 items-center gap-1 lg:flex">
          <button className="grid size-8 place-items-center rounded-sm border border-[#E5E7EB] text-[#6B7280]" aria-label="Previous headline">
            <ArrowLeft className="size-4" />
          </button>
          <button className="grid size-8 place-items-center rounded-sm border border-[#E5E7EB] text-[#6B7280]" aria-label="Next headline">
            <ArrowRight className="size-4" />
          </button>
        </div>
      </Container>
    </section>
  );
}

function SecondaryStory({ article }: { article: Article }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="grid grid-cols-[92px_1fr] gap-3 border-b border-[#E5E7EB] pb-4 last:border-b-0 last:pb-0"
    >
      <div className="relative overflow-hidden rounded-md bg-neutral-100">
        {article.image ? (
          <Image
            src={article.image}
            alt={article.imageAlt}
            width={184}
            height={130}
            sizes="92px"
            className="aspect-[4/3] h-full w-full object-cover"
          />
        ) : null}
      </div>
      <div>
        <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#FF6B00]">
          {article.category.name}
        </p>
        <h3 className="mt-1 text-sm font-black leading-5 text-[#0B0B0B]">
          {article.title}
        </h3>
        <MetaLine date={article.publishedAt} readingTime={article.readingTime} />
      </div>
    </Link>
  );
}

function MarketSparkline({ direction }: { direction: MarketItem["direction"] }) {
  const color = direction === "up" ? "#16A34A" : "#DC2626";

  return (
    <svg aria-hidden="true" viewBox="0 0 64 20" className="h-5 w-16">
      <polyline
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        points={direction === "up" ? "2,15 14,12 24,13 36,7 48,9 62,3" : "2,4 14,8 24,7 36,13 48,11 62,17"}
      />
    </svg>
  );
}

function MarketSnapshot({ marketItems = marketData }: { marketItems?: MarketItem[] }) {
  const tabs = ["Currencies", "Indices", "Commodities", "Bonds"] as const;
  const rows = marketItems.filter((item) => item.group === "Currencies").slice(0, 5);

  return (
    <aside className="rounded-md border border-[#E5E7EB] bg-white">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] p-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
            Live Data
          </p>
          <h2 className="mt-1 text-xl font-black text-[#0B0B0B]">Market Snapshot</h2>
        </div>
        <BarChart3 className="size-5 text-[#6B7280]" />
      </div>
      <div className="flex overflow-x-auto border-b border-[#E5E7EB] text-xs font-black uppercase tracking-[0.12em] [scrollbar-width:none]">
        {tabs.map((tab, index) => (
          <button
            className={cn(
              "min-w-max px-3 py-3 text-[#6B7280]",
              index === 0 && "border-b-2 border-[#FF6B00] text-[#0B0B0B]",
            )}
            key={tab}
            type="button"
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="divide-y divide-[#E5E7EB]">
        {rows.map((item) => (
          <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-4 py-3" key={item.id}>
            <div>
              <p className="text-sm font-black text-[#0B0B0B]">{item.label}</p>
              <p className="text-xs text-[#6B7280]">Spot rate</p>
            </div>
            <MarketSparkline direction={item.direction} />
            <div className="text-right">
              <p className="text-sm font-black tabular-nums text-[#0B0B0B]">{item.value}</p>
              <p
                className={cn(
                  "text-xs font-black tabular-nums",
                  item.direction === "up" ? "text-[#16A34A]" : "text-[#DC2626]",
                )}
              >
                {item.change}
              </p>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

export function HeroEditorialSection({
  articles,
  marketItems,
}: {
  articles: Article[];
  marketItems?: MarketItem[];
}) {
  const [lead, ...rest] = articles;
  const secondary = rest.slice(0, 4);

  if (!lead) return null;

  return (
    <section className="py-8">
      <Container className="grid gap-6 xl:grid-cols-[1.25fr_0.85fr_0.8fr]">
        <article className="group relative min-h-[460px] overflow-hidden rounded-md border border-[#E5E7EB] bg-[#0B0B0B]">
          {lead.image ? (
            <Image
              src={lead.image}
              alt={lead.imageAlt}
              fill
              priority
              sizes="(min-width: 1280px) 44vw, 100vw"
              className="object-cover opacity-80 transition duration-500 group-hover:scale-105"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
          <div className="relative flex min-h-[460px] flex-col justify-end p-5 text-white sm:p-7">
            <TagPill className="w-fit border-white/20 bg-white text-[#0B0B0B]">Top Story</TagPill>
            <Link href={`/articles/${lead.slug}`}>
              <h1 className="mt-4 max-w-2xl text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl">
                {lead.title}
              </h1>
            </Link>
            <p className="mt-4 max-w-xl text-sm leading-6 text-neutral-200 sm:text-base">
              {lead.excerpt}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.1em] text-neutral-300">
              <span>{lead.author.name}</span>
              <span>{formatDate(lead.publishedAt)}</span>
              <span>{lead.readingTime} min read</span>
            </div>
          </div>
        </article>

        <div className="rounded-md border border-[#E5E7EB] bg-white p-4">
          <SectionHeader title="Latest Intelligence" kicker="Editor's desk" />
          <div className="grid gap-4">
            {secondary.map((article) => (
              <SecondaryStory article={article} key={article.id} />
            ))}
          </div>
        </div>

        <MarketSnapshot marketItems={marketItems} />
      </Container>
    </section>
  );
}

export function TopStoriesSection({ articles }: { articles: Article[] }) {
  return (
    <section className="py-5">
      <Container>
        <SectionHeader title="Top Stories" kicker="Across the continent" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {articles.slice(0, 6).map((article) => (
            <Link
              href={`/articles/${article.slug}`}
              key={article.id}
              className="group overflow-hidden rounded-md border border-[#E5E7EB] bg-white"
            >
              <div className="relative overflow-hidden rounded-md border border-[#E5E7EB] bg-neutral-100">
                {article.image ? (
                  <Image
                    src={article.image}
                    alt={article.imageAlt}
                    width={420}
                    height={280}
                    sizes="(min-width: 1280px) 16vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : null}
              </div>
              <div className="p-3">
                <p className="text-[10px] font-black uppercase tracking-[0.12em] text-[#FF6B00]">
                  {article.category.name}
                </p>
                <h3 className="mt-1 text-sm font-black leading-5 text-[#0B0B0B]">
                  {article.title}
                </h3>
                <MetaLine date={article.publishedAt} readingTime={article.readingTime} />
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Panel({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md border border-[#E5E7EB] bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-black uppercase tracking-tight text-[#0B0B0B]">
          {title}
        </h2>
        {href ? (
          <Link
            href={href}
            className="text-xs font-black text-[#FF6B00] transition hover:text-[#0B0B0B]"
          >
            View All →
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function FundingTrackerPanel({ funding = fundingItems }: { funding?: FundingItem[] }) {
  const rows = funding.slice(0, 5);

  return (
    <Panel title="Startup Funding Tracker" href="/category/startups">
      <div className="hidden grid-cols-[1fr_0.8fr_0.7fr_0.8fr_0.8fr] border-b border-[#E5E7EB] pb-2 text-[10px] font-black uppercase tracking-[0.12em] text-[#6B7280] md:grid">
        <span>Company</span>
        <span>Country</span>
        <span>Amount</span>
        <span>Sector</span>
        <span>Date</span>
      </div>
      <div className="divide-y divide-[#E5E7EB]">
        {rows.map((round) => (
          <div
            className="grid gap-2 py-3 text-sm md:grid-cols-[1fr_0.8fr_0.7fr_0.8fr_0.8fr] md:items-center"
            key={round.id}
          >
            <p className="font-black text-[#0B0B0B]">{round.company}</p>
            <p className="text-[#6B7280]">{round.country}</p>
            <p className="font-black tabular-nums text-[#0B0B0B]">{round.amount}</p>
            <p className="text-[#6B7280]">{round.sector}</p>
            <p className="text-[#6B7280]">{round.date}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function TechnologySpotlightPanel({ articles }: { articles: Article[] }) {
  const technologyArticles = articles.filter((article) => article.category.slug === "technology");
  const [feature] = technologyArticles;
  const links = articles.filter((article) => article.id !== feature?.id).slice(0, 3);

  if (!feature) return null;

  return (
    <Panel title="Technology Spotlight" href="/category/technology">
      <Link href={`/articles/${feature.slug}`} className="group block">
        <div className="relative min-h-[210px] overflow-hidden rounded-md bg-[#0B0B0B]">
          {feature.image ? (
            <Image
              src={feature.image}
              alt={feature.imageAlt}
              fill
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="object-cover opacity-75 transition duration-500 group-hover:scale-105"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
              Technology
            </p>
            <h3 className="mt-2 text-xl font-black leading-tight">{feature.title}</h3>
            <p className="mt-2 text-xs text-neutral-300">
              {formatDate(feature.publishedAt)} · {feature.readingTime} min read
            </p>
          </div>
        </div>
      </Link>
      <div className="mt-3 divide-y divide-[#E5E7EB]">
        {links.map((article) => (
          <Link
            href={`/articles/${article.slug}`}
            className="flex items-center gap-3 py-3 text-sm font-bold leading-5 text-[#0B0B0B] hover:text-[#FF6B00]"
            key={article.id}
          >
            <ChevronRight className="size-4 shrink-0 text-[#FF6B00]" />
            {article.title}
          </Link>
        ))}
      </div>
    </Panel>
  );
}

function AfricaBriefPanel({ articles = [] }: { articles?: Article[] }) {
  const [active] = africaBriefs;
  const cmsHeadlines = articles
    .filter((article) => article.category.slug === "africa-brief")
    .slice(0, 4);

  return (
    <Panel title="Africa Brief" href="/category/africa-brief">
      <div className="flex gap-5 overflow-x-auto border-b border-[#E5E7EB] pb-2 text-xs font-bold [scrollbar-width:none]">
        {africaBriefs.map((brief) => (
          <button
            className={cn(
              "min-w-max pb-2",
              brief.id === active.id
                ? "border-b-2 border-[#FF6B00] text-[#0B0B0B]"
                : "text-[#6B7280]",
            )}
            key={brief.id}
            type="button"
          >
            {brief.country}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3">
        {cmsHeadlines.length > 0
          ? cmsHeadlines.map((article) => (
              <Link
                href={`/articles/${article.slug}`}
                className="text-sm font-bold leading-5 text-[#0B0B0B] hover:text-[#FF6B00]"
                key={article.id}
              >
                {article.title}
                <p className="mt-1 text-xs font-normal text-[#6B7280]">
                  {formatDate(article.publishedAt)}
                </p>
              </Link>
            ))
          : active.headlines.slice(0, 4).map((headline, index) => (
              <Link
                href="/category/africa-brief"
                className="text-sm font-bold leading-5 text-[#0B0B0B] hover:text-[#FF6B00]"
                key={headline}
              >
                {headline}
                <p className="mt-1 text-xs font-normal text-[#6B7280]">
                  May {21 - index}, 2024
                </p>
              </Link>
            ))}
      </div>
      <Button asChild className="mt-5 w-full" variant="outline">
        <Link href="/category/africa-brief">View All Africa Briefs →</Link>
      </Button>
    </Panel>
  );
}

function UpcomingEventsPanel({ events }: { events: Event[] }) {
  return (
    <Panel title="Upcoming Events" href="/events">
      <div className="divide-y divide-[#E5E7EB]">
        {events.slice(0, 4).map((event) => {
          const [month, day] = event.date.split(" ");
          return (
            <Link href="/events" className="grid grid-cols-[54px_1fr_auto] gap-3 py-3" key={event.id}>
              <div className="grid h-14 place-items-center rounded-sm bg-[#FF6B00] text-center text-white">
                <span className="text-[10px] font-black uppercase">{month}</span>
                <span className="text-xl font-black leading-none">{day}</span>
              </div>
              <div>
                <h3 className="text-sm font-black leading-5 text-[#0B0B0B]">{event.title}</h3>
                <p className="mt-1 text-xs text-[#6B7280]">{event.location}</p>
              </div>
              <p className="hidden text-xs font-bold text-[#FF6B00] sm:block">{event.type}</p>
            </Link>
          );
        })}
      </div>
      <Button asChild className="mt-4 w-full" variant="outline">
        <Link href="/events">View All Events →</Link>
      </Button>
    </Panel>
  );
}

function FeaturedReportsPanel({ reports }: { reports: Report[] }) {
  const homepageReports = [
    "African Fintech Outlook 2024",
    "Africa Startup Funding Report 2024",
    "Africa Digital Economy Report 2024",
  ];

  return (
    <Panel title="Featured Reports" href="/reports">
      <div className="grid grid-cols-3 gap-4">
        {homepageReports.map((title, index) => {
          const report = reports[index % reports.length];
          return (
            <Link href="/reports" key={title}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-[#0B0B0B] p-3 text-white">
                {report?.image ? (
                  <Image
                    src={report.image}
                    alt={report.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 11vw, 33vw"
                    className="object-cover opacity-35"
                  />
                ) : null}
                <p className="relative text-sm font-black leading-tight">{title}</p>
              </div>
              <p className="mt-2 text-xs font-bold leading-4 text-[#0B0B0B]">{title}</p>
              <p className="mt-1 text-xs text-[#6B7280]">{report?.pages ?? 52} pages</p>
            </Link>
          );
        })}
      </div>
      <Button asChild className="mt-4 w-full" variant="outline">
        <Link href="/reports">View All Reports →</Link>
      </Button>
    </Panel>
  );
}

function StayAheadPanel() {
  return (
    <Panel title="Stay Ahead">
      <div className="grid gap-4 md:grid-cols-[1fr_130px]">
        <div>
          <p className="text-sm leading-6 text-[#0B0B0B]">
            Get the latest African business and technology insights in your
            inbox daily.
          </p>
          <NewsletterSignup
            className="mt-4 grid gap-3"
            compact
            inputId="dashboard-newsletter-email"
            placeholder="Enter your email"
            source="homepage-dashboard"
          />
          <p className="mt-4 text-xs leading-5 text-[#6B7280]">
            Join 25,000+ professionals who trust Afritechbizhub daily.
          </p>
        </div>
        <div className="hidden justify-center md:flex">
          <div className="h-56 w-28 rotate-[-6deg] rounded-[1.5rem] border-8 border-[#0B0B0B] bg-[#0B0B0B] p-2 shadow-xl">
            <div className="h-full rounded-[1rem] bg-white p-2">
              <div className="h-16 rounded-md bg-[#0B0B0B]" />
              <div className="mt-3 h-2 rounded bg-orange-200" />
              <div className="mt-2 h-2 rounded bg-neutral-200" />
              <div className="mt-2 h-2 w-2/3 rounded bg-neutral-200" />
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

const marketBriefs = [
  {
    label: "FX & Treasury",
    headline: "CFOs increase dollar hedging as import-heavy sectors reset pricing models",
    metric: "72%",
    note: "of surveyed operators now review FX exposure weekly",
  },
  {
    label: "Capital Markets",
    headline: "Local pension funds look at infrastructure debt as public-market volatility persists",
    metric: "$4.2B",
    note: "tracked mandate pipeline across five major markets",
  },
  {
    label: "Commodities",
    headline: "Cocoa and energy swings put renewed pressure on working-capital planning",
    metric: "+18%",
    note: "estimated margin sensitivity for exposed exporters",
  },
];

const policyBriefs = [
  "Nigeria's data protection regulator prepares new enforcement guidance for fintech operators",
  "Kenya's AI working group targets standards for public-sector model procurement",
  "Ghana moves digital ID integration into the next phase of financial inclusion policy",
  "South Africa weighs cloud residency requirements for critical financial services data",
];

const operatorBriefs = [
  {
    title: "How African SaaS founders are selling into banks without drowning in procurement cycles",
    role: "Operator Playbook",
  },
  {
    title: "Why logistics startups are rebuilding around route density instead of national coverage",
    role: "Strategy Memo",
  },
  {
    title: "The quiet rise of B2B marketplaces serving pharmacies, clinics, and informal retailers",
    role: "Market Map",
  },
];

const dealroomItems = [
  {
    company: "M-KOPA",
    market: "Kenya",
    signal: "Debt facility",
    value: "$75M",
    note: "Asset-financing platform expands smartphone and electric mobility credit.",
  },
  {
    company: "Yoco",
    market: "South Africa",
    signal: "Growth round",
    value: "$40M",
    note: "Merchant payments operator deepens SME banking and software products.",
  },
  {
    company: "mPharma",
    market: "Ghana",
    signal: "Strategic capital",
    value: "$18M",
    note: "Healthcare supply chain platform focuses on pharmacy network economics.",
  },
  {
    company: "MaxAB",
    market: "Egypt",
    signal: "Bridge financing",
    value: "$22M",
    note: "B2B commerce player prioritizes route density and supplier margins.",
  },
];

const sectorDeepDives = [
  {
    sector: "Fintech",
    headline: "Payments infrastructure is shifting from consumer growth to enterprise reliability.",
    metric: "41%",
    icon: WalletCards,
  },
  {
    sector: "AI & Cloud",
    headline: "Enterprise AI demand is exposing gaps in data quality, governance, and compute access.",
    metric: "3.2x",
    icon: Cpu,
  },
  {
    sector: "Digital Public Infrastructure",
    headline: "National ID, payments, and service portals are becoming startup distribution rails.",
    metric: "18",
    icon: Landmark,
  },
  {
    sector: "Connectivity",
    headline: "Rural broadband buildouts are creating new fintech, agritech, and commerce markets.",
    metric: "$2B",
    icon: RadioTower,
  },
];

const infrastructureWatch = [
  "Lagos edge data centers add capacity for financial services workloads",
  "Kenya fiber operators expand metro routes for cloud and BPO demand",
  "Ghana public cloud adoption accelerates around health and tax systems",
  "South Africa energy redundancy remains decisive for enterprise hosting",
  "Egypt logistics corridors attract new warehouse automation investment",
];

const talentBoard = [
  { role: "Head of Product, Payments", location: "Lagos", type: "Scaleup" },
  { role: "AI Governance Lead", location: "Nairobi", type: "Enterprise" },
  { role: "Investment Analyst, Growth Equity", location: "Accra", type: "Fund" },
  { role: "Cloud Solutions Architect", location: "Johannesburg", type: "Infrastructure" },
];

const executiveTools = [
  "Currency exposure checklist for multi-market operators",
  "Startup board pack template for seed-to-Series B founders",
  "African market-entry scoring model for expansion teams",
  "Policy risk tracker for fintech and data infrastructure leaders",
];

export function HomepageDashboardGrid({
  articles,
  events,
  reports,
  funding,
}: {
  articles: Article[];
  events: Event[];
  reports: Report[];
  funding?: FundingItem[];
}) {
  return (
    <section className="py-4">
      <Container>
        <div className="grid gap-5 lg:grid-cols-3">
          <FundingTrackerPanel funding={funding} />
          <TechnologySpotlightPanel articles={articles} />
          <AfricaBriefPanel articles={articles} />
          <UpcomingEventsPanel events={events} />
          <FeaturedReportsPanel reports={reports} />
          <StayAheadPanel />
        </div>
      </Container>
    </section>
  );
}

export function MarketsFinanceSection() {
  const cryptoScreenerConfig = {
    defaultColumn: "overview",
    screener_type: "crypto_mkt",
    displayCurrency: "USD",
    colorTheme: "dark",
    isTransparent: false,
    locale: "en",
    width: "100%",
    height: 550,
  };
  const forexScreenerConfig = {
    market: "forex",
    showToolbar: true,
    defaultColumn: "overview",
    defaultScreen: "general",
    isTransparent: false,
    locale: "en",
    colorTheme: "dark",
    width: "100%",
    height: 550,
  };

  return (
    <section className="py-5">
      <Container>
        <SectionHeader title="Markets & Finance" kicker="Boardroom signals" href="/category/markets" />
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-4 md:grid-cols-3">
            {marketBriefs.map((brief) => (
              <article className="rounded-md border border-[#E5E7EB] bg-white p-4" key={brief.label}>
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                  {brief.label}
                </p>
                <h3 className="mt-3 text-base font-black leading-6 text-[#0B0B0B]">
                  {brief.headline}
                </h3>
                <div className="mt-5 border-t border-[#E5E7EB] pt-4">
                  <p className="text-3xl font-black tabular-nums text-[#0B0B0B]">
                    {brief.metric}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#6B7280]">{brief.note}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="rounded-md border border-[#E5E7EB] bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                  Watchlist
                </p>
                <h3 className="mt-1 text-lg font-black text-[#0B0B0B]">
                  Executive market monitor
                </h3>
              </div>
              <BriefcaseBusiness className="size-5 text-[#6B7280]" />
            </div>
            <div className="mt-4 divide-y divide-[#E5E7EB]">
              {marketData.slice(0, 6).map((item) => (
                <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-3" key={item.id}>
                  <div>
                    <p className="text-sm font-black text-[#0B0B0B]">{item.label}</p>
                    <p className="text-xs text-[#6B7280]">{item.group}</p>
                  </div>
                  <p className="text-sm font-black tabular-nums text-[#0B0B0B]">{item.value}</p>
                  <p
                    className={cn(
                      "text-sm font-black tabular-nums",
                      item.direction === "up" ? "text-[#16A34A]" : "text-[#DC2626]",
                    )}
                  >
                    {item.change}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          <TradingViewScreener
            title="Crypto Market Screener"
            description="Live digital-asset market breadth, price action, capitalization, and volume signals."
            config={cryptoScreenerConfig}
          />
          <TradingViewScreener
            title="Forex Market Screener"
            description="Major currency pairs and cross-market FX movement for treasury and macro desks."
            config={forexScreenerConfig}
          />
        </div>
      </Container>
    </section>
  );
}

export function PolicyRegulationSection() {
  return (
    <section className="py-5">
      <Container>
        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-md border border-[#E5E7EB] bg-[#0B0B0B] p-5 text-white">
            <ShieldCheck className="size-7 text-[#FF6B00]" />
            <p className="mt-5 text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
              Policy Watch
            </p>
            <h2 className="mt-3 text-3xl font-black leading-tight">
              Regulation is becoming a competitive advantage.
            </h2>
            <p className="mt-4 text-sm leading-6 text-neutral-300">
              Afritechbizhub tracks policy shifts that change how companies
              price, raise capital, store data, move money, and expand across
              borders.
            </p>
            <Button asChild className="mt-6" variant="signal">
              <Link href="/category/policy">Explore policy briefs</Link>
            </Button>
          </div>
          <div className="rounded-md border border-[#E5E7EB] bg-white p-4">
            <SectionHeader title="Regulation Briefing" kicker="Risk radar" />
            <div className="grid gap-3 sm:grid-cols-2">
              {policyBriefs.map((brief, index) => (
                <Link
                  href="/category/policy"
                  className="rounded-md border border-[#E5E7EB] p-4 transition hover:border-orange-200 hover:text-[#FF6B00]"
                  key={brief}
                >
                  <p className="text-xs font-black uppercase tracking-[0.12em] text-[#6B7280]">
                    Brief {index + 1}
                  </p>
                  <h3 className="mt-2 text-sm font-black leading-5 text-[#0B0B0B]">
                    {brief}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function OperatorAnalysisSection({ articles }: { articles: Article[] }) {
  const premium = articles.filter((article) => article.isPremium).slice(0, 3);

  return (
    <section className="py-5">
      <Container>
        <SectionHeader title="Operator Analysis" kicker="Founder and investor desk" href="/reports" />
        <div className="grid gap-5 lg:grid-cols-3">
          {operatorBriefs.map((brief) => (
            <article className="rounded-md border border-[#E5E7EB] bg-white p-5" key={brief.title}>
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                {brief.role}
              </p>
              <h3 className="mt-3 text-xl font-black leading-tight text-[#0B0B0B]">
                {brief.title}
              </h3>
              <p className="mt-4 text-sm leading-6 text-[#6B7280]">
                Practical intelligence for operators making pricing, hiring,
                market entry, sales, and capital allocation decisions.
              </p>
            </article>
          ))}
        </div>
        {premium.length > 0 ? (
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {premium.map((article) => (
              <Link
                href={`/articles/${article.slug}`}
                className="flex items-center justify-between gap-4 rounded-md border border-[#E5E7EB] bg-white p-4 text-sm font-black text-[#0B0B0B] hover:border-orange-200 hover:text-[#FF6B00]"
                key={article.id}
              >
                {article.title}
                <ChevronRight className="size-4 shrink-0" />
              </Link>
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  );
}

export function RegionalIntelligenceSection() {
  return (
    <section className="py-5">
      <Container>
        <SectionHeader title="Regional Intelligence" kicker="Market entry watch" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {africaBriefs.slice(0, 4).map((brief) => (
            <article className="rounded-md border border-[#E5E7EB] bg-white p-4" key={brief.id}>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-[#0B0B0B]">{brief.country}</h3>
                <Globe2 className="size-5 text-[#FF6B00]" />
              </div>
              <div className="mt-4 grid gap-3">
                {brief.headlines.slice(0, 3).map((headline) => (
                  <Link
                    href="/category/africa-brief"
                    className="border-t border-[#E5E7EB] pt-3 text-sm font-bold leading-5 text-[#0B0B0B] hover:text-[#FF6B00]"
                    key={headline}
                  >
                    {headline}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function LatestIntelligenceStream({ articles }: { articles: Article[] }) {
  return (
    <section className="py-5">
      <Container>
        <SectionHeader title="Latest Intelligence" kicker="More to read" />
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          {articles.slice(0, 10).map((article) => (
            <Link
              href={`/articles/${article.slug}`}
              className="grid gap-4 rounded-md border border-[#E5E7EB] bg-white p-4 transition hover:border-orange-200 sm:grid-cols-[150px_1fr]"
              key={article.id}
            >
              <div className="relative min-h-[120px] overflow-hidden rounded-md bg-neutral-100">
                {article.image ? (
                  <Image
                    src={article.image}
                    alt={article.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 150px, 100vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                  {article.category.name}
                </p>
                <h3 className="mt-2 text-lg font-black leading-tight text-[#0B0B0B]">
                  {article.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#6B7280]">
                  {article.excerpt}
                </p>
                <MetaLine date={article.publishedAt} readingTime={article.readingTime} />
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function DealroomSection() {
  return (
    <section className="py-5">
      <Container>
        <SectionHeader title="Dealroom" kicker="Capital moves" />
        <div className="grid gap-4 lg:grid-cols-4">
          {dealroomItems.map((item) => (
            <article className="rounded-md border border-[#E5E7EB] bg-white p-4" key={item.company}>
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                {item.signal}
              </p>
              <div className="mt-3 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-[#0B0B0B]">{item.company}</h3>
                  <p className="mt-1 text-sm text-[#6B7280]">{item.market}</p>
                </div>
                <p className="text-2xl font-black tabular-nums text-[#0B0B0B]">
                  {item.value}
                </p>
              </div>
              <p className="mt-4 border-t border-[#E5E7EB] pt-4 text-sm leading-6 text-[#6B7280]">
                {item.note}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function SectorDeepDivesSection() {
  return (
    <section className="py-5">
      <Container>
        <SectionHeader title="Sector Deep Dives" kicker="What to track next" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {sectorDeepDives.map((item) => {
            const Icon = item.icon;

            return (
              <article className="rounded-md border border-[#E5E7EB] bg-white p-5" key={item.sector}>
                <div className="flex items-center justify-between">
                  <Icon className="size-6 text-[#FF6B00]" />
                  <p className="text-3xl font-black tabular-nums text-[#0B0B0B]">
                    {item.metric}
                  </p>
                </div>
                <p className="mt-5 text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                  {item.sector}
                </p>
                <h3 className="mt-2 text-lg font-black leading-tight text-[#0B0B0B]">
                  {item.headline}
                </h3>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export function InfrastructureWatchSection() {
  return (
    <section className="py-5">
      <Container>
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-md border border-[#E5E7EB] bg-white p-5">
            <Database className="size-7 text-[#FF6B00]" />
            <p className="mt-5 text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
              Infrastructure Watch
            </p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-[#0B0B0B]">
              The rails behind Africa&apos;s enterprise technology cycle.
            </h2>
            <p className="mt-4 text-sm leading-6 text-[#6B7280]">
              Data centers, fiber routes, energy redundancy, identity systems,
              and payment rails are becoming the operating layer for every
              serious African technology company.
            </p>
          </div>
          <div className="rounded-md border border-[#E5E7EB] bg-white p-4">
            <SectionHeader title="Infrastructure Signals" kicker="Buildout monitor" />
            <div className="grid gap-3">
              {infrastructureWatch.map((item, index) => (
                <Link
                  href="/category/technology"
                  className="grid grid-cols-[36px_1fr] items-start gap-3 rounded-md border border-[#E5E7EB] p-3 text-sm font-bold leading-5 text-[#0B0B0B] hover:border-orange-200 hover:text-[#FF6B00]"
                  key={item}
                >
                  <span className="grid size-9 place-items-center rounded-sm bg-orange-50 text-xs font-black text-[#B54800]">
                    {index + 1}
                  </span>
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function TalentBoardSection() {
  return (
    <section className="py-5">
      <Container>
        <SectionHeader title="Talent Board" kicker="People moves" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {talentBoard.map((item) => (
            <article className="rounded-md border border-[#E5E7EB] bg-white p-4" key={item.role}>
              <Users className="size-5 text-[#FF6B00]" />
              <h3 className="mt-4 text-lg font-black leading-tight text-[#0B0B0B]">
                {item.role}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                <TagPill>{item.location}</TagPill>
                <TagPill>{item.type}</TagPill>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ExecutiveToolsSection() {
  return (
    <section className="py-5">
      <Container>
        <div className="rounded-md border border-[#E5E7EB] bg-[#0B0B0B] p-5 text-white sm:p-6">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                Executive Tools
              </p>
              <h2 className="mt-3 text-3xl font-black leading-tight">
                Downloadable frameworks for operators and investors.
              </h2>
              <p className="mt-4 text-sm leading-6 text-neutral-300">
                Practical templates for finance teams, market-entry leads,
                founders, and investment committees.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {executiveTools.map((item) => (
                <Link
                  href="/reports"
                  className="rounded-md border border-white/10 bg-white/5 p-4 text-sm font-bold leading-5 text-white transition hover:border-[#FF6B00]"
                  key={item}
                >
                  <FileText className="mb-3 size-5 text-[#FF6B00]" />
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function FundingTrackerSection() {
  return (
    <section className="py-8">
      <Container>
        <SectionHeader title="Startup Funding Tracker" kicker="Deal monitor" />
        <div className="overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
          <div className="hidden grid-cols-[1.1fr_0.8fr_0.7fr_0.8fr_0.7fr] border-b border-[#E5E7EB] bg-neutral-50 px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-[#6B7280] md:grid">
            <span>Company</span>
            <span>Country</span>
            <span>Amount</span>
            <span>Sector</span>
            <span>Date</span>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {fundingItems.map((round) => (
              <div
                className="grid gap-3 p-4 md:grid-cols-[1.1fr_0.8fr_0.7fr_0.8fr_0.7fr] md:items-center"
                key={round.id}
              >
                <div>
                  <p className="text-sm font-black text-[#0B0B0B]">{round.company}</p>
                  <p className="text-xs text-[#6B7280] md:hidden">{round.country}</p>
                </div>
                <p className="hidden text-sm text-[#6B7280] md:block">{round.country}</p>
                <p className="text-lg font-black tabular-nums text-[#0B0B0B] md:text-sm">
                  {round.amount}
                </p>
                <TagPill className="w-fit">{round.sector}</TagPill>
                <p className="text-sm text-[#6B7280]">{round.date}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export function TechnologySpotlightSection({ articles }: { articles: Article[] }) {
  const technologyArticles = articles.filter((article) => article.category.slug === "technology");
  const [feature] = technologyArticles;
  const links = articles.filter((article) => article.id !== feature?.id);
  if (!feature) return null;

  return (
    <section className="py-8">
      <Container>
        <SectionHeader title="Technology Spotlight" kicker="Digital economy" />
        <div className="grid overflow-hidden rounded-md border border-[#E5E7EB] bg-white lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative min-h-[320px] bg-neutral-100">
            {feature.image ? (
              <Image
                src={feature.image}
                alt={feature.imageAlt}
                fill
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-cover"
              />
            ) : null}
          </div>
          <div className="p-5 sm:p-6">
            <TagPill className="border-orange-200 text-[#B54800]">Technology</TagPill>
            <Link href={`/articles/${feature.slug}`}>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-[#0B0B0B]">
                {feature.title}
              </h2>
            </Link>
            <MetaLine date={feature.publishedAt} readingTime={feature.readingTime} />
            <div className="mt-6 divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
              {links.slice(0, 3).map((article) => (
                <Link
                  href={`/articles/${article.slug}`}
                  className="flex items-center justify-between gap-4 py-4 text-sm font-black text-[#0B0B0B] transition hover:text-[#FF6B00]"
                  key={article.id}
                >
                  {article.title}
                  <ChevronRight className="size-4 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function AfricaBriefSection() {
  const [active] = africaBriefs;

  return (
    <section className="py-8">
      <Container>
        <div className="rounded-md border border-[#E5E7EB] bg-white p-4 sm:p-5">
          <SectionHeader title="Africa Brief" kicker="Country watch" />
          <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
            {africaBriefs.map((brief) => (
              <button
                className={cn(
                  "min-w-max rounded-sm border border-[#E5E7EB] px-3 py-2 text-xs font-black uppercase tracking-[0.12em]",
                  brief.id === active.id
                    ? "border-[#FF6B00] bg-orange-50 text-[#B54800]"
                    : "text-[#6B7280]",
                )}
                key={brief.id}
                type="button"
              >
                {brief.country}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {active.headlines.map((headline) => (
              <Link
                href="/category/africa-brief"
                className="rounded-md border border-[#E5E7EB] p-4 text-sm font-black leading-5 text-[#0B0B0B] transition hover:border-orange-200 hover:text-[#FF6B00]"
                key={headline}
              >
                {headline}
              </Link>
            ))}
          </div>
          <Button asChild className="mt-5" variant="outline">
            <Link href="/category/africa-brief">View All Africa Briefs</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}

export function UpcomingEventsSection({ events }: { events: Event[] }) {
  return (
    <section className="py-8">
      <Container>
        <SectionHeader title="Upcoming Events" kicker="Calendar" href="/events" />
        <div className="grid gap-4 lg:grid-cols-4">
          {events.slice(0, 4).map((event) => (
            <Link
              href="/events"
              className="grid grid-cols-[64px_1fr] gap-4 rounded-md border border-[#E5E7EB] bg-white p-4 transition hover:border-orange-200"
              key={event.id}
            >
              <div className="grid h-16 place-items-center rounded-sm bg-orange-50 text-center">
                <span className="text-xs font-black uppercase text-[#B54800]">
                  {event.date.split(" ")[0]}
                </span>
                <span className="text-2xl font-black text-[#0B0B0B]">
                  {event.date.split(" ")[1]}
                </span>
              </div>
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#FF6B00]">
                  {event.type}
                </p>
                <h3 className="mt-1 text-sm font-black leading-5 text-[#0B0B0B]">
                  {event.title}
                </h3>
                <p className="mt-2 flex items-center gap-1 text-xs text-[#6B7280]">
                  <MapPin className="size-3.5" />
                  {event.location}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function FeaturedReportsSection({ reports }: { reports: Report[] }) {
  const homepageReports = [
    "African Fintech Outlook 2024",
    "Africa Startup Funding Report 2024",
    "Africa Digital Economy Report 2024",
  ];

  return (
    <section className="py-8">
      <Container>
        <SectionHeader title="Featured Reports" kicker="Research desk" href="/reports" />
        <div className="grid gap-5 md:grid-cols-3">
          {homepageReports.map((title, index) => {
            const report = reports[index % reports.length];
            return (
              <Link
                href="/reports"
                className="rounded-md border border-[#E5E7EB] bg-white p-4 transition hover:border-orange-200"
                key={title}
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-[#0B0B0B] p-5 text-white">
                  {report?.image ? (
                    <Image
                      src={report.image}
                      alt={report.imageAlt}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover opacity-35"
                    />
                  ) : null}
                  <div className="relative flex h-full flex-col justify-between">
                    <FileText className="size-7 text-[#FF6B00]" />
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                        Afritechbizhub Research
                      </p>
                      <h3 className="mt-3 text-2xl font-black leading-tight">
                        {title}
                      </h3>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-sm font-black text-[#0B0B0B]">{title}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-[#6B7280]">
                  {report?.pages ?? 32} pages
                </p>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export function StayAheadNewsletterSection() {
  return (
    <section id="newsletter" className="py-8">
      <Container>
        <div className="grid gap-6 overflow-hidden rounded-md border border-[#E5E7EB] bg-white p-5 sm:p-8 lg:grid-cols-[1fr_320px] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#FF6B00]">
              Newsletter
            </p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-[#0B0B0B]">
              Stay Ahead
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6B7280]">
              Get the African business, technology, market, startup, and policy
              intelligence executives read before the day moves.
            </p>
            <NewsletterSignup
              className="mt-6 flex max-w-xl flex-col gap-3 sm:flex-row"
              inputId="stay-ahead-email"
              source="homepage-stay-ahead"
            />
          </div>
          <div className="hidden justify-center lg:flex">
            <div className="relative h-[360px] w-[190px] rounded-[2rem] border-8 border-[#0B0B0B] bg-[#0B0B0B] p-3 shadow-xl">
              <div className="h-full rounded-[1.35rem] bg-white p-4">
                <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-neutral-300" />
                <Smartphone className="size-8 text-[#FF6B00]" />
                <p className="mt-6 text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                  Morning Brief
                </p>
                <p className="mt-3 text-xl font-black leading-tight text-[#0B0B0B]">
                  Africa&apos;s market signal in your pocket.
                </p>
                <div className="mt-6 space-y-2">
                  <div className="h-2 rounded bg-neutral-200" />
                  <div className="h-2 w-4/5 rounded bg-neutral-200" />
                  <div className="h-2 w-2/3 rounded bg-neutral-200" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
