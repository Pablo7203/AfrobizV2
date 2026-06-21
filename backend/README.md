# Afritechbizhub Directus Backend

Production-ready Directus CMS scaffold for Afritechbizhub, backed by PostgreSQL.

This backend is intentionally separate from the Next.js frontend. It does not create collections and does not connect to the frontend yet.

## Stack

- Directus CMS 11
- PostgreSQL 16
- Docker Compose
- Node.js for local helper scripts
- Future deployment target: Hostinger VPS
- Future frontend target: Vercel

## Folder Structure

```txt
backend/
  docker-compose.yml      Directus + PostgreSQL services
  package.json            Development command wrappers
  .env.example            Required environment variables
  README.md               Setup and deployment notes
  scripts/
    healthcheck.mjs       Local Directus health check
  uploads/                Directus file uploads volume mount
  extensions/             Future Directus extensions
  snapshots/              Future Directus schema snapshots
```

## Environment Setup

Copy the example environment file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Then update `.env` values before production use.

Required environment variables:

```env
DATABASE_CLIENT=pg
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_DATABASE=afritechbizhub_directus
DATABASE_USER=afritechbizhub_directus
DATABASE_PASSWORD=change-this-database-password

KEY=replace-with-a-64-character-random-key
SECRET=replace-with-a-64-character-random-secret

ADMIN_EMAIL=admin@afritechbizhub.com
ADMIN_PASSWORD=change-this-admin-password

PUBLIC_URL=http://localhost:8055

CORS_ENABLED=true
CORS_ORIGIN=http://localhost:3000,http://127.0.0.1:3000
CORS_METHODS=GET,POST,PATCH,DELETE,OPTIONS
CORS_ALLOWED_HEADERS=Content-Type,Authorization
CORS_EXPOSED_HEADERS=Content-Range
CORS_CREDENTIALS=true
```

Generate production secrets:

```bash
openssl rand -hex 32
```

## Development Startup

Start Directus and PostgreSQL:

```bash
npm run dev
```

Or run in the background:

```bash
npm run start
```

View Directus logs:

```bash
npm run logs
```

View database logs:

```bash
npm run logs:db
```

Stop services:

```bash
npm run stop
```

Health check:

```bash
npm run health
```

Apply the Afritechbizhub content schema:

```bash
npm run schema:apply
```

Configure Afritechbizhub roles and permissions:

```bash
npm run permissions:apply
```

Seed realistic Afritechbizhub CMS test content:

```bash
npm run seed:cms
```

Local Directus URL:

```txt
http://localhost:8055
```

Default local admin account comes from `.env`:

```txt
ADMIN_EMAIL
ADMIN_PASSWORD
```

## Production Notes for Hostinger VPS

1. Provision a VPS with Docker and Docker Compose installed.
2. Point a backend subdomain to the VPS, for example:

```txt
cms.afritechbizhub.com
```

3. Copy the `backend/` folder to the VPS.
4. Create a production `.env` from `.env.example`.
5. Set production values:

```env
NODE_ENV=production
PUBLIC_URL=https://cms.afritechbizhub.com
CORS_ORIGIN=https://your-vercel-domain.vercel.app,https://afritechbizhub.com
ADMIN_PASSWORD=use-a-strong-password
DATABASE_PASSWORD=use-a-strong-password
KEY=use-openssl-rand-hex-32
SECRET=use-openssl-rand-hex-32
```

6. Start services:

```bash
docker compose up -d
```

7. Put Directus behind a reverse proxy such as Nginx or Caddy.
8. Enable HTTPS with Let's Encrypt.
9. Keep PostgreSQL private. Do not expose the database port publicly in production.
10. Back up the Docker volume `afritechbizhub-backend_postgres_data` and the `uploads/` directory.

## Recommended Nginx Reverse Proxy

