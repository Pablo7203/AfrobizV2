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

async function ensureArticleOwnershipFields(token) {
  const fields = [
    {
      field: "user_created",
      type: "uuid",
      meta: {
        hidden: true,
        interface: "select-dropdown-m2o",
        readonly: true,
        special: ["user-created"],
      },
      schema: {
        is_nullable: true,
      },
    },
    {
      field: "user_updated",
      type: "uuid",
      meta: {
        hidden: true,
        interface: "select-dropdown-m2o",
        readonly: true,
        special: ["user-updated"],
      },
      schema: {
        is_nullable: true,
      },
    },
  ];

  for (const field of fields) {
    if (await exists(`/fields/articles/${field.field}`, token)) {
      console.log(`skip field articles.${field.field}`);
      continue;
    }

    await request("/fields/articles", {
      method: "POST",
      token,
      body: JSON.stringify(field),
    });
    console.log(`create field articles.${field.field}`);
  }

  const relations = await request("/relations", { token });
  const relationSpecs = [
    { field: "user_created", one_field: null },
    { field: "user_updated", one_field: null },
  ];

  for (const spec of relationSpecs) {
    const alreadyExists = relations.data.some(
      (relation) =>
        relation.collection === "articles" &&
        relation.field === spec.field &&
        relation.related_collection === "directus_users",
    );

    if (alreadyExists) {
      console.log(`skip relation articles.${spec.field}`);
      continue;
    }

    await request("/relations", {
      method: "POST",
      token,
      body: JSON.stringify({
        collection: "articles",
        field: spec.field,
        related_collection: "directus_users",
        meta: {
          many_collection: "articles",
          many_field: spec.field,
          one_collection: "directus_users",
          one_field: spec.one_field,
          one_deselect_action: "nullify",
        },
        schema: {
          on_delete: "SET NULL",
        },
      }),
    });
    console.log(`create relation articles.${spec.field}`);
  }
}

async function getByName(token, endpoint, name) {
  const data = await request(`/${endpoint}?filter[name][_eq]=${encodeURIComponent(name)}&limit=1`, {
    token,
  });
  return data.data[0] || null;
}

async function ensureRole(token, role) {
  const existing = await getByName(token, "roles", role.name);
  if (existing) {
    await request(`/roles/${existing.id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(role),
    });
    console.log(`update role ${role.name}`);
    return existing.id;
  }

  const data = await request("/roles", {
    method: "POST",
    token,
    body: JSON.stringify(role),
  });
  console.log(`create role ${role.name}`);
  return data.data.id;
}

async function ensurePolicy(token, policy) {
  const existing = await getByName(token, "policies", policy.name);
  if (existing) {
    await request(`/policies/${existing.id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(policy),
    });
    console.log(`update policy ${policy.name}`);
    return existing.id;
  }

  const data = await request("/policies", {
    method: "POST",
    token,
    body: JSON.stringify(policy),
  });
  console.log(`create policy ${policy.name}`);
  return data.data.id;
}

async function ensureAccess(token, roleId, policyId) {
  const existing = await request(
    `/access?filter[role][_eq]=${encodeURIComponent(roleId)}&filter[policy][_eq]=${encodeURIComponent(policyId)}&limit=1`,
    { token },
  );

  if (existing.data.length > 0) {
    console.log("skip role policy access");
    return;
  }

  await request("/access", {
    method: "POST",
    token,
    body: JSON.stringify({
      role: roleId,
      policy: policyId,
    }),
  });
  console.log("create role policy access");
}

async function getPublicPolicyId(token) {
  const access = await request("/access?filter[role][_null]=true&filter[user][_null]=true&limit=1", {
    token,
  });
  if (!access.data[0]) {
    throw new Error("Could not find Directus public policy access record.");
  }
  return access.data[0].policy;
}

