-- Run once in a new Supabase project. Each row is scoped to its owner.
create table public.daily_entries (
 user_id uuid not null references auth.users(id) on delete cascade,
 entry_date date not null,
 data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
 updated_at timestamptz not null default now(),
 primary key (user_id, entry_date)
);
create table public.monthly_goals (
 user_id uuid not null references auth.users(id) on delete cascade,
 month_start date not null check (extract(day from month_start)=1),
 data jsonb not null default '[]'::jsonb check (jsonb_typeof(data)='array'),
 primary key(user_id, month_start)
);
alter table public.daily_entries enable row level security;
alter table public.monthly_goals enable row level security;
create policy own_entries on public.daily_entries for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy own_goals on public.monthly_goals for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
