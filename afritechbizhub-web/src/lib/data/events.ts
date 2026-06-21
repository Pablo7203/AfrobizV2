import { events } from "@/data/content";
import type { Event } from "@/types/content";

export async function getEvents(limit = 3): Promise<Event[]> {
  const sorted = [...events].sort(
    (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
  );

  return limit === -1 ? sorted : sorted.slice(0, limit);
}
