import { ArrowLeft, ArrowRight, Zap } from "lucide-react";
import Link from "next/link";

import { breakingHeadlines } from "@/lib/data/briefs";

export function BreakingNewsBar() {
  if (breakingHeadlines.length === 0) {
    return null;
  }

  return (
    <div className="border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-hidden px-4 py-2 text-xs sm:px-6 lg:px-8">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-orange-50 px-2 py-1 font-black uppercase tracking-[0.14em] text-[#B54800]">
          <Zap className="size-3.5" />
          Breaking
        </span>
        <div className="flex min-w-0 flex-1 gap-6 overflow-hidden whitespace-nowrap [scrollbar-width:none]">
          {breakingHeadlines.map((item) => (
            <Link
              href={item.href}
              key={item.id}
              className="inline-flex items-center gap-2 text-[#0B0B0B] transition hover:text-[#FF6B00]"
            >
              {item.title}
              <span className="text-[#6B7280]">{item.time}</span>
            </Link>
          ))}
        </div>
        <div className="hidden shrink-0 items-center gap-1 lg:flex">
          <button
            className="grid size-8 place-items-center rounded-sm border border-[#E5E7EB]"
            aria-label="Previous breaking headline"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            className="grid size-8 place-items-center rounded-sm border border-[#E5E7EB]"
            aria-label="Next breaking headline"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
