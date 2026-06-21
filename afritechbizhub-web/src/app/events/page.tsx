import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Radio,
  SlidersHorizontal,
  Users,
} from "lucide-react";

import { EventCard } from "@/components/content/event-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { getUpcomingEvents } from "@/lib/directus/events";

// Events are less volatile than breaking news, so a ten-minute cache is enough.
// New events still appear quickly after publishing in Directus.
export const revalidate = 600;

export const metadata: Metadata = {
  title: "Events",
  description:
    "Afritechbizhub executive events, briefings, summits, and forums for African business and technology leaders.",
  alternates: {
    canonical: "/events",
  },
  openGraph: {
    title: "Afritechbizhub Events",
    description:
      "Executive events, briefings, summits, and forums for African business and technology leaders.",
    url: `${siteConfig.url}/events`,
    type: "website",
  },
};

export default async function EventsPage() {
  const events = await getUpcomingEvents(24);
  const [featuredEvent, ...upcomingEvents] = events;
  const eventTypes = Array.from(new Set(events.map((event) => event.type)));
  const markets = Array.from(
    new Set(
      events
        .map((event) => event.location.split(",").at(-1)?.trim())
        .filter((market): market is string => Boolean(market)),
    ),
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Afritechbizhub Events",
    url: `${siteConfig.url}/events`,
    description: metadata.description,
  };

  return (
    <main className="py-10 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Container>
        <header className="grid gap-8 border-b border-[#E5E7EB] pb-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div className="max-w-3xl">
            <Badge className="border-[#0B0B0B] bg-[#0B0B0B] text-white">
              Events
            </Badge>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-[#0B0B0B] sm:text-6xl">
              Executive rooms for Africa&apos;s next growth cycle.
            </h1>
            <p className="mt-4 text-lg leading-8 text-[#6B7280]">
              Curated summits, analyst briefings, and forums for leaders
              tracking African technology, finance, policy, markets, and
              investment.
            </p>
          </div>
          <aside className="rounded-md border border-[#E5E7EB] bg-white p-5">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
              2026 Calendar
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-sm border border-[#E5E7EB] p-3">
                <p className="text-2xl font-black">{events.length}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                  Events
                </p>
              </div>
              <div className="rounded-sm border border-[#E5E7EB] p-3">
                <p className="text-2xl font-black">{markets.length}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                  Markets
                </p>
              </div>
              <div className="rounded-sm border border-[#E5E7EB] p-3">
                <p className="text-2xl font-black">{eventTypes.length}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                  Formats
                </p>
              </div>
            </div>
          </aside>
        </header>

        {featuredEvent ? (
          <section className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-md border border-[#E5E7EB] bg-white p-6">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="border-orange-200 bg-orange-50 text-[#B54800]">
                  Featured Event
                </Badge>
                <span className="text-sm font-bold text-[#6B7280]">
                  {featuredEvent.date}
                </span>
              </div>
              <h2 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-tight text-[#0B0B0B] sm:text-5xl">
                {featuredEvent.title}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#4B5563]">
                {featuredEvent.summary}
              </p>
              <div className="mt-6 grid gap-3 text-sm text-[#4B5563] sm:grid-cols-3">
                <p className="flex items-center gap-2">
                  <CalendarDays className="size-4 text-[#FF6B00]" />
                  {new Date(featuredEvent.startAt).toLocaleDateString("en", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="size-4 text-[#FF6B00]" />
                  {featuredEvent.location}
                </p>
                <p className="flex items-center gap-2">
                  <Users className="size-4 text-[#FF6B00]" />
                  {featuredEvent.audience}
                </p>
              </div>
              <Button asChild className="mt-7" variant="signal">
                <Link href="#events-calendar">
                  View Calendar <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>

            <aside className="rounded-md border border-[#E5E7EB] bg-[#0B0B0B] p-6 text-white">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
                <Radio className="size-4" />
                Programming Tracks
              </div>
              <div className="mt-5 grid gap-4">
                {[
                  "Capital formation and investor intelligence",
                  "AI, cloud, and enterprise technology adoption",
                  "Payments, compliance, and financial infrastructure",
                  "Policy, digital public infrastructure, and market access",
                ].map((track) => (
                  <div className="border-t border-white/15 pt-4" key={track}>
                    <p className="text-sm font-bold leading-6">{track}</p>
                  </div>
                ))}
              </div>
            </aside>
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
                Filter events by country and category.
              </h2>
            </div>
            <Button variant="outline">Upcoming First</Button>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.12em] text-[#6B7280]">
                Country
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {markets.map((market) => (
                  <span
                    className="rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm font-bold text-[#0B0B0B]"
                    key={market}
                  >
                    {market}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.12em] text-[#6B7280]">
                Category
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {eventTypes.map((type) => (
                  <span
                    className="rounded-sm border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-bold text-[#B54800]"
                    key={type}
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10" id="events-calendar">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
            <div className="flex items-center gap-2">
              <span className="h-5 w-1 bg-[#FF6B00]" />
              <h2 className="text-lg font-black uppercase tracking-[0.08em] text-[#0B0B0B]">
                Upcoming Events
              </h2>
            </div>
            <span className="text-sm font-bold text-[#6B7280]">
              Registration links ready
            </span>
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => <EventCard event={event} key={event.id} />)
            ) : (
              <div className="rounded-md border border-[#E5E7EB] bg-white p-6 lg:col-span-3">
                <h3 className="text-xl font-black text-[#0B0B0B]">
                  No upcoming events yet.
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6B7280]">
                  Published events from Directus will appear here when they are
                  scheduled.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="mt-10 grid gap-5 rounded-md border border-[#E5E7EB] bg-orange-50 p-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#B54800]">
              Partner With Afritechbizhub
            </p>
            <h2 className="mt-3 text-2xl font-black text-[#0B0B0B]">
              Host an intelligence briefing for your market or sector.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#4B5563]">
              Event partnership pages, registrations, speaker profiles, and
              sponsor modules can plug into this structure when the backend is
              introduced.
            </p>
          </div>
          <Button asChild variant="signal">
            <Link href="/#newsletter">Start With Newsletter</Link>
          </Button>
        </section>
      </Container>
    </main>
  );
}
