# Directus API Query Plan

This folder prepares Afritechbizhub for Directus without switching the UI away from local dummy data yet. The service functions map Directus CMS records into the existing frontend content types, so components should not need to change when the CMS is connected.

## Configuration

Set `NEXT_PUBLIC_DIRECTUS_URL` in `.env.local`.

```env
NEXT_PUBLIC_DIRECTUS_URL=http://localhost:8056
DIRECTUS_REVALIDATE_SECONDS=60
```

## Public Content Rules

Every public article, event, and report query includes `status = published`. Category queries include `is_active = true`. Public author queries request only profile-safe fields and intentionally exclude email. Newsletter subscribers are not read by these frontend services.

## Page Queries

- Homepage: breaking articles, featured hero stories, latest top stories, market items, funding items, technology articles, Africa Brief articles, upcoming events, and featured reports.
- Article detail: article by slug, related articles by category, and latest/trending stories for the sidebar.
- Category page: active category by slug, articles in that category, a featured article from the returned set, and latest/popular placeholders from published category articles.
- Events page: published events sorted by event date, with category and country fields available for filters.
- Reports page: published reports sorted by publish date, with category, country, year, and premium flags available for filters.
- Search page: published articles, public authors, active categories, and tags matching the search query.
- Author page: public author profile by slug and published articles by that author.

## Directus Notes

The current backend exposes many-to-many article tags and homepage section article links through junction collections. The query layer fetches `/items/articles_tags` and `/items/homepage_sections_articles` separately instead of asking for alias fields directly. This keeps the frontend compatible with the verified Directus schema and avoids leaking draft content.