```nginx
server {
  server_name cms.afritechbizhub.com;

  location / {
    proxy_pass http://127.0.0.1:8055;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Use Certbot or Hostinger's SSL tooling to add HTTPS.

## Security Checklist Before Production

- Replace `KEY` and `SECRET`.
- Replace `ADMIN_PASSWORD`.
- Replace `DATABASE_PASSWORD`.
- Set `PUBLIC_URL` to the HTTPS backend domain.
- Restrict `CORS_ORIGIN` to the Vercel frontend domain and production domain.
- Remove the public PostgreSQL port mapping if the database does not need external access.
- Enable VPS firewall rules.
- Schedule database and upload backups.
- Keep Directus image updated intentionally after testing.

## Collections

The schema script creates these collections:

- `articles`
- `authors`
- `categories`
- `tags`
- `events`
- `reports`
- `homepage_sections`
- `market_items`
- `funding_items`
- `newsletter_subscribers`
- `contact_messages`
- `articles_tags`
- `homepage_sections_articles`

Default categories are seeded:

- Business
- Technology
- Startups
- Markets
- Africa Brief
- Opinion
- Politics
- Money
- Industries

The script is idempotent and can be re-run safely.

## Media Handling

Directus file uploads are organized into these folders:

- `Articles`: article featured images and inline editorial visuals
- `Authors`: author profile photos
- `Events`: event hero images and promotional visuals
- `Reports`: report cover artwork and downloadable report assets
- `Homepage`: homepage hero, card, and campaign visuals
- `General`: reusable brand, fallback, and miscellaneous assets

Recommended image sizes:

- Article hero image: `1600x900`
- Homepage card image: `800x600`
- Author photo: `600x600`
- Report cover: `900x1200`
- Event image: `1200x675`

Use descriptive filenames before upload, keep images relevant to the story topic, and prefer compressed JPEG/WebP exports for editorial images. Directus asset URLs can be transformed by the frontend for responsive rendering.

## SEO Fields

The schema includes SEO fields on:

- `articles`
- `categories`
- `events`
- `reports`
- `authors`

SEO fields:

- `seo_title`
- `seo_description`
- `og_image`
- `canonical_url`
- `no_index`

Recommended use:

- Keep `seo_title` around 50-60 characters.
- Keep `seo_description` around 140-160 characters.
- Use `og_image` when the social preview should differ from the main content image.
- Use `canonical_url` only when the canonical version lives at a specific external or alternate URL.
- Use `no_index` for thin, private, duplicate, or temporary public pages.

## Content Workflow

Articles, events, and reports use this status workflow:

- `draft`: work in progress
- `review`: ready for editorial review
- `published`: visible to the public API and frontend
- `archived`: hidden from the public API

Workflow ownership:

- Writers create drafts and can submit draft/review article content.
- Editors review, update, and publish editorial content.
- Administrators can override all workflow states and system settings.

Publishing checklist for articles:

- `title` is required.
- `slug` is required and unique.
- `summary` is required.
- `body` is required.
- `author` is required.
- `category` is required.
- `featured_image` should be present before publishing.
- `published_at` should be set before publishing.
- `seo_title` and `seo_description` are strongly recommended.

Content quality guidance:

- Slugs should be lowercase and hyphenated.
- Article summaries should be short, clear, and specific.
- Featured images should match the content topic.
- Categories should remain limited and consistent.
- Tags should support discovery and should not simply duplicate categories.

## Content Relationships

- `articles.author` -> `authors`
- `articles.category` -> `categories`
- `articles.tags` <-> `tags` through `articles_tags`
- `events.category` -> `categories`
- `reports.category` -> `categories`
- `homepage_sections.articles` <-> `articles` through `homepage_sections_articles`

## Roles and Permissions

Run `npm run permissions:apply` after `npm run schema:apply`.

The permissions script creates and configures:

- `Administrator`: existing Directus admin role with full platform access.
- `Editor`: app access, editorial CRUD, publishing workflow, file management, no system settings or role management.
- `Writer`: app access, article draft/review creation, own draft/review article updates, category/tag/author reads, file uploads, no publishing.
- `Public API Reader`: API-only role for published public content.

The script also configures the built-in unauthenticated public policy so the future frontend can safely read:

- published articles
- active categories
- tags
- public author profile fields
- published events
- published reports
- active homepage sections
- market items
- funding items
- public file metadata

Public users can create newsletter subscription records, but cannot read subscriber data.
Public users can create contact message records, but cannot read contact submissions.

Protected from public API:

- draft, review, and archived articles
- newsletter subscriber records
- contact message records
- author email
- system settings, users, roles, and admin metadata
- create/update/delete operations for content collections

## Newsletter and Contact Forms

Newsletter subscribers are stored in `newsletter_subscribers`.

Public create fields:

- `email`
- `first_name`
- `last_name`
- `source`
- `interests`
- `consent`

Directus presets set `status` to `active` and `source` to `website` when no source is provided. `email` is unique, `consent` is required, and `subscribed_at` is auto-filled by Directus.

Contact messages are stored in `contact_messages`.

Public create fields:

- `full_name`
- `email`
- `company`
- `subject`
- `message`
- `source`

Directus presets set `status` to `new` and `source` to `website`. `created_at` is auto-filled by Directus. Editors can read contact messages and update `status` / `responded_at`; public users cannot read, update, or delete submissions.

Recommended production protections:

- Add CAPTCHA or Turnstile to newsletter and contact forms.
- Add rate limiting at the reverse proxy or API gateway layer.
- Use a honeypot field in frontend forms.
- Populate `ip_address` and `user_agent` server-side through a Directus hook, proxy endpoint, or edge function rather than trusting client-provided values.
- Consider email verification or double opt-in before sending newsletters.

## Seed Content

Run `npm run seed:cms` after schema and permissions setup.

The seed script creates realistic dummy CMS data for:

- 5 authors
- 9 categories
- 20 tags
- 25 published articles
- 1 draft article
- 1 review article
- 8 events
- 8 reports
- 10 market items
- 10 funding items
- 10 homepage sections

It also links article tags and homepage section articles through their Directus junction collections.

## Sample Seed Content Shape

Example article payload:

```json
{
  "status": "published",
  "title": "Flutterwave Raises $250M Series D to Power Global Expansion",
  "slug": "flutterwave-global-expansion",
  "summary": "The valuation of the African fintech unicorn now stands above $3 billion.",
  "body": "<p>Long-form article body...</p>",
  "author": 1,
  "category": 8,
  "tags": [{ "tags_id": 1 }, { "tags_id": 2 }],
  "is_featured": true,
  "is_breaking": true,
  "reading_time": 5,
  "published_at": "2026-05-21T09:00:00.000Z",
  "seo_title": "Flutterwave Raises $250M Series D",
  "seo_description": "African fintech funding and payments infrastructure analysis."
}
```

Example event payload:

```json
{
  "status": "published",
  "title": "Africa Tech Summit Nairobi",
  "slug": "africa-tech-summit-nairobi",
  "description": "Executive forum on funding, infrastructure, fintech regulation, and growth.",
  "event_date": "2026-07-18T09:00:00.000Z",
  "location": "Nairobi, Kenya",
  "country": "Kenya",
  "category": 2,
  "registration_url": "https://example.com/register",
  "is_featured": true
}
```

Example report payload:

```json
{
  "status": "published",
  "title": "African Fintech Outlook 2026",
  "slug": "african-fintech-outlook-2026",
  "summary": "A strategic view of payments, lending, compliance, and profitability.",
  "category": 8,
  "country": "Africa-wide",
  "year": 2026,
  "page_count": 52,
  "download_url": "https://example.com/report.pdf",
  "is_premium": true,
  "published_at": "2026-06-10T09:00:00.000Z"
}
```

Then update only the frontend data access layer under `src/lib/data/*`.

## Frontend Integration Status

The Next.js frontend is not connected to Directus yet.

Future integration should use the existing frontend service contracts so UI components do not need to change.
