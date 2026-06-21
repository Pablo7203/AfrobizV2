import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Event } from "@/types/content";

export function EventCard({ event }: { event: Event }) {
  return (
    <Card id={`register-${event.slug}`}>
      <CardContent className="p-5">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-[#FF6B00]">
          <CalendarDays className="size-4" />
          {event.date}
        </div>
        <h2 className="mt-4 text-2xl font-black leading-tight text-[#0B0B0B]">
          {event.title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#6B7280]">{event.summary}</p>
        <div className="mt-5 grid gap-3 border-t border-[#E5E7EB] pt-5 text-sm text-[#6B7280]">
          <p className="flex items-center gap-2">
            <MapPin className="size-4 text-[#FF6B00]" />
            {event.location}
          </p>
          <p className="flex items-center gap-2">
            <Users className="size-4 text-[#FF6B00]" />
            {event.audience}
          </p>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Badge className="border-orange-200 text-[#B54800]">{event.type}</Badge>
          <Button asChild size="sm" variant="signal">
            <Link href={`/events#register-${event.slug}`}>
              Register <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
