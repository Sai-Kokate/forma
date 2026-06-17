-- Progress Media table
CREATE TABLE progress_media (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES auth.users(id),
  media_date       DATE NOT NULL,
  media_type       TEXT NOT NULL CHECK (media_type IN (
                     'body_photo', 'form_check_photo', 'session_moment',
                     'form_check_video', 'progress_video'
                   )),
  storage_type     TEXT NOT NULL CHECK (storage_type IN ('r2', 'local_opfs', 'external_link')),
  url              TEXT NOT NULL,
  thumbnail_url    TEXT,
  r2_key           TEXT,
  file_size_bytes  INTEGER,
  category_tag     TEXT NOT NULL CHECK (category_tag IN (
                     'body_progress', 'form_check', 'pump_shot', 'session_moment', 'measurement'
                   )),
  body_part_tag    TEXT,
  angle_tag        TEXT CHECK (angle_tag IN ('front', 'back', 'side_left', 'side_right') OR angle_tag IS NULL),
  exercise_name    TEXT,
  caption          TEXT,
  session_id       UUID REFERENCES sessions(id) ON DELETE SET NULL,
  uploaded_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_progress_media_user_date ON progress_media(user_id, media_date DESC);
CREATE INDEX idx_progress_media_category  ON progress_media(user_id, category_tag);
CREATE INDEX idx_progress_media_body_part ON progress_media(user_id, body_part_tag);
CREATE INDEX idx_progress_media_session   ON progress_media(session_id);

ALTER TABLE progress_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "progress_media_owner" ON progress_media FOR ALL USING (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.progress_media TO authenticated;

-- Extend session_media
ALTER TABLE session_media ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
ALTER TABLE session_media ADD COLUMN IF NOT EXISTS file_size_bytes INTEGER;
