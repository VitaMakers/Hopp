-- LGPD: retention limits for visitor analytics (art. 15/16: data is kept only
-- while needed for its purpose). The dashboard shows at most the last 90 days
-- compared with the 90 before them, so:
--   * after 6 months, the visit loses everything that could single out a
--     browser or place (visitor code, phone model, coordinates);
--   * after 13 months, the visit itself is deleted.
-- Owners' own records (pages, contacts and form answers they collected) are
-- not touched: the owner is their controller and decides how long to keep them.

-- Existing rows: coordinates were kept with two decimals (~1 km); the app now
-- keeps one (~11 km). Bring old rows to the same precision.
update public.events
set lat = round(lat::numeric, 1), lon = round(lon::numeric, 1)
where lat is not null or lon is not null;

create or replace function public.purge_old_analytics() returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.events
  set visitor_id = null, model = null, lat = null, lon = null
  where created_at < now() - interval '6 months'
    and (visitor_id is not null or model is not null or lat is not null or lon is not null);

  delete from public.events where created_at < now() - interval '13 months';
  delete from public.form_views where created_at < now() - interval '13 months';
end;
$$;

-- Only the database itself (the scheduler) runs it.
revoke all on function public.purge_old_analytics() from public, anon, authenticated;

-- Run once now.
select public.purge_old_analytics();

-- Daily at 03:17 UTC, when the pg_cron extension is available (Supabase:
-- Database > Extensions > pg_cron). Without it, nothing is scheduled and this
-- migration still succeeds; enable pg_cron and run this block again.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'purge_old_analytics';
    perform cron.schedule('purge_old_analytics', '17 3 * * *', 'select public.purge_old_analytics()');
  else
    raise notice 'pg_cron is not enabled: enable it and run this block again to schedule the daily purge.';
  end if;
end;
$$;