async function upsertPermission(token, permission) {
  const existing = await request(
    `/permissions?filter[policy][_eq]=${encodeURIComponent(permission.policy)}&filter[collection][_eq]=${encodeURIComponent(permission.collection)}&filter[action][_eq]=${encodeURIComponent(permission.action)}&limit=1`,
    { token },
  );

  const body = {
    policy: permission.policy,
    collection: permission.collection,
    action: permission.action,
    permissions: permission.permissions ?? {},
    validation: permission.validation ?? null,
    presets: permission.presets ?? null,
    fields: permission.fields ?? ["*"],
  };

  if (existing.data.length > 0) {
    await request(`/permissions/${existing.data[0].id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(body),
    });
    console.log(`update permission ${permission.collection}.${permission.action}`);
    return;
  }

  await request("/permissions", {
    method: "POST",
    token,
    body: JSON.stringify(body),
  });
  console.log(`create permission ${permission.collection}.${permission.action}`);
}

const editorialCollections = [
  "articles",
  "categories",
  "tags",
  "events",
  "reports",
  "homepage_sections",
  "market_items",
  "funding_items",
];

const subscriberFields = [
  "id",
  "email",
  "first_name",
  "last_name",
  "source",
  "interests",
  "status",
  "subscribed_at",
  "unsubscribed_at",
  "consent",
];
const contactMessageFields = [
  "id",
  "full_name",
  "email",
  "company",
  "subject",
  "message",
  "status",
  "source",
  "created_at",
  "responded_at",
];

const seoPublicFields = ["seo_title", "seo_description", "og_image", "canonical_url", "no_index"];
const publicAuthorFields = [
  "id",
  "name",
  "slug",
  "role",
  "bio",
  "photo",
  "x_url",
  "linkedin_url",
  ...seoPublicFields,
];
const publicArticleFields = [
  "id",
  "status",
  "title",
  "slug",
  "summary",
  "body",
  "featured_image",
  "author",
  "category",
  "is_featured",
  "is_breaking",
  "reading_time",
  "published_at",
  ...seoPublicFields,
];
const publicCategoryFields = [
  "id",
  "name",
  "slug",
  "description",
  "color",
  "sort_order",
  "is_active",
  ...seoPublicFields,
];
const publicEventFields = [
  "id",
  "status",
  "title",
  "slug",
  "description",
  "event_date",
  "location",
  "country",
  "category",
  "registration_url",
  "featured_image",
  "is_featured",
  ...seoPublicFields,
];
const publicReportFields = [
  "id",
  "status",
  "title",
  "slug",
  "summary",
  "cover_image",
  "category",
  "country",
  "year",
  "page_count",
  "download_url",
  "is_premium",
  "published_at",
  ...seoPublicFields,
];
const writerArticleFields = [
  "id",
  "status",
  "title",
  "slug",
  "summary",
  "body",
  "featured_image",
  "author",
  "category",
  "reading_time",
  "seo_title",
  "seo_description",
  "og_image",
  "canonical_url",
  "no_index",
  "created_at",
  "updated_at",
  "user_created",
  "user_updated",
];
const publicFileFields = [
  "id",
  "storage",
  "filename_disk",
  "filename_download",
  "title",
  "type",
  "filesize",
  "width",
  "height",
  "description",
  "modified_on",
];

function readPublished(policy, collection, fields = ["*"]) {
  return {
    policy,
    collection,
    action: "read",
    fields,
    permissions: {
      status: {
        _eq: "published",
      },
    },
  };
}

function readAll(policy, collection, fields = ["*"]) {
  return {
    policy,
    collection,
    action: "read",
    fields,
    permissions: {},
  };
}

async function configureEditor(token, policyId) {
  for (const collection of editorialCollections) {
    for (const action of ["create", "read", "update", "delete"]) {
      await upsertPermission(token, {
        policy: policyId,
        collection,
        action,
        permissions: {},
        validation: collection === "articles" && ["create", "update"].includes(action) ? {} : null,
        fields: ["*"],
      });
    }
  }

  for (const collection of ["articles_tags", "homepage_sections_articles"]) {
    for (const action of ["create", "read", "update", "delete"]) {
      await upsertPermission(token, { policy: policyId, collection, action, fields: ["*"] });
    }
  }

  for (const action of ["create", "read", "update", "delete"]) {
    await upsertPermission(token, {
      policy: policyId,
      collection: "directus_files",
      action,
      fields: ["*"],
    });
  }

  await upsertPermission(token, {
    policy: policyId,
    collection: "newsletter_subscribers",
    action: "read",
    fields: subscriberFields,
    permissions: {},
  });
  await upsertPermission(token, {
    policy: policyId,
    collection: "newsletter_subscribers",
    action: "update",
    fields: ["status", "unsubscribed_at"],
    permissions: {},
    validation: {
      status: {
        _in: ["active", "unsubscribed", "bounced", "blocked"],
      },
    },
  });
  await upsertPermission(token, {
    policy: policyId,
    collection: "contact_messages",
    action: "read",
    fields: contactMessageFields,
    permissions: {},
  });
  await upsertPermission(token, {
    policy: policyId,
    collection: "contact_messages",
    action: "update",
    fields: ["status", "responded_at"],
    permissions: {},
    validation: {
      status: {
        _in: ["new", "in_review", "responded", "archived"],
      },
    },
  });
}

async function configureWriter(token, policyId) {
  await upsertPermission(token, readAll(policyId, "categories"));
  await upsertPermission(token, readAll(policyId, "tags"));
  await upsertPermission(token, readAll(policyId, "authors", publicAuthorFields));

  await upsertPermission(token, {
    policy: policyId,
    collection: "articles",
    action: "create",
    fields: writerArticleFields,
    permissions: {},
    validation: {
      status: {
        _in: ["draft", "review"],
      },
    },
    presets: {
      status: "draft",
    },
  });

  await upsertPermission(token, {
    policy: policyId,
    collection: "articles",
    action: "read",
    fields: writerArticleFields,
    permissions: {
      _or: [
        { status: { _eq: "published" } },
        { user_created: { _eq: "$CURRENT_USER" } },
      ],
    },
  });

  await upsertPermission(token, {
    policy: policyId,
    collection: "articles",
    action: "update",
    fields: writerArticleFields,
    permissions: {
      user_created: {
        _eq: "$CURRENT_USER",
      },
      status: {
        _in: ["draft", "review"],
      },
    },
    validation: {
      status: {
        _in: ["draft", "review"],
      },
    },
  });

  await upsertPermission(token, {
    policy: policyId,
    collection: "articles_tags",
    action: "create",
    fields: ["articles_id", "tags_id"],
    permissions: {},
  });
  await upsertPermission(token, {
    policy: policyId,
    collection: "articles_tags",
    action: "read",
    fields: ["*"],
    permissions: {},
  });

  await upsertPermission(token, {
    policy: policyId,
    collection: "directus_files",
    action: "create",
    fields: ["*"],
    permissions: {},
  });
  await upsertPermission(token, {
    policy: policyId,
    collection: "directus_files",
    action: "read",
    fields: publicFileFields,
    permissions: {},
  });
  await upsertPermission(token, {
    policy: policyId,
    collection: "directus_files",
    action: "update",
    fields: ["title", "description", "tags", "filename_download", "folder"],
    permissions: {
      uploaded_by: {
        _eq: "$CURRENT_USER",
      },
    },
  });
}

async function configurePublicReader(token, policyId) {
  await upsertPermission(token, readPublished(policyId, "articles", publicArticleFields));
  await upsertPermission(token, {
    policy: policyId,
    collection: "categories",
    action: "read",
    fields: publicCategoryFields,
    permissions: {
      is_active: {
        _eq: true,
      },
    },
  });
  await upsertPermission(token, readAll(policyId, "tags", ["id", "name", "slug"]));
  await upsertPermission(token, readAll(policyId, "authors", publicAuthorFields));
  await upsertPermission(token, readPublished(policyId, "events", publicEventFields));
  await upsertPermission(token, readPublished(policyId, "reports", publicReportFields));
  await upsertPermission(token, {
    policy: policyId,
    collection: "homepage_sections",
    action: "read",
    fields: ["id", "section_key", "title", "subtitle", "visual", "layout_type", "sort_order", "is_active"],
    permissions: {
      is_active: {
        _eq: true,
      },
    },
  });
  await upsertPermission(token, readAll(policyId, "market_items"));
  await upsertPermission(token, readAll(policyId, "funding_items"));
  await upsertPermission(token, readAll(policyId, "articles_tags"));
  await upsertPermission(token, readAll(policyId, "homepage_sections_articles"));
  await upsertPermission(token, readAll(policyId, "directus_files", publicFileFields));
  await upsertPermission(token, {
    policy: policyId,
    collection: "newsletter_subscribers",
    action: "create",
    fields: ["email", "first_name", "last_name", "source", "interests", "consent"],
    permissions: {},
    validation: {
      email: {
        _nnull: true,
      },
      consent: {
        _eq: true,
      },
    },
    presets: {
      source: "website",
      status: "active",
    },
  });
  await upsertPermission(token, {
    policy: policyId,
    collection: "contact_messages",
    action: "create",
    fields: ["full_name", "email", "company", "subject", "message", "source"],
    permissions: {},
    validation: {
      full_name: {
        _nnull: true,
      },
      email: {
        _nnull: true,
      },
      subject: {
        _nnull: true,
      },
      message: {
        _nnull: true,
      },
    },
    presets: {
      source: "website",
      status: "new",
    },
  });
}

async function main() {
  const token = await login();
  await ensureArticleOwnershipFields(token);

  const roles = {
    editor: await ensureRole(token, {
      name: "Editor",
      icon: "edit_note",
      description: "Editorial staff who can manage content and publish articles.",
    }),
    writer: await ensureRole(token, {
      name: "Writer",
      icon: "edit",
      description: "Contributors who can draft and submit their own articles for review.",
    }),
    publicReader: await ensureRole(token, {
      name: "Public API Reader",
      icon: "public",
      description: "Read-only API role for public published Afritechbizhub content.",
    }),
  };

  const policies = {
    editor: await ensurePolicy(token, {
      name: "Editor",
      icon: "edit_note",
      description: "Can create, edit, delete, and publish editorial content without system administration access.",
      admin_access: false,
      app_access: true,
      enforce_tfa: false,
    }),
    writer: await ensurePolicy(token, {
      name: "Writer",
      icon: "edit",
      description: "Can create article drafts, edit own draft/review articles, and upload article images.",
      admin_access: false,
      app_access: true,
      enforce_tfa: false,
    }),
    publicReader: await ensurePolicy(token, {
      name: "Public API Reader",
      icon: "public",
      description: "Can read published public content and create newsletter subscriptions only.",
      admin_access: false,
      app_access: false,
      enforce_tfa: false,
    }),
  };

  await ensureAccess(token, roles.editor, policies.editor);
  await ensureAccess(token, roles.writer, policies.writer);
  await ensureAccess(token, roles.publicReader, policies.publicReader);

  const publicPolicyId = await getPublicPolicyId(token);

  await configureEditor(token, policies.editor);
  await configureWriter(token, policies.writer);
  await configurePublicReader(token, policies.publicReader);
  await configurePublicReader(token, publicPolicyId);

  console.log("Directus roles and permissions are configured for Afritechbizhub.");
}

main().catch((error) => {
  console.error(error.message);
  if (error.data) {
    console.error(JSON.stringify(error.data, null, 2));
  }
  process.exit(1);
});
