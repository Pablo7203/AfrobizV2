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
const results = [];

function pass(area, check, detail = "") {
  results.push({ status: "PASS", area, check, detail });
}

function warn(area, check, detail = "") {
  results.push({ status: "WARN", area, check, detail });
}

function fail(area, check, detail = "") {
  results.push({ status: "FAIL", area, check, detail });
}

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
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  return { response, data, text };
}

async function requestOk(path, options = {}) {
  const { response, data, text } = await request(path, options);
  if (!response.ok) {
    const message = data?.errors?.map((error) => error.message).join("; ") || text;
    throw new Error(`${options.method || "GET"} ${path} failed: ${response.status} ${message}`);
  }
  return data;
}

async function login() {
  const data = await requestOk("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
    }),
  });
  return data.data.access_token;
}

function fieldMap(fields) {
  return new Map(fields.map((field) => [field.field, field]));
}

function hasField(fields, field) {
  return fields.has(field);
}

function isRequired(fields, field) {
  const item = fields.get(field);
  return Boolean(item?.meta?.required || item?.schema?.is_nullable === false);
}

function isUnique(fields, field) {
  return Boolean(fields.get(field)?.schema?.is_unique);
}

function statusHasWorkflow(fields) {
  const choices = fields.get("status")?.meta?.options?.choices ?? [];
  const values = choices.map((choice) => choice.value);
  return ["draft", "review", "published", "archived"].every((status) => values.includes(status));
}

function relationExists(relations, collection, field, relatedCollection) {
  return relations.some(
    (relation) =>
      relation.collection === collection &&
      relation.field === field &&
      relation.related_collection === relatedCollection,
  );
}

async function auditSchema(token) {
  const requiredCollections = [
    "articles",
    "authors",
    "categories",
    "tags",
    "events",
    "reports",
    "homepage_sections",
    "market_items",
    "funding_items",
    "newsletter_subscribers",
    "contact_messages",
  ];

  const collectionFields = {};

  for (const collection of requiredCollections) {
    const collectionData = await requestOk(`/collections/${collection}`, { token });
    if (collectionData.data?.collection === collection) {
      pass("Schema", `${collection} collection exists`);
    } else {
      fail("Schema", `${collection} collection exists`, "Unexpected collection response.");
    }

    const fields = await requestOk(`/fields/${collection}`, { token });
    collectionFields[collection] = fieldMap(fields.data ?? []);
  }

  const checks = {
    articles: {
      required: ["title", "slug", "summary", "body", "author", "category", "reading_time"],
      unique: ["slug"],
      timestamps: ["created_at", "updated_at"],
      status: true,
      sort: [],
    },
    authors: {
      required: ["name", "slug"],
      unique: ["slug"],
      timestamps: ["created_at", "updated_at"],
    },
    categories: {
      required: ["name", "slug"],
      unique: ["slug"],
      sort: ["sort_order"],
    },
    tags: {
      required: ["name", "slug"],
      unique: ["slug"],
    },
    events: {
      required: ["title", "slug", "description", "event_date", "location"],
      unique: ["slug"],
      status: true,
    },
    reports: {
      required: ["title", "slug", "summary", "year", "page_count"],
      unique: ["slug"],
      status: true,
    },
    homepage_sections: {
      required: ["section_key", "title"],
      unique: ["section_key"],
      sort: ["sort_order"],
    },
    market_items: {
      required: ["name", "symbol", "market_type", "current_value"],
      unique: ["symbol"],
      sort: ["display_order"],
    },
    funding_items: {
      required: ["company_name", "country", "amount"],
    },
    newsletter_subscribers: {
      required: ["email", "status", "consent"],
      unique: ["email"],
      timestamps: ["subscribed_at"],
    },
    contact_messages: {
      required: ["full_name", "email", "subject", "message", "status"],
      timestamps: ["created_at"],
    },
  };

  for (const [collection, config] of Object.entries(checks)) {
    const fields = collectionFields[collection];

    for (const field of config.required ?? []) {
      if (!hasField(fields, field)) {
        fail("Schema", `${collection}.${field} exists`);
      } else if (!isRequired(fields, field)) {
        warn("Schema", `${collection}.${field} required`, "Field exists but Directus may not enforce required/null at the database level.");
      } else {
        pass("Schema", `${collection}.${field} required`);
      }
    }

    for (const field of config.unique ?? []) {
      if (isUnique(fields, field)) pass("Schema", `${collection}.${field} unique`);
      else fail("Schema", `${collection}.${field} unique`);
    }

    for (const field of config.timestamps ?? []) {
      if (hasField(fields, field)) pass("Schema", `${collection}.${field} timestamp exists`);
      else fail("Schema", `${collection}.${field} timestamp exists`);
    }

    for (const field of config.sort ?? []) {
      if (hasField(fields, field)) pass("Schema", `${collection}.${field} sort field exists`);
      else fail("Schema", `${collection}.${field} sort field exists`);
    }

    if (config.status) {
      if (hasField(fields, "status") && statusHasWorkflow(fields)) {
        pass("Workflow", `${collection}.status workflow choices`);
      } else {
        fail("Workflow", `${collection}.status workflow choices`);
      }
    }
  }

  const seoCollections = ["articles", "categories", "authors", "events", "reports"];
  const seoFields = ["seo_title", "seo_description", "og_image", "canonical_url", "no_index"];
  for (const collection of seoCollections) {
    for (const field of seoFields) {
      if (hasField(collectionFields[collection], field)) {
        pass("SEO", `${collection}.${field} exists`);
      } else {
        fail("SEO", `${collection}.${field} exists`);
      }
    }
  }

  return collectionFields;
}

