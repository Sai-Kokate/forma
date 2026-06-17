CREATE TABLE exercise_defaults (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES auth.users(id),
  exercise_id      TEXT,
  program_id       UUID REFERENCES programs(id) ON DELETE CASCADE,
  default_reps     INTEGER NOT NULL,
  default_weight_kg NUMERIC,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_exercise_defaults_unique ON exercise_defaults(user_id, COALESCE(exercise_id, '__global__'), COALESCE(program_id, '00000000-0000-0000-0000-000000000000'::uuid));
CREATE INDEX idx_exercise_defaults_user ON exercise_defaults(user_id);

ALTER TABLE exercise_defaults ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exercise_defaults_owner" ON exercise_defaults FOR ALL USING (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.exercise_defaults TO authenticated;
