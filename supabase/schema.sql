create extension if not exists "pgcrypto";

-- User profile (Google auth -> auth.users)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  age int not null,
  traits jsonb not null default '[]'::jsonb,
  communication_level text not null,
  confidence_level text not null,
  biggest_challenge text not null default '',
  recent_situation text not null default '',
  goal text not null default '',
  onboarding_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  user_name text not null,
  user_age int not null,
  personality text not null,
  onboarding_data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.session_feedback (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

-- Indices for performance
create index if not exists idx_chat_messages_session_created
  on public.chat_messages(session_id, created_at);

create index if not exists idx_session_feedback_session_created
  on public.session_feedback(session_id, created_at);

create index if not exists idx_chat_sessions_user_personality_created
  on public.chat_sessions(user_id, personality, created_at);

create index if not exists idx_chat_messages_user_session_created
  on public.chat_messages(user_id, session_id, created_at);

create index if not exists idx_session_feedback_user_session_created
  on public.session_feedback(user_id, session_id, created_at);

-- RLS policies (service role bypasses, but these help production safety)
alter table public.profiles enable row level security;
create policy "profiles_user_select" on public.profiles
  for select using (user_id = auth.uid());
create policy "profiles_user_insert" on public.profiles
  for insert with check (user_id = auth.uid());
create policy "profiles_user_update" on public.profiles
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.chat_sessions enable row level security;
create policy "chat_sessions_user_all" on public.chat_sessions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.chat_messages enable row level security;
create policy "chat_messages_user_all" on public.chat_messages
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.session_feedback enable row level security;
create policy "session_feedback_user_all" on public.session_feedback
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
