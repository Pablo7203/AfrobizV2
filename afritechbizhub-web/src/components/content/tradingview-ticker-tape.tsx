"use client";

import { useEffect } from "react";
import { createElement } from "react";

const tradingViewTickerScript =
  "https://widgets.tradingview-widget.com/w/en/tv-ticker-tape.js";

const symbols =
  "FOREXCOM:SPXUSD,FOREXCOM:NSXUSD,FOREXCOM:DJI,FX:EURUSD,BITSTAMP:BTCUSD,BITSTAMP:ETHUSD,CMCMARKETS:GOLD";

export function TradingViewTickerTape() {
  useEffect(() => {
    if (document.querySelector(`script[src="${tradingViewTickerScript}"]`)) {
      return;
    }

    const script = document.createElement("script");
    script.type = "module";
    script.src = tradingViewTickerScript;
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return (
    <section
      aria-label="Live market ticker"
      className="border-b border-[#E5E7EB] bg-white"
    >
      <div className="mx-auto max-w-7xl px-0 sm:px-6 lg:px-8">
        {/*
          TradingView exposes this custom element from the module script above.
          React.createElement keeps TypeScript happy without adding global JSX types.
        */}
        {createElement("tv-ticker-tape", { symbols })}
      </div>
    </section>
  );
}
