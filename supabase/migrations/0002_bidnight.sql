-- 0002_bidnight.sql
-- Theta Tau SJSU — Bid Night: rushee applications + voting.
--
-- HOW TO RUN:
--   Paste this whole file into the Supabase SQL Editor and run it once, AFTER
--   0001_auth_profiles.sql. Uses IF NOT EXISTS / CREATE OR REPLACE so re-running
--   is generally safe.
--
-- MODEL:
--   * profiles gains good_standing (gates voting) and is_eboard (gates results).
--   * rushees: one application row per applicant (self-submitted, editable).
--   * rushee_votes: one vote per (rushee, voter); yes/no/abstain; changeable
--     while the rushee's status is 'voting_open'.
--   * Voting eligibility: role in (active, officer) AND good_standing = true.
--   * Results (aggregates + who-voted-what): eboard only (is_eboard = true).

-- ---------------------------------------------------------------------------
-- profiles: new flags
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists good_standing boolean not null default false;
alter table public.profiles
  add column if not exists is_eboard boolean not null default false;

comment on column public.profiles.good_standing is
  'Active in good standing (attendance/criteria). Required to cast bid-night votes.';
comment on column public.profiles.is_eboard is
  'Executive board member. Can view aggregated results and who-voted-what. eboard is a subset of officers.';

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'rushee_status') then
    create type public.rushee_status as enum ('submitted', 'voting_open', 'voting_closed');
  end if;
  if not exists (select 1 from pg_type where typname = 'vote_value') then
    create type public.vote_value as enum ('yes', 'no', 'abstain');
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- rushees
-- ---------------------------------------------------------------------------
create table if not exists public.rushees (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  full_name   text not null,
  year        text,
  major       text,
  bio         text,
  photo_path  text,                       -- object path in the rushee-photos bucket
  status      public.rushee_status not null default 'submitted',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- One application per applicant (they can edit it; reused across semesters).
  unique (user_id)
);

comment on table public.rushees is 'Rushee applications, self-submitted by applicants.';

drop trigger if exists rushees_set_updated_at on public.rushees;
create trigger rushees_set_updated_at
  before update on public.rushees
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- rushee_votes
-- ---------------------------------------------------------------------------
create table if not exists public.rushee_votes (
  id          uuid primary key default gen_random_uuid(),
  rushee_id   uuid not null references public.rushees (id) on delete cascade,
  voter_id    uuid not null references public.profiles (id) on delete cascade,
  vote        public.vote_value not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- One vote per active per rushee.
  unique (rushee_id, voter_id)
);

comment on table public.rushee_votes is 'One vote per (rushee, voter). yes/no/abstain.';

drop trigger if exists rushee_votes_set_updated_at on public.rushee_votes;
create trigger rushee_votes_set_updated_at
  before update on public.rushee_votes
  for each row execute function public.set_updated_at();

create index if not exists rushee_votes_rushee_idx on public.rushee_votes (rushee_id);
create index if not exists rushee_votes_voter_idx on public.rushee_votes (voter_id);

-- ---------------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER so they can read profiles under RLS)
-- ---------------------------------------------------------------------------
-- Is the current user an active/officer in good standing (eligible to vote)?
create or replace function public.is_voting_eligible()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role in ('active', 'officer')
      and p.good_standing = true
  );
$$;

-- Is the current user an executive board member?
create or replace function public.is_eboard()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_eboard = true
  );
$$;

-- Is the current user at least an active (active or officer)?
create or replace function public.is_active_member()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('active', 'officer')
  );
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security: rushees
-- ---------------------------------------------------------------------------
alter table public.rushees enable row level security;

-- Applicant can read their own application; active members can read all.
drop policy if exists "rushees_select" on public.rushees;
create policy "rushees_select"
  on public.rushees for select
  using (auth.uid() = user_id or public.is_active_member());

-- Applicant can insert their own application.
drop policy if exists "rushees_insert_own" on public.rushees;
create policy "rushees_insert_own"
  on public.rushees for insert
  with check (auth.uid() = user_id);

-- Applicant can update their own application; eboard can update any (e.g. status).
drop policy if exists "rushees_update" on public.rushees;
create policy "rushees_update"
  on public.rushees for update
  using (auth.uid() = user_id or public.is_eboard())
  with check (auth.uid() = user_id or public.is_eboard());