async function auditRelationships(token) {
  const data = await requestOk("/relations", { token });
  const relations = data.data ?? [];
  const expected = [
    ["articles", "author", "authors"],
    ["articles", "category", "categories"],
    ["articles_tags", "articles_id", "articles"],
    ["articles_tags", "tags_id", "tags"],
    ["events", "category", "categories"],
    ["reports", "category", "categories"],
    ["homepage_sections_articles", "homepage_sections_id", "homepage_sections"],
    ["homepage_sections_articles", "articles_id", "articles"],
  ];

  for (const [collection, field, related] of expected) {
    if (relationExists(relations, collection, field, related)) {
      pass("Relationships", `${collection}.${field} -> ${related}`);
    } else {
      fail("Relationships", `${collection}.${field} -> ${related}`);
    }
  }
}

async function auditRoles(token) {
  const roles = await requestOk("/roles?fields=id,name", { token });
  const roleNames = roles.data.map((role) => role.name);

  for (const role of ["Editor", "Writer", "Public API Reader"]) {
    if (roleNames.includes(role)) pass("Roles", `${role} role exists`);
    else fail("Roles", `${role} role exists`);
  }

  const policies = await requestOk("/policies?fields=id,name,admin_access,app_access", { token });
  const hasAdminPolicy = policies.data.some((policy) => policy.admin_access === true);
  if (hasAdminPolicy) pass("Roles", "Administrator/full admin policy available");
  else warn("Roles", "Administrator/full admin policy available", "No admin_access policy found via API.");
}

