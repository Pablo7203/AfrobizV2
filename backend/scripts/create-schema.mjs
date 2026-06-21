import { existsSync, readFileSync } from "node:fs";

function loadLocalEnv() {
  if (!existsSync(".env")) {
    return {};
  }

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

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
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

async function exists(path, token) {
  try {
    await request(path, { token });
    return true;
  } catch (error) {
    if (error.status === 404 || error.status === 403) return false;
    throw error;
  }
}

async function createCollection(token, collection, meta = {}) {
  if (await exists(`/collections/${collection}`, token)) {
    console.log(`skip collection ${collection}`);
    return;
  }

  await request("/collections", {
    method: "POST",
    token,
    body: JSON.stringify({
      collection,
      meta: {
        collection,
        accountability: "all",
        archive_field: meta.archive_field ?? null,
        archive_value: meta.archive_value ?? null,
        collapse: "open",
        display_template: meta.display_template ?? null,
        hidden: meta.hidden ?? false,
        icon: meta.icon ?? "article",
        note: meta.note ?? null,
        sort_field: meta.sort_field ?? null,
      },
      schema: {
        name: collection,
      },
    }),
  });

  console.log(`create collection ${collection}`);
}

async function createField(token, collection, field) {
  if (await exists(`/fields/${collection}/${field.field}`, token)) {
    console.log(`skip field ${collection}.${field.field}`);
    return;
  }

  await request(`/fields/${collection}`, {
    method: "POST",
    token,
    body: JSON.stringify(field),
  });

  console.log(`create field ${collection}.${field.field}`);
}

async function upsertField(token, collection, field) {
  if (await exists(`/fields/${collection}/${field.field}`, token)) {
    await request(`/fields/${collection}/${field.field}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(field),
    });
    console.log(`update field ${collection}.${field.field}`);
    return;
  }

  await createField(token, collection, field);
}

async function getRelations(token) {
  const data = await request("/relations", { token });
  return data.data || [];
}

async function ensureFolder(token, name) {
  const existing = await request(`/folders?filter[name][_eq]=${encodeURIComponent(name)}&limit=1`, {
    token,
  });

  if (existing.data.length > 0) {
    console.log(`skip folder ${name}`);
    return existing.data[0].id;
  }

  const data = await request("/folders", {
    method: "POST",
    token,
    body: JSON.stringify({ name }),
  });

  console.log(`create folder ${name}`);
  return data.data.id;
}

async function createRelation(token, relation, existingRelations) {
  const existing = existingRelations.find(
    (item) =>
      item.collection === relation.collection &&
      item.field === relation.field &&
      item.related_collection === relation.related_collection,
  );

  if (existing) {
    await request(`/relations/${relation.collection}/${relation.field}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({
        meta: {
          ...existing.meta,
          ...relation.meta,
        },
        schema: relation.schema,
      }),
    });
    console.log(`update relation ${relation.collection}.${relation.field}`);
    return;
  }

  await request("/relations", {
    method: "POST",
    token,
    body: JSON.stringify(relation),
  });

  existingRelations.push(relation);
  console.log(`create relation ${relation.collection}.${relation.field}`);
}

function idField() {
  return {
    field: "id",
    type: "uuid",
    meta: {
      hidden: true,
      interface: "input",
      readonly: true,
      special: ["uuid"],
    },
    schema: {
      is_primary_key: true,
      is_nullable: false,
    },
  };
}

function stringField(field, options = {}) {
  return {
    field,
    type: "string",
    meta: {
      interface: options.interface || "input",
      note: options.note,
      options: options.options,
      readonly: options.readonly ?? false,
      required: options.required ?? false,
      sort: options.sort,
      width: options.width || "full",
    },
    schema: {
      default_value: options.default,
      is_nullable: !options.required,
      is_unique: options.unique ?? false,
      max_length: options.maxLength || 255,
    },
  };
}

function textField(field, options = {}) {
  return {
    field,
    type: "text",
    meta: {
      interface: options.interface || "input-multiline",
      note: options.note,
      options: options.options,
      required: options.required ?? false,
      width: options.width || "full",
    },
    schema: {
      is_nullable: !options.required,
    },
  };
}

