-- Section 7: Data model changes for exercise_type column and start_source constraint

-- Add exercise_type array column to exercises table
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS exercise_type text[] NOT NULL DEFAULT '{}';

-- Update start_source constraint to allow 'backdated'
ALTER TABLE sessions DROP CONSTRAINT IF EXISTS sessions_start_source_check;
ALTER TABLE sessions ADD CONSTRAINT sessions_start_source_check
  CHECK (start_source IN ('program_suggestion', 'template', 'scratch', 'quick_start', 'backdated'));
