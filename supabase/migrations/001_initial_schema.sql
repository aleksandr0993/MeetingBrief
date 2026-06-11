-- MeetingBrief initial schema

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Meetings
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text,
  meeting_type text not null,
  participants_text text,
  audio_path text,
  duration_seconds int,
  status text not null default 'uploaded',
  error_message text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index meetings_user_id_created_at_idx on public.meetings (user_id, created_at desc);

alter table public.meetings enable row level security;

create policy "Users can view own meetings"
  on public.meetings for select
  using (auth.uid() = user_id);

create policy "Users can insert own meetings"
  on public.meetings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own meetings"
  on public.meetings for update
  using (auth.uid() = user_id);

create policy "Users can delete own meetings"
  on public.meetings for delete
  using (auth.uid() = user_id);

-- Transcripts
create table public.transcripts (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid references public.meetings(id) on delete cascade not null,
  raw_text text not null,
  diarized_json jsonb,
  language text,
  created_at timestamptz default now()
);

create unique index transcripts_meeting_id_idx on public.transcripts (meeting_id);

alter table public.transcripts enable row level security;

create policy "Users can view own transcripts"
  on public.transcripts for select
  using (
    exists (
      select 1 from public.meetings m
      where m.id = transcripts.meeting_id and m.user_id = auth.uid()
    )
  );

create policy "Users can insert own transcripts"
  on public.transcripts for insert
  with check (
    exists (
      select 1 from public.meetings m
      where m.id = transcripts.meeting_id and m.user_id = auth.uid()
    )
  );

-- Briefs
create table public.briefs (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid references public.meetings(id) on delete cascade not null,
  summary jsonb not null,
  decisions_json jsonb not null default '[]'::jsonb,
  action_items_json jsonb not null default '[]'::jsonb,
  risks_json jsonb not null default '[]'::jsonb,
  follow_up_email_subject text not null,
  follow_up_email_body text not null,
  notion_markdown text not null,
  created_at timestamptz default now()
);

create unique index briefs_meeting_id_idx on public.briefs (meeting_id);

alter table public.briefs enable row level security;

create policy "Users can view own briefs"
  on public.briefs for select
  using (
    exists (
      select 1 from public.meetings m
      where m.id = briefs.meeting_id and m.user_id = auth.uid()
    )
  );

create policy "Users can insert own briefs"
  on public.briefs for insert
  with check (
    exists (
      select 1 from public.meetings m
      where m.id = briefs.meeting_id and m.user_id = auth.uid()
    )
  );

-- Integrations
create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  provider text not null,
  access_token_encrypted text not null,
  workspace_id text,
  metadata_json jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create unique index integrations_user_provider_idx on public.integrations (user_id, provider);

alter table public.integrations enable row level security;

create policy "Users can manage own integrations"
  on public.integrations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Exports
create table public.exports (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid references public.meetings(id) on delete cascade not null,
  provider text not null,
  status text not null,
  external_url text,
  created_at timestamptz default now()
);

alter table public.exports enable row level security;

create policy "Users can view own exports"
  on public.exports for select
  using (
    exists (
      select 1 from public.meetings m
      where m.id = exports.meeting_id and m.user_id = auth.uid()
    )
  );

create policy "Users can insert own exports"
  on public.exports for insert
  with check (
    exists (
      select 1 from public.meetings m
      where m.id = exports.meeting_id and m.user_id = auth.uid()
    )
  );

-- Updated_at trigger for meetings
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger meetings_updated_at
  before update on public.meetings
  for each row execute function public.set_updated_at();

-- Storage bucket for meeting audio
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'meeting-audio',
  'meeting-audio',
  false,
  104857600,
  array['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/webm', 'audio/x-wav']
)
on conflict (id) do nothing;

create policy "Users can upload own meeting audio"
  on storage.objects for insert
  with check (
    bucket_id = 'meeting-audio'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can read own meeting audio"
  on storage.objects for select
  using (
    bucket_id = 'meeting-audio'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete own meeting audio"
  on storage.objects for delete
  using (
    bucket_id = 'meeting-audio'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
