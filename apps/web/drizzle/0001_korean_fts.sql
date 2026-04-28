-- Korean Full-Text Search support
-- Uses 'simple' configuration because Postgres has no built-in Korean stemming dictionary.
-- For production Korean search, consider pg_bigm or pgroonga extensions.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- GIN index for full-text search on posts (title + content)
CREATE INDEX posts_fts_idx ON posts
  USING GIN (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(content_markdown, '')));

-- Trigram GIN index for fuzzy/partial matching (supplements tsvector search)
CREATE INDEX posts_title_trgm_idx ON posts
  USING GIN (title gin_trgm_ops);
