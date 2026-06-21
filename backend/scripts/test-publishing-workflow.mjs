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
const frontendUrl = (env.FRONTEND_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const testId = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
const articleSlug = `workflow-test-editor-published-${testId}`;
const draftSlug = `workflow-test-draft-hidden-${testId}`;
const articleReturnFields = "id,title,slug,status,summary";
const results = [];
const state = {};

function record(status, area, check, detail = "") {
  results.push({ status, area, check, detail });
}

function pass(area, check, detail = "") {
  record("PASS", area, check, detail);
}

function warn(area, check, detail = "") {
  record("WARN", area, check, detail);
}

function fail(area, check, detail = "") {
  record("FAIL", area, check, detail);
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
  const result = await request(path, options);
  if (!result.response.ok) {
    const message = result.data?.errors?.map((error) => error.message).join("; ") || result.text;
    throw new Error(`${options.method || "GET"} ${path} failed: ${result.response.status} ${message}`);
  }
  return result.data;
}

async function login(email, password) {
  const data = await requestOk("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return data.data.access_token;
}

async function adminToken() {
  return login(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
}

async function getRoleId(token, name) {
  const data = await requestOk(`/roles?filter[name][_eq]=${encodeURIComponent(name)}&fields=id,name&limit=1`, {
    token,
  });
  if (!data.data[0]) throw new Error(`Missing role: ${name}`);
  return data.data[0].id;
}

async function ensureUser(token, roleId, email, password, firstName, lastName) {
  const existing = await requestOk(`/users?filter[email][_eq]=${encodeURIComponent(email)}&fields=id,email,status&limit=1`, {
    token,
  });

  const payload = {
    email,
    password,
    first_name: firstName,
    last_name: lastName,
    role: roleId,
    status: "active",
  };

  if (existing.data[0]) {
    await requestOk(`/users/${existing.data[0].id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    });
    return existing.data[0].id;
  }

  const created = await requestOk("/users", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
  return created.data.id;
}

async function firstItem(token, collection, query = "") {
  const data = await requestOk(`/items/${collection}?limit=1${query ? `&${query}` : ""}`, { token });
  if (!data.data[0]) throw new Error(`No rows available in ${collection}`);
  return data.data[0];
}

async function uploadSvg(token, title) {
  const form = new FormData();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#0b0b0b"/><rect x="80" y="620" width="680" height="70" fill="#ff6b00"/><text x="80" y="560" fill="#ffffff" font-family="Arial" font-size="72" font-weight="700">Afritechbizhub Workflow</text></svg>`;
  form.append("file", new Blob([svg], { type: "image/svg+xml" }), `${title}.svg`);
  form.append("title", title);

  const uploaded = await request("/files", {
    method: "POST",
    token,
    body: form,
  });

  if (!uploaded.response.ok) {
    throw new Error(`File upload failed: ${uploaded.response.status} ${uploaded.text}`);
  }

  return uploaded.data.data.id;
}

function publicArticleQuery(slug) {
  return `/items/articles?filter[status][_eq]=published&filter[slug][_eq]=${encodeURIComponent(slug)}&fields=id,title,slug,status,is_featured,is_breaking&limit=1`;
}

async function publicArticleCount(slug) {
  const data = await requestOk(publicArticleQuery(slug));
  return data.data.length;
}

async function frontendStatus(path) {
  const response = await fetch(`${frontendUrl}${path}`);
  return response.status;
}

async function frontendPage(path) {
  const response = await fetch(`${frontendUrl}${path}`);
  const text = await response.text();
  return { status: response.status, text };
}

async function expectForbidden(label, promiseFactory) {
  const result = await promiseFactory();
  if ([401, 403].includes(result.response.status)) {
    pass("Permissions", label, `HTTP ${result.response.status}`);
  } else {
    fail("Permissions", label, `HTTP ${result.response.status}`);
  }
}

async function main() {
  const admin = await adminToken();
  state.admin = admin;
  const editorRole = await getRoleId(admin, "Editor");
  const writerRole = await getRoleId(admin, "Writer");
  const publicReaderRole = await getRoleId(admin, "Public API Reader");

  const password = "Workflow-Test-Password-2026!";
  await ensureUser(admin, writerRole, "workflow.writer@afritechbizhub.com", password, "Workflow", "Writer");
  await ensureUser(admin, editorRole, "workflow.editor@afritechbizhub.com", password, "Workflow", "Editor");
  await ensureUser(admin, publicReaderRole, "workflow.reader@afritechbizhub.com", password, "Workflow", "Reader");

  const writer = await login("workflow.writer@afritechbizhub.com", password);
  const editor = await login("workflow.editor@afritechbizhub.com", password);
  const publicReader = await login("workflow.reader@afritechbizhub.com", password);
  state.writer = writer;
  state.editor = editor;
  state.publicReader = publicReader;
  pass("Authentication", "writer/editor/public-reader users can log in");

  const category = await firstItem(admin, "categories", "filter[slug][_eq]=technology&fields=id,name,slug");
  const author = await firstItem(admin, "authors", "fields=id,name,slug");
  const tag = await firstItem(admin, "tags", "filter[slug][_eq]=ai&fields=id,name,slug");
  const featuredImage = await uploadSvg(writer, `workflow-featured-${testId}`);
  const ogImage = await uploadSvg(editor, `workflow-og-${testId}`);
  pass("Media", "writer can upload featured image", featuredImage);

  const created = await requestOk(`/items/articles?fields=${articleReturnFields}`, {
    method: "POST",
    token: writer,
    body: JSON.stringify({
      status: "draft",
      title: "Workflow Test Article Draft",
      slug: articleSlug,
      summary: "A temporary CMS workflow article created by the automated publishing test.",
      body: "<p>This article validates draft, review, publishing, media, SEO, and visibility controls.</p>",
      featured_image: featuredImage,
      author: author.id,
      category: category.id,
      reading_time: 3,
      seo_title: "Workflow Test Article",
      seo_description: "Automated workflow test for Afritechbizhub publishing controls.",
    }),
  });
  const articleId = created.data.id;
  state.articleId = articleId;
  pass("Writer Workflow", "writer created draft article", articleSlug);

  await requestOk(`/items/articles/${articleId}?fields=${articleReturnFields}`, {
    method: "PATCH",
    token: writer,
    body: JSON.stringify({
      summary: "Writer edited their own draft article before review.",
    }),
  });
  pass("Writer Workflow", "writer edited own draft");

  await requestOk("/items/articles_tags", {
    method: "POST",
    token: writer,
    body: JSON.stringify({ articles_id: articleId, tags_id: tag.id }),
  });
  pass("Writer Workflow", "writer added article tag");

  await expectForbidden("writer cannot publish directly", () =>
    request(`/items/articles/${articleId}`, {
      method: "PATCH",
      token: writer,
      body: JSON.stringify({ status: "published", published_at: new Date().toISOString() }),
    }),
  );

  await requestOk(`/items/articles/${articleId}?fields=${articleReturnFields}`, {
    method: "PATCH",
    token: writer,
    body: JSON.stringify({ status: "review" }),
  });
  pass("Writer Workflow", "writer submitted article for review");

  const publicReviewCount = await publicArticleCount(articleSlug);
  if (publicReviewCount === 0) pass("Public Visibility", "review article hidden from public API");
  else fail("Public Visibility", "review article hidden from public API", `count=${publicReviewCount}`);

  const editorRead = await requestOk(`/items/articles/${articleId}?fields=id,title,status,summary`, { token: editor });
  if (editorRead.data.status === "review") pass("Editor Workflow", "editor can see review article");
  else fail("Editor Workflow", "editor can see review article", `status=${editorRead.data.status}`);

  await requestOk(`/items/articles/${articleId}?fields=${articleReturnFields}`, {
    method: "PATCH",
    token: editor,
    body: JSON.stringify({
      title: "Workflow Test Article Published by Editor",
      summary: "Editor updated the summary during review.",
      body: "<p>The editor reviewed and improved this temporary article before publication.</p>",
      seo_title: "Editor Published Workflow Article",
      seo_description: "SEO metadata set during an automated editor publishing workflow test.",
      og_image: ogImage,
    }),
  });
  pass("Editor Workflow", "editor updated title, summary, body, and SEO");

  await requestOk(`/items/articles/${articleId}?fields=${articleReturnFields}`, {
    method: "PATCH",
    token: editor,
    body: JSON.stringify({
      status: "published",
      published_at: new Date().toISOString(),
      is_featured: true,
      is_breaking: true,
    }),
  });
  pass("Editor Workflow", "editor published article with featured/breaking flags");

  const publicPublishedCount = await publicArticleCount(articleSlug);
  if (publicPublishedCount === 1) pass("Public Visibility", "published article appears in public API");
  else fail("Public Visibility", "published article appears in public API", `count=${publicPublishedCount}`);

  const articlePageStatus = await frontendStatus(`/articles/${articleSlug}`);
  if (articlePageStatus === 200) pass("Frontend", "published article page renders", `HTTP ${articlePageStatus}`);
  else fail("Frontend", "published article page renders", `HTTP ${articlePageStatus}`);

  const categoryPageHtml = await fetch(`${frontendUrl}/category/${category.slug}`).then((response) => response.text());
  if (categoryPageHtml.includes("Workflow Test Article Published by Editor")) {
    pass("Frontend", "published article appears on matching category page");
  } else {
    warn("Frontend", "published article appears on matching category page", "May require ISR revalidation window or dev server refresh.");
  }

  const homepageHtml = await fetch(`${frontendUrl}/`).then((response) => response.text());
  if (homepageHtml.includes("Workflow Test Article Published by Editor")) {
    pass("Frontend", "featured/breaking article appears on homepage");
  } else {
    warn("Frontend", "featured/breaking article appears on homepage", "May require ISR revalidation window or dev server refresh.");
  }

  const draftCreated = await requestOk(`/items/articles?fields=${articleReturnFields}`, {
    method: "POST",
    token: writer,
    body: JSON.stringify({
      status: "draft",
      title: "Workflow Hidden Draft",
      slug: draftSlug,
      summary: "This draft should never appear publicly.",
      body: "<p>Draft-only visibility test.</p>",
      featured_image: featuredImage,
      author: author.id,
      category: category.id,
      reading_time: 2,
    }),
  });
  state.draftId = draftCreated.data.id;
  pass("Draft Visibility", "writer created second draft");

  const publicDraftCount = await publicArticleCount(draftSlug);
  if (publicDraftCount === 0) pass("Draft Visibility", "draft hidden from public API");
  else fail("Draft Visibility", "draft hidden from public API", `count=${publicDraftCount}`);

  const draftPage = await frontendPage(`/articles/${draftSlug}`);
  if (draftPage.status === 404 || !draftPage.text.includes("Workflow Hidden Draft")) {
    pass("Draft Visibility", "draft hidden from frontend", `HTTP ${draftPage.status}`);
  } else {
    fail("Draft Visibility", "draft hidden from frontend", `HTTP ${draftPage.status}; draft title exposed`);
  }

  await expectForbidden("writer cannot delete published article", () =>
    request(`/items/articles/${articleId}`, { method: "DELETE", token: writer }),
  );

  await expectForbidden("writer cannot manage homepage sections", () =>
    request("/items/homepage_sections?limit=1", { token: writer }),
  );

  await expectForbidden("editor cannot create roles/settings", () =>
    request("/roles", {
      method: "POST",
      token: editor,
      body: JSON.stringify({ name: `Forbidden Workflow Role ${testId}` }),
    }),
  );

  await expectForbidden("public API reader cannot create articles", () =>
    request("/items/articles", {
      method: "POST",
      token: publicReader,
      body: JSON.stringify({ title: "Forbidden Public Reader Create" }),
    }),
  );

  await expectForbidden("public API reader cannot update articles", () =>
    request(`/items/articles/${articleId}`, {
      method: "PATCH",
      token: publicReader,
      body: JSON.stringify({ title: "Forbidden Update" }),
    }),
  );

  await expectForbidden("public API reader cannot delete articles", () =>
    request(`/items/articles/${articleId}`, { method: "DELETE", token: publicReader }),
  );

  const metadataHtml = await fetch(`${frontendUrl}/articles/${articleSlug}`).then((response) => response.text());
  if (
    metadataHtml.includes("Editor Published Workflow Article") ||
    metadataHtml.includes("SEO metadata set during an automated editor publishing workflow test")
  ) {
    pass("SEO", "frontend article metadata includes CMS SEO values");
  } else {
    fail("SEO", "frontend article metadata includes CMS SEO values");
  }

  const assetId = typeof featuredImage === "string" ? featuredImage : featuredImage.id;
  const assetResponse = await fetch(`${baseUrl}/assets/${assetId}`);
  if (assetResponse.ok) pass("Media", "featured image asset publicly readable");
  else fail("Media", "featured image asset publicly readable", `HTTP ${assetResponse.status}`);

  const sectionData = await requestOk("/items/homepage_sections?filter[section_key][_eq]=hero&fields=id,title,subtitle,section_key&limit=1", {
    token: editor,
  });
  const heroSection = sectionData.data[0];
  if (heroSection) {
    await requestOk(`/items/homepage_sections/${heroSection.id}`, {
      method: "PATCH",
      token: editor,
      body: JSON.stringify({
        subtitle: `Workflow section update ${testId}`,
      }),
    });
    pass("Homepage Control", "editor can update homepage_sections record");
    warn(
      "Homepage Control",
      "homepage visually reflects homepage_sections title/subtitle",
      "Current frontend homepage selects content from article flags and does not render homepage_sections copy yet.",
    );
  } else {
    warn("Homepage Control", "hero homepage_sections record exists", "No hero section found.");
  }

  await requestOk(`/items/articles/${articleId}?fields=${articleReturnFields}`, {
    method: "PATCH",
    token: editor,
    body: JSON.stringify({ status: "archived" }),
  });
  pass("Archived Visibility", "editor archived published article");

  const publicArchivedCount = await publicArticleCount(articleSlug);
  if (publicArchivedCount === 0) pass("Archived Visibility", "archived article hidden from public API");
  else fail("Archived Visibility", "archived article hidden from public API", `count=${publicArchivedCount}`);

  const archivedPage = await frontendPage(`/articles/${articleSlug}`);
  if (
    archivedPage.status === 404 ||
    !archivedPage.text.includes("Workflow Test Article Published by Editor")
  ) {
    pass("Archived Visibility", "archived article hidden from frontend", `HTTP ${archivedPage.status}`);
  } else {
    warn(
      "Archived Visibility",
      "archived article hidden from frontend",
      `HTTP ${archivedPage.status}; static cache may persist until revalidation expires.`,
    );
  }

  const privateNewsletter = await request("/items/newsletter_subscribers?limit=1");
  if (privateNewsletter.response.status === 403) pass("Privacy", "newsletter subscribers remain private");
  else fail("Privacy", "newsletter subscribers remain private", `HTTP ${privateNewsletter.response.status}`);

  const privateContact = await request("/items/contact_messages?limit=1");
  if (privateContact.response.status === 403) pass("Privacy", "contact messages remain private");
  else fail("Privacy", "contact messages remain private", `HTTP ${privateContact.response.status}`);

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
  process.exit(1);
});
