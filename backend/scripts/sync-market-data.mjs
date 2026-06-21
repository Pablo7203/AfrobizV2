import { existsSync, readFileSync } from "node:fs";

function loadLocalEnv() {
  if (!existsSync(".env")) return {};

  return Object.fromEntries(
    readFileSync(".env", "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index), line.slice(index + 1)];
      }),
  );
}

const env = { ...loadLocalEnv(), ...process.env };
const directusUrl = (env.PUBLIC_URL || "http://localhost:8055").replace(/\/$/, "");
const alphaKey = env.ALPHA_VANTAGE_API_KEY;
const requestDelayMs = Number(env.MARKET_SYNC_DELAY_MS ?? 1400);

const alphaSymbols = {
  "USD/GHS": { type: "fx", from: "USD", to: "GHS" },
  "USD/NGN": { type: "fx", from: "USD", to: "NGN" },
  "KES/USD": { type: "fx", from: "KES", to: "USD" },
  "ZAR/USD": { type: "fx", from: "ZAR", to: "USD" },
  "EGP/USD": { type: "fx", from: "EGP", to: "USD" },
  "XAU/USD": {
    type: "commodity",
    function: "GOLD_SILVER_HISTORY",
    symbol: "XAU",
    interval: "daily",
  },
  BRENT: { type: "commodity", function: "BRENT", interval: "daily" },
};

function formatDecimal(value, places = 4) {
  if (!Number.isFinite(value)) return null;
  return Number(value.toFixed(places));
}

function calculateChange(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) {
    return {
      change_value: 0,
      change_percent: 0,
      trend: "flat",
    };
  }

  const changeValue = current - previous;
  const changePercent = (changeValue / previous) * 100;

  return {
    change_value: formatDecimal(changeValue, 4),
    change_percent: formatDecimal(changePercent, 4),
    trend: changeValue > 0 ? "up" : changeValue < 0 ? "down" : "flat",
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRateLimitMessage(data) {
  const message = data.Note || data.Information || "";
  return /rate limit|requests|premium|sparingly/i.test(message);
}

function sanitizeErrorMessage(message) {
  return String(message).replace(alphaKey, "[redacted]");
}

async function alphaFetch(params, attempt = 1) {
  if (!alphaKey) throw new Error("ALPHA_VANTAGE_API_KEY is not configured.");

  const url = new URL("https://www.alphavantage.co/query");
  Object.entries({ ...params, apikey: alphaKey }).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });

  const response = await fetch(url);
  const data = await response.json();

  if (isRateLimitMessage(data) && attempt === 1) {
    await sleep(Math.max(requestDelayMs * 2, 2500));
    return alphaFetch(params, attempt + 1);
  }

  if (data.Note || data.Information) {
    throw new Error(sanitizeErrorMessage(data.Note || data.Information));
  }

  if (data["Error Message"]) {
    throw new Error(sanitizeErrorMessage(data["Error Message"]));
  }

  return data;
}

async function fetchFxDaily({ from, to }) {
  const data = await alphaFetch({
    function: "FX_DAILY",
    from_symbol: from,
    to_symbol: to,
    outputsize: "compact",
  });
  const series = data["Time Series FX (Daily)"];

  if (!series) {
    throw new Error(`No FX_DAILY series returned for ${from}/${to}.`);
  }

  const dates = Object.keys(series).sort().reverse();
  const latest = Number(series[dates[0]]?.["4. close"]);
  const previous = Number(series[dates[1]]?.["4. close"]);

  return {
    current_value: formatDecimal(latest, latest < 1 ? 6 : 4),
    ...calculateChange(latest, previous),
  };
}

async function fetchFxRealtime({ from, to }, previousValue) {
  const data = await alphaFetch({
    function: "CURRENCY_EXCHANGE_RATE",
    from_currency: from,
    to_currency: to,
  });
  const exchangeRate = data["Realtime Currency Exchange Rate"];
  const latest = Number(exchangeRate?.["5. Exchange Rate"]);
  const previous = Number(previousValue);

  if (!Number.isFinite(latest)) {
    throw new Error(`No realtime exchange rate returned for ${from}/${to}.`);
  }

  return {
    current_value: formatDecimal(latest, latest < 1 ? 6 : 4),
    ...calculateChange(latest, previous),
  };
}

async function fetchCommodityDaily(source) {
  const params = {
    function: source.function,
    ...(source.interval ? { interval: source.interval } : {}),
    ...(source.symbol ? { symbol: source.symbol } : {}),
  };
  const data = await alphaFetch(params);

  if (!Array.isArray(data.data) || data.data.length < 1) {
    throw new Error(`No commodity data returned for ${source.function}.`);
  }

  const latest = Number(data.data[0].value ?? data.data[0].price);
  const previous = Number(
    data.data[1]?.value ?? data.data[1]?.price ?? data.data[0].value ?? data.data[0].price,
  );

  if (!Number.isFinite(latest)) {
    throw new Error(`No numeric commodity value returned for ${source.function}.`);
  }

  return {
    current_value: formatDecimal(latest, 4),
    ...calculateChange(latest, previous),
  };
}

async function directusRequest(path, options = {}) {
  const response = await fetch(`${directusUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.errors?.map((error) => error.message).join("; ") || text;
    throw new Error(`${options.method || "GET"} ${path} failed: ${response.status} ${message}`);
  }

  return data;
}

async function login() {
  const data = await directusRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
    }),
  });

  return data.data.access_token;
}

async function syncItem(token, item) {
  const source = alphaSymbols[item.symbol];
  if (!source) {
    return {
      symbol: item.symbol,
      status: "skipped",
      reason: "No Alpha Vantage mapping configured.",
    };
  }

  const quote =
    source.type === "commodity"
      ? await fetchCommodityDaily(source)
      : source.type === "fx_realtime"
        ? await fetchFxRealtime(source, item.current_value)
      : await fetchFxDaily(source);

  await directusRequest(`/items/market_items/${item.id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(quote),
  });

  return {
    symbol: item.symbol,
    status: "updated",
    ...quote,
  };
}

async function main() {
  const token = await login();
  const data = await directusRequest(
    "/items/market_items?fields=id,symbol,name,current_value&sort=display_order&limit=100",
    { token },
  );
  const results = [];

  for (const item of data.data) {
    try {
      results.push(await syncItem(token, item));
    } catch (error) {
      results.push({
        symbol: item.symbol,
        status: "failed",
        reason: error.message,
      });
    }

    await sleep(requestDelayMs);
  }

  for (const result of results) {
    const reason = result.reason ? ` - ${result.reason}` : "";
    console.log(`[${result.status.toUpperCase()}] ${result.symbol}${reason}`);
  }

  const failed = results.filter((result) => result.status === "failed");
  if (failed.length > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
