import Link from "next/link";

import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-md border border-neutral-200 bg-white p-8">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[#FF6B00]">
          Frontend Ready
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-neutral-950">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
          {description}
        </p>
        <Button asChild className="mt-5" variant="outline">
          <Link href="/reports">View reports</Link>
        </Button>
      </div>
    </div>
  );
}
