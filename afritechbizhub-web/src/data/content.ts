import type { Article, Author, Category, Event, Report } from "@/types/content";

export const categories: Category[] = [
  {
    id: "business",
    name: "Business",
    slug: "business",
    description:
      "Corporate strategy, trade, infrastructure, operating models, and the companies shaping African growth.",
  },
  {
    id: "technology",
    name: "Technology",
    slug: "technology",
    description:
      "Telecoms, cloud, AI, infrastructure, cybersecurity, and the technologies reshaping African economies.",
  },
  {
    id: "startups",
    name: "Startups",
    slug: "startups",
    description:
      "Funding, strategy, founder stories, venture capital, and the companies building Africa's next platforms.",
  },
  {
    id: "markets",
    name: "Markets",
    slug: "markets",
    description:
      "Capital flows, public markets, currencies, commodities, and investor sentiment across Africa.",
  },
  {
    id: "africa-brief",
    name: "Africa Brief",
    slug: "africa-brief",
    description:
      "Country-by-country intelligence on policy, business conditions, digital economy moves, and regional signals.",
  },
  {
    id: "opinion",
    name: "Opinion",
    slug: "opinion",
    description:
      "Executive commentary, analyst columns, market views, and informed arguments on African business and technology.",
  },
  {
    id: "politics",
    name: "Politics",
    slug: "politics",
    description:
      "Political risk, elections, public-sector reform, regulation, and the decisions moving markets.",
  },
  {
    id: "money",
    name: "Money",
    slug: "money",
    description:
      "Personal finance, banking, payments, wealth, digital assets, lending, and financial decision-making.",
  },
  {
    id: "industries",
    name: "Industries",
    slug: "industries",
    description:
      "Sector intelligence across energy, telecoms, logistics, agribusiness, healthcare, media, and manufacturing.",
  },
  {
    id: "finance",
    name: "Finance",
    slug: "finance",
    description:
      "Banking, fintech, payments, digital assets, insurance, and financial inclusion intelligence.",
  },
  {
    id: "policy",
    name: "Policy",
    slug: "policy",
    description:
      "Regulation, politics, public-sector reform, trade policy, and the decisions moving African markets.",
  },
];

export const authors: Author[] = [
  {
    id: "amina-okafor",
    name: "Amina Okafor",
    slug: "amina-okafor",
    role: "Markets Editor",
    bio: "Amina covers African capital markets, policy risk, and the private companies shaping public-market expectations.",
  },
  {
    id: "kwame-mensah",
    name: "Kwame Mensah",
    slug: "kwame-mensah",
    role: "Technology Correspondent",
    bio: "Kwame reports on cloud infrastructure, AI adoption, digital public infrastructure, and startup execution across Africa.",
  },
  {
    id: "zara-ndlovu",
    name: "Zara Ndlovu",
    slug: "zara-ndlovu",
    role: "Senior Analyst",
    bio: "Zara writes research-led analysis on investment, fintech, enterprise software, and regional expansion strategy.",
  },
];

const categoryBySlug = (slug: string) => {
  const category = categories.find((item) => item.slug === slug);

  if (!category) {
    throw new Error(`Missing category: ${slug}`);
  }

  return category;
};

const imageBase =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80";