function jsonField(field, options = {}) {
  return {
    field,
    type: "json",
    meta: {
      interface: options.interface || "tags",
      note: options.note,
      options: options.options,
      required: options.required ?? false,
      width: options.width || "full",
    },
    schema: {
      is_nullable: !options.required,
    },
  };
}

function booleanField(field, defaultValue = false) {
  return {
    field,
    type: "boolean",
    meta: {
      interface: "boolean",
      required: false,
      width: "half",
    },
    schema: {
      default_value: defaultValue,
      is_nullable: false,
    },
  };
}

function requiredBooleanField(field, defaultValue = false) {
  const fieldDefinition = booleanField(field, defaultValue);
  fieldDefinition.meta.required = true;
  fieldDefinition.schema.is_nullable = false;
  return fieldDefinition;
}

function integerField(field, options = {}) {
  return {
    field,
    type: "integer",
    meta: {
      interface: "input",
      required: options.required ?? false,
      width: options.width || "half",
    },
    schema: {
      default_value: options.default,
      is_nullable: !options.required,
    },
  };
}

function decimalField(field, options = {}) {
  return {
    field,
    type: "decimal",
    meta: {
      interface: "input",
      required: options.required ?? false,
      width: options.width || "half",
    },
    schema: {
      is_nullable: !options.required,
      numeric_precision: 18,
      numeric_scale: 4,
    },
  };
}

function dateTimeField(field, options = {}) {
  return {
    field,
    type: "dateTime",
    meta: {
      interface: "datetime",
      readonly: options.readonly ?? false,
      required: options.required ?? false,
      special: options.special,
      width: options.width || "half",
    },
    schema: {
      is_nullable: !options.required,
    },
  };
}

function dateField(field, options = {}) {
  return {
    field,
    type: "date",
    meta: {
      interface: "datetime",
      required: options.required ?? false,
      width: options.width || "half",
    },
    schema: {
      is_nullable: !options.required,
    },
  };
}

function fileField(field) {
  return {
    field,
    type: "uuid",
    meta: {
      interface: "file-image",
      special: ["file"],
      width: "full",
    },
    schema: {
      is_nullable: true,
    },
  };
}

function m2oField(field, template, options = {}) {
  return {
    field,
    type: options.type || "integer",
    meta: {
      interface: "select-dropdown-m2o",
      options: {
        template,
      },
      required: options.required ?? false,
      special: ["m2o"],
      width: options.width || "half",
    },
    schema: {
      is_nullable: !options.required,
    },
  };
}

function m2mAliasField(field, template) {
  return {
    field,
    type: "alias",
    meta: {
      interface: "list-m2m",
      options: {
        template,
      },
      special: ["m2m"],
      width: "full",
    },
  };
}

function statusField(defaultValue = "draft") {
  return stringField("status", {
    default: defaultValue,
    interface: "select-dropdown",
    maxLength: 32,
    required: true,
    width: "half",
    options: {
      choices: [
        { text: "Draft", value: "draft" },
        { text: "Review", value: "review" },
        { text: "Published", value: "published" },
        { text: "Archived", value: "archived" },
      ],
    },
  });
}

function urlField(field) {
  return stringField(field, {
    interface: "input",
    maxLength: 512,
    width: "full",
  });
}

function seoFields() {
  return [
    stringField("seo_title", {
      maxLength: 70,
      note: "Recommended: 50-60 characters for search results.",
    }),
    textField("seo_description", {
      note: "Recommended: 140-160 characters. Keep it clear and specific.",
    }),
    fileField("og_image"),
    urlField("canonical_url"),
    booleanField("no_index", false),
  ];
}

function relation(collection, field, related_collection, options = {}) {
  return {
    collection,
    field,
    related_collection,
    meta: {
      many_collection: collection,
      many_field: field,
      one_collection: related_collection,
      one_field: options.one_field ?? null,
      one_deselect_action: options.one_deselect_action ?? "nullify",
      junction_field: options.junction_field ?? null,
      sort_field: options.sort_field ?? null,
    },
    schema: {
      on_delete: options.on_delete ?? "SET NULL",
    },
  };
}

