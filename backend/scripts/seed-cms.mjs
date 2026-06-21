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
const baseUrl = (env.PUBLIC_URL || "http://localhost:8055").replace(/\/$/, "");
const skipUpdateCollections = new Set(["articles", "homepage_sections"]);

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.errors?.map((error) => error.message).join("; ") || text;
    const error = new Error(`${options.method || "GET"} ${path} failed: ${response.status} ${message}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

async function login() {
  const data = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
    }),
  });

  return data.data.access_token;
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function articleBody(title, category) {
  return `<p>${title} is part of Afritechbizhub's original test coverage for African business intelligence teams. The story looks at the operating signals, policy context, capital flows, and technology decisions shaping the market.</p><p>Executives are watching how companies respond to currency pressure, infrastructure constraints, customer acquisition costs, and regulatory expectations. The strongest operators are pairing disciplined growth with clearer reporting and better risk controls.</p><p>For investors, the important question is not only whether the market is expanding, but which companies have the governance, product depth, and distribution advantage to compound through the next cycle.</p><p>This ${category.toLowerCase()} article is dummy editorial content written for product testing. It is original placeholder text and can be replaced once the newsroom workflow is active.</p>`;
}

async function upsertItem(token, collection, uniqueField, item) {
  const value = item[uniqueField];
  const existing = await request(
    `/items/${collection}?filter[${uniqueField}][_eq]=${encodeURIComponent(value)}&limit=1&fields=id,${uniqueField}`,
    { token },
  );

  if (existing.data[0]) {
    const id = existing.data[0].id;
    if (skipUpdateCollections.has(collection)) {
      return existing.data[0];
    }
    const updated = await request(`/items/${collection}/${id}?fields=id,${uniqueField}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(item),
    });
    return updated.data;
  }

  const created = await request(`/items/${collection}?fields=id,${uniqueField}`, {
    method: "POST",
    token,
    body: JSON.stringify(item),
  });
  return created.data;
}

async function getAll(token, collection, fields = "id,slug,name,title,symbol,section_key,email") {
  const data = await request(`/items/${collection}?limit=-1&fields=${fields}`, { token });
  return data.data;
}

async function ensureImage(token, key, title, background = "#0B0B0B") {
  const filename = `${key}.svg`;
  const existing = await request(
    `/files?filter[filename_download][_eq]=${encodeURIComponent(filename)}&limit=1`,
    { token },
  );

  if (existing.data[0]) return existing.data[0].id;

  const label = title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="900" viewBox="0 0 1400 900"><rect width="1400" height="900" fill="${background}"/><path d="M0 690 C260 560 430 780 700 640 C970 500 1130 610 1400 470 L1400 900 L0 900 Z" fill="#FF6B00" opacity="0.78"/><circle cx="1090" cy="190" r="190" fill="#ffffff" opacity="0.08"/><text x="90" y="140" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#FF6B00">Afritechbizhub</text><text x="90" y="450" font-family="Arial, Helvetica, sans-serif" font-size="104" font-weight="900" fill="#ffffff">${label}</text><text x="90" y="525" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="700" fill="#ffffff" opacity="0.82">${title.replace(/&/g, "and")}</text></svg>`;
  const formData = new FormData();
  formData.append("title", title);
  formData.append("file", new Blob([svg], { type: "image/svg+xml" }), filename);

  const uploaded = await request("/files", {
    method: "POST",
    token,
    body: formData,
  });
  return uploaded.data.id;
}

const categories = [
  ["Business", "business", "Corporate strategy, trade, infrastructure, operating models, and companies shaping African growth.", "#FF6B00", 10],
  ["Technology", "technology", "Telecoms, cloud, AI, cybersecurity, and technologies reshaping African economies.", "#2563EB", 20],
  ["Startups", "startups", "Funding, founders, venture capital, and African platform companies.", "#16A34A", 30],
  ["Markets", "markets", "Capital flows, currencies, commodities, public markets, and investor sentiment.", "#0B0B0B", 40],
  ["Africa Brief", "africa-brief", "Country-by-country intelligence on business, policy, and regional signals.", "#FF6B00", 50],
  ["Opinion", "opinion", "Executive commentary, analyst columns, and informed market views.", "#7C3AED", 60],
  ["Politics", "politics", "Political risk, elections, regulation, and market-moving decisions.", "#DC2626", 70],
  ["Money", "money", "Banking, personal finance, payments, wealth, lending, and digital assets.", "#16A34A", 80],
  ["Industries", "industries", "Sector intelligence across energy, telecoms, logistics, healthcare, and manufacturing.", "#0891B2", 90],
];

const authorSeeds = [
  ["Amina Okafor", "Markets Editor", "Amina covers capital markets, currencies, sovereign risk, and the policy signals that shape African investment decisions.", "amina.okafor@afritechbizhub.com"],
  ["Kwame Mensah", "Technology Correspondent", "Kwame reports on cloud infrastructure, AI adoption, telecoms, cybersecurity, and public digital platforms across Africa.", "kwame.mensah@afritechbizhub.com"],
  ["Zara Ndlovu", "Senior Startups Analyst", "Zara tracks venture capital, founder strategy, fintech execution, and the companies building durable African platforms.", "zara.ndlovu@afritechbizhub.com"],
  ["Ibrahim Diallo", "Politics & Policy Editor", "Ibrahim analyzes political risk, elections, regulation, public finance, and policy choices that move markets.", "ibrahim.diallo@afritechbizhub.com"],
  ["Nana Serwaa Boateng", "Business Intelligence Reporter", "Nana covers corporate strategy, trade corridors, industrial policy, consumer markets, and regional expansion.", "nana.boateng@afritechbizhub.com"],
];

const tags = [
  "Fintech",
  "AI",
  "Startups",
  "Banking",
  "Telecoms",
  "Energy",
  "Investment",
  "Policy",
  "Digital Economy",
  "Ghana",
  "Nigeria",
  "Kenya",
  "South Africa",
  "Venture Capital",
  "Innovation",
  "Markets",
  "Infrastructure",
  "Cloud",
  "Payments",
  "Trade",
];

const articleSeeds = [
  ["Flutterwave Expands Treasury Operations as Cross-Border Payments Rebound", "money", "A fresh operating push gives the payments company more control over liquidity, compliance, and enterprise merchant flows.", ["Fintech", "Payments", "Nigeria", "Investment"], true, true],
  ["Microsoft and Local Partners Open AI Skills Hubs in Lagos, Nairobi, and Accra", "technology", "The program targets developers, SMEs, and public-sector teams as AI demand rises across enterprise workflows.", ["AI", "Cloud", "Innovation", "Kenya"], true, false],
  ["African Startup Funding Shows Early Recovery as Late-Stage Deals Return", "startups", "Investors are becoming more selective, but stronger companies are finding capital for disciplined expansion.", ["Startups", "Venture Capital", "Investment"], true, true],
  ["Ghana's Digital Economy Strategy Puts Payments and Cloud at the Center", "africa-brief", "A new digital policy push could improve public services, SME software adoption, and cross-border trade capacity.", ["Ghana", "Digital Economy", "Policy"], false, false],
  ["Naira Stability Gives Nigerian Importers a Narrow Planning Window", "markets", "Treasury teams are using calmer FX conditions to renegotiate supplier terms and rebuild inventory models.", ["Nigeria", "Markets", "Banking"], true, false],
  ["Dangote Refinery Output Reshapes Fuel Price Expectations", "industries", "Local refining capacity is becoming a macro signal for logistics costs, inflation, and industrial planning.", ["Energy", "Nigeria", "Infrastructure"], false, true],
  ["Kenyan HealthTech Startup Raises Growth Capital for Clinic Software", "startups", "The company is targeting claims automation, provider finance, and digital records for community health networks.", ["Startups", "Kenya", "Innovation"], false, false],
  ["South African Banks Increase AI Spending for Fraud and Service Automation", "money", "Banking groups are moving beyond pilots as AI use cases show measurable gains in risk and customer operations.", ["AI", "Banking", "South Africa"], false, false],
  ["Telecom Operators Target Rural 4G Expansion as Data Demand Climbs", "technology", "Network investments are opening new corridors for mobile money, agritech, e-commerce, and public digital services.", ["Telecoms", "Infrastructure", "Digital Economy"], true, false],
  ["AfCFTA Trade Corridors Gain Momentum as Customs Digitization Improves", "business", "Regional trade is becoming easier to measure as logistics platforms and payment rails reduce friction.", ["Trade", "Policy", "Digital Economy"], false, false],
  ["Opinion: Africa's Next Tech Winners Need Operating Discipline", "opinion", "Durable companies will be defined by retention, governance, unit economics, and product depth rather than hype.", ["Startups", "Opinion", "Venture Capital"], false, false],
  ["Election Calendars Put Fiscal Discipline Back on Investor Dashboards", "politics", "Portfolio managers are tracking subsidy reform, currency policy, and public spending ahead of key votes.", ["Politics", "Policy", "Markets"], false, false],
  ["Egypt's Startup Scene Turns Toward Revenue Quality as Funding Tightens", "startups", "Founders are prioritizing cash efficiency and enterprise customers while investors reset valuation expectations.", ["Startups", "Investment", "Innovation"], false, false],
  ["JSE All Share Gains as Resource Stocks Track Gold and Platinum Demand", "markets", "Commodity-linked equities are helping lift sentiment, though rate expectations remain a constraint.", ["Markets", "South Africa", "Investment"], false, false],
  ["Ghanaian Banks Reprice SME Credit as Transaction Data Improves", "money", "Digital underwriting is changing how lenders evaluate merchants, cash flow, and repayment risk.", ["Banking", "Ghana", "Fintech"], false, false],
  ["Cloud Data Center Pipeline Expands Across Nairobi and Johannesburg", "technology", "Enterprise demand, AI workloads, and data residency rules are driving a new wave of infrastructure investment.", ["Cloud", "Infrastructure", "South Africa"], true, false],
  ["Policy Watch: Data Protection Rules Push Buyers Toward Local Compliance", "politics", "Procurement teams are adding privacy, residency, and audit requirements to software buying decisions.", ["Policy", "Digital Economy", "Cloud"], false, false],
  ["Nigeria's Innovation Fund Sets New Conditions for Youth Startup Support", "politics", "Public capital is becoming more visible in the startup ecosystem, but execution quality will decide impact.", ["Nigeria", "Policy", "Startups"], false, false],
  ["Kenya's Eurobond Deal Eases Near-Term Pressure but Questions Remain", "markets", "Debt-market access has improved sentiment, though fiscal consolidation remains the long-term test.", ["Kenya", "Markets", "Investment"], false, false],
  ["African Consumer Platforms Rebuild Around Payments, Logistics, and Trust", "industries", "Operators are redesigning commerce models around reliability, merchant services, and lower delivery friction.", ["Digital Economy", "Innovation", "Trade"], false, false],
  ["Rwanda Positions Digital Public Infrastructure as an Export Signal", "africa-brief", "Investors are watching how public platforms improve business registration, identity, and service delivery.", ["Policy", "Digital Economy", "Innovation"], false, false],
  ["Brent Volatility Raises Hedging Questions for African Airlines", "industries", "Fuel exposure is back on the board agenda as carriers balance route growth with cost discipline.", ["Energy", "Markets", "Infrastructure"], false, false],
  ["Venture Debt Emerges as a Selective Tool for African Scaleups", "startups", "Founders with recurring revenue are considering non-dilutive capital, but covenants require operating maturity.", ["Venture Capital", "Startups", "Investment"], false, false],
  ["Opinion: African AI Policy Should Reward Builders, Not Just Compliance", "opinion", "Regulation must protect citizens while giving local teams room to create products that solve real operating problems.", ["AI", "Policy", "Opinion"], false, false],
  ["Telecom Towers Become a Power Infrastructure Story", "industries", "Energy reliability is now central to network expansion economics and rural digital inclusion.", ["Telecoms", "Energy", "Infrastructure"], false, false],
  ["Review Draft: Inside the Next Wave of Embedded Finance", "money", "A workflow test article for editors reviewing financial infrastructure coverage before publication.", ["Fintech", "Banking", "Payments"], false, false, "review"],
  ["Draft: How African Boards Are Measuring AI Productivity", "technology", "A draft article used to test writer and editor workflow before publication.", ["AI", "Innovation", "Cloud"], false, false, "draft"],
];

const eventSeeds = [
  ["Africa Tech Summit Nairobi 2026", "Executive summit on venture funding, enterprise technology, and digital infrastructure.", "2026-07-18T09:00:00.000Z", "Nairobi, Kenya", "Kenya", "Technology", true],
  ["Ghana Fintech & Payments Forum", "A forum for banks, fintechs, regulators, and merchants tracking payment resilience and inclusion.", "2026-08-06T10:00:00.000Z", "Accra, Ghana", "Ghana", "Money", true],
  ["Africa Startup Capital Day", "Investor and founder sessions on growth capital, exits, venture debt, and governance.", "2026-09-12T09:30:00.000Z", "Lagos, Nigeria", "Nigeria", "Startups", false],
  ["AI in African Enterprise Conference", "Practical sessions on enterprise AI adoption, data governance, security, and productivity.", "2026-10-03T09:00:00.000Z", "Kigali, Rwanda", "Rwanda", "Technology", false],
  ["African Markets Outlook Briefing", "A markets briefing on FX, rates, sovereign debt, commodities, and portfolio positioning.", "2026-10-22T12:00:00.000Z", "Johannesburg, South Africa", "South Africa", "Markets", false],
  ["Digital Public Infrastructure Roundtable", "Policy leaders and operators discuss identity, payments, data exchange, and public service delivery.", "2026-11-07T11:00:00.000Z", "Cairo, Egypt", "Egypt", "Politics", false],
  ["Africa Investor Intelligence Day", "Growth companies meet funds, LPs, strategic buyers, and corporate development teams.", "2026-11-19T09:30:00.000Z", "London, United Kingdom", "United Kingdom", "Business", false],
  ["Operator Growth Salon Lagos", "An intimate operator session on enterprise sales, retention, expansion, and performance management.", "2026-12-04T17:00:00.000Z", "Lagos, Nigeria", "Nigeria", "Business", false],
];

const reportSeeds = [
  ["African Fintech Outlook 2026", "A strategic view of payments, lending, compliance, profitability, and financial infrastructure.", "Money", "Africa-wide", 2026, 52, true],
  ["Africa Startup Funding Report 2026", "Deal activity, investor behavior, sector rotation, valuation resets, and founder sentiment.", "Startups", "Africa-wide", 2026, 68, true],
  ["Africa Digital Economy Report 2026", "Cloud, AI, payments, digital public infrastructure, and the software economy across key markets.", "Technology", "Africa-wide", 2026, 74, true],
  ["African Markets Monitor Q3", "Currency performance, sovereign debt, equities, commodities, and investor positioning.", "Markets", "Africa-wide", 2026, 31, false],
  ["Nigeria Consumer Platforms Watchlist", "Commerce, logistics, payments, media, and mobility companies building durable demand.", "Industries", "Nigeria", 2026, 38, false],
  ["Ghana Banking and Payments Brief", "Bank margins, mobile money flows, merchant services, and regulatory direction.", "Money", "Ghana", 2026, 29, false],
  ["South Africa Cloud Infrastructure Outlook", "Data centers, enterprise adoption, energy risk, and AI-ready infrastructure.", "Technology", "South Africa", 2026, 44, true],
  ["African Policy Risk Monitor", "Elections, tax, data protection, licensing, and public-sector reform for operators and investors.", "Politics", "Africa-wide", 2026, 26, false],
];

const marketSeeds = [
  ["US Dollar / Ghanaian Cedi", "USD/GHS", "currency", 14.92, 0.04, 0.32, "up", 10],
  ["US Dollar / Nigerian Naira", "USD/NGN", "currency", 1480.5, -9.1, -0.61, "down", 20],
  ["Kenyan Shilling / US Dollar", "KES/USD", "currency", 0.0077, 0.00001, 0.12, "up", 30],
  ["South African Rand / US Dollar", "ZAR/USD", "currency", 0.054, -0.0001, -0.18, "down", 40],
  ["Egyptian Pound / US Dollar", "EGP/USD", "currency", 0.021, 0.00002, 0.09, "up", 50],
  ["Ghana Stock Exchange Composite", "GSE-CI", "index", 3214.75, 8.4, 0.26, "up", 60],
  ["Nigerian Exchange All Share", "NGX-ASI", "index", 99842.12, 694.2, 0.7, "up", 70],
  ["JSE All Share", "JSE-ALSI", "index", 73418.05, 294.7, 0.4, "up", 80],
  ["Brent Crude", "BRENT", "commodity", 82.14, 0.89, 1.1, "up", 90],
  ["Gold Spot", "XAU/USD", "commodity", 2360.45, -4.8, -0.2, "down", 100],
];

const fundingSeeds = [
  ["Moniepoint", "Nigeria", "$110M", "Fintech", "Series C", "2026-05-18", "Development Partners International, Google Africa Investment Fund", true],
  ["TymeBank", "South Africa", "$109M", "Fintech", "Series D", "2026-05-10", "Norrsken22, Tencent, British International Investment", true],
  ["M-KOPA", "Kenya", "$75M", "Asset Finance", "Growth", "2026-04-24", "Generation Investment Management, Broadscale Group", true],
  ["Paystack", "Nigeria", "$20M", "Payments", "Strategic", "2026-04-02", "Stripe, Visa Ventures", false],
  ["Zeepay", "Ghana", "$5M", "Fintech", "Series A Extension", "2026-03-16", "Verdant Capital, local institutional investors", false],
  ["Twiga Foods", "Kenya", "$35M", "AgriTech", "Series C", "2026-03-04", "Creadev, TLcom Capital, IFC", false],
  ["Nomba", "Nigeria", "$30M", "Payments", "Pre-Series B", "2026-02-21", "Base10 Partners, Helios Digital Ventures", false],
  ["Kobo360", "Nigeria", "$18M", "Logistics", "Bridge", "2026-02-08", "African logistics investors", false],
  ["Ozow", "South Africa", "$48M", "Payments", "Series B", "2026-01-29", "Tencent, Endeavor Catalyst", false],
  ["mPharma", "Ghana", "$35M", "HealthTech", "Series D", "2026-01-15", "CDC Group, Novastar Ventures", true],
];

const sectionSeeds = [
  ["hero", "Lead Story", "The most important African business intelligence story of the day.", "hero", 10, ["flutterwave-expands-treasury-operations-as-cross-border-payments-rebound"]],
  ["breaking_news", "Breaking News", "Fast-moving developments across African markets, policy, and technology.", "ticker", 20, ["african-startup-funding-shows-early-recovery-as-late-stage-deals-return", "dangote-refinery-output-reshapes-fuel-price-expectations"]],
  ["top_stories", "Top Stories", "High-signal stories for executives and investors.", "grid", 30, ["microsoft-and-local-partners-open-ai-skills-hubs-in-lagos-nairobi-and-accra", "naira-stability-gives-nigerian-importers-a-narrow-planning-window", "telecom-operators-target-rural-4g-expansion-as-data-demand-climbs"]],
  ["market_snapshot", "Market Snapshot", "Currencies, indices, commodities, and market signals.", "dashboard", 40, []],
  ["startup_funding", "Startup Funding", "Funding tracker and investor activity.", "dashboard", 50, ["african-startup-funding-shows-early-recovery-as-late-stage-deals-return", "venture-debt-emerges-as-a-selective-tool-for-african-scaleups"]],
  ["technology_spotlight", "Technology Spotlight", "AI, cloud, cybersecurity, telecoms, and digital infrastructure.", "grid", 60, ["cloud-data-center-pipeline-expands-across-nairobi-and-johannesburg", "south-african-banks-increase-ai-spending-for-fraud-and-service-automation"]],
  ["africa_brief", "Africa Brief", "Country-by-country market and policy intelligence.", "list", 70, ["ghana-s-digital-economy-strategy-puts-payments-and-cloud-at-the-center", "rwanda-positions-digital-public-infrastructure-as-an-export-signal"]],
  ["events", "Events", "Executive rooms and briefings for African business leaders.", "grid", 80, []],
  ["reports", "Reports", "Research products and market intelligence briefings.", "grid", 90, []],
  ["newsletter", "Stay Ahead", "Daily and weekly business intelligence in your inbox.", "list", 100, []],
];

async function main() {
  const token = await login();

  const imageIds = {
    author: {},
    article: {},
    report: {},
  };

  for (const [name, role] of authorSeeds) {
    imageIds.author[slugify(name)] = await ensureImage(token, `author-${slugify(name)}`, name, "#111827");
  }

  for (const [name, slug, description, color, sort_order] of categories) {
    await upsertItem(token, "categories", "slug", {
      name,
      slug,
      description,
      color,
      sort_order,
      is_active: true,
    });
  }

  for (const tag of tags) {
    await upsertItem(token, "tags", "slug", {
      name: tag,
      slug: slugify(tag),
    });
  }

  for (const [name, role, bio, email] of authorSeeds) {
    const slug = slugify(name);
    await upsertItem(token, "authors", "slug", {
      name,
      slug,
      role,
      bio,
      email,
      photo: imageIds.author[slug],
      x_url: `https://x.com/${slug.replaceAll("-", "")}`,
      linkedin_url: `https://www.linkedin.com/in/${slug}`,
    });
  }

  const authors = Object.fromEntries((await getAll(token, "authors", "id,slug")).map((item) => [item.slug, item.id]));
  const categoryMap = Object.fromEntries((await getAll(token, "categories", "id,slug,name")).map((item) => [item.slug, item]));
  const tagMap = Object.fromEntries((await getAll(token, "tags", "id,slug,name")).map((item) => [item.slug, item]));
  const authorSlugs = Object.keys(authors);

  for (const [index, seed] of articleSeeds.entries()) {
    const [title, categorySlug, summary, tagNames, is_featured, is_breaking, status = "published"] = seed;
    const slug = slugify(title);
    imageIds.article[slug] = await ensureImage(token, `article-${slug}`, title, index % 2 === 0 ? "#0B0B0B" : "#1F2937");
    const author = authors[authorSlugs[index % authorSlugs.length]];
    const published_at = status === "published" ? new Date(Date.UTC(2026, 5, 12 - (index % 18), 9, 0, 0)).toISOString() : null;
    const article = await upsertItem(token, "articles", "slug", {
      status,
      title,
      slug,
      summary,
      body: articleBody(title, categoryMap[categorySlug].name),
      featured_image: imageIds.article[slug],
      author,
      category: categoryMap[categorySlug].id,
      is_featured,
      is_breaking,
      reading_time: 3 + (index % 5),
      published_at,
      seo_title: title,
      seo_description: summary,
    });

    const existingLinks = await request(`/items/articles_tags?filter[articles_id][_eq]=${article.id}&limit=-1`, {
      token,
    });
    for (const link of existingLinks.data) {
      await request(`/items/articles_tags/${link.id}`, { method: "DELETE", token });
    }
    for (const tagName of tagNames) {
      const tag = tagMap[slugify(tagName)];
      if (!tag) continue;
      await request("/items/articles_tags", {
        method: "POST",
        token,
        body: JSON.stringify({ articles_id: article.id, tags_id: tag.id }),
      });
    }
  }

  const freshArticles = Object.fromEntries((await getAll(token, "articles", "id,slug,title")).map((item) => [item.slug, item]));

  for (const [title, description, event_date, location, country, categoryName, is_featured] of eventSeeds) {
    const slug = slugify(title);
    await upsertItem(token, "events", "slug", {
      status: "published",
      title,
      slug,
      description,
      event_date,
      location,
      country,
      category: categoryMap[slugify(categoryName)].id,
      registration_url: `https://events.afritechbizhub.com/${slug}`,
      featured_image: await ensureImage(token, `event-${slug}`, title, "#111827"),
      is_featured,
    });
  }

  for (const [title, summary, categoryName, country, year, page_count, is_premium] of reportSeeds) {
    const slug = slugify(title);
    await upsertItem(token, "reports", "slug", {
      status: "published",
      title,
      slug,
      summary,
      cover_image: await ensureImage(token, `report-${slug}`, title, "#0F172A"),
      category: categoryMap[slugify(categoryName)].id,
      country,
      year,
      page_count,
      download_url: `https://reports.afritechbizhub.com/${slug}.pdf`,
      is_premium,
      published_at: new Date(Date.UTC(2026, 5, 1 + (page_count % 20), 9, 0, 0)).toISOString(),
    });
  }

  for (const [name, symbol, market_type, current_value, change_value, change_percent, trend, display_order] of marketSeeds) {
    await upsertItem(token, "market_items", "symbol", {
      name,
      symbol,
      market_type,
      current_value,
      change_value,
      change_percent,
      trend,
      display_order,
    });
  }

  for (const [company_name, country, amount, sector, funding_stage, funding_date, investors, is_featured] of fundingSeeds) {
    await upsertItem(token, "funding_items", "company_name", {
      company_name,
      country,
      amount,
      sector,
      funding_stage,
      funding_date,
      investors,
      source_url: `https://news.afritechbizhub.com/funding/${slugify(company_name)}`,
      is_featured,
    });
  }

  for (const [section_key, title, subtitle, layout_type, sort_order, articleSlugs] of sectionSeeds) {
    const section = await upsertItem(token, "homepage_sections", "section_key", {
      section_key,
      title,
      subtitle,
      layout_type,
      sort_order,
      is_active: true,
    });

    const existingLinks = await request(
      `/items/homepage_sections_articles?filter[homepage_sections_id][_eq]=${section.id}&limit=-1`,
      { token },
    );
    for (const link of existingLinks.data) {
      await request(`/items/homepage_sections_articles/${link.id}`, { method: "DELETE", token });
    }

    for (const [index, articleSlug] of articleSlugs.entries()) {
      const article = freshArticles[articleSlug];
      if (!article) continue;
      await request("/items/homepage_sections_articles", {
        method: "POST",
        token,
        body: JSON.stringify({
          homepage_sections_id: section.id,
          articles_id: article.id,
          sort_order: index + 1,
        }),
      });
    }
  }

  console.log("Afritechbizhub Directus seed content is ready.");
}

main().catch((error) => {
  console.error(error.message);
  if (error.data) console.error(JSON.stringify(error.data, null, 2));
  process.exit(1);
});