export const articles: Article[] = [
  {
    id: "flutterwave-global-expansion",
    title: "Flutterwave Raises $250M Series D to Power Global Expansion",
    slug: "flutterwave-global-expansion",
    excerpt:
      "The valuation of the African fintech unicorn now stands above $3 billion as investors back cross-border payment infrastructure.",
    dek:
      "Flutterwave is using fresh capital to deepen treasury operations, expand merchant tools, and compete for global enterprise payment flows.",
    category: categoryBySlug("money"),
    author: authors[1],
    publishedAt: "2026-05-21T09:00:00.000Z",
    readingTime: 5,
    image: imageBase,
    imageAlt: "African city skyline at sunset representing fintech expansion",
    isFeatured: true,
    isBreaking: true,
    tags: ["Fintech", "Payments", "Investment"],
    bodyHtml:
      "<p>Flutterwave's latest raise gives the company more room to expand cross-border payment corridors, strengthen risk systems, and pursue enterprise clients beyond Africa.</p><p>The funding also signals renewed investor appetite for African fintech infrastructure with real transaction depth and global relevance.</p>",
  },
  {
    id: "ai-adoption-african-enterprises",
    title: "AI Adoption Accelerates Across African Enterprises",
    slug: "ai-adoption-african-enterprises",
    excerpt:
      "Banks, telecoms, insurers, and logistics operators are moving AI pilots into operational workflows.",
    dek:
      "The next phase of African AI adoption will be decided by data quality, internal skills, and whether companies can turn automation into measurable margin gains.",
    category: categoryBySlug("technology"),
    author: authors[2],
    publishedAt: "2026-05-21T08:30:00.000Z",
    readingTime: 4,
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Artificial intelligence chip and digital interface",
    isPremium: true,
    isFeatured: true,
    tags: ["AI", "Enterprise", "Productivity"],
    bodyHtml:
      "<p>AI adoption in African enterprises is becoming less experimental. Financial services, telecoms, and logistics companies are using models for customer operations, fraud detection, forecasting, and document-heavy workflows.</p><p>The winners will be teams that connect AI investment to clean data, governance, and measurable productivity gains.</p>",
  },
  {
    id: "dangote-refinery-fuel-prices",
    title: "Dangote Refinery Cuts Fuel Prices Amid Naira Stability",
    slug: "dangote-refinery-fuel-prices",
    excerpt:
      "Lower wholesale prices could reshape margins for distributors, transport operators, and consumer-facing businesses.",
    dek:
      "Energy costs remain one of the biggest operating variables for African companies, and refinery pricing is becoming a macro signal.",
    category: categoryBySlug("markets"),
    author: authors[0],
    publishedAt: "2026-05-21T08:00:00.000Z",
    readingTime: 3,
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Industrial refinery infrastructure",
    tags: ["Energy", "Markets", "Nigeria"],
    bodyHtml:
      "<p>Fuel price adjustments from major refining capacity are increasingly important for consumer inflation, business transport costs, and naira-denominated operating models.</p><p>Companies with logistics exposure are watching whether recent price cuts persist through the quarter.</p>",
  },
  {
    id: "kenyan-healthtech-pre-series",
    title: "Kenyan HealthTech Startup Raises $12M Pre-Series A",
    slug: "kenyan-healthtech-pre-series",
    excerpt:
      "The company plans to scale clinic software, claims automation, and financing tools for community health providers.",
    dek:
      "Healthcare infrastructure is becoming a more active venture category as founders target fragmented provider networks.",
    category: categoryBySlug("startups"),
    author: authors[2],
    publishedAt: "2026-05-21T07:45:00.000Z",
    readingTime: 3,
    image:
      "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Startup founders reviewing healthcare technology plans",
    isPremium: true,
    tags: ["HealthTech", "Startups", "Kenya"],
    bodyHtml:
      "<p>Healthtech investors are looking beyond consumer apps toward the systems that help clinics manage claims, procurement, patient records, and working capital.</p><p>The Kenyan startup's round reflects growing confidence in healthcare software with strong provider adoption.</p>",
  },
  {
    id: "ghana-digital-economy-report",
    title: "Ghana's Digital Economy to Hit $128B by 2030, Report Says",
    slug: "ghana-digital-economy-report",
    excerpt:
      "Payments, public digital infrastructure, cloud adoption, and SME software are expected to drive the next growth cycle.",
    dek:
      "Ghana's digital economy opportunity is broadening from mobile money into enterprise technology, public services, and exportable software.",
    category: categoryBySlug("africa-brief"),
    author: authors[1],
    publishedAt: "2026-05-21T07:15:00.000Z",
    readingTime: 4,
    image:
      "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "African urban skyline representing digital economy growth",
    tags: ["Africa Brief", "Ghana", "Digital Economy"],
    bodyHtml:
      "<p>Ghana's digital economy is projected to accelerate as payments infrastructure, government platforms, and enterprise technology adoption converge.</p><p>The next question is whether local firms can capture more of the software and services value chain.</p>",
  },
  {
    id: "telecom-giants-rural-4g",
    title: "Telecom Giants Invest $2B to Expand 4G Coverage in Rural Africa",
    slug: "telecom-giants-rural-4g",
    excerpt:
      "A new infrastructure push targets rural connectivity, digital commerce, mobile money access, and public-sector service delivery.",
    dek:
      "Rural network expansion is becoming a business intelligence signal for fintech, agritech, e-commerce, and public digital infrastructure.",
    category: categoryBySlug("industries"),
    author: authors[0],
    publishedAt: "2026-05-21T06:55:00.000Z",
    readingTime: 4,
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Telecommunications tower and connected city skyline",
    tags: ["Telecom", "Infrastructure", "Business"],
    bodyHtml:
      "<p>Telecom infrastructure spending is expanding into underserved regions where connectivity can unlock mobile payments, digital public services, education tools, and agritech platforms.</p><p>The commercial case depends on shared infrastructure, lower equipment costs, and high-usage digital services.</p>",
  },
  {
    id: "microsoft-ai-cloud-skills",
    title: "Microsoft to Train 1 Million Africans in AI and Cloud Skills by 2027",
    slug: "microsoft-ai-cloud-skills",
    excerpt:
      "The program targets developers, SMEs, and public-sector teams as cloud demand rises across African markets.",
    dek:
      "AI skills are becoming a competitive requirement for African enterprises that want to automate workflows and build local products.",
    category: categoryBySlug("technology"),
    author: authors[1],
    publishedAt: "2026-05-20T11:00:00.000Z",
    readingTime: 3,
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Technology circuit board representing cloud skills",
    tags: ["AI", "Cloud", "Skills"],
    bodyHtml:
      "<p>Large-scale AI and cloud training programs are becoming part of Africa's enterprise technology stack.</p><p>The impact will depend on whether skills translate into deployable products, better public services, and stronger software exports.</p>",
  },
  {
    id: "afcfta-trade-report",
    title: "Africa's Trade Intra-Continental Hits $192B in AfCFTA Report",
    slug: "afcfta-trade-report",
    excerpt:
      "Regional trade is expanding as logistics, payments, and customs digitization begin to reduce friction.",
    dek:
      "The AfCFTA opportunity is becoming more measurable as businesses connect trade corridors with digital infrastructure.",
    category: categoryBySlug("business"),
    author: authors[0],
    publishedAt: "2026-05-20T10:00:00.000Z",
    readingTime: 4,
    image:
      "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "African city and transport infrastructure at sunset",
    tags: ["Trade", "AfCFTA", "Business"],
    bodyHtml:
      "<p>Intra-African trade is gaining momentum as payment rails, logistics platforms, and policy coordination improve.</p><p>Companies that understand regional corridors can build more resilient supply chains and wider customer bases.</p>",
  },
  {
    id: "nigeria-govt-startup-fund",
    title: "Nigerian Government Unveils $1B Innovation Fund for Youth Startups",
    slug: "nigeria-govt-startup-fund",
    excerpt:
      "The fund is designed to support youth-led ventures in AI, fintech, agritech, healthtech, and digital services.",
    dek:
      "Public innovation capital is becoming a more visible part of Africa's startup ecosystem, but execution quality will decide impact.",
    category: categoryBySlug("startups"),
    author: authors[2],
    publishedAt: "2026-05-20T09:00:00.000Z",
    readingTime: 3,
    image:
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Digital innovation interface and business operator",
    tags: ["Innovation", "Nigeria", "Startups"],
    bodyHtml:
      "<p>Startup support funds can help founders bridge early capital gaps, especially in markets where private seed funding remains concentrated.</p><p>The key question is whether funding reaches companies with real customers, clear governance, and export potential.</p>",
  },
  {
    id: "rwanda-business-ranking",
    title: "Rwanda Ranks Top in Africa for Ease of Doing Business 2024",
    slug: "rwanda-business-ranking",
    excerpt:
      "Investors continue to watch Rwanda's policy execution, digital services, and regional positioning.",
    dek:
      "Business environment rankings are imperfect, but they remain useful signals for investors comparing execution capacity across markets.",
    category: categoryBySlug("africa-brief"),
    author: authors[1],
    publishedAt: "2026-05-20T08:30:00.000Z",
    readingTime: 3,
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern African city skyline at dusk",
    tags: ["Africa Brief", "Rwanda", "Business"],
    bodyHtml:
      "<p>Rwanda continues to position itself as a predictable operating environment for regional companies, public-sector technology pilots, and international investors.</p>",
  },
  {
    id: "west-africa-election-risk-watch",
    title: "West Africa Election Risk Watch: What Executives Should Track",
    slug: "west-africa-election-risk-watch",
    excerpt:
      "Policy continuity, subsidy reform, FX management, and public spending are the variables investors are watching most closely.",
    dek:
      "Political cycles are becoming board-level operating inputs for companies managing currency, procurement, and expansion risk.",
    category: categoryBySlug("politics"),
    author: authors[0],
    publishedAt: "2026-05-19T12:30:00.000Z",
    readingTime: 5,
    image:
      "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Government building representing policy and election risk",
    tags: ["Politics", "Risk", "Policy"],
    bodyHtml:
      "<p>Executives are tracking how electoral calendars may affect currency policy, fiscal discipline, infrastructure spending, and investment approvals.</p><p>The companies best prepared for political risk are building scenario plans before policy pressure becomes operational pressure.</p>",
  },
  {
    id: "africa-needs-operator-discipline",
    title: "Opinion: Africa's Tech Winners Need Operator Discipline, Not Hype",
    slug: "africa-needs-operator-discipline",
    excerpt:
      "The next generation of durable African technology companies will be built on margins, retention, governance, and execution depth.",
    dek:
      "The funding climate has changed, and operator quality is becoming the clearest signal of long-term enterprise value.",
    category: categoryBySlug("opinion"),
    author: authors[2],
    publishedAt: "2026-05-19T10:00:00.000Z",
    readingTime: 4,
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Business operators reviewing strategy in a meeting",
    tags: ["Opinion", "Startups", "Execution"],
    bodyHtml:
      "<p>The strongest African technology companies are moving beyond growth-at-any-cost metrics toward operating discipline, clearer unit economics, and stronger governance.</p><p>That shift is healthy. It rewards teams that can compound customer trust and cash efficiency over time.</p>",
  },
  {
    id: "banks-reprice-sme-credit",
    title: "Banks Reprice SME Credit as Digital Lenders Tighten Risk Models",
    slug: "banks-reprice-sme-credit",
    excerpt:
      "Higher funding costs and better transaction data are changing how banks and digital lenders assess African SMEs.",
    dek:
      "SME finance remains one of the largest gaps in African markets, but risk models are becoming more data-driven.",
    category: categoryBySlug("finance"),
    author: authors[0],
    publishedAt: "2026-05-18T14:00:00.000Z",
    readingTime: 4,
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Financial documents and calculator representing SME credit",
    tags: ["Finance", "SME", "Banking"],
    bodyHtml:
      "<p>Banks and digital lenders are repricing SME credit as funding costs, default signals, and transaction-level underwriting data change the risk equation.</p><p>The opportunity remains significant for providers that can combine disciplined credit operations with useful merchant tools.</p>",
  },
  {
    id: "data-protection-rules-enterprise-tech",
    title: "New Data Protection Rules Push Enterprise Tech Buyers Toward Local Compliance",
    slug: "data-protection-rules-enterprise-tech",
    excerpt:
      "African enterprises are adding privacy, residency, and audit requirements to software procurement decisions.",
    dek:
      "Policy is no longer a back-office issue for technology buyers; it is shaping vendor selection and cloud architecture.",
    category: categoryBySlug("policy"),
    author: authors[1],
    publishedAt: "2026-05-18T09:30:00.000Z",
    readingTime: 3,
    image:
      "https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Technology compliance dashboard on a laptop",
    tags: ["Policy", "Data", "Enterprise"],
    bodyHtml:
      "<p>Privacy and data residency rules are becoming core technology procurement criteria for banks, telecoms, insurers, and public agencies.</p><p>Vendors that can prove compliance maturity will have an advantage as enterprise buyers formalize risk controls.</p>",
  },
];

