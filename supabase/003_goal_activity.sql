-- Non-destructive migration. Existing manual totals remain an undated opening balance.
begin;
create table if not exists public.goal_activity (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 id uuid not null,
 goal_id text not null,
 month_start date not null check (extract(day from month_start)=1),
 activity_date date not null,
 amount integer not null check (amount>0),
 note text not null default '' check (char_length(note)<=1000),
 primary key(user_id,id),
 check(activity_date>=month_start and activity_date<(month_start+interval '1 month')::date)
);
alter table public.goal_activity enable row level security;
drop policy if exists own_goal_activity on public.goal_activity;
create policy own_goal_activity on public.goal_activity for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
grant select,insert,update,delete on public.goal_activity to authenticated;
create index if not exists goal_activity_lookup on public.goal_activity(user_id,month_start,goal_id);
-- Serialize activity writes with edits to the parent month row.
create or replace function public.bloom_check_activity_goal() returns trigger
language plpgsql security invoker set search_path='' as $$
declare goals jsonb;
begin
 select data into goals from public.monthly_goals where user_id=new.user_id and month_start=new.month_start for update;
 if goals is null or not exists(select 1 from jsonb_array_elements(goals) g where g->>'id'=new.goal_id and g->>'habit'='manual') then
   raise exception 'Manual goal does not exist';
 end if;
 if tg_op='UPDATE' then
   if new.user_id<>old.user_id or new.id<>old.id or new.goal_id<>old.goal_id or new.month_start<>old.month_start then raise exception 'Activity identity cannot change'; end if;
 end if;
 return new;
end; $$;
drop trigger if exists bloom_check_activity_goal on public.goal_activity;
create trigger bloom_check_activity_goal before insert or update on public.goal_activity for each row execute function public.bloom_check_activity_goal();
create or replace function public.bloom_cleanup_goal_activity() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='DELETE' then
   delete from public.goal_activity where user_id=old.user_id and month_start=old.month_start;
   return old;
 end if;
 delete from public.goal_activity a where a.user_id=new.user_id and a.month_start=new.month_start and not exists(select 1 from jsonb_array_elements(new.data) g where g->>'id'=a.goal_id and g->>'habit'='manual');
 return new;
end; $$;
drop trigger if exists bloom_cleanup_goal_activity on public.monthly_goals;
create trigger bloom_cleanup_goal_activity after update or delete on public.monthly_goals for each row execute function public.bloom_cleanup_goal_activity();
commit;
