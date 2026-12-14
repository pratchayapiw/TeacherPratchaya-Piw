-- รวมคำสั่ง ปีการศึกษา 2569 : ตารางใน Supabase โปรเจกต์ "verify Evaluation"
-- อ่านได้สาธารณะ เขียนได้เฉพาะจาก Supabase Dashboard (ไม่มี policy สำหรับเขียน)
create table if not exists public.so_orders (
  id text primary key,
  sort int not null,
  academic_year int not null default 2569,
  issuer text not null,
  doc_no text,
  title text not null,
  event_date text,
  place text
);
create table if not exists public.so_assignments (
  id bigint generated always as identity primary key,
  order_id text not null references public.so_orders(id) on delete cascade,
  grp text not null,
  seq int not null,
  name text not null,
  role text not null default ''
);
create index if not exists so_assignments_order_idx on public.so_assignments(order_id);
alter table public.so_orders enable row level security;
alter table public.so_assignments enable row level security;
create policy "so_orders public read" on public.so_orders for select to anon, authenticated using (true);
create policy "so_assignments public read" on public.so_assignments for select to anon, authenticated using (true);
