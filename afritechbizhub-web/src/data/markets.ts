import type { MarketItem } from "@/types/content";

export const marketItems: MarketItem[] = [
  { id: "usd-ghs", group: "Currencies", label: "USD / GHS", value: "14.92", change: "+0.32%", direction: "up" },
  { id: "usd-ngn", group: "Currencies", label: "USD / NGN", value: "1,480.50", change: "-0.61%", direction: "down" },
  { id: "kes-usd", group: "Currencies", label: "KES / USD", value: "0.0077", change: "+0.12%", direction: "up" },
  { id: "zar-usd", group: "Currencies", label: "ZAR / USD", value: "0.054", change: "-0.18%", direction: "down" },
  { id: "egp-usd", group: "Currencies", label: "EGP / USD", value: "0.021", change: "+0.09%", direction: "up" },
  { id: "ngx-asi", group: "Indices", label: "NGX ASI", value: "99,842.12", change: "+0.70%", direction: "up" },
  { id: "jse-top-40", group: "Indices", label: "JSE Top 40", value: "73,418.05", change: "+0.40%", direction: "up" },
  { id: "brent", group: "Commodities", label: "Brent", value: "$82.14", change: "+1.10%", direction: "up" },
  { id: "cocoa", group: "Commodities", label: "Cocoa", value: "$9,240", change: "-0.24%", direction: "down" },
  { id: "ghana-10y", group: "Bonds", label: "Ghana 10Y", value: "24.8%", change: "-0.12%", direction: "down" },
];
