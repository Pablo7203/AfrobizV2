"use client";

import { useEffect, useRef } from "react";

type TradingViewScreenerProps = {
  title: string;
  description: string;
  config: Record<string, string | number | boolean>;
};

const screenerScript =
  "https://s3.tradingview.com/external-embedding/embed-widget-screener.js";

export function TradingViewScreener({
  title,
  description,
  config,
}: TradingViewScreenerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = screenerScript;
    script.async = true;
    script.text = JSON.stringify(config);

    container.appendChild(widget);
    container.appendChild(script);
  }, [config]);

  return (
    <article className="overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
      <div className="border-b border-[#E5E7EB] p-4">
        <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#FF6B00]">
          TradingView Screener
        </p>
        <h3 className="mt-2 text-xl font-black text-[#0B0B0B]">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-[#6B7280]">{description}</p>
      </div>
      <div ref={containerRef} className="tradingview-widget-container min-h-[550px]" />
    </article>
  );
}
