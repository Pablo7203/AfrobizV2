import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const env = loadEnv(resolve(root, ".env"));
const baseUrl = env.DIRECTUS_PUBLIC_URL ?? `http://localhost:${env.DIRECTUS_PORT ?? "8055"}`;

const expectedCollections = [
  "articles",
  "authors",
  "categories",
  "tags",
  "events",
  "newsletter_subscribers",
  "articles_tags",
];

await waitForDirectus();
const token = await login();

const collections = await request("/collections?limit=-1", token);
const existingCollections = new Set(collections.data.map((item) => item.collection));
const missingCollections = expectedCollections.filter((name) => !existingCollections.has(name));

if (missingCollections.length > 0) {
  throw new Error(`Missing collections: ${missingCollections.join(", ")}`);
}

const roles = await request("/roles?limit=-1", token);
const roleNames = new Set(roles.data.map((role) => role.name));
const missingRoles = ["Author", "Editor"].filter((name) => !roleNames.has(name));

if (missingRoles.length > 0) {
  throw new Error(`Missing roles: ${missingRoles.join(", ")}`);
}

const policies = await request("/policies?limit=-1", token);
const policyNames = new Set(policies.data.map((policy) => policy.name));
const missingPolicies = ["Author Access", "Editor Access"].filter(
  (name) => !policyNames.has(name),
);

if (missingPolicies.length > 0) {
  throw new Error(`Missing policies: ${missingPolicies.join(", ")}`);
}

const publicArticles = await fetch(`${baseUrl}/items/articles?limit=1`);
if (!publicArticles.ok) {
  throw new Error(`Public article endpoint failed: ${publicArticles.status}`);
}

console.log("Directus MVP verification passed.");

function loadEnv(path) {
  const values = {};
  const content = readFileSync(path, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    values[trimmed.slice(0, index)] = trimmed.slice(index + 1).replace(/^"|"$/g, "");
  }

  return values;
}

async function waitForDirectus() {
  const deadline = Date.now() + 60_000;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/server/health`);
      if (response.ok) return;
    } catch {
      // Directus is still starting.
    }

    await new Promise((resolveDelay) => setTimeout(resolveDelay, 2_000));
  }

  throw new Error(`Directus did not become healthy at ${baseUrl}`);
}

async function login() {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: env.DIRECTUS_ADMIN_EMAIL,
      password: env.DIRECTUS_ADMIN_PASSWORD,
    }),
  });

  if (!response.ok) {
    throw new Error(`Directus login failed: ${response.status} ${await response.text()}`);
  }

  const body = await response.json();
  return body.data.access_token;
}

async function request(path, token) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`GET ${path} failed: ${response.status} ${await response.text()}`);
  }

  return response.json();
}
