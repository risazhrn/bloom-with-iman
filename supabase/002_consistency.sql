-- Run on the EXISTING project; preserves all rows.
begin;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.daily_entries, public.monthly_goals to authenticated;
alter table public.daily_entries enable row level security;
alter table public.monthly_goals enable row level security;
create or replace function public.bloom_patch_entry(p_date date,p_patch jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(p_patch) <> 'object' then raise exception 'Invalid patch'; end if;
 insert into public.daily_entries as e(user_id,entry_date,data) values(auth.uid(),p_date,p_patch)
 on conflict(user_id,entry_date) do update set data = e.data || excluded.data || jsonb_build_object(
 'prayers',coalesce(e.data->'prayers','{}'::jsonb)||coalesce(excluded.data->'prayers','{}'::jsonb),
 'habits',coalesce(e.data->'habits','{}'::jsonb)||coalesce(excluded.data->'habits','{}'::jsonb),
 'journal',coalesce(e.data->'journal','{}'::jsonb)||coalesce(excluded.data->'journal','{}'::jsonb)),updated_at=now();
end; $$;
create or replace function public.bloom_patch_goals(p_month date,p_changed jsonb,p_removed text[])
returns void language plpgsql security invoker set search_path = '' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(p_changed) <> 'array' then raise exception 'Invalid goals'; end if;
 insert into public.monthly_goals as g(user_id,month_start,data) values(auth.uid(),p_month,p_changed)
 on conflict(user_id,month_start) do update set data=(
 select coalesce(jsonb_agg(v),'[]'::jsonb) from (
 select v from jsonb_array_elements(g.data) as old(v) where not (v->>'id'=any(p_removed)) and not exists(select 1 from jsonb_array_elements(p_changed) as new(n) where n->>'id'=v->>'id')
 union all select n from jsonb_array_elements(p_changed) as new(n)
 ) as combined);
end; $$;
revoke all on function public.bloom_patch_entry(date,jsonb), public.bloom_patch_goals(date,jsonb,text[]) from public, anon;
grant execute on function public.bloom_patch_entry(date,jsonb), public.bloom_patch_goals(date,jsonb,text[]) to authenticated;
commit;
