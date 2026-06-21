import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TagPill } from "@/components/content/tag-pill";
import { formatDate } from "@/lib/utils";
import type { Report } from "@/types/content";

export function ReportCard({ report }: { report: Report }) {
  return (
    <Card className="overflow-hidden" id={`view-${report.slug}`}>
      {report.image ? (
        <Image
          src={report.image}
          alt={report.imageAlt}
          width={900}
          height={520}
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="aspect-[16/9] w-full object-cover"
        />
      ) : null}
      <CardContent className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <TagPill>{report.category}</TagPill>
          {report.isPremium ? (
            <TagPill className="border-orange-200 bg-orange-50 text-[#B54800]">
              Premium
            </TagPill>
          ) : null}
        </div>
        <h2 className="mt-4 text-xl font-black leading-tight tracking-tight text-[#0B0B0B]">
          {report.title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#6B7280]">
          {report.excerpt}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs font-black uppercase tracking-[0.12em] text-[#6B7280]">
          <span>{formatDate(report.publishedAt)}</span>
          <span className="inline-flex items-center gap-2">
            <FileText className="size-4" />
            {report.pages} pages
          </span>
        </div>
        <Button asChild className="mt-5 w-full" variant={report.isPremium ? "signal" : "outline"}>
          <Link href={`/reports#view-${report.slug}`}>
            {report.isPremium ? "Request Access" : "View Report"}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