const collections = [
  ["authors", { icon: "person", display_template: "{{name}}" }],
  ["categories", { icon: "folder", display_template: "{{name}}", sort_field: "sort_order" }],
  ["tags", { icon: "sell", display_template: "{{name}}" }],
  ["articles", { icon: "article", display_template: "{{title}}", archive_field: "status", archive_value: "archived" }],
  ["events", { icon: "event", display_template: "{{title}}", archive_field: "status", archive_value: "archived" }],
  ["reports", { icon: "picture_as_pdf", display_template: "{{title}}", archive_field: "status", archive_value: "archived" }],
  ["homepage_sections", { icon: "dashboard", display_template: "{{title}}", sort_field: "sort_order" }],
  ["market_items", { icon: "monitoring", display_template: "{{name}} {{symbol}}", sort_field: "display_order" }],
  ["funding_items", { icon: "payments", display_template: "{{company_name}}", sort_field: "funding_date" }],
  ["newsletter_subscribers", { icon: "mail", display_template: "{{email}}" }],
  ["contact_messages", { icon: "contact_mail", display_template: "{{subject}} - {{email}}", archive_field: "status", archive_value: "archived" }],
  ["articles_tags", { icon: "link", hidden: true }],
  ["homepage_sections_articles", { icon: "link", hidden: true }],
];

