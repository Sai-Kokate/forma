-- Forma Initial Schema Migration
-- All tables have RLS enabled. Policies restrict access to authenticated user's own data.

-- ══════════════════════════════════════════════════
-- EXERCISES CATALOGUE
-- ══════════════════════════════════════════════════

create table exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  name text not null,
  canonical_name text not null,
  category text not null default 'strength',
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  default_equipment text not null default 'barbell',
  is_compound boolean not null default false,
  is_custom boolean not null default false,
  source text not null default 'seeded',
  created_at timestamptz not null default now()
);

alter table exercises enable row level security;
create policy "Users can read all exercises" on exercises for select using (true);
create policy "Users can insert own exercises" on exercises for insert with check (auth.uid() = user_id);
create policy "Users can update own exercises" on exercises for update using (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- PROGRAMS
-- ══════════════════════════════════════════════════

create table programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  name text not null,
  description text,
  is_active boolean not null default false,
  started_at date not null default current_date,
  paused_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table programs enable row level security;
create policy "Users manage own programs" on programs for all using (auth.uid() = user_id);

create table program_splits (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references programs(id) on delete cascade,
  label text not null,
  notes text,
  display_order int not null default 0,
  default_template_id uuid
);

alter table program_splits enable row level security;
create policy "Users manage own splits" on program_splits for all
  using (program_id in (select id from programs where user_id = auth.uid()));

-- ══════════════════════════════════════════════════
-- TEMPLATES
-- ══════════════════════════════════════════════════

create table templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  program_split_id uuid references program_splits(id) on delete set null,
  name text not null,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table templates enable row level security;
create policy "Users manage own templates" on templates for all using (auth.uid() = user_id);

create table template_exercises (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references templates(id) on delete cascade,
  exercise_id uuid references exercises(id),
  order_index int not null default 0,
  default_sets int not null default 3,
  default_weight_kg numeric,
  default_reps int,
  notes text
);

alter table template_exercises enable row level security;
create policy "Users manage own template exercises" on template_exercises for all
  using (template_id in (select id from templates where user_id = auth.uid()));

-- ══════════════════════════════════════════════════
-- SESSIONS
-- ══════════════════════════════════════════════════

create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  program_id uuid references programs(id) on delete set null,
  program_split_id uuid references program_splits(id) on delete set null,
  template_used_id uuid references templates(id) on delete set null,
  session_date date not null default current_date,
  split_label text not null default '',
  session_type text not null default 'strength',
  start_source text not null default 'scratch',
  duration_minutes int,
  energy_level int,
  rating int,
  notes text,
  gym_location text,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  status text not null default 'in_progress'
);

alter table sessions enable row level security;
create policy "Users manage own sessions" on sessions for all using (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- EXERCISE LOGS
-- ══════════════════════════════════════════════════

create table exercises_log (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  exercise_id uuid references exercises(id),
  exercise_name text not null,
  equipment_type text not null default 'barbell',
  order_index int not null default 0,
  notes text
);

alter table exercises_log enable row level security;
create policy "Users manage own exercise logs" on exercises_log for all
  using (session_id in (select id from sessions where user_id = auth.uid()));

-- ══════════════════════════════════════════════════
-- SET LOGS
-- ══════════════════════════════════════════════════

create table sets_log (
  id uuid primary key default gen_random_uuid(),
  exercise_log_id uuid not null references exercises_log(id) on delete cascade,
  set_number int not null,
  is_warmup boolean not null default false,
  weight_kg numeric not null default 0,
  reps int not null default 0,
  rpe numeric,
  rir int,
  completed boolean not null default false,
  notes text,
  logged_at timestamptz not null default now()
);

alter table sets_log enable row level security;
create policy "Users manage own set logs" on sets_log for all
  using (exercise_log_id in (
    select el.id from exercises_log el
    join sessions s on el.session_id = s.id
    where s.user_id = auth.uid()
  ));

-- ══════════════════════════════════════════════════
-- CARDIO LOGS
-- ══════════════════════════════════════════════════

create table cardio_log (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  cardio_type text not null,
  duration_minutes int not null,
  distance_km numeric,
  intensity text not null default 'moderate',
  level_setting int,
  notes text
);

alter table cardio_log enable row level security;
create policy "Users manage own cardio logs" on cardio_log for all
  using (session_id in (select id from sessions where user_id = auth.uid()));

-- ══════════════════════════════════════════════════
-- SESSION MEDIA
-- ══════════════════════════════════════════════════

create table session_media (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  media_type text not null default 'image',
  storage_type text not null default 'r2',
  url text not null,
  r2_key text,
  tag text not null default 'general',
  caption text,
  captured_at timestamptz not null default now()
);

alter table session_media enable row level security;
create policy "Users manage own session media" on session_media for all
  using (session_id in (select id from sessions where user_id = auth.uid()));

-- ══════════════════════════════════════════════════
-- PERSONAL RECORDS
-- ══════════════════════════════════════════════════

create table personal_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  session_id uuid references sessions(id) on delete set null,
  exercise_name text not null,
  weight_kg numeric not null,
  reps int not null,
  estimated_1rm numeric not null,
  achieved_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (user_id, exercise_name)
);

alter table personal_records enable row level security;
create policy "Users manage own PRs" on personal_records for all using (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- BODY STATS
-- ══════════════════════════════════════════════════

create table body_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  stat_date date not null default current_date,
  weight_kg numeric,
  body_fat_pct numeric,
  measurements jsonb not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, stat_date)
);

alter table body_stats enable row level security;
create policy "Users manage own body stats" on body_stats for all using (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- LEARNING ITEMS
-- ══════════════════════════════════════════════════

create table learning_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  title text not null,
  content_type text not null default 'other',
  source_type text not null default 'note',
  url text,
  thumbnail_url text,
  personal_note text,
  body_part_tags text[] not null default '{}',
  content_type_tags text[] not null default '{}',
  text_content text,
  view_count int not null default 0,
  saved_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table learning_items enable row level security;
create policy "Users manage own learning items" on learning_items for all using (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- LEARNING MEDIA
-- ══════════════════════════════════════════════════

create table learning_media (
  id uuid primary key default gen_random_uuid(),
  learning_item_id uuid not null references learning_items(id) on delete cascade,
  storage_type text not null default 'r2',
  r2_key text,
  url text not null
);

alter table learning_media enable row level security;
create policy "Users manage own learning media" on learning_media for all
  using (learning_item_id in (select id from learning_items where user_id = auth.uid()));

-- ══════════════════════════════════════════════════
-- COLLECTIONS
-- ══════════════════════════════════════════════════

create table collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  name text not null,
  description text,
  item_count int not null default 0,
  created_at timestamptz not null default now()
);

alter table collections enable row level security;
create policy "Users manage own collections" on collections for all using (auth.uid() = user_id);

create table collection_items (
  collection_id uuid not null references collections(id) on delete cascade,
  learning_item_id uuid not null references learning_items(id) on delete cascade,
  order_index int not null default 0,
  primary key (collection_id, learning_item_id)
);

alter table collection_items enable row level security;
create policy "Users manage own collection items" on collection_items for all
  using (collection_id in (select id from collections where user_id = auth.uid()));

-- ══════════════════════════════════════════════════
-- PROFILE
-- ══════════════════════════════════════════════════

create table profiles (
  id uuid primary key references auth.users(id),
  name text,
  email text,
  start_date date,
  goal text default 'general_fitness',
  height_cm int,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
create policy "Users manage own profile" on profiles for all using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
