import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const env = loadEnv(resolve(root, ".env"));
const baseUrl = env.DIRECTUS_PUBLIC_URL ?? `http://localhost:${env.DIRECTUS_PORT ?? "8055"}`;

const requiredEnv = [
  "DIRECTUS_ADMIN_EMAIL",
  "DIRECTUS_ADMIN_PASSWORD",
  "POSTGRES_DB",
  "POSTGRES_USER",
];

for (const key of requiredEnv) {
  if (!env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const statusChoices = [
  { text: "Draft", value: "draft" },
  { text: "Review", value: "review" },
  { text: "Scheduled", value: "scheduled" },
  { text: "Published", value: "published" },
  { text: "Archived", value: "archived" },
];

const eventStatusChoices = [
  { text: "Draft", value: "draft" },
  { text: "Published", value: "published" },
  { text: "Cancelled", value: "cancelled" },
  { text: "Archived", value: "archived" },
];

const eventTypeChoices = [
  { text: "Conference", value: "conference" },
  { text: "Webinar", value: "webinar" },
  { text: "Meetup", value: "meetup" },
  { text: "Briefing", value: "briefing" },
  { text: "Launch", value: "launch" },
];

await waitForDirectus();
const token = await login();

await createCollections();
await createFields();
await createRelations();
const access = await createRolesAndPolicies();
await createPermissions(access);
await applyIndexes();

console.log("Directus MVP setup complete.");

function loadEnv(path) {
  const values = {};
  const content = readFileSync(path, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1).replace(/^"|"$/g, "");
    values[key] = value;
  }

  return values;
}

async function waitForDirectus() {
  const deadline = Date.now() + 120_000;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/server/health`);
      if (response.ok) return;
    } catch {
      // Directus is still starting.
    }

    await delay(2_000);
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

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;

  if (response.status === 429) {
    const retryAfter = Number(response.headers.get("retry-after") ?? "5");
    await delay((retryAfter + 1) * 1000);
    return request(path, options);
  }

  if (!response.ok) {
    const duplicate =
      response.status === 400 &&
      (JSON.stringify(body).toLowerCase().includes("already exists") ||
        JSON.stringify(body).toLowerCase().includes("already has an associated relationship"));

    if (duplicate) {
      return null;
    }

    throw new Error(`${options.method ?? "GET"} ${path} failed: ${response.status} ${text}`);
  }

  return body;
}

async function createCollections() {
  const collections = [
    collection("articles", "Articles", "newspaper", "Editorial", "title"),
    collection("authors", "Authors", "person", "Editorial", "name"),
    collection("categories", "Categories", "category", "Editorial", "name"),
    collection("tags", "Tags", "local_offer", "Editorial", "name"),
    collection("events", "Events", "event", "Editorial", "title"),
    collection("newsletter_subscribers", "Newsletter Subscribers", "mail", "Audience", "email"),
    collection("articles_tags", "Articles Tags", "join_inner", "System", "id", true),
  ];

  for (const payload of collections) {
    await request("/collections", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}

function collection(name, singular, icon, group, displayTemplate, hidden = false) {
  const usesStatusArchive = ["articles", "events"].includes(name);

  return {
    collection: name,
    meta: {
      icon,
      note: `${singular} collection for AFRITECHBIZHUB MVP`,
      display_template: `{{${displayTemplate}}}`,
      hidden,
      group: null,
      singleton: false,
      sort_field: null,
      archive_field: usesStatusArchive ? "status" : null,
      archive_value: usesStatusArchive ? "archived" : null,
      unarchive_value: usesStatusArchive ? "draft" : null,
    },
    schema: {},
  };
}

async function createFields() {
  const fields = {
    authors: [
      uuidPrimaryKey(),
      stringField("name", "Name", true),
      slugField(),
      textField("bio", "Bio", false),
      fileField("avatar", "Avatar"),
      stringField("role_title", "Role Title", false),
      stringField("email", "Email", false, "input", { trim: true }),
      stringField("x_url", "X URL", false),
      stringField("linkedin_url", "LinkedIn URL", false),
      booleanField("is_active", "Active", true),
      userField("directus_user", "Directus User"),
    ],
    categories: [
      uuidPrimaryKey(),
      stringField("name", "Name", true),
      slugField(),
      textField("description", "Description", false),
      integerRelationField("parent", "Parent Category", false),
      integerField("sort_order", "Sort Order", false),
      booleanField("is_active", "Active", true),
    ],
    tags: [
      uuidPrimaryKey(),
      stringField("name", "Name", true),
      slugField(),
      textField("description", "Description", false),
    ],
    articles: [
      uuidPrimaryKey(),
      selectField("status", "Status", statusChoices, "draft", true),
      stringField("title", "Title", true),
      slugField(),
      textField("excerpt", "Excerpt", true),
      textField("dek", "Dek", false),
      richTextField("body", "Body", true),
      fileField("hero_image", "Hero Image"),
      integerRelationField("author", "Author", true),
      integerRelationField("category", "Category", true),
      booleanField("is_premium", "Premium", false),
      booleanField("is_featured", "Featured", false),
      booleanField("is_breaking", "Breaking", false),
      datetimeField("published_at", "Published At", false),
      datetimeField("scheduled_at", "Scheduled At", false),
      integerField("reading_time_minutes", "Reading Time Minutes", false),
      stringField("seo_title", "SEO Title", false),
      textField("seo_description", "SEO Description", false),
      fileField("og_image", "Open Graph Image"),
    ],
    articles_tags: [
      uuidPrimaryKey(),
      integerRelationField("articles_id", "Article", true),
      integerRelationField("tags_id", "Tag", true),
    ],
    events: [
      uuidPrimaryKey(),
      selectField("status", "Status", eventStatusChoices, "draft", true),
      stringField("title", "Title", true),
      slugField(),
      richTextField("description", "Description", false),
      selectField("event_type", "Event Type", eventTypeChoices, null, false),
      datetimeField("start_at", "Start At", true),
      datetimeField("end_at", "End At", false),
      stringField("timezone", "Timezone", false),
      stringField("location_name", "Location Name", false),
      stringField("city", "City", false),
      stringField("country", "Country", false),
      booleanField("is_virtual", "Virtual", false),
      stringField("registration_url", "Registration URL", false),
      fileField("cover_image", "Cover Image"),
      booleanField("is_featured", "Featured", false),
    ],
    newsletter_subscribers: [
      uuidPrimaryKey(),
      stringField("email", "Email", true, "input", { trim: true, lowercase: true }),
      selectField(
        "status",
        "Status",
        [
          { text: "Subscribed", value: "subscribed" },
          { text: "Unsubscribed", value: "unsubscribed" },
          { text: "Bounced", value: "bounced" },
        ],
        "subscribed",
        true,
      ),
      stringField("source", "Source", false),
      datetimeField("subscribed_at", "Subscribed At", true, "now"),
      datetimeField("unsubscribed_at", "Unsubscribed At", false),
    ],
  };

  for (const [collectionName, collectionFields] of Object.entries(fields)) {
    for (const field of collectionFields) {
      await request(`/fields/${collectionName}`, {
        method: "POST",
        body: JSON.stringify(field),
      });
    }
  }
}

function uuidPrimaryKey() {
  return {
    field: "id",
    type: "uuid",
    schema: {
      is_primary_key: true,
      has_auto_increment: false,
      is_nullable: false,
    },
    meta: {
      hidden: true,
      readonly: true,
      interface: "input",
      special: ["uuid"],
    },
  };
}

function stringField(field, name, required = false, iface = "input", options = {}) {
  return {
    field,
    type: "string",
    schema: {
      is_nullable: !required,
      max_length: 255,
    },
    meta: {
      interface: iface,
      options,
      required,
      width: "full",
    },
  };
}

function slugField() {
  return {
    ...stringField("slug", "Slug", true, "input", {
      slug: true,
      trim: true,
      lowercase: true,
    }),
    meta: {
      interface: "input",
      required: true,
      width: "half",
      note: "Lowercase URL-safe slug. Must be unique.",
      validation: {
        _and: [
          { slug: { _nempty: true } },
          { slug: { _regex: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } },
        ],
      },
    },
  };
}

function textField(field, name, required = false) {
  return {
    field,
    type: "text",
    schema: {
      is_nullable: !required,
    },
    meta: {
      interface: "input-multiline",
      required,
      width: "full",
      note: name,
    },
  };
}

function richTextField(field, name, required = false) {
  return {
    field,
    type: "text",
    schema: {
      is_nullable: !required,
    },
    meta: {
      interface: "input-rich-text-html",
      required,
      width: "full",
      note: name,
    },
  };
}

function booleanField(field, name, defaultValue) {
  return {
    field,
    type: "boolean",
    schema: {
      is_nullable: false,
      default_value: defaultValue,
    },
    meta: {
      interface: "boolean",
      width: "half",
      note: name,
    },
  };
}

function integerField(field, name, required = false) {
  return {
    field,
    type: "integer",
    schema: {
      is_nullable: !required,
    },
    meta: {
      interface: "input",
      required,
      width: "half",
      note: name,
    },
  };
}

function datetimeField(field, name, required = false, defaultValue = null) {
  return {
    field,
    type: "dateTime",
    schema: {
      is_nullable: !required,
      default_value: defaultValue,
    },
    meta: {
      interface: "datetime",
      required,
      width: "half",
      note: name,
    },
  };
}

function selectField(field, name, choices, defaultValue, required) {
  return {
    field,
    type: "string",
    schema: {
      is_nullable: !required,
      default_value: defaultValue,
      max_length: 64,
    },
    meta: {
      interface: "select-dropdown",
      options: { choices },
      required,
      width: "half",
      note: name,
    },
  };
}

function uuidField(field, name, required = false) {
  return {
    field,
    type: "uuid",
    schema: {
      is_nullable: !required,
    },
    meta: {
      interface: "select-dropdown-m2o",
      required,
      width: "half",
      note: name,
    },
  };
}

function integerRelationField(field, name, required = false) {
  return {
    field,
    type: "integer",
    schema: {
      is_nullable: !required,
    },
    meta: {
      interface: "select-dropdown-m2o",
      required,
      width: "half",
      note: name,
    },
  };
}

function fileField(field, name) {
  return {
    field,
    type: "uuid",
    schema: {
      is_nullable: true,
    },
    meta: {
      interface: "file-image",
      special: ["file"],
      width: "half",
      note: name,
    },
  };
}

function userField(field, name) {
  return {
    field,
    type: "uuid",
    schema: {
      is_nullable: true,
    },
    meta: {
      interface: "select-dropdown-m2o",
      special: ["m2o"],
      width: "half",
      note: name,
    },
  };
}

async function createRelations() {
  const relations = [
    relation("articles", "author", "authors", "articles", "RESTRICT"),
    relation("articles", "category", "categories", "articles", "RESTRICT"),
    relation("articles", "hero_image", "directus_files", null, "SET NULL"),
    relation("articles", "og_image", "directus_files", null, "SET NULL"),
    relation("authors", "avatar", "directus_files", null, "SET NULL"),
    relation("authors", "directus_user", "directus_users", null, "SET NULL"),
    relation("categories", "parent", "categories", "children", "SET NULL"),
    relation("events", "cover_image", "directus_files", null, "SET NULL"),
    relation("articles_tags", "articles_id", "articles", "tags", "CASCADE", {
      junction_field: "tags_id",
    }),
    relation("articles_tags", "tags_id", "tags", "articles", "CASCADE", {
      junction_field: "articles_id",
    }),
  ];

  for (const payload of relations) {
    await request("/relations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}

function relation(collection, field, relatedCollection, oneField, onDelete, meta = {}) {
  return {
    collection,
    field,
    related_collection: relatedCollection,
    meta: {
      many_collection: collection,
      many_field: field,
      one_collection: relatedCollection,
      one_field: oneField,
      sort_field: null,
      one_deselect_action: onDelete === "CASCADE" ? "delete" : "nullify",
      ...meta,
    },
    schema: {
      on_delete: onDelete,
    },
  };
}

async function createRolesAndPolicies() {
  const existing = await request("/roles?limit=-1");
  const roles = new Map(existing.data.map((role) => [role.name, role.id]));

  for (const name of ["Author", "Editor"]) {
    if (!roles.has(name)) {
      const created = await request("/roles", {
        method: "POST",
        body: JSON.stringify({
          name,
          icon: name === "Author" ? "edit_note" : "shield_person",
          description: `${name} role for AFRITECHBIZHUB editorial MVP.`,
          app_access: true,
          admin_access: false,
        }),
      });
      roles.set(name, created.data.id);
    }
  }

  const existingPolicies = await request("/policies?limit=-1");
  const policies = new Map(existingPolicies.data.map((policy) => [policy.name, policy.id]));
  const publicPolicy = existingPolicies.data.find(
    (policy) => policy.name === "$t:public_label" || policy.name.toLowerCase() === "public",
  );

  if (!publicPolicy) {
    throw new Error("Directus public policy was not found.");
  }

  const policyDefinitions = [
    {
      name: "Author Access",
      icon: "edit_note",
      description: "Contributor access for AFRITECHBIZHUB editorial MVP.",
      roles: [roles.get("Author")],
      app_access: true,
    },
    {
      name: "Editor Access",
      icon: "shield_person",
      description: "Editorial staff access for AFRITECHBIZHUB editorial MVP.",
      roles: [roles.get("Editor")],
      app_access: true,
    },
  ];

  for (const definition of policyDefinitions) {
    if (!policies.has(definition.name)) {
      const policyId = createPolicyWithSql(definition);
      policies.set(definition.name, policyId);
    }
  }

  return {
    public: publicPolicy.id,
    author: policies.get("Author Access"),
    editor: policies.get("Editor Access"),
  };
}

function createPolicyWithSql(definition) {
  const policyId = randomUUID();
  const accessRows = definition.roles
    .filter(Boolean)
    .map(
      (roleId, index) =>
        `('${randomUUID()}'::uuid, '${sqlEscape(roleId)}'::uuid, '${policyId}'::uuid, ${index + 1})`,
    )
    .join(",\n");
  const sql = `
    INSERT INTO directus_policies
      (id, name, icon, description, ip_access, enforce_tfa, admin_access, app_access)
    VALUES
      (
        '${policyId}'::uuid,
        '${sqlEscape(definition.name)}',
        '${sqlEscape(definition.icon)}',
        '${sqlEscape(definition.description)}',
        NULL,
        false,
        false,
        ${definition.app_access ? "true" : "false"}
      )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO directus_access (id, role, policy, sort)
    VALUES
      ${accessRows}
    ON CONFLICT (id) DO NOTHING;
  `;

  runPsql(sql, "create Directus access policy");
  return policyId;
}

async function createPermissions(access) {
  const publicArticleFields = [
    "id",
    "status",
    "title",
    "slug",
    "excerpt",
    "dek",
    "body",
    "hero_image",
    "author",
    "category",
    "tags",
    "is_premium",
    "is_featured",
    "is_breaking",
    "published_at",
    "reading_time_minutes",
    "seo_title",
    "seo_description",
    "og_image",
  ];
  const publicAuthorFields = [
    "id",
    "name",
    "slug",
    "bio",
    "avatar",
    "role_title",
    "x_url",
    "linkedin_url",
    "is_active",
  ];

  const permissions = [
    permission(access.public, "articles", "read", publicArticleFields, {
      status: { _eq: "published" },
    }),
    permission(access.public, "authors", "read", publicAuthorFields, {
      is_active: { _eq: true },
    }),
    permission(access.public, "categories", "read", ["*", "children.*"], {
      is_active: { _eq: true },
    }),
    permission(access.public, "tags", "read", ["*"], {}),
    permission(access.public, "events", "read", ["*"], {
      status: { _eq: "published" },
    }),
    permission(
      access.public,
      "newsletter_subscribers",
      "create",
      ["email", "source"],
      {},
      {
        status: "subscribed",
        subscribed_at: "$NOW",
      },
    ),

    permission(access.author, "articles", "read", ["*"], {
      _or: [{ user_created: { _eq: "$CURRENT_USER" } }, { status: { _eq: "published" } }],
    }),
    permission(
      access.author,
      "articles",
      "create",
      [
        "status",
        "title",
        "slug",
        "excerpt",
        "dek",
        "body",
        "hero_image",
        "author",
        "category",
        "tags",
        "is_premium",
        "published_at",
        "scheduled_at",
        "reading_time_minutes",
        "seo_title",
        "seo_description",
        "og_image",
      ],
      {},
      { status: "draft" },
    ),
    permission(
      access.author,
      "articles",
      "update",
      [
        "title",
        "slug",
        "excerpt",
        "dek",
        "body",
        "hero_image",
        "category",
        "tags",
        "scheduled_at",
        "reading_time_minutes",
        "seo_title",
        "seo_description",
        "og_image",
      ],
      {
        _and: [
          { user_created: { _eq: "$CURRENT_USER" } },
          { status: { _in: ["draft", "review", "scheduled"] } },
        ],
      },
    ),
    permission(access.author, "categories", "read", ["*"], { is_active: { _eq: true } }),
    permission(access.author, "tags", "read", ["*"], {}),
    permission(access.author, "authors", "read", publicAuthorFields, {
      is_active: { _eq: true },
    }),
    permission(access.author, "events", "read", ["*"], { status: { _eq: "published" } }),

    ...["articles", "authors", "categories", "tags", "events"].flatMap((collectionName) => [
      permission(access.editor, collectionName, "read", ["*"], {}),
      permission(access.editor, collectionName, "create", ["*"], {}),
      permission(access.editor, collectionName, "update", ["*"], {}),
    ]),
    permission(access.editor, "newsletter_subscribers", "read", ["*"], {}),
    permission(access.editor, "newsletter_subscribers", "update", ["status", "unsubscribed_at"], {}),
  ];

  for (const payload of permissions) {
    await request("/permissions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}

function permission(policy, collection, action, fields, permissions = {}, presets = {}) {
  return {
    policy,
    collection,
    action,
    permissions,
    validation: {},
    presets,
    fields,
  };
}

async function applyIndexes() {
  const sql = readFileSync(resolve(root, "sql", "indexes.sql"), "utf8");
  runPsql(sql, "apply indexes");

  console.log("PostgreSQL indexes applied.");
}

function runPsql(sql, label) {
  const result = spawnSync(
    "docker",
    ["compose", "exec", "-T", "directus-db", "psql", "-U", env.POSTGRES_USER, "-d", env.POSTGRES_DB],
    {
      cwd: root,
      input: sql,
      encoding: "utf8",
    },
  );

  if (result.status !== 0) {
    throw new Error(
      `Failed to ${label}:\n${result.error?.message ?? ""}\n${result.stderr ?? ""}\n${result.stdout ?? ""}`,
    );
  }
}

function delay(ms) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, ms));
}

function sqlEscape(value) {
  return String(value).replaceAll("'", "''");
}
