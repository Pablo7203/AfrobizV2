import { fundingRounds } from "@/data/funding";
import { marketItems } from "@/data/markets";
import type { FundingItem, MarketItem } from "@/types/content";

export const marketData: MarketItem[] = marketItems;
export const fundingItems: FundingItem[] = fundingRounds;

export async function getMarketData(): Promise<MarketItem[]> {
  return [...marketItems];
}

export async function getFundingItems(): Promise<FundingItem[]> {
  return [...fundingRounds];
}
