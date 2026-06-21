import Link from "next/link";

export function SectionHeader({
  title,
  href,
  id,
  kicker,
}: {
  title: string;
  href?: string;
  id?: string;
  kicker?: string;
}) {
  const headingId = id ?? `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-heading`;

  return (
    <div className="mb-5 flex items-end justify-between border-b border-[#E5E7EB] pb-3">
      <div>
        {kicker ? (
          <p className="mb-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
            {kicker}
          </p>
        ) : null}
        <h2 id={headingId} className="text-xl font-black tracking-tight text-[#0B0B0B] sm:text-2xl">
          {title}
        </h2>
      </div>
      {href ? (
        <Link
          href={href}
          className="text-xs font-black uppercase tracking-[0.14em] text-[#6B7280] transition hover:text-[#FF6B00]"
        >
          View all
        </Link>
      ) : null}
    </div>
  );
}

export const SectionHeading = SectionHeader;
