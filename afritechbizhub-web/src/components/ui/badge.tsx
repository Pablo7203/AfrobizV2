import * as React from "react";

import { cn } from "@/lib/utils";

export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-[#6B7280]",
        className,
      )}
      {...props}
    />
  );
}
