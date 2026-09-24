-- 0001_auth_profiles.sql
-- Theta Tau SJSU — auth foundation: profiles, invite codes, signup trigger, RLS.
--
-- HOW TO RUN:
--   Paste this whole file into the Supabase SQL Editor (Dashboard -> SQL Editor)
--   and run it once against your project. It is idempotent-ish (uses IF NOT
--   EXISTS / CREATE OR REPLACE) so re-running is generally safe.
--
-- ROLE PROGRESSION: applicant -> pnm -> active -> officer
--   New signups default to `applicant`. Passing a valid invite code in the
--   signup metadata elevates the new user to the code's granted role.

-- ---------------------------------------------------------------------------
-- Role enum
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('applicant', 'pnm', 'active', 'officer');
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- profiles table (one row per auth user)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  role        public.user_role not null default 'applicant',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'Per-user profile with role. Auto-created on signup via trigger.';

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- invite_codes table
-- ---------------------------------------------------------------------------
-- Officers create codes here (via the Supabase dashboard). A signup that
-- supplies a matching, active, non-exhausted code is elevated to role_granted.
create table if not exists public.invite_codes (
  code          text primary key,
  role_granted  public.user_role not null default 'active',
  active        boolean not null default true,
  max_uses      integer,          -- null = unlimited
  used_count    integer not null default 0,
  created_at    timestamptz not null default now()
);

comment on table public.invite_codes is 'Secret codes that elevate a signup to role_granted (e.g. active/officer).';

-- ---------------------------------------------------------------------------
-- Signup trigger: create a profile, elevate role if a valid invite code given
-- ---------------------------------------------------------------------------
-- The invite code is read from the new user's raw_user_meta_data under the
-- key "invite_code" (set by the signup server action).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  supplied_code text;
  matched_role  public.user_role;
begin
  supplied_code := nullif(trim(new.raw_user_meta_data ->> 'invite_code'), '');

  matched_role := 'applicant';

  if supplied_code is not null then
    -- Look up a usable code and lock the row to avoid races on used_count.
    select ic.role_granted
      into matched_role
      from public.invite_codes ic
      where ic.code = supplied_code
        and ic.active = true
        and (ic.max_uses is null or ic.used_count < ic.max_uses)
      for update;

    if found then
      update public.invite_codes
        set used_count = used_count + 1
        where code = supplied_code;
    else
      -- Invalid/expired/exhausted code: fall back to applicant.
      matched_role := 'applicant';
    end if;
  end if;

  insert into public.profiles (id, email, role)
    values (new.id, new.email, matched_role)
    on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.invite_codes enable row level security;

-- profiles: a user can read their own profile.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

-- profiles: a user can update their own profile, but CANNOT change their role.
-- (Role changes are done by officers via the service role / dashboard, or a
--  future admin RPC. The WITH CHECK ensures the role is unchanged.)
drop policy if exists "profiles_update_own_no_role" on public.profiles;
create policy "profiles_update_own_no_role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- profiles: no client-side INSERT/DELETE — inserts happen via the signup
-- trigger (security definer). We intentionally add no INSERT/DELETE policy,
-- so those are denied for the anon/authenticated roles under RLS.

-- invite_codes: not readable or writable by normal clients. No policies are
-- created, so with RLS enabled all anon/authenticated access is denied.
-- Officers manage codes via the Supabase dashboard (service role bypasses RLS)
-- and the signup trigger reads them via SECURITY DEFINER.

-- ---------------------------------------------------------------------------
-- Example: seed an invite code (uncomment + edit, or do this in the dashboard)
-- ---------------------------------------------------------------------------
-- insert into public.invite_codes (code, role_granted, max_uses)
--   values ('THETA-TAU-ACTIVE-2026', 'active', 100)
--   on conflict (code) do nothing;