const fields = {
  authors: [
    idField(),
    stringField("name", { required: true, width: "half" }),
    stringField("slug", { required: true, unique: true, width: "half" }),
    stringField("role", { width: "half" }),
    textField("bio"),
    fileField("photo"),
    stringField("email", { interface: "input", maxLength: 255, width: "half" }),
    urlField("x_url"),
    urlField("linkedin_url"),
    ...seoFields(),
    dateTimeField("created_at", { readonly: true, special: ["date-created"] }),
    dateTimeField("updated_at", { readonly: true, special: ["date-updated"] }),
  ],
  categories: [
    idField(),
    stringField("name", { required: true, width: "half" }),
    stringField("slug", { required: true, unique: true, width: "half" }),
    textField("description"),
    stringField("color", { default: "#FF6B00", interface: "select-color", maxLength: 32, width: "half" }),
    integerField("sort_order", { default: 0 }),
    booleanField("is_active", true),
    ...seoFields(),
  ],
  tags: [
    idField(),
    stringField("name", { required: true, width: "half" }),
    stringField("slug", { required: true, unique: true, width: "half" }),
  ],
  articles: [
    idField(),
    statusField(),
    stringField("title", { required: true }),
    stringField("slug", { required: true, unique: true }),
    textField("summary", { required: true }),
    textField("body", { interface: "input-rich-text-html", required: true }),
    fileField("featured_image"),
    m2oField("author", "{{name}}", { required: true }),
    m2oField("category", "{{name}}", { required: true }),
    m2mAliasField("tags", "{{name}}"),
    booleanField("is_featured", false),
    booleanField("is_breaking", false),
    integerField("reading_time", { default: 3, required: true }),
    dateTimeField("published_at"),
    ...seoFields(),
    dateTimeField("created_at", { readonly: true, special: ["date-created"] }),
    dateTimeField("updated_at", { readonly: true, special: ["date-updated"] }),
  ],
  events: [
    idField(),
    statusField(),
    stringField("title", { required: true }),
    stringField("slug", { required: true, unique: true }),
    textField("description", { required: true }),
    dateTimeField("event_date", { required: true }),
    stringField("location", { required: true }),
    stringField("country", { width: "half" }),
    m2oField("category", "{{name}}"),
    urlField("registration_url"),
    fileField("featured_image"),
    booleanField("is_featured", false),
    ...seoFields(),
  ],
  reports: [
    idField(),
    statusField(),
    stringField("title", { required: true }),
    stringField("slug", { required: true, unique: true }),
    textField("summary", { required: true }),
    fileField("cover_image"),
    m2oField("category", "{{name}}"),
    stringField("country", { width: "half" }),
    integerField("year", { required: true }),
    integerField("page_count", { required: true }),
    urlField("download_url"),
    booleanField("is_premium", false),
    dateTimeField("published_at"),
    ...seoFields(),
  ],
  homepage_sections: [
    idField(),
    stringField("section_key", { required: true, unique: true, width: "half" }),
    stringField("title", { required: true }),
    textField("subtitle"),
    fileField("visual"),
    stringField("layout_type", {
      default: "grid",
      interface: "select-dropdown",
      width: "half",
      options: {
        choices: [
          { text: "Hero", value: "hero" },
          { text: "Grid", value: "grid" },
          { text: "List", value: "list" },
          { text: "Dashboard", value: "dashboard" },
          { text: "Ticker", value: "ticker" },
        ],
      },
    }),
    m2mAliasField("articles", "{{title}}"),
    integerField("sort_order", { default: 0 }),
    booleanField("is_active", true),
  ],
  market_items: [
    idField(),
    stringField("name", { required: true, width: "half" }),
    stringField("symbol", { required: true, unique: true, width: "half" }),
    stringField("market_type", {
      required: true,
      interface: "select-dropdown",
      width: "half",
      options: {
        choices: [
          { text: "Currency", value: "currency" },
          { text: "Index", value: "index" },
          { text: "Commodity", value: "commodity" },
          { text: "Bond", value: "bond" },
          { text: "Equity", value: "equity" },
        ],
      },
    }),
    decimalField("current_value", { required: true }),
    decimalField("change_value"),
    decimalField("change_percent"),
    stringField("trend", {
      default: "flat",
      interface: "select-dropdown",
      width: "half",
      options: {
        choices: [
          { text: "Up", value: "up" },
          { text: "Down", value: "down" },
          { text: "Flat", value: "flat" },
        ],
      },
    }),
    integerField("display_order", { default: 0 }),
    dateTimeField("updated_at", { readonly: true, special: ["date-updated"] }),
  ],
  funding_items: [
    idField(),
    stringField("company_name", { required: true }),
    stringField("country", { required: true, width: "half" }),
    stringField("amount", { required: true, width: "half" }),
    stringField("sector", { width: "half" }),
    stringField("funding_stage", { width: "half" }),
    dateField("funding_date"),
    textField("investors"),
    urlField("source_url"),
    booleanField("is_featured", false),
  ],
  newsletter_subscribers: [
    idField(),
    stringField("email", { required: true, unique: true, width: "half" }),
    stringField("first_name", { width: "half" }),
    stringField("last_name", { width: "half" }),
    stringField("source", { default: "website", width: "half" }),
    jsonField("interests", {
      interface: "select-multiple-dropdown",
      options: {
        choices: [
          { text: "Business", value: "Business" },
          { text: "Technology", value: "Technology" },
          { text: "Startups", value: "Startups" },
          { text: "Markets", value: "Markets" },
          { text: "Politics", value: "Politics" },
          { text: "Money", value: "Money" },
          { text: "Industries", value: "Industries" },
          { text: "Reports", value: "Reports" },
          { text: "Events", value: "Events" },
        ],
      },
    }),
    stringField("status", {
      default: "active",
      interface: "select-dropdown",
      required: true,
      width: "half",
      options: {
        choices: [
          { text: "Active", value: "active" },
          { text: "Unsubscribed", value: "unsubscribed" },
          { text: "Bounced", value: "bounced" },
          { text: "Blocked", value: "blocked" },
        ],
      },
    }),
    dateTimeField("subscribed_at", { readonly: true, special: ["date-created"] }),
    dateTimeField("unsubscribed_at"),
    requiredBooleanField("consent", false),
    stringField("ip_address", { maxLength: 64, width: "half" }),
    textField("user_agent"),
  ],
  contact_messages: [
    idField(),
    stringField("full_name", { required: true, width: "half" }),
    stringField("email", { required: true, width: "half" }),
    stringField("company", { width: "half" }),
    stringField("subject", { required: true }),
    textField("message", { required: true }),
    stringField("status", {
      default: "new",
      interface: "select-dropdown",
      required: true,
      width: "half",
      options: {
        choices: [
          { text: "New", value: "new" },
          { text: "In Review", value: "in_review" },
          { text: "Responded", value: "responded" },
          { text: "Archived", value: "archived" },
        ],
      },
    }),
    stringField("source", { default: "website", width: "half" }),
    dateTimeField("created_at", { readonly: true, special: ["date-created"] }),
    dateTimeField("responded_at"),
  ],
  articles_tags: [
    idField(),
    m2oField("articles_id", "{{title}}", { required: true }),
    m2oField("tags_id", "{{name}}", { required: true }),
  ],
  homepage_sections_articles: [
    idField(),
    m2oField("homepage_sections_id", "{{title}}", { required: true }),
    m2oField("articles_id", "{{title}}", { required: true }),
    integerField("sort_order", { default: 0 }),
  ],
};

