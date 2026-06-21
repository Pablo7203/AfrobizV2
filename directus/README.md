# AFRITECHBIZHUB Directus MVP

This directory contains the local Directus + PostgreSQL setup for the editorial MVP.
Directus-managed content collections use the default integer primary keys for local simplicity; relations to Directus system collections such as files and users use Directus UUIDs.

It creates only:

- Articles
- Authors
- Categories
- Tags
- Events
- Newsletter Subscribers

It does not connect the frontend and does not add subscriptions, payments, search, companies, or market data.

## Local Services

- Directus: http://localhost:8055
- PostgreSQL: localhost:5435

Default local admin:

- Email: `admin@afritechbizhub.com`
- Password: `admin123456`

Change these values in `.env` before sharing or deploying anywhere beyond local development.

## Commands

```bash
npm run up
npm run bootstrap
npm run verify
npm run logs
npm run down
```

Equivalent Docker commands:

```bash
docker compose up -d
node scripts/bootstrap.mjs
node scripts/verify.mjs
docker compose down
```

## Files

- `docker-compose.yml` runs Directus and PostgreSQL.
- `.env.example` documents required environment variables.
- `.env` contains local-only development values.
- `scripts/bootstrap.mjs` creates collections, fields, relationships, roles, permissions, and indexes.
- `scripts/verify.mjs` checks that the MVP schema and roles exist.
- `sql/indexes.sql` contains PostgreSQL index definitions.

## Roles

### Public

Unauthenticated access.

Can:

- Read published articles.
- Read active authors.
- Read active categories.
- Read tags.
- Read published events.
- Create newsletter subscriber records with `email` and `source`.

Cannot:

- Read drafts, review content, scheduled content, or archived content.
- Read internal author emails.
- Read newsletter subscriber records.

### Author

Contributor role.

Can:

- Create article drafts.
- Read own articles and published articles.
- Update own unpublished articles.
- Read active categories, tags, authors, and published events.

Cannot:

- Publish directly.
- Delete records.
- Manage newsletter subscribers.

### Editor

Editorial operations role.

Can:

- Create, read, and update articles, authors, categories, tags, and events.
- Read newsletter subscribers.
- Update newsletter subscriber status and unsubscribe date.

Cannot:

- Delete records by default.
- Access Directus admin/system settings.

### Admin

Directus built-in admin role with full access.

## Collections

### Articles

Main editorial content.

Relationships:

- `author` -> Authors
- `category` -> Categories
- `tags` <-> Tags via `articles_tags`
- `hero_image` -> Directus Files
- `og_image` -> Directus Files

Workflow statuses:

- `draft`
- `review`
- `scheduled`
- `published`
- `archived`

### Authors

Public author profiles and editorial attribution.

Relationships:

- `avatar` -> Directus Files
- `directus_user` -> Directus Users

Public permissions hide:

- `email`
- `directus_user`

### Categories

Editorial sections and optional hierarchy.

Relationships:

- `parent` -> Categories
- `children` reverse relation

### Tags

Flexible article taxonomy.

Relationships:

- `articles` reverse many-to-many through `articles_tags`

### Events

Public ecosystem events.

Relationships:

- `cover_image` -> Directus Files

Workflow statuses:

- `draft`
- `published`
- `cancelled`
- `archived`

### Newsletter Subscribers

Public newsletter capture.

Public create fields:

- `email`
- `source`

Public cannot read subscriber records.

## API Structure

Public article reads:

```txt
GET /items/articles?filter[status][_eq]=published&sort=-published_at
```

Single article by slug:

```txt
GET /items/articles?filter[slug][_eq]=example-slug&filter[status][_eq]=published
```

Categories:

```txt
GET /items/categories?filter[is_active][_eq]=true&sort=sort_order
```

Authors:

```txt
GET /items/authors?filter[is_active][_eq]=true
```

Tags:

```txt
GET /items/tags
```

Events:

```txt
GET /items/events?filter[status][_eq]=published&sort=start_at
```

Newsletter signup:

```txt
POST /items/newsletter_subscribers
Content-Type: application/json

{
  "email": "reader@example.com",
  "source": "homepage"
}
```

## Production Notes

- Replace all `.env` secrets before deployment.
- Use a managed PostgreSQL instance for production.
- Use persistent object storage for Directus files in production.
- Restrict CORS to production frontend domains.
- Keep public permissions narrow.
- Add rate limiting at the edge/API layer for newsletter creation.
- Do not use the local admin password outside development.
