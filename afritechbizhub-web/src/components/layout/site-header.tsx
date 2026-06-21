import { Menu, Search } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { Category } from "@/types/content";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/category/business", label: "Business" },
  { href: "/category/technology", label: "Technology" },
  { href: "/category/startups", label: "Startups" },
  { href: "/category/markets", label: "Markets" },
  { href: "/category/africa-brief", label: "Africa Brief" },
  { href: "/category/opinion", label: "Opinion" },
  { href: "/events", label: "Events" },
  { href: "/reports", label: "Reports" },
  { href: "/#newsletter", label: "Newsletter" },
];

export function SiteHeader({}: { categories: Category[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur">
      <div className="border-b border-[#E5E7EB]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-sm bg-[#0B0B0B] text-sm font-black text-white">
              AT
            </span>
            <span className="leading-none">
              <span className="block text-base font-black tracking-tight">
                Afritechbizhub
              </span>
              <span className="hidden text-[10px] font-black uppercase tracking-[0.18em] text-[#6B7280] sm:block">
                Africa&apos;s Business Intelligence Hub
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="icon" aria-label="Search articles">
              <Link href="/search">
                <Search className="size-4" />
              </Link>
            </Button>
            <ThemeToggle />
            <Button asChild className="hidden sm:inline-flex" size="sm" variant="signal">
              <Link href="/#newsletter">Subscribe</Link>
            </Button>
            <details className="relative lg:hidden">
              <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-md hover:bg-neutral-100 [&::-webkit-details-marker]:hidden">
                <Menu className="size-5" />
                <span className="sr-only">Open menu</span>
              </summary>
              <div className="absolute right-0 top-12 w-72 rounded-md border border-[#E5E7EB] bg-white p-3 shadow-xl">
                <nav className="grid gap-1" aria-label="Mobile navigation">
                  {navLinks.map((item) => (
                    <Link
                      href={item.href}
                      className="rounded-sm px-3 py-2 text-sm font-bold text-[#0B0B0B] hover:bg-orange-50 hover:text-[#FF6B00]"
                      key={item.label}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </details>
          </div>
        </div>
      </div>

      <nav className="hidden h-11 items-center justify-center gap-7 px-4 text-xs font-black uppercase tracking-[0.13em] text-[#6B7280] lg:flex">
        {navLinks.map((item) => (
          <Link
            href={item.href}
            key={item.label}
            className="transition hover:text-[#FF6B00]"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
