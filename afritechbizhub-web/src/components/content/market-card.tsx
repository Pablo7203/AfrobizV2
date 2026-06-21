import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

export type MarketCardProps = {
  label: string;
  value: string;
  change: string;
  direction: "up" | "down";
  note?: string;
};

export function MarketCard({
  label,
  value,
  change,
  direction,
  note,
}: MarketCardProps) {
  const positive = direction === "up";
  const Icon = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="rounded-md border border-[#E5E7EB] bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#6B7280]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-black tabular-nums text-[#0B0B0B]">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs font-black tabular-nums",
            positive
              ? "bg-green-50 text-[#16A34A]"
              : "bg-red-50 text-[#DC2626]",
          )}
        >
          <Icon className="size-3.5" />
          {change}
        </span>
      </div>
      {note ? <p className="mt-3 text-xs leading-5 text-[#6B7280]">{note}</p> : null}
    </div>
  );
}