async function auditPublicApi() {
  const published = await request("/items/articles?filter[status][_eq]=published&limit=1&fields=id,title,status");
  if (published.response.ok && (published.data?.data?.length ?? 0) > 0) {
    pass("Public API", "published articles accessible");
  } else {
    fail("Public API", "published articles accessible", `HTTP ${published.response.status}`);
  }

  for (const status of ["draft", "review", "archived"]) {
    const response = await request(`/items/articles?filter[status][_eq]=${status}&limit=1&fields=id,title,status`);
    if (response.response.ok && (response.data?.data?.length ?? 0) === 0) {
      pass("Public API", `${status} articles hidden`);
    } else {
      fail("Public API", `${status} articles hidden`, `HTTP ${response.response.status}`);
    }
  }

  const authorEmail = await request("/items/authors?fields=id,name,email&limit=1");
  if (authorEmail.response.status === 403) {
    pass("Public API", "author email blocked");
  } else {
    fail("Public API", "author email blocked", `HTTP ${authorEmail.response.status}`);
  }

  const newsletterRead = await request("/items/newsletter_subscribers?limit=1");
  if (newsletterRead.response.status === 403) pass("Public API", "newsletter read blocked");
  else fail("Public API", "newsletter read blocked", `HTTP ${newsletterRead.response.status}`);

  const contactRead = await request("/items/contact_messages?limit=1");
  if (contactRead.response.status === 403) pass("Public API", "contact messages read blocked");
  else fail("Public API", "contact messages read blocked", `HTTP ${contactRead.response.status}`);

  const articleCreate = await request("/items/articles", {
    method: "POST",
    body: JSON.stringify({ title: "Forbidden Test" }),
  });
  if (articleCreate.response.status === 403) pass("Public API", "public article create blocked");
  else fail("Public API", "public article create blocked", `HTTP ${articleCreate.response.status}`);

  const unique = Date.now();
  const newsletterCreate = await request("/items/newsletter_subscribers", {
    method: "POST",
    body: JSON.stringify({
      email: `audit-${unique}@afritechbizhub.test`,
      first_name: "Audit",
      source: "backend-audit",
      interests: ["Business"],
      consent: true,
    }),
  });
  if ([200, 204].includes(newsletterCreate.response.status)) pass("Public API", "public newsletter create allowed");
  else fail("Public API", "public newsletter create allowed", `HTTP ${newsletterCreate.response.status}`);

  const contactCreate = await request("/items/contact_messages", {
    method: "POST",
    body: JSON.stringify({
      full_name: "Audit Runner",
      email: `contact-audit-${unique}@afritechbizhub.test`,
      subject: "Backend audit",
      message: "Verifying create-only public contact submissions.",
      source: "backend-audit",
    }),
  });
  if ([200, 204].includes(contactCreate.response.status)) pass("Public API", "public contact create allowed");
  else fail("Public API", "public contact create allowed", `HTTP ${contactCreate.response.status}`);
}

async function auditMedia(token) {
  const folders = await requestOk("/folders?fields=id,name&sort=name", { token });
  const expectedFolders = ["Articles", "Authors", "Events", "Reports", "Homepage", "General"];
  for (const folder of expectedFolders) {
    if (folders.data.some((item) => item.name === folder)) pass("Media", `${folder} folder exists`);
    else fail("Media", `${folder} folder exists`);
  }

  const general = folders.data.find((item) => item.name === "General");
  const form = new FormData();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#ff6b00"/></svg>`;
  form.append("file", new Blob([svg], { type: "image/svg+xml" }), "audit-upload.svg");
  form.append("title", "Audit Upload");
  if (general?.id) form.append("folder", general.id);

  const upload = await request("/files", {
    method: "POST",
    token,
    body: form,
  });

  const fileId = upload.data?.data?.id;
  if (upload.response.ok && fileId) {
    pass("Media", "admin file upload works");
    const asset = await request(`/assets/${fileId}`);
    if (asset.response.ok) pass("Media", "public asset read works");
    else fail("Media", "public asset read works", `HTTP ${asset.response.status}`);
  } else {
    fail("Media", "admin file upload works", `HTTP ${upload.response.status}`);
  }

  if (env.MAX_PAYLOAD_SIZE) {
    pass("Media", "upload payload limit configured", `MAX_PAYLOAD_SIZE=${env.MAX_PAYLOAD_SIZE}`);
  } else {
    warn("Media", "upload payload limit configured", "MAX_PAYLOAD_SIZE is not set.");
  }
}

async function auditApiQueries() {
  const queries = [
    ["Homepage breaking news", "/items/articles?filter[status][_eq]=published&filter[is_breaking][_eq]=true&limit=4"],
    ["Homepage market items", "/items/market_items?sort=display_order&limit=10"],
    ["Homepage funding items", "/items/funding_items?sort=-funding_date&limit=10"],
    ["Article by slug", "/items/articles?filter[status][_eq]=published&filter[slug][_eq]=flutterwave-global-expansion&limit=1"],
    ["Articles by category", "/items/articles?filter[status][_eq]=published&filter[category][slug][_eq]=business&limit=6"],
    ["Related articles", "/items/articles?filter[status][_eq]=published&filter[category][slug][_eq]=business&limit=3"],
    ["Events", "/items/events?filter[status][_eq]=published&sort=event_date&limit=8"],
    ["Reports", "/items/reports?filter[status][_eq]=published&sort=-published_at&limit=8"],
    ["Search", "/items/articles?filter[status][_eq]=published&filter[_or][0][title][_icontains]=Africa&filter[_or][1][summary][_icontains]=Africa&limit=8"],
    ["Author profile", "/items/authors?filter[slug][_eq]=ama-mensah&fields=id,name,slug,role,bio,photo&limit=1"],
  ];

  for (const [name, path] of queries) {
    const started = performance.now();
    const response = await request(path);
    const elapsed = Math.round(performance.now() - started);
    if (response.response.ok) {
      pass("API Queries", `${name} query`, `${elapsed}ms`);
      if (elapsed > 1000) warn("Performance", `${name} response time`, `${elapsed}ms`);
      else pass("Performance", `${name} response time`, `${elapsed}ms`);
    } else {
      fail("API Queries", `${name} query`, `HTTP ${response.response.status}`);
    }
  }
}

