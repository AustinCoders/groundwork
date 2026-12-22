alter table public.profiles
  add column if not exists email_token uuid not null default gen_random_uuid();

create unique index if not exists profiles_email_token on public.profiles (email_token);

create table if not exists private.weekly_sent (
  user_id uuid not null references auth.users (id) on delete cascade,
  week date not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, week)
);

alter table private.weekly_sent enable row level security;
revoke all on private.weekly_sent from public, anon, authenticated;

create or replace function private.ist_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Kolkata')::date;
$$;

create or replace function private.state_of(who uuid, k text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select s.value from public.user_state s where s.user_id = who and s.key = k;
$$;

revoke execute on function private.state_of(uuid, text) from public, anon, authenticated;

create or replace function public.weekly_batch(lim integer default 100)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  wk date := date_trunc('week', now() at time zone 'Asia/Kolkata')::date;
  today date := private.ist_today();
  now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  week_ago_ms bigint := (extract(epoch from now() - interval '7 days') * 1000)::bigint;
  out jsonb := '[]'::jsonb;
  r record;
  activity jsonb;
  prog jsonb;
  cards jsonb;
  trk jsonb;
  plan jsonb;
  days_active integer;
  chapters integer;
  due integer;
  rounds jsonb;
  classes jsonb;
  interview date;
begin
  for r in
    select p.id, p.display_name, p.email_token, u.email
      from public.profiles p
      join auth.users u on u.id = p.id
     where p.email_weekly
       and u.email is not null
       and u.email_confirmed_at is not null
       and (u.banned_until is null or u.banned_until < now())
       and not exists (select 1 from private.weekly_sent w where w.user_id = p.id and w.week = wk)
     order by p.id
     limit greatest(1, least(coalesce(lim, 100), 500))
  loop
    activity := private.state_of(r.id, 'jsnotes:activity');
    prog := private.state_of(r.id, 'jsnotes:progress');
    cards := private.state_of(r.id, 'groundwork:cards');
    trk := private.state_of(r.id, 'groundwork:tracker');
    plan := private.state_of(r.id, 'groundwork:plan');

    select count(*) into days_active
      from jsonb_each(case when jsonb_typeof(activity) = 'object' then activity else '{}'::jsonb end) a
     where a.key ~ '^\d{4}-\d{2}-\d{2}$'
       and a.key >= to_char(today - 6, 'YYYY-MM-DD')
       and a.key <= to_char(today, 'YYYY-MM-DD')
       and jsonb_typeof(a.value) = 'number'
       and (a.value)::text::numeric > 0;

    select count(*) into chapters
      from jsonb_each(
        case when jsonb_typeof(prog -> 'chapters') = 'object' then prog -> 'chapters' else '{}'::jsonb end
      ) c
     where jsonb_typeof(c.value) = 'object'
       and jsonb_typeof(c.value -> 'at') = 'number'
       and (c.value ->> 'at')::numeric >= week_ago_ms;

    select count(*) into due
      from jsonb_each(case when jsonb_typeof(cards) = 'object' then cards else '{}'::jsonb end) c
     where jsonb_typeof(c.value) = 'object'
       and jsonb_typeof(c.value -> 'due') = 'number'
       and (c.value ->> 'due')::numeric <= now_ms + 86400000;

    select coalesce(jsonb_agg(x order by x ->> 'at'), '[]'::jsonb) into rounds
      from (
        select jsonb_build_object(
                 'company', left(a.value ->> 'company', 80),
                 'name', left(coalesce(nullif(rd ->> 'name', ''), 'Interview'), 80),
                 'at', rd ->> 'at'
               ) as x
          from jsonb_each(case when jsonb_typeof(trk) = 'object' then trk else '{}'::jsonb end) a
          cross join lateral jsonb_array_elements(
            case when jsonb_typeof(a.value -> 'rounds') = 'array' then a.value -> 'rounds' else '[]'::jsonb end
          ) rd
         where jsonb_typeof(a.value) = 'object'
           and coalesce((a.value ->> 'deleted')::boolean, false) = false
           and coalesce(rd ->> 'status', 'planned') = 'planned'
           and coalesce(rd ->> 'at', '') ~ '^\d{4}-\d{2}-\d{2}'
           and left(rd ->> 'at', 10) >= to_char(today, 'YYYY-MM-DD')
           and left(rd ->> 'at', 10) <= to_char(today + 7, 'YYYY-MM-DD')
         order by rd ->> 'at'
         limit 3
      ) z;

    select coalesce(jsonb_agg(x order by x ->> 'at'), '[]'::jsonb) into classes
      from (
        select jsonb_build_object('title', c.title, 'group', g.name, 'at', c.at) as x
          from public.group_classes c
          join public.group_members m on m.group_id = c.group_id and m.user_id = r.id and m.status = 'active'
          join public.study_groups g on g.id = c.group_id
         where c.status = 'scheduled'
           and c.at >= now()
           and c.at < now() + interval '7 days'
         order by c.at
         limit 3
      ) z;

    interview := null;
    if jsonb_typeof(plan) = 'object' and coalesce(plan ->> 'date', '') ~ '^\d{4}-\d{2}-\d{2}$' then
      begin
        interview := (plan ->> 'date')::date;
      exception when others then
        interview := null;
      end;
      if interview < today then
        interview := null;
      end if;
    end if;

    out := out || jsonb_build_array(jsonb_build_object(
      'id', r.id,
      'email', r.email,
      'name', left(r.display_name, 60),
      'token', r.email_token,
      'week', wk,
      'daysActive', days_active,
      'chapters', chapters,
      'due', due,
      'rounds', rounds,
      'classes', classes,
      'interviewIn', case when interview is null then null else interview - today end
    ));
  end loop;
  return out;
end;
$$;

revoke execute on function public.weekly_batch(integer) from public, anon, authenticated;
grant execute on function public.weekly_batch(integer) to service_role;

create or replace function public.weekly_mark_sent(ids uuid[], wk date)
returns integer
language sql
volatile
security definer
set search_path = ''
as $$
  with ins as (
    insert into private.weekly_sent (user_id, week)
    select distinct unnest(ids), wk
    on conflict do nothing
    returning 1
  )
  select count(*)::integer from ins;
$$;

revoke execute on function public.weekly_mark_sent(uuid[], date) from public, anon, authenticated;
grant execute on function public.weekly_mark_sent(uuid[], date) to service_role;

create or replace function public.email_unsubscribe(token uuid, kind text default 'weekly')
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  hit uuid;
begin
  if token is null or kind not in ('weekly', 'plan', 'news', 'all') then
    return jsonb_build_object('status', 'invalid');
  end if;
  update public.profiles p
     set email_weekly = case when kind in ('weekly', 'all') then false else p.email_weekly end,
         email_plan = case when kind in ('plan', 'all') then false else p.email_plan end,
         email_news = case when kind in ('news', 'all') then false else p.email_news end
   where p.email_token = token
  returning p.id into hit;
  if hit is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object('status', 'ok');
end;
$$;

revoke execute on function public.email_unsubscribe(uuid, text) from public;
grant execute on function public.email_unsubscribe(uuid, text) to anon, authenticated, service_role;

select cron.schedule(
  'weekly-email',
  '31 3 * * 1',
  $$
  select net.http_post(
    url := 'https://wlyfdbfqwwqvfbfxmeay.supabase.co/functions/v1/weekly-email',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-push-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'push_tick_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);

select cron.schedule(
  'weekly-email-cleanup',
  '41 3 * * 1',
  $$ delete from private.weekly_sent where sent_at < now() - interval '120 days'; $$
);
