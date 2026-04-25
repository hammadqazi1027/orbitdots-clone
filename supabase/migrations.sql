-- OrbitDots Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Boards table
CREATE TABLE IF NOT EXISTS boards (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'brainstorm',
  created_by UUID,
  settings JSONB DEFAULT '{"voteLimit": 5, "isAnonymous": false, "isLocked": false, "maxItems": 100}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Columns table
CREATE TABLE IF NOT EXISTS columns (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  board_id UUID REFERENCES boards(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  color TEXT DEFAULT '#3B82F6',
  position INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Items table
CREATE TABLE IF NOT EXISTS items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  column_id UUID REFERENCES columns(id) ON DELETE CASCADE NOT NULL,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  content TEXT NOT NULL,
  votes INTEGER DEFAULT 0,
  position INTEGER DEFAULT 0,
  position_x FLOAT DEFAULT 0,
  position_y FLOAT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Votes table
CREATE TABLE IF NOT EXISTS votes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  item_id UUID REFERENCES items(id) ON DELETE CASCADE NOT NULL,
  user_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(item_id, user_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_columns_board_id ON columns(board_id);
CREATE INDEX IF NOT EXISTS idx_items_column_id ON items(column_id);
CREATE INDEX IF NOT EXISTS idx_votes_item_id ON votes(item_id);
CREATE INDEX IF NOT EXISTS idx_votes_user_id ON votes(user_id);
CREATE INDEX IF NOT EXISTS idx_boards_slug ON boards(slug);

-- Row Level Security (RLS) Policies
ALTER TABLE boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Boards: Allow all operations for now (public boards)
CREATE POLICY "Allow public read on boards" ON boards FOR SELECT USING (true);
CREATE POLICY "Allow public insert on boards" ON boards FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on boards" ON boards FOR UPDATE USING (true);

-- Columns: Allow all operations
CREATE POLICY "Allow public read on columns" ON columns FOR SELECT USING (true);
CREATE POLICY "Allow public insert on columns" ON columns FOR INSERT WITH CHECK (true);

-- Items: Allow all operations
CREATE POLICY "Allow public read on items" ON items FOR SELECT USING (true);
CREATE POLICY "Allow public insert on items" ON items FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on items" ON items FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on items" ON items FOR DELETE USING (true);

-- Votes: Allow all operations
CREATE POLICY "Allow public read on votes" ON votes FOR SELECT USING (true);
CREATE POLICY "Allow public insert on votes" ON votes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete on votes" ON votes FOR DELETE USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_boards_updated_at
  BEFORE UPDATE ON boards
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_items_updated_at
  BEFORE UPDATE ON items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- === MIGRATION: Add position columns to existing items table ===
-- Run this if you already have the tables created

-- Add position columns if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'items' AND column_name = 'position_x') THEN
    ALTER TABLE items ADD COLUMN position_x FLOAT DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'items' AND column_name = 'position_y') THEN
    ALTER TABLE items ADD COLUMN position_y FLOAT DEFAULT 0;
  END IF;
END $$;

-- Update existing items with random positions (if they're at 0,0)
UPDATE items 
SET position_x = (random() * 800 + 50)::float,
    position_y = (random() * 500 + 50)::float
WHERE position_x = 0 AND position_y = 0;
