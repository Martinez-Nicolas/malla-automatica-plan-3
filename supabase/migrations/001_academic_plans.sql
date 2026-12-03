create table public.academic_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision > 0),
  backup text not null check (octet_length(backup) <= 262144)
);
alter table public.academic_plans enable row level security;
revoke all on public.academic_plans from public, anon, authenticated;
grant select, insert, update (revision, backup) on public.academic_plans to authenticated;
create policy own_read on public.academic_plans for select to authenticated
  using (user_id = (select auth.uid()));
create policy own_insert on public.academic_plans for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy own_update on public.academic_plans for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
