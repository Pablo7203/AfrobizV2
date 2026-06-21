import type { Metadata } from "next";

import {
  HeroEditorialSection,
  HomepageDashboardGrid,
  DealroomSection,
  ExecutiveToolsSection,
  InfrastructureWatchSection,
  LatestIntelligenceStream,
  MarketsFinanceSection,
  OperatorAnalysisSection,
  PolicyRegulationSection,
  RegionalIntelligenceSection,
  SectorDeepDivesSection,
  TalentBoardSection,
  TopStoriesSection,
} from "@/components/home/homepage-sections";
import { TradingViewTickerTape } from "@/components/content/tradingview-ticker-tape";
import { siteConfig } from "@/config/site";
import { getHomepageData } from "@/lib/directus/homepage";
import type { Article } from "@/types/content";

// Homepage carries fast-moving market, funding, and breaking-news modules.
// Revalidate every minute so editors can update the front page without a full redeploy.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "African Business Intelligence & Technology News",
  description:
    "Afritechbizhub is Africa's business intelligence hub for technology, startups, markets, finance, investment, policy, events, and reports.",
  alternates: {
    canonical: "/",
  },
};

function uniqueArticles(articles: Array<Article | null>) {
  const seen = new Set<string>();

  return articles.filter((article): article is Article => {
    if (!article || seen.has(article.id)) return false;
    seen.add(article.id);
    return true;
  });
}

export default async function Home() {
  const homepage = await getHomepageData();
  const articles = uniqueArticles([
    homepage.heroArticle,
    ...homepage.secondaryHeroStories,
    ...homepage.topStories,
    ...homepage.technologySpotlight,
    ...homepage.africaBrief,
  ]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TradingViewTickerTape />
      <HeroEditorialSection articles={articles} marketItems={homepage.marketItems} />
      <TopStoriesSection articles={homepage.topStories} />
      <HomepageDashboardGrid
        articles={articles}
        events={homepage.upcomingEvents}
        reports={homepage.featuredReports}
        funding={homepage.fundingItems}
      />
      <MarketsFinanceSection />
      <PolicyRegulationSection />
      <OperatorAnalysisSection articles={articles} />
      <RegionalIntelligenceSection />
      <LatestIntelligenceStream articles={articles} />
      <DealroomSection />
      <SectorDeepDivesSection />
      <InfrastructureWatchSection />
      <TalentBoardSection />
      <ExecutiveToolsSection />
    </>
  );
}
