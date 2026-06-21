CREATE UNIQUE INDEX IF NOT EXISTS articles_slug_unique ON articles (slug);
CREATE INDEX IF NOT EXISTS articles_status_published_at_idx ON articles (status, published_at DESC);
CREATE INDEX IF NOT EXISTS articles_author_idx ON articles (author);
CREATE INDEX IF NOT EXISTS articles_category_idx ON articles (category);
CREATE INDEX IF NOT EXISTS articles_featured_idx ON articles (is_featured);
CREATE INDEX IF NOT EXISTS articles_breaking_idx ON articles (is_breaking);
CREATE INDEX IF NOT EXISTS articles_premium_idx ON articles (is_premium);
CREATE INDEX IF NOT EXISTS articles_search_idx
  ON articles USING GIN (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(excerpt, ''))
  );

CREATE UNIQUE INDEX IF NOT EXISTS authors_slug_unique ON authors (slug);
CREATE INDEX IF NOT EXISTS authors_active_idx ON authors (is_active);
CREATE INDEX IF NOT EXISTS authors_user_idx ON authors (directus_user);

CREATE UNIQUE INDEX IF NOT EXISTS categories_slug_unique ON categories (slug);
CREATE INDEX IF NOT EXISTS categories_active_sort_idx ON categories (is_active, sort_order);
CREATE INDEX IF NOT EXISTS categories_parent_idx ON categories (parent);

CREATE UNIQUE INDEX IF NOT EXISTS tags_slug_unique ON tags (slug);
CREATE INDEX IF NOT EXISTS tags_name_idx ON tags (name);

CREATE UNIQUE INDEX IF NOT EXISTS events_slug_unique ON events (slug);
CREATE INDEX IF NOT EXISTS events_status_start_idx ON events (status, start_at);
CREATE INDEX IF NOT EXISTS events_featured_idx ON events (is_featured);
CREATE INDEX IF NOT EXISTS events_type_idx ON events (event_type);

CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_email_unique
  ON newsletter_subscribers (lower(email));
CREATE INDEX IF NOT EXISTS newsletter_subscribers_status_idx
  ON newsletter_subscribers (status);
CREATE INDEX IF NOT EXISTS newsletter_subscribers_created_idx
  ON newsletter_subscribers (date_created DESC);

CREATE UNIQUE INDEX IF NOT EXISTS articles_tags_unique
  ON articles_tags (articles_id, tags_id);
CREATE INDEX IF NOT EXISTS articles_tags_article_idx ON articles_tags (articles_id);
CREATE INDEX IF NOT EXISTS articles_tags_tag_idx ON articles_tags (tags_id);
