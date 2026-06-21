import Link from "next/link";

import { cn } from "@/lib/utils";

export type TickerItem = {
  label: string;
  value?: string;
  change?: string;
  direction?: "up" | "down";
  href?: string;
};

export function Ticker({ items }: { items: TickerItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="border-y border-[#E5E7EB] bg-white">
      <div className="mx-auto flex max-w-7xl overflow-x-auto whitespace-nowrap px-4 text-xs [scrollbar-width:none] sm:px-6 lg:px-8">
        {items.map((item) => {
          const content = (
            <>
              <span className="font-black uppercase tracking-[0.12em] text-[#0B0B0B]">
                {item.label}
              </span>
              {item.value ? (
                <span className="font-bold tabular-nums text-[#6B7280]">
                  {item.value}
                </span>
              ) : null}
              {item.change ? (
                <span
                  className={cn(
                    "font-black tabular-nums",
                    item.direction === "down" ? "text-[#DC2626]" : "text-[#16A34A]",
                  )}
                >
                  {item.change}
                </span>
              ) : null}
            </>
          );

          return item.href ? (
            <Link
              href={item.href}
              key={item.label}
              className="flex min-w-max items-center gap-2 border-r border-[#E5E7EB] px-4 py-2 transition hover:bg-neutral-50"
            >
              {content}
            </Link>
          ) : (
            <div
              key={item.label}
              className="flex min-w-max items-center gap-2 border-r border-[#E5E7EB] px-4 py-2"
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
