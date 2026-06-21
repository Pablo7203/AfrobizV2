import { NewsletterSignup } from "@/components/content/newsletter-signup";

export function NewsletterCard({
  title = "African business intelligence before the market opens.",
  description = "A concise editorial briefing on technology, finance, markets, capital, and policy.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="grid gap-6 rounded-md border border-[#0B0B0B] bg-[#0B0B0B] p-6 text-white sm:p-8 lg:grid-cols-[1fr_420px] lg:items-center">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[#FF6B00]">
          Daily Briefing
        </p>
        <h2 className="mt-3 text-3xl font-black tracking-tight">{title}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-300">
          {description}
        </p>
      </div>
      <NewsletterSignup
        className="flex flex-col gap-3 sm:flex-row"
        inputClassName="border-neutral-700 bg-neutral-900 text-white placeholder:text-neutral-500"
        inputId="newsletter-email"
        source="article-newsletter-card"
      />
    </div>
  );
}
