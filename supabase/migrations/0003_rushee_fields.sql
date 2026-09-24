-- 0003_rushee_fields.sql
-- Theta Tau SJSU — update rushee application fields.
--
-- HOW TO RUN:
--   Paste into the Supabase SQL Editor and run once, after 0002_bidnight.sql.
--
-- CHANGES:
--   * Drops the free-text `bio` column (no longer collected).
--   * Adds structured application fields. `sjsu_email`, `grad_semester`,
--     `student_id`, `phone`, and `how_heard` are collected as required in the
--     app; `minor` and `gender` are optional. Columns are nullable at the DB
--     level so existing rows don't break; the form enforces the required set.
--
-- PII NOTE: student_id, phone, and sjsu_email are sensitive. The app only shows
--   these to executive board members on bid night; regular actives never see
--   them. (RLS already restricts row access to actives+; app-layer gating hides
--   the PII columns from non-eboard viewers.)

alter table public.rushees drop column if exists bio;

alter table public.rushees add column if not exists sjsu_email    text;
alter table public.rushees add column if not exists grad_semester text;
alter table public.rushees add column if not exists student_id    text;
alter table public.rushees add column if not exists phone         text;
alter table public.rushees add column if not exists how_heard     text;
alter table public.rushees add column if not exists minor         text;
alter table public.rushees add column if not exists gender        text;

comment on column public.rushees.sjsu_email    is 'SJSU email (…@sjsu.edu). PII — eboard-only in UI.';
comment on column public.rushees.grad_semester is 'Expected graduation semester, e.g. "Spring 2027".';
comment on column public.rushees.student_id    is 'SJSU student ID. PII — eboard-only in UI.';
comment on column public.rushees.phone         is 'Phone number. PII — eboard-only in UI.';
comment on column public.rushees.how_heard     is 'How the rushee found out about us.';
comment on column public.rushees.minor         is 'Academic minor (optional).';
comment on column public.rushees.gender        is 'Gender (optional).';
