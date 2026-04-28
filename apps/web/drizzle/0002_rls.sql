-- Row-Level Security policies for Supabase
-- Public (anon) users can only read published posts.
-- Service role bypasses RLS by default in Supabase (used for all write operations).

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_select_published" ON posts
  FOR SELECT
  TO anon
  USING (status = 'published' AND published_at <= now());

-- Categories, tags, and authors are publicly readable
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon_select_categories" ON categories
  FOR SELECT
  TO anon
  USING (true);

ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon_select_tags" ON tags
  FOR SELECT
  TO anon
  USING (true);

ALTER TABLE authors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon_select_authors" ON authors
  FOR SELECT
  TO anon
  USING (true);

ALTER TABLE posts_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon_select_posts_tags" ON posts_tags
  FOR SELECT
  TO anon
  USING (true);

ALTER TABLE post_authors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon_select_post_authors" ON post_authors
  FOR SELECT
  TO anon
  USING (true);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
-- audit_logs are NOT publicly readable (no anon policy)
