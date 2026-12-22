create index if not exists admin_log_admin on private.admin_log (admin);
create index if not exists notifications_actor on public.notifications (actor);
create index if not exists peer_mocks_interviewer on public.peer_mocks (interviewer);
create index if not exists reports_reported on public.reports (reported);
create index if not exists reports_reporter on public.reports (reporter);
create index if not exists reports_resolved_by on public.reports (resolved_by);

alter table private.resume_runs add column if not exists id bigint generated always as identity;
alter table private.network_log add column if not exists id bigint generated always as identity;
alter table private.backup_tries add column if not exists id bigint generated always as identity;

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'private.resume_runs'::regclass and contype = 'p') then
    alter table private.resume_runs add primary key (id);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'private.network_log'::regclass and contype = 'p') then
    alter table private.network_log add primary key (id);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'private.backup_tries'::regclass and contype = 'p') then
    alter table private.backup_tries add primary key (id);
  end if;
end;
$$;

create or replace function public.email_status(address text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  headers jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  clean text := lower(btrim(coalesce(address, '')));
  caller text := md5('gw-email-check:' || coalesce(headers ->> 'cf-connecting-ip', 'unknown'));
  account record;
begin
  if length(clean) > 254 or clean !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$' then
    return jsonb_build_object('status', 'invalid');
  end if;

  delete from private.email_checks where at < now() - interval '1 hour';

  if (select count(*) from private.email_checks where who = caller and at > now() - interval '10 minutes') >= 10
    or (select count(*) from private.email_checks where at > now() - interval '1 minute') >= 60 then
    return jsonb_build_object('status', 'limited');
  end if;

  insert into private.email_checks (who) values (caller);

  select
    u.id,
    coalesce(u.encrypted_password, '') <> '' as has_password,
    u.email_confirmed_at is not null as confirmed
  into account
  from auth.users u
  where lower(u.email) = clean
    and u.deleted_at is null
    and not coalesce(u.is_anonymous, false)
  limit 1;

  if not found then
    return jsonb_build_object('status', 'none');
  end if;

  return jsonb_build_object(
    'status', 'exists',
    'password', account.has_password,
    'confirmed', account.confirmed,
    'providers', coalesce(
      (
        select jsonb_agg(distinct i.provider)
        from auth.identities i
        where i.user_id = account.id and i.provider in ('email', 'google', 'github')
      ),
      '[]'::jsonb
    )
  );
end;
$$;

revoke all on function public.email_status(text) from public;
grant execute on function public.email_status(text) to anon, authenticated;

create table if not exists private.site_checks (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  ok boolean not null,
  detail text not null default '' check (char_length(detail) <= 500),
  alerted boolean not null default false
);

create index if not exists site_checks_at on private.site_checks (at desc);

alter table private.site_checks enable row level security;
revoke all on private.site_checks from public, anon, authenticated;

create or replace function public.site_check_record(ok boolean, detail text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  prev boolean;
  last_alert timestamptz;
  should_alert boolean := false;
begin
  select c.ok into prev from private.site_checks c order by c.id desc limit 1;
  select max(c.at) into last_alert from private.site_checks c where c.alerted;
  if not site_check_record.ok then
    should_alert := coalesce(prev, true) or last_alert is null or last_alert < now() - interval '3 hours';
  elsif prev is false then
    should_alert := true;
  end if;
  insert into private.site_checks (ok, detail, alerted)
  values (site_check_record.ok, left(coalesce(site_check_record.detail, ''), 500), should_alert);
  delete from private.site_checks c where c.at < now() - interval '30 days';
  return jsonb_build_object(
    'alert', should_alert,
    'recovered', site_check_record.ok and prev is false,
    'to', coalesce((
      select jsonb_agg(u.email)
        from private.admins a
        join auth.users u on u.id = a.user_id
       where u.email is not null
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.site_check_record(boolean, text) from public, anon, authenticated;
grant execute on function public.site_check_record(boolean, text) to service_role;

select cron.schedule(
  'site-check',
  '*/10 * * * *',
  $$
  select net.http_post(
    url := 'https://wlyfdbfqwwqvfbfxmeay.supabase.co/functions/v1/site-check',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-push-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'push_tick_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