-- ---------------------------------------------------------------------------
-- Row Level Security: rushee_votes
-- ---------------------------------------------------------------------------
alter table public.rushee_votes enable row level security;

-- A voter can read their own votes; eboard can read all votes.
drop policy if exists "rushee_votes_select" on public.rushee_votes;
create policy "rushee_votes_select"
  on public.rushee_votes for select
  using (auth.uid() = voter_id or public.is_eboard());

-- An eligible voter may insert their own vote only while the rushee is open.
drop policy if exists "rushee_votes_insert_own" on public.rushee_votes;
create policy "rushee_votes_insert_own"
  on public.rushee_votes for insert
  with check (
    auth.uid() = voter_id
    and public.is_voting_eligible()
    and exists (
      select 1 from public.rushees r
      where r.id = rushee_id and r.status = 'voting_open'
    )
  );

-- An eligible voter may change their own vote while the rushee is open.
drop policy if exists "rushee_votes_update_own" on public.rushee_votes;
create policy "rushee_votes_update_own"
  on public.rushee_votes for update
  using (auth.uid() = voter_id and public.is_voting_eligible())
  with check (
    auth.uid() = voter_id
    and public.is_voting_eligible()
    and exists (
      select 1 from public.rushees r
      where r.id = rushee_id and r.status = 'voting_open'
    )
  );

-- ---------------------------------------------------------------------------
-- Aggregated results RPC (eboard only)
-- ---------------------------------------------------------------------------
-- Returns per-rushee vote tallies + percent yes. Denies non-eboard callers.
create or replace function public.get_rushee_results()
returns table (
  rushee_id      uuid,
  yes_count      bigint,
  no_count       bigint,
  abstain_count  bigint,
  percent_yes    integer
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not public.is_eboard() then
    raise exception 'not authorized';
  end if;

  return query
    select
      r.id as rushee_id,
      count(*) filter (where v.vote = 'yes')      as yes_count,
      count(*) filter (where v.vote = 'no')       as no_count,
      count(*) filter (where v.vote = 'abstain')  as abstain_count,
      case
        when count(*) filter (where v.vote in ('yes', 'no')) = 0 then null
        else round(
          100.0 * count(*) filter (where v.vote = 'yes')
          / count(*) filter (where v.vote in ('yes', 'no'))
        )::int
      end as percent_yes
    from public.rushees r
    left join public.rushee_votes v on v.rushee_id = r.id
    group by r.id;
end;
$$;

-- Who-voted-what breakdown (eboard only).
create or replace function public.get_rushee_vote_details()
returns table (
  rushee_id    uuid,
  voter_id     uuid,
  voter_email  text,
  vote         public.vote_value
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not public.is_eboard() then
    raise exception 'not authorized';
  end if;

  return query
    select v.rushee_id, v.voter_id, p.email, v.vote
    from public.rushee_votes v
    join public.profiles p on p.id = v.voter_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Storage bucket for rushee photos
-- ---------------------------------------------------------------------------
-- Private bucket; reads happen via signed URLs generated server-side.
insert into storage.buckets (id, name, public)
  values ('rushee-photos', 'rushee-photos', false)
  on conflict (id) do nothing;

-- Applicants upload/replace/read their OWN photo. Convention: object path is
-- prefixed with the user's id, e.g. "<uid>/photo.jpg".
drop policy if exists "rushee_photos_insert_own" on storage.objects;
create policy "rushee_photos_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'rushee-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "rushee_photos_update_own" on storage.objects;
create policy "rushee_photos_update_own"
  on storage.objects for update
  using (
    bucket_id = 'rushee-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Active members can read any rushee photo (for the bid-night catalogue).
-- (Signed URLs are generated server-side; this allows the read.)
drop policy if exists "rushee_photos_select_actives" on storage.objects;
create policy "rushee_photos_select_actives"
  on storage.objects for select
  using (
    bucket_id = 'rushee-photos'
    and (
      (storage.foldername(name))[1] = auth.uid()::text  -- own photo
      or public.is_active_member()                      -- actives see all
    )
  );