function auditEnvironment() {
  const required = [
    "PUBLIC_URL",
    "KEY",
    "SECRET",
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD",
    "DATABASE_CLIENT",
    "DATABASE_HOST",
    "DATABASE_PORT",
    "DATABASE_DATABASE",
    "DATABASE_USER",
    "DATABASE_PASSWORD",
    "CORS_ENABLED",
    "CORS_ORIGIN",
  ];

  for (const key of required) {
    if (env[key]) pass("Environment", `${key} configured`);
    else fail("Environment", `${key} configured`);
  }

  for (const key of ["KEY", "SECRET"]) {
    if ((env[key] ?? "").length >= 64 && !env[key].includes("replace-with")) {
      pass("Environment", `${key} strength`);
    } else {
      fail("Environment", `${key} strength`, "Use a 64-character random value from openssl rand -hex 32.");
    }
  }

  if (baseUrl.startsWith("https://")) {
    pass("Environment", "PUBLIC_URL uses HTTPS");
  } else if (baseUrl.includes("localhost") || baseUrl.includes("127.0.0.1")) {
    warn("Environment", "PUBLIC_URL uses HTTPS", "Local development URL is not HTTPS. Production must use HTTPS.");
  } else {
    fail("Environment", "PUBLIC_URL uses HTTPS", `Current PUBLIC_URL=${baseUrl}`);
  }

  if ((env.CORS_ORIGIN ?? "").includes("*")) {
    fail("Environment", "CORS origin restricted", "Wildcard CORS is unsafe for production.");
  } else {
    pass("Environment", "CORS origin restricted", env.CORS_ORIGIN);
  }
}

function auditDeploymentArtifacts() {
  const files = [".env.production.example", "DEPLOYMENT.md", "ecosystem.config.js"];
  for (const file of files) {
    if (existsSync(file)) pass("Deployment", `${file} exists`);
    else fail("Deployment", `${file} exists`);
  }

  const deployment = existsSync("DEPLOYMENT.md") ? readFileSync("DEPLOYMENT.md", "utf8") : "";
  const expected = ["pm2 startup", "nginx", "certbot", "pg_dump", "tar -czf", "NEXT_PUBLIC_DIRECTUS_URL"];
  for (const text of expected) {
    if (deployment.includes(text)) pass("Deployment", `deployment docs include ${text}`);
    else fail("Deployment", `deployment docs include ${text}`);
  }

  warn("Deployment", "production PM2/Nginx/SSL live checks", "Not verifiable from local development. Verify on Hostinger VPS after deployment.");
}

async function main() {
  const health = await request("/server/health");
  if (health.response.ok) pass("Health", "Directus health endpoint");
  else fail("Health", "Directus health endpoint", `HTTP ${health.response.status}`);

  const token = await login();
  await auditSchema(token);
  await auditRelationships(token);
  await auditRoles(token);
  await auditPublicApi();
  await auditMedia(token);
  await auditApiQueries();
  auditEnvironment();
  auditDeploymentArtifacts();

  const order = { FAIL: 0, WARN: 1, PASS: 2 };
  results.sort((a, b) => order[a.status] - order[b.status] || a.area.localeCompare(b.area));

  for (const result of results) {
    const detail = result.detail ? ` - ${result.detail}` : "";
    console.log(`[${result.status}] ${result.area}: ${result.check}${detail}`);
  }

  const counts = results.reduce(
    (acc, result) => {
      acc[result.status] += 1;
      return acc;
    },
    { PASS: 0, WARN: 0, FAIL: 0 },
  );

  console.log(`\nSummary: ${counts.PASS} passed, ${counts.WARN} warnings, ${counts.FAIL} failed.`);
  if (counts.FAIL > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message);
  if (error.data) console.error(JSON.stringify(error.data, null, 2));
  process.exit(1);
});
