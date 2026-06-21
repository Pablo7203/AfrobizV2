import { Linkedin, Mail, MapPin, Twitter } from "lucide-react";
import Link from "next/link";

import type { Category } from "@/types/content";

const exploreLinks = [
  { href: "/category/business", label: "Business" },
  { href: "/category/technology", label: "Technology" },
  { href: "/category/startups", label: "Startups" },
  { href: "/category/markets", label: "Markets" },
  { href: "/category/africa-brief", label: "Africa Brief" },
  { href: "/category/opinion", label: "Opinion" },
  { href: "/events", label: "Events" },
  { href: "/reports", label: "Reports" },
];

const resourceLinks = [
  { href: "/#newsletter", label: "Newsletters" },
  { href: "/reports", label: "Research" },
  { href: "/category/africa-brief", label: "Data Briefs" },
  { href: "/#newsletter", label: "Advertise" },
];
const companyLinks = [
  { href: "/", label: "About" },
  { href: "/#newsletter", label: "Careers" },
  { href: "/", label: "Editorial Policy" },
  { href: "/", label: "Privacy" },
];

const socialLinks = [
  { href: "https://x.com", label: "Follow Afritechbizhub on X", icon: Twitter },
  {
    href: "https://www.linkedin.com",
    label: "Follow Afritechbizhub on LinkedIn",
    icon: Linkedin,
  },
  { href: "mailto:newsroom@afritechbizhub.com", label: "Email Afritechbizhub", icon: Mail },
];

export function SiteFooter({}: { categories: Category[] }) {
  return (
    <footer className="mt-16 border-t border-[#E5E7EB] bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-sm bg-[#0B0B0B] text-sm font-black text-white">
              AT
            </span>
            <span>
              <span className="block text-lg font-black text-[#0B0B0B]">Afritechbizhub</span>
              <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#6B7280]">
                Africa&apos;s Business Intelligence Hub
              </span>
            </span>
          </Link>
          <p className="mt-4 max-w-md text-sm leading-6 text-[#6B7280]">
            Premium African business intelligence for leaders tracking
            technology, startups, markets, finance, policy, investment, reports,
            and events.
          </p>
          <div className="mt-5 flex gap-2">
            {socialLinks.map((item) => {
              const Icon = item.icon;

              return (
              <Link
                aria-label={item.label}
                className="grid size-9 place-items-center rounded-sm border border-[#E5E7EB] text-[#0B0B0B]"
                href={item.href}
                key={item.label}
                rel="noreferrer"
                target={item.href.startsWith("mailto:") ? undefined : "_blank"}
              >
                <Icon className="size-4" />
              </Link>
              );
            })}
          </div>
        </div>

        <FooterColumn title="Explore" links={exploreLinks} />
        <FooterColumn title="Resources" links={resourceLinks} />
        <FooterColumn title="Company" links={companyLinks} />

        <div>
          <p className="text-sm font-black uppercase tracking-[0.14em] text-[#0B0B0B]">
            Contact
          </p>
          <div className="mt-4 grid gap-3 text-sm text-[#6B7280]">
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-[#FF6B00]" />
              newsroom@afritechbizhub.com
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-[#FF6B00]" />
              Accra / Lagos / Nairobi
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-[#E5E7EB] px-4 py-5 text-center text-xs font-bold uppercase tracking-[0.12em] text-[#6B7280]">
        © 2026 Afritechbizhub. Built for African business intelligence.
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: Array<{ href: string; label: string }>;
}) {
  return (
    <div>
      <p className="text-sm font-black uppercase tracking-[0.14em] text-[#0B0B0B]">
        {title}
      </p>
      <div className="mt-4 grid gap-2 text-sm text-[#6B7280]">
        {links.map((item) => (
          <Link href={item.href} key={item.label} className="hover:text-[#FF6B00]">
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
