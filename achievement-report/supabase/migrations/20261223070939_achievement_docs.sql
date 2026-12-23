-- ข้อมูลของเว็บแอปผลสัมฤทธิ์: หนึ่งแถวต่อหนึ่งชุดข้อมูล (sets/ปี-ภาคเรียน-ชั้น, years/ปี, settings/book)
-- แต่ละบัญชีอ่านและแก้ได้เฉพาะแถวของตนเอง
create table public.achievement_docs (
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  path text not null check (path ~ '^(sets|years|settings)/[A-Za-z0-9-]{1,40}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now(),
  primary key (owner, path)
);

alter table public.achievement_docs enable row level security;
revoke all on public.achievement_docs from anon, authenticated;
grant select, insert, update, delete on public.achievement_docs to authenticated;

create policy "own rows select" on public.achievement_docs for select to authenticated using ((select auth.uid()) = owner);
create policy "own rows insert" on public.achievement_docs for insert to authenticated with check ((select auth.uid()) = owner);
create policy "own rows update" on public.achievement_docs for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "own rows delete" on public.achievement_docs for delete to authenticated using ((select auth.uid()) = owner);
