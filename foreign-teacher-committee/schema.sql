-- Supabase project: verify Evaluation (rwvgunkkcrddijkxguej)
-- แบบประเมินครูชาวต่างชาติ โดยคณะกรรมการตรวจรับพัสดุ (TOR ส่วนที่ 1–3, 100 คะแนน)
-- Applied as migration "ftc_committee_evaluations" on 2026-12-09.
create table public.ftc_evaluations (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  committee text not null check (committee in ('นางสาวดารณี ปราบชนะ','นายศรุติวงศ์ ลาภวงศ์','นางสาวกรกนก วงศ์อินทร์อยู่')),
  teacher text not null check (teacher in ('Larny Anza','Imee Acoba','Wilbert Gonzales')),
  scores jsonb not null,
  p1a smallint not null check (p1a between 2 and 10),
  p1b smallint not null check (p1b between 6 and 30),
  p1 smallint not null check (p1 between 8 and 40),
  p2 smallint not null check (p2 between 6 and 30),
  p3 smallint not null check (p3 between 6 and 30),
  total smallint not null check (total between 20 and 100),
  level text not null,
  note text check (char_length(note) <= 2000),
  unique (committee, teacher)
);

create or replace function public.ftc_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger ftc_touch before update on public.ftc_evaluations for each row execute function public.ftc_touch();

alter table public.ftc_evaluations enable row level security;
create policy "ftc read"   on public.ftc_evaluations for select to anon, authenticated using (true);
create policy "ftc insert" on public.ftc_evaluations for insert to anon, authenticated with check (true);
create policy "ftc update" on public.ftc_evaluations for update to anon, authenticated using (true) with check (true);
grant select, insert, update on public.ftc_evaluations to anon, authenticated;