export const events: Event[] = [
  {
    id: "africa-tech-summit-nairobi",
    title: "Africa Tech Summit Nairobi 2024",
    slug: "afritech-capital-summit",
    date: "Jul 18",
    startAt: "2026-07-18T09:00:00.000Z",
    location: "Nairobi, Kenya",
    type: "Summit",
    audience: "Investors, founders, policy leaders",
    summary:
      "A one-day executive forum on funding, infrastructure, fintech regulation, and the next cycle of African technology growth.",
  },
  {
    id: "ghana-fintech-payments-summit",
    title: "Ghana Fintech & Payments Summit",
    slug: "east-africa-ai-briefing",
    date: "Aug 06",
    startAt: "2026-08-06T14:00:00.000Z",
    location: "Accra, Ghana",
    type: "Summit",
    audience: "Executives, public-sector teams, analysts",
    summary:
      "A research-led briefing on AI regulation, public data infrastructure, enterprise adoption, and investment strategy.",
  },
  {
    id: "africa-startup-forum",
    title: "Africa Startup Forum 2024",
    slug: "african-fintech-risk-forum",
    date: "Sep 11",
    startAt: "2026-09-11T10:00:00.000Z",
    location: "Lagos, Nigeria",
    type: "Forum",
    audience: "Fintech operators, banks, regulators",
    summary:
      "A focused forum on payments resilience, fraud, compliance operations, stablecoin policy, and cross-border settlement.",
  },
  {
    id: "ai-business-africa-conference",
    title: "AI in Business Africa Conference",
    slug: "ai-business-africa-conference",
    date: "Oct 03",
    startAt: "2026-10-03T09:00:00.000Z",
    location: "Kigali, Rwanda",
    type: "Conference",
    audience: "Enterprise leaders, AI teams, policymakers",
    summary:
      "A practical conference on enterprise AI adoption, governance, skills, and business-model transformation.",
  },
  {
    id: "african-markets-outlook-briefing",
    title: "African Markets Outlook Briefing",
    slug: "african-markets-outlook-briefing",
    date: "Oct 22",
    startAt: "2026-10-22T12:00:00.000Z",
    location: "Johannesburg, South Africa",
    type: "Briefing",
    audience: "CFOs, treasury teams, portfolio managers",
    summary:
      "A data-led session on currency risk, sovereign issuance, inflation paths, and cross-border capital allocation.",
  },
  {
    id: "digital-public-infrastructure-roundtable",
    title: "Digital Public Infrastructure Roundtable",
    slug: "digital-public-infrastructure-roundtable",
    date: "Nov 07",
    startAt: "2026-11-07T11:00:00.000Z",
    location: "Cairo, Egypt",
    type: "Roundtable",
    audience: "Policy teams, civic technology leaders, banks",
    summary:
      "A closed-door discussion on identity, payments, open data, and the next wave of public-sector technology delivery.",
  },
  {
    id: "africa-investor-intelligence-day",
    title: "Africa Investor Intelligence Day",
    slug: "africa-investor-intelligence-day",
    date: "Nov 19",
    startAt: "2026-11-19T09:30:00.000Z",
    location: "London, United Kingdom",
    type: "Investor Day",
    audience: "Funds, LPs, founders, corporate development teams",
    summary:
      "A compact investor day connecting African growth companies with international capital and strategic buyers.",
  },
  {
    id: "operator-growth-salon",
    title: "Operator Growth Salon",
    slug: "operator-growth-salon",
    date: "Dec 04",
    startAt: "2026-12-04T17:00:00.000Z",
    location: "Lagos, Nigeria",
    type: "Salon",
    audience: "Scaleup operators, product leaders, revenue teams",
    summary:
      "An intimate operator session on enterprise sales, customer retention, market expansion, and operating discipline.",
  },
];

