import { reports } from "@/data/content";
import type { Report } from "@/types/content";

export async function getReports(): Promise<Report[]> {
  return [...reports].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}
