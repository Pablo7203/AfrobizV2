import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FileText,
  LockKeyhole,
  SlidersHorizontal,
} from "lucide-react";

import { ReportCard } from "@/components/content/report-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/utils";
import { getReports } from "@/lib/directus/reports";

// Reports are durable research assets; ten-minute revalidation keeps launches
// visible quickly while avoiding unnecessary CMS traffic.
export const revalidate = 600;

export const metadata: Metadata = {
  title: "Reports",
  description:
    "Premium Afritechbizhub research reports on African markets, technology, startups, finance, investment, and policy.",
  alternates: {
    canonical: "/reports",
  },
  openGraph: {
    title: "Afritechbizhub Reports",
    description:
      "Premium research reports on African markets, technology, startups, finance, investment, and policy.",
    url: `${siteConfig.url}/reports`,
    type: "website",
  },
};

export default async function ReportsPage() {
  const reports = await getReports();
  const [featuredReport] = reports;
  const categories = Array.from(new Set(reports.map((report) => report.category)));
  const years = Array.from(
    new Set(reports.map((report) => new Date(report.publishedAt).getFullYear())),
  );
  const countryFilters = ["Africa-wide", "Nigeria", "Ghana", "Kenya", "South Africa"];
  const premiumCount = reports.filter((report) => report.isPremium).length;
  const totalPages = reports.reduce((sum, report) => sum + report.pages, 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Afritechbizhub Reports",
    url: `${siteConfig.url}/reports`,
    description: metadata.description,
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="grid gap-6 border-b border-[#E5E7EB] pb-8 lg:grid-cols-[1fr_360px] lg:items-end">
        <div className="max-w-3xl">
          <Badge className="border-[#0B0B0B] bg-[#0B0B0B] text-white">
            Research
          </Badge>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-[#0B0B0B] sm:text-6xl">
            Reports for African business intelligence.
          </h1>
          <p className="mt-4 text-lg leading-8 text-[#6B7280]">
            Premium research products for African market, technology, startup,
            finance, investment, and policy intelligence.
          </p>
        </div>
        <aside className="rounded-md border border-neutral-200 bg-white p-5">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
            Coverage Model
          </p>
          <p className="mt-3 text-sm leading-6 text-[#6B7280]">
            Reports are now powered by Directus. Premium access, checkout, and
            entitlement rules can attach later without changing the page shape.
          </p>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-sm border border-[#E5E7EB] p-3">
              <p className="text-xl font-black">{reports.length}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                Reports
              </p>
            </div>
            <div className="rounded-sm border border-[#E5E7EB] p-3">
              <p className="text-xl font-black">{premiumCount}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                Premium
              </p>
            </div>
            <div className="rounded-sm border border-[#E5E7EB] p-3">
              <p className="text-xl font-black">{totalPages}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                Pages
              </p>
            </div>
          </div>
        </aside>
      </header>

      {featuredReport ? (
        <section className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="overflow-hidden rounded-md border border-[#E5E7EB] bg-[#0B0B0B]">
            {featuredReport.image ? (
              <Image
                src={featuredReport.image}
                alt={featuredReport.imageAlt}
                width={1200}
                height={760}
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="aspect-[16/10] w-full object-cover opacity-85"
              />
            ) : null}
            <div className="p-6 text-white">
              <Badge className="border-orange-200 bg-orange-50 text-[#B54800]">
                Featured Report
              </Badge>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                {featuredReport.title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/75">
                {featuredReport.excerpt}
              </p>
            </div>
          </div>

          <div className="grid gap-5">
            <div className="rounded-md border border-[#E5E7EB] bg-white p-6">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                Report Snapshot
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-sm border border-[#E5E7EB] p-4">
                  <FileText className="size-5 text-[#FF6B00]" />
                  <p className="mt-3 text-2xl font-black">{featuredReport.pages}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                    Pages
                  </p>
                </div>
                <div className="rounded-sm border border-[#E5E7EB] p-4">
                  <BarChart3 className="size-5 text-[#16A34A]" />
                  <p className="mt-3 text-2xl font-black">{featuredReport.category}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                    Sector
                  </p>
                </div>
                <div className="rounded-sm border border-[#E5E7EB] p-4">
                  <LockKeyhole className="size-5 text-[#FF6B00]" />
                  <p className="mt-3 text-2xl font-black">
                    {featuredReport.isPremium ? "Premium" : "Open"}
                  </p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                    Access
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-6 text-[#6B7280]">
                Published {formatDate(featuredReport.publishedAt)} for teams
                tracking capital allocation, infrastructure readiness, and
                technology adoption across African markets.
              </p>
              <Button asChild className="mt-6" variant="signal">
                <Link href="/#newsletter">
                  Request Access <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>

            <div className="rounded-md border border-[#E5E7EB] bg-orange-50 p-6">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-[#B54800]">
                <BookOpen className="size-4" />
                Research Desk
              </div>
              <div className="mt-4 grid gap-3 text-sm font-bold text-[#0B0B0B] sm:grid-cols-2">
                {[
                  "Market maps and company watchlists",
                  "Funding, policy, and infrastructure signals",
                  "Operator interviews and board-ready summaries",
                  "Investor briefing notes for priority sectors",
                ].map((item) => (
                  <p className="border-t border-orange-200 pt-3" key={item}>
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mt-10 rounded-md border border-[#E5E7EB] bg-white p-5">
        <div className="flex flex-col gap-4 border-b border-[#E5E7EB] pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
              <SlidersHorizontal className="size-4" />
              Filter Placeholder
            </div>
            <h2 className="mt-2 text-2xl font-black text-[#0B0B0B]">
              Filter reports by industry, country, and year.
            </h2>
          </div>
          <Button variant="outline">Newest Reports</Button>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.12em] text-[#6B7280]">
              Industry
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((category) => (
                <span
                  className="rounded-sm border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-bold text-[#B54800]"
                  key={category}
                >
                  {category}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.12em] text-[#6B7280]">
              Country
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {countryFilters.map((country) => (
                <span
                  className="rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm font-bold text-[#0B0B0B]"
                  key={country}
                >
                  {country}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.12em] text-[#6B7280]">
              Year
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {years.map((year) => (
                <span
                  className="rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm font-bold text-[#0B0B0B]"
                  key={year}
                >
                  {year}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10 rounded-md border border-[#E5E7EB] bg-white p-5">
        <div className="flex flex-col gap-3 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
              Research Categories
            </p>
            <h2 className="mt-2 text-2xl font-black text-[#0B0B0B]">
              Coverage organized for fast executive scanning.
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/#newsletter">Get Briefings</Link>
          </Button>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const count = reports.filter((report) => report.category === category).length;

            return (
              <div className="rounded-sm border border-[#E5E7EB] p-4" key={category}>
                <p className="text-lg font-black text-[#0B0B0B]">{category}</p>
                <p className="mt-1 text-sm text-[#6B7280]">
                  {count} {count === 1 ? "report" : "reports"} available
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="featured-reports-heading">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
          <div className="flex items-center gap-2">
            <span className="h-5 w-1 bg-[#FF6B00]" />
            <h2
              className="text-lg font-black uppercase tracking-[0.08em] text-[#0B0B0B]"
              id="featured-reports-heading"
            >
              Featured Reports
            </h2>
          </div>
          <span className="text-sm font-bold text-[#6B7280]">
            Directus research library
          </span>
        </div>
        {reports.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <ReportCard report={report} key={report.id} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-md border border-[#E5E7EB] bg-white p-6">
            <h3 className="text-xl font-black text-[#0B0B0B]">
              No reports published yet.
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#6B7280]">
              Published Directus reports will appear here once the research desk
              releases them.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