export const reports: Report[] = [
  {
    id: "africa-digital-infrastructure-outlook-2026",
    title: "Africa Digital Infrastructure Outlook 2026",
    slug: "africa-digital-infrastructure-outlook-2026",
    excerpt:
      "A strategic view of data centers, fiber, cloud adoption, enterprise demand, energy constraints, and AI-ready infrastructure.",
    category: "Infrastructure",
    publishedAt: "2026-06-10T09:00:00.000Z",
    pages: 42,
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Modern office and infrastructure planning workspace",
    isPremium: true,
  },
  {
    id: "african-fintech-profitability-index",
    title: "African Fintech Profitability Index",
    slug: "african-fintech-profitability-index",
    excerpt:
      "Benchmarking revenue quality, margin pressure, compliance maturity, and expansion readiness across payment and lending models.",
    category: "Fintech",
    publishedAt: "2026-05-22T09:00:00.000Z",
    pages: 36,
    image:
      "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Financial reports and calculator on a table",
    isPremium: true,
  },
  {
    id: "startup-funding-monitor-q2",
    title: "African Startup Funding Monitor Q2",
    slug: "startup-funding-monitor-q2",
    excerpt:
      "Deal activity, sector rotation, investor behavior, regional funding concentration, and founder sentiment.",
    category: "Startups",
    publishedAt: "2026-04-28T09:00:00.000Z",
    pages: 28,
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Team discussing business growth on a whiteboard",
  },
  {
    id: "africa-ai-enterprise-adoption-brief",
    title: "Africa AI Enterprise Adoption Brief",
    slug: "africa-ai-enterprise-adoption-brief",
    excerpt:
      "How banks, telecoms, retailers, and public agencies are moving from AI pilots to measurable business workflows.",
    category: "Technology",
    publishedAt: "2026-04-08T09:00:00.000Z",
    pages: 31,
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Abstract artificial intelligence interface",
    isPremium: true,
  },
  {
    id: "africa-policy-risk-monitor",
    title: "Africa Policy Risk Monitor",
    slug: "africa-policy-risk-monitor",
    excerpt:
      "Tracking regulatory pressure, tax policy, digital identity programs, data governance, and election-cycle risks.",
    category: "Policy",
    publishedAt: "2026-03-18T09:00:00.000Z",
    pages: 24,
    image:
      "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Government building columns",
  },
  {
    id: "african-consumer-platforms-watchlist",
    title: "African Consumer Platforms Watchlist",
    slug: "african-consumer-platforms-watchlist",
    excerpt:
      "A watchlist of commerce, mobility, media, payments, and logistics platforms building durable consumer demand.",
    category: "Consumer",
    publishedAt: "2026-02-27T09:00:00.000Z",
    pages: 33,
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Consumer commerce team reviewing orders",
  },
];
