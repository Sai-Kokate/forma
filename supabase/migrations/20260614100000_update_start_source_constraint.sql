-- Add new start_source values: manual_split, different_program
ALTER TABLE sessions DROP CONSTRAINT IF EXISTS sessions_start_source_check;
ALTER TABLE sessions ADD CONSTRAINT sessions_start_source_check
  CHECK (start_source IN ('program_suggestion', 'manual_split', 'different_program', 'template', 'scratch', 'quick_start', 'backdated'));
