import * as React from "react";

import { cn } from "@/lib/utils";

export function TagPill({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-bold text-[#0B0B0B]",
        className,
      )}
      {...props}
    />
  );
}
