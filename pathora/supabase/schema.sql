-- Pathora schema — run in a fresh Supabase project SQL editor.
-- Uses private CV storage, row-level security, and per-user records.
create extension if not exists "uuid-ossp";

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  location text,
  avatar_url text,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  insert into public.notification_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.cvs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  original_filename text not null,
  file_url text not null, -- private path in the cvs storage bucket, not a public URL
  raw_text text not null,
  parsed_data jsonb not null default '{}'::jsonb,
  health_score jsonb not null default '{}'::jsonb,
  is_original boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.cvs enable row level security;
create policy "cvs_manage_own" on public.cvs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.cv_versions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  base_cv_id uuid references public.cvs(id) on delete set null,
  name text not null,
  job_id text,
  parsed_data jsonb not null,
  template text not null default 'ats_classic',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.cv_versions enable row level security;
create policy "cv_versions_manage_own" on public.cv_versions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.career_preferences (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  target_roles text[] not null default '{}',
  target_industries text[] not null default '{}',
  avoid_industries text[] not null default '{}',
  seniority_levels text[] not null default '{}',
  open_to_career_change boolean not null default false,
  min_salary integer,
  ideal_salary_min integer,
  ideal_salary_max integer,
  currency text not null default 'GBP',
  preferred_locations text[] not null default '{}',
  max_commute_miles integer,
  work_pattern text[] not null default '{}',
  willing_to_relocate boolean not null default false,
  employment_types text[] not null default '{}',
  notice_period text,
  excluded_roles text[] not null default '{}',
  right_to_work text,
  requires_sponsorship boolean,
  dbs_willing boolean,
  earliest_start date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.career_preferences enable row level security;
create policy "preferences_manage_own" on public.career_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.jobs (
  id text primary key,
  external_id text,
  provider text,
  title text not null,
  employer text not null,
  employer_logo text,
  location text not null,
  work_pattern text not null check (work_pattern in ('remote', 'hybrid', 'onsite')),
  salary_min integer,
  salary_max integer,
  salary_currency text not null default 'GBP',
  salary_display text,
  employment_type text not null,
  posted_at timestamptz not null,
  deadline timestamptz,
  source text not null,
  source_url text not null,
  description text not null,
  requirements text[] not null default '{}',
  preferred text[] not null default '{}',
  benefits text[] not null default '{}',
  industry text not null default 'Not specified',
  seniority text not null default 'Not specified',
  easy_apply boolean not null default false,
  direct_apply boolean not null default false,
  active boolean not null default true,
  fetched_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.jobs enable row level security;
create policy "jobs_public_read" on public.jobs for select using (true);
create index if not exists jobs_active_posted_idx on public.jobs (active, posted_at desc);
create index if not exists jobs_provider_external_idx on public.jobs (provider, external_id);

create table if not exists public.saved_jobs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  job_id text not null references public.jobs(id) on delete cascade,
  match_score integer,
  match_explanation jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, job_id)
);
alter table public.saved_jobs enable row level security;
create policy "saved_jobs_manage_own" on public.saved_jobs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.applications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  job_id text not null,
  job_data jsonb not null,
  status text not null default 'saved' check (status in ('saved','preparing','ready','submitted','user_confirmed','viewed','interview_requested','interview_scheduled','rejected','offer','withdrawn','archived')),
  cv_version_id uuid references public.cv_versions(id) on delete set null,
  cover_letter text,
  application_answers jsonb,
  match_score integer,
  prepared_at timestamptz,
  applied_at timestamptz,
  follow_up_date date,
  interview_date timestamptz,
  notes text,
  source_confirmed boolean not null default false,
  submission_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, job_id)
);
alter table public.applications enable row level security;
create policy "applications_manage_own" on public.applications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists applications_user_status_idx on public.applications (user_id, status, updated_at desc);

create table if not exists public.application_audit (
  id uuid primary key default uuid_generate_v4(),
  application_id uuid not null references public.applications(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  old_status text,
  new_status text,
  metadata jsonb,
  created_at timestamptz not null default now()
);
alter table public.application_audit enable row level security;
create policy "application_audit_select_own" on public.application_audit for select using (auth.uid() = user_id);
create policy "application_audit_insert_own" on public.application_audit for insert with check (auth.uid() = user_id);

create table if not exists public.notification_settings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  new_matches boolean not null default true,
  deadline_reminders boolean not null default true,
  weekly_report boolean not null default true,
  interview_reminders boolean not null default true,
  application_confirmations boolean not null default true,
  marketing boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.notification_settings enable row level security;
create policy "notifications_manage_own" on public.notification_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Private CV file bucket. Do not make this public.
insert into storage.buckets (id, name, public)
values ('cvs', 'cvs', false)
on conflict (id) do update set public = false;

create policy "cvs_storage_select_own" on storage.objects for select using (bucket_id = 'cvs' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "cvs_storage_insert_own" on storage.objects for insert with check (bucket_id = 'cvs' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "cvs_storage_delete_own" on storage.objects for delete using (bucket_id = 'cvs' and auth.uid()::text = (storage.foldername(name))[1]);

-- Keep updated_at timestamps accurate.
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
drop trigger if exists cvs_updated_at on public.cvs;
create trigger cvs_updated_at before update on public.cvs for each row execute procedure public.set_updated_at();
drop trigger if exists cv_versions_updated_at on public.cv_versions;
create trigger cv_versions_updated_at before update on public.cv_versions for each row execute procedure public.set_updated_at();
drop trigger if exists preferences_updated_at on public.career_preferences;
create trigger preferences_updated_at before update on public.career_preferences for each row execute procedure public.set_updated_at();
drop trigger if exists jobs_updated_at on public.jobs;
create trigger jobs_updated_at before update on public.jobs for each row execute procedure public.set_updated_at();
drop trigger if exists applications_updated_at on public.applications;
create trigger applications_updated_at before update on public.applications for each row execute procedure public.set_updated_at();
drop trigger if exists notifications_updated_at on public.notification_settings;
create trigger notifications_updated_at before update on public.notification_settings for each row execute procedure public.set_updated_at();
