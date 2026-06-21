import type { AfricaBriefCountry, BreakingHeadline } from "@/types/content";

export const breakingHeadlines: BreakingHeadline[] = [
  {
    id: "central-bank-fintech",
    title: "Central banks tighten payment rules as fintech volumes accelerate",
    href: "/category/finance",
    time: "2m ago",
  },
  {
    id: "cloud-region",
    title: "New cloud region plans put Lagos and Nairobi in enterprise focus",
    href: "/category/technology",
    time: "12m ago",
  },
  {
    id: "startup-funding",
    title: "African startup funding rebounds as late-stage investors return",
    href: "/category/startups",
    time: "24m ago",
  },
  {
    id: "markets-fx",
    title: "FX volatility keeps treasury teams focused on dollar exposure",
    href: "/category/markets",
    time: "38m ago",
  },
];

export const africaBriefs: AfricaBriefCountry[] = [
  {
    id: "ghana",
    country: "Ghana",
    headlines: [
      "Cedi volatility keeps importers focused on forward cover",
      "Ghana fintech operators prepare for new interoperability rules",
      "Accra startup hubs push enterprise software partnerships",
      "Energy-sector debt talks remain central to budget planning",
    ],
  },
  {
    id: "nigeria",
    country: "Nigeria",
    headlines: [
      "Lagos data center capacity expands as cloud demand rises",
      "Banks increase investment in fraud monitoring infrastructure",
      "Naira pressure keeps pricing teams in weekly review cycles",
      "Consumer startups shift toward profitable urban clusters",
    ],
  },
  {
    id: "kenya",
    country: "Kenya",
    headlines: [
      "Nairobi AI policy working group targets public data standards",
      "M-Pesa ecosystem partners deepen SME credit products",
      "Logistics startups use route data to protect margins",
      "Kenyan shilling stability improves importer sentiment",
    ],
  },
  {
    id: "south-africa",
    country: "South Africa",
    headlines: [
      "Enterprise cloud spending remains resilient despite weak growth",
      "Johannesburg investors track private credit opportunities",
      "Retail banks test AI assistants for service operations",
      "Power reliability planning shapes data center site selection",
    ],
  },
  {
    id: "egypt",
    country: "Egypt",
    headlines: [
      "Egyptian fintechs prepare for cross-border payment expansion",
      "Currency reforms keep foreign investors cautiously engaged",
      "Cairo startup accelerators increase B2B software focus",
      "Logistics platforms benefit from regional trade corridors",
    ],
  },
  {
    id: "rwanda",
    country: "Rwanda",
    headlines: [
      "Kigali positions digital public infrastructure as export model",
      "AI skilling programs target healthcare and public services",
      "Regional events pipeline boosts business travel demand",
      "Fintech sandboxes attract early-stage compliance startups",
    ],
  },
];