const relationDefinitions = [
  relation("authors", "photo", "directus_files"),
  relation("authors", "og_image", "directus_files"),
  relation("categories", "og_image", "directus_files"),
  relation("articles", "featured_image", "directus_files"),
  relation("articles", "og_image", "directus_files"),
  relation("articles", "author", "authors"),
  relation("articles", "category", "categories"),
  relation("events", "featured_image", "directus_files"),
  relation("events", "og_image", "directus_files"),
  relation("events", "category", "categories"),
  relation("reports", "cover_image", "directus_files"),
  relation("reports", "og_image", "directus_files"),
  relation("reports", "category", "categories"),
  relation("homepage_sections", "visual", "directus_files"),
  relation("articles_tags", "articles_id", "articles", {
    on_delete: "CASCADE",
    one_field: "tags",
    one_deselect_action: "delete",
    junction_field: "tags_id",
  }),
  relation("articles_tags", "tags_id", "tags", { on_delete: "CASCADE" }),
  relation("homepage_sections_articles", "homepage_sections_id", "homepage_sections", {
    on_delete: "CASCADE",
    one_field: "articles",
    one_deselect_action: "delete",
    junction_field: "articles_id",
    sort_field: "sort_order",
  }),
  relation("homepage_sections_articles", "articles_id", "articles", { on_delete: "CASCADE" }),
];

const patchExistingFields = new Set(["newsletter_subscribers.status"]);

const mediaFolders = ["Articles", "Authors", "Events", "Reports", "Homepage", "General"];

const defaultCategories = [
  ["Business", "business", "Corporate strategy, trade, infrastructure, operating models, and companies shaping African growth.", "#FF6B00", 10],
  ["Technology", "technology", "Telecoms, cloud, AI, cybersecurity, and technologies reshaping African economies.", "#2563EB", 20],
  ["Startups", "startups", "Funding, founders, venture capital, and African platform companies.", "#16A34A", 30],
  ["Markets", "markets", "Capital flows, currencies, commodities, public markets, and investor sentiment.", "#0B0B0B", 40],
  ["Africa Brief", "africa-brief", "Country-by-country intelligence on business, policy, and regional signals.", "#FF6B00", 50],
  ["Opinion", "opinion", "Executive commentary, analyst columns, and informed market views.", "#7C3AED", 60],
  ["Politics", "politics", "Political risk, elections, policy, regulation, and market-moving decisions.", "#DC2626", 70],
  ["Money", "money", "Banking, personal finance, payments, wealth, lending, and digital assets.", "#16A34A", 80],
  ["Industries", "industries", "Sector intelligence across energy, telecoms, logistics, healthcare, and manufacturing.", "#0891B2", 90],
];

async function seedCategories(token) {
  for (const [name, slug, description, color, sort_order] of defaultCategories) {
    const existing = await request(
      `/items/categories?filter[slug][_eq]=${encodeURIComponent(slug)}&limit=1`,
      { token },
    );

    if (existing.data.length > 0) {
      console.log(`skip category ${slug}`);
      continue;
    }

    await request("/items/categories", {
      method: "POST",
      token,
      body: JSON.stringify({
        name,
        slug,
        description,
        color,
        sort_order,
        is_active: true,
      }),
    });

    console.log(`seed category ${slug}`);
  }
}

async function main() {
  const token = await login();

  for (const folder of mediaFolders) {
    await ensureFolder(token, folder);
  }

  for (const [collection, meta] of collections) {
    await createCollection(token, collection, meta);
  }

  for (const [collection, collectionFields] of Object.entries(fields)) {
    for (const field of collectionFields) {
      if (patchExistingFields.has(`${collection}.${field.field}`)) {
        await upsertField(token, collection, field);
      } else {
        await createField(token, collection, field);
      }
    }
  }

  const existingRelations = await getRelations(token);
  for (const relationDefinition of relationDefinitions) {
    await createRelation(token, relationDefinition, existingRelations);
  }

  await seedCategories(token);
  console.log("Directus schema is ready for Afritechbizhub.");
}

main().catch((error) => {
  console.error(error.message);
  if (error.data) {
    console.error(JSON.stringify(error.data, null, 2));
  }
  process.exit(1);
});
