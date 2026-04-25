-- Run this in your Supabase SQL Editor to add position columns

-- Add position columns if they don't exist
ALTER TABLE items ADD COLUMN IF NOT EXISTS position_x FLOAT DEFAULT 0;
ALTER TABLE items ADD COLUMN IF NOT EXISTS position_y FLOAT DEFAULT 0;

-- Update existing items with random positions (if they're at 0,0)
UPDATE items 
SET position_x = (random() * 800 + 50)::float,
    position_y = (random() * 500 + 50)::float
WHERE position_x = 0 AND position_y = 0;
