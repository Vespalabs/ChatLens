create table public.chatlens_pack_orders (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade,
 status text not null default 'pending' check(status in ('pending','paid','expired')),
 link_id text unique, payment_id text unique, created_at timestamptz not null default now()
);
create unique index chatlens_one_pending_pack on public.chatlens_pack_orders(user_id) where status='pending';
create table public.chatlens_analysis_receipts (
 user_id uuid not null references auth.users on delete cascade, kind text not null check(kind in ('free','detailed')),
 report_key text not null, primary key(user_id,kind,report_key)
);
alter table public.chatlens_pack_orders enable row level security;
alter table public.chatlens_analysis_receipts enable row level security;
revoke all on public.chatlens_pack_orders,public.chatlens_analysis_receipts from public,anon,authenticated;
grant select on public.chatlens_pack_orders to authenticated;
grant all on public.chatlens_pack_orders to service_role;
create policy pack_owner on public.chatlens_pack_orders for select to authenticated using(user_id=(select auth.uid()));
create function public.chatlens_pack_balance() returns integer language sql stable security definer set search_path='' as $$
select (10*(select count(*) from public.chatlens_pack_orders where user_id=auth.uid() and status='paid')-(select count(*) from public.chatlens_analysis_receipts where user_id=auth.uid() and kind='detailed'))::integer
$$;
create function public.chatlens_finish_report(p_kind text,p_key text) returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or p_kind not in ('free','detailed') or p_key !~ '^[0-9a-f]{64}$' then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,0));
 if exists(select 1 from public.chatlens_analysis_receipts where user_id=u and kind=p_kind and report_key=p_key) then return true; end if;
 if p_kind='free' then
   insert into public.chatlens_usage(user_id,used) values(u,1) on conflict(user_id) do update set used=public.chatlens_usage.used+1 where public.chatlens_usage.used<3;
   if not found then return false; end if;
 elsif public.chatlens_pack_balance()<1 then return false;
 end if;
 insert into public.chatlens_analysis_receipts values(u,p_kind,p_key);
 return true;
end $$;
revoke all on function public.chatlens_pack_balance(),public.chatlens_finish_report(text,text) from public,anon;
grant execute on function public.chatlens_pack_balance(),public.chatlens_finish_report(text,text) to authenticated;