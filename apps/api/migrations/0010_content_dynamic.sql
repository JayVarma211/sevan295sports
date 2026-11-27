ALTER TABLE news ADD COLUMN published integer NOT NULL DEFAULT 1;
CREATE INDEX IF NOT EXISTS idx_news_published_flag ON news (published);
