create table public.group_classes (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups (id) on delete cascade,
  host uuid references auth.users (id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  about text not null default '' check (char_length(about) <= 500),
  at timestamptz not null,
  minutes integer not null default 60 check (minutes between 15 and 240),
  link text not null check (
    char_length(link) <= 300
    and link ~ '^https://(meet\.google\.com|([a-z0-9-]+\.)?zoom\.us|teams\.microsoft\.com|teams\.live\.com|meet\.jit\.si|whereby\.com|discord\.gg|discord\.com|(www\.)?youtube\.com|youtu\.be)/[^\s<>"]*$'
  ),
  recording text check (
    recording is null or (
      char_length(recording) <= 300
      and recording ~ '^https://((www\.)?youtube\.com|youtu\.be|drive\.google\.com|(www\.)?loom\.com|([a-z0-9-]+\.)?zoom\.us)/[^\s<>"]*$'
    )
  ),
  chapter text check (chapter is null or chapter ~ '^[a-z0-9][a-z0-9:_-]{0,79}$'),
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  reminded_at timestamptz,
  created_at timestamptz not null default now()
);

create index group_classes_group on public.group_classes (group_id, at);
create index group_classes_soon on public.group_classes (at) where status = 'scheduled' and reminded_at is null;

create table public.class_rsvps (
  class_id uuid not null references public.group_classes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  answer text not null check (answer in ('going', 'maybe', 'no')),
  at timestamptz not null default now(),
  primary key (class_id, user_id)
);

create index class_rsvps_user on public.class_rsvps (user_id);

create table public.group_plans (
  group_id uuid not null references public.study_groups (id) on delete cascade,
  week date not null check (extract(isodow from week) = 1),
  chapters text[] not null check (cardinality(chapters) between 1 and 12),
  note text not null default '' check (char_length(note) <= 300),
  updated_at timestamptz not null default now(),
  primary key (group_id, week)
);

create table public.group_plan_done (
  group_id uuid not null,
  week date not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  done text[] not null default '{}' check (cardinality(done) <= 12),
  updated_at timestamptz not null default now(),
  primary key (group_id, week, user_id),
  foreign key (group_id, week) references public.group_plans (group_id, week) on delete cascade
);

alter table public.group_classes enable row level security;
alter table public.class_rsvps enable row level security;
alter table public.group_plans enable row level security;
alter table public.group_plan_done enable row level security;
revoke all on public.group_classes, public.class_rsvps, public.group_plans, public.group_plan_done from public, anon, authenticated;

create or replace function private.group_active(g uuid, who uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members m where m.group_id = g and m.user_id = who and m.status = 'active'
  );
$$;

revoke execute on function private.group_active(uuid, uuid) from public, anon, authenticated;

create or replace function private.notify_group(g uuid, by_user uuid, what text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  select private.notify(m.user_id, by_user, what, g::text)
    from public.group_members m
   where m.group_id = g and m.status = 'active' and m.user_id <> by_user;
$$;

revoke execute on function private.notify_group(uuid, uuid, text) from public, anon, authenticated;

create or replace function private.class_link_ok(link text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select link is not null and char_length(link) <= 300
     and link ~ '^https://(meet\.google\.com|([a-z0-9-]+\.)?zoom\.us|teams\.microsoft\.com|teams\.live\.com|meet\.jit\.si|whereby\.com|discord\.gg|discord\.com|(www\.)?youtube\.com|youtu\.be)/[^\s<>"]*$';
$$;

revoke execute on function private.class_link_ok(text) from public, anon, authenticated;

create or replace function public.class_create(group_id uuid, title text, about text, at timestamptz, minutes integer, link text, chapter text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  clean_title text := left(btrim(coalesce(class_create.title, '')), 80);
  clean_chapter text := nullif(btrim(coalesce(class_create.chapter, '')), '');
  new_id uuid;
begin
  if private.group_role(class_create.group_id, me) <> 'owner' then
    return jsonb_build_object('status', 'not_owner');
  end if;
  if char_length(clean_title) = 0 then
    return jsonb_build_object('status', 'no_title');
  end if;
  if class_create.at is null or class_create.at < now() + interval '5 minutes' or class_create.at > now() + interval '90 days' then
    return jsonb_build_object('status', 'bad_time');
  end if;
  if class_create.minutes is null or class_create.minutes < 15 or class_create.minutes > 240 then
    return jsonb_build_object('status', 'bad_length');
  end if;
  if not private.class_link_ok(class_create.link) then
    return jsonb_build_object('status', 'bad_link');
  end if;
  if clean_chapter is not null and clean_chapter !~ '^[a-z0-9][a-z0-9:_-]{0,79}$' then
    clean_chapter := null;
  end if;
  if (select count(*) from public.group_classes c
       where c.group_id = class_create.group_id and c.status = 'scheduled' and c.at > now()) >= 20 then
    return jsonb_build_object('status', 'full');
  end if;
  if not private.network_allow(me, 'class', 20) then
    return jsonb_build_object('status', 'limit');
  end if;
  insert into public.group_classes (group_id, host, title, about, at, minutes, link, chapter)
  values (class_create.group_id, me, clean_title, left(btrim(coalesce(class_create.about, '')), 500),
          class_create.at, class_create.minutes, class_create.link, clean_chapter)
  returning id into new_id;
  insert into public.class_rsvps (class_id, user_id, answer) values (new_id, me, 'going');
  perform private.notify_group(class_create.group_id, me, 'class_new');
  return jsonb_build_object('status', 'created', 'id', new_id);
end;
$$;

create or replace function public.class_update(class_id uuid, title text, about text, at timestamptz, minutes integer, link text, chapter text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  c public.group_classes%rowtype;
  clean_title text := left(btrim(coalesce(class_update.title, '')), 80);
  clean_chapter text := nullif(btrim(coalesce(class_update.chapter, '')), '');
begin
  select * into c from public.group_classes x where x.id = class_update.class_id;
  if c.id is null or private.group_role(c.group_id, me) <> 'owner' or c.status <> 'scheduled' then
    return jsonb_build_object('status', 'not_found');
  end if;
  if char_length(clean_title) = 0 then
    return jsonb_build_object('status', 'no_title');
  end if;
  if class_update.at is null or class_update.at > now() + interval '90 days'
     or (class_update.at <> c.at and class_update.at < now() + interval '5 minutes') then
    return jsonb_build_object('status', 'bad_time');
  end if;
  if class_update.minutes is null or class_update.minutes < 15 or class_update.minutes > 240 then
    return jsonb_build_object('status', 'bad_length');
  end if;
  if not private.class_link_ok(class_update.link) then
    return jsonb_build_object('status', 'bad_link');
  end if;
  if clean_chapter is not null and clean_chapter !~ '^[a-z0-9][a-z0-9:_-]{0,79}$' then
    clean_chapter := null;
  end if;
  update public.group_classes x
     set title = clean_title,
         about = left(btrim(coalesce(class_update.about, '')), 500),
         at = class_update.at,
         minutes = class_update.minutes,
         link = class_update.link,
         chapter = clean_chapter,
         reminded_at = case when class_update.at <> c.at then null else x.reminded_at end
   where x.id = c.id;
  if class_update.at <> c.at then
    perform private.notify_group(c.group_id, me, 'class_moved');
  end if;
  return jsonb_build_object('status', 'saved');
end;
$$;

create or replace function public.class_cancel(class_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  c public.group_classes%rowtype;
begin
  select * into c from public.group_classes x where x.id = class_cancel.class_id;
  if c.id is null or private.group_role(c.group_id, me) <> 'owner' or c.status <> 'scheduled' then
    return jsonb_build_object('status', 'not_found');
  end if;
  if c.at + make_interval(mins => c.minutes) < now() then
    return jsonb_build_object('status', 'too_late');
  end if;
  update public.group_classes x set status = 'cancelled' where x.id = c.id;
  perform private.notify_group(c.group_id, me, 'class_cancelled');
  return jsonb_build_object('status', 'cancelled');
end;
$$;

create or replace function public.class_recording(class_id uuid, recording text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  c public.group_classes%rowtype;
  clean text := nullif(btrim(coalesce(class_recording.recording, '')), '');
begin
  select * into c from public.group_classes x where x.id = class_recording.class_id;
  if c.id is null or private.group_role(c.group_id, me) <> 'owner' or c.status <> 'scheduled' then
    return jsonb_build_object('status', 'not_found');
  end if;
  if clean is not null and (char_length(clean) > 300 or clean !~ '^https://((www\.)?youtube\.com|youtu\.be|drive\.google\.com|(www\.)?loom\.com|([a-z0-9-]+\.)?zoom\.us)/[^\s<>"]*$') then
    return jsonb_build_object('status', 'bad_link');
  end if;
  update public.group_classes x set recording = clean where x.id = c.id;
  if clean is not null and c.recording is null then
    perform private.notify_group(c.group_id, me, 'class_recording');
  end if;
  return jsonb_build_object('status', 'saved');
end;
$$;

create or replace function public.class_rsvp(class_id uuid, answer text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  c public.group_classes%rowtype;
begin
  select * into c from public.group_classes x where x.id = class_rsvp.class_id;
  if c.id is null or not private.group_active(c.group_id, me) or c.status <> 'scheduled' then
    return jsonb_build_object('status', 'not_found');
  end if;
  if class_rsvp.answer not in ('going', 'maybe', 'no') then
    return jsonb_build_object('status', 'bad_answer');
  end if;
  if c.at + make_interval(mins => c.minutes) < now() then
    return jsonb_build_object('status', 'too_late');
  end if;
  insert into public.class_rsvps as r (class_id, user_id, answer) values (c.id, me, class_rsvp.answer)
  on conflict on constraint class_rsvps_pkey do update set answer = excluded.answer, at = now();
  return jsonb_build_object('status', class_rsvp.answer);
end;
$$;

create or replace function public.group_classes(group_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
begin
  if not private.group_active(group_classes.group_id, me) then
    return '[]'::jsonb;
  end if;
  return coalesce((
    select jsonb_agg(x.item order by x.at)
      from (
        select c.at,
               jsonb_build_object(
                 'id', c.id,
                 'title', c.title,
                 'about', c.about,
                 'at', c.at,
                 'minutes', c.minutes,
                 'link', c.link,
                 'recording', c.recording,
                 'chapter', c.chapter,
                 'status', c.status,
                 'host', private.chat_face(c.host),
                 'mine', (select r.answer from public.class_rsvps r where r.class_id = c.id and r.user_id = me),
                 'going', (select count(*) from public.class_rsvps r where r.class_id = c.id and r.answer = 'going'),
                 'maybe', (select count(*) from public.class_rsvps r where r.class_id = c.id and r.answer = 'maybe'),
                 'people', coalesce((
                   select jsonb_agg(private.chat_face(r.user_id) order by r.at)
                     from public.class_rsvps r
                    where r.class_id = c.id and r.answer = 'going'
                      and (r.user_id = me or not private.network_blocked(me, r.user_id))
                 ), '[]'::jsonb)
               ) as item
          from public.group_classes c
         where c.group_id = group_classes.group_id
           and (
             c.at + make_interval(mins => c.minutes) > now() - interval '1 day'
             or (c.recording is not null and c.at > now() - interval '60 days')
           )
         order by c.at
         limit 40
      ) x
  ), '[]'::jsonb);
end;
$$;

create or replace function private.plan_week(day date)
returns date
language sql
immutable
set search_path = ''
as $$
  select day - (extract(isodow from day)::integer - 1);
$$;

revoke execute on function private.plan_week(date) from public, anon, authenticated;

create or replace function public.plan_set(group_id uuid, week date, chapters text[], note text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  this_week date := private.plan_week((now() at time zone 'Asia/Kolkata')::date);
  clean text[];
  existed boolean;
begin
  if private.group_role(plan_set.group_id, me) <> 'owner' then
    return jsonb_build_object('status', 'not_owner');
  end if;
  if plan_set.week is null or extract(isodow from plan_set.week) <> 1
     or plan_set.week < this_week - 7 or plan_set.week > this_week + 84 then
    return jsonb_build_object('status', 'bad_week');
  end if;
  select coalesce(array_agg(distinct c), '{}') into clean
    from unnest(coalesce(plan_set.chapters, '{}')) c
   where c ~ '^[a-z0-9][a-z0-9:_-]{0,79}$';
  if cardinality(clean) = 0 then
    delete from public.group_plans p where p.group_id = plan_set.group_id and p.week = plan_set.week;
    return jsonb_build_object('status', 'cleared');
  end if;
  if cardinality(clean) > 12 then
    return jsonb_build_object('status', 'too_many');
  end if;
  select exists (select 1 from public.group_plans p where p.group_id = plan_set.group_id and p.week = plan_set.week)
    into existed;
  insert into public.group_plans as p (group_id, week, chapters, note)
  values (plan_set.group_id, plan_set.week, clean, left(btrim(coalesce(plan_set.note, '')), 300))
  on conflict on constraint group_plans_pkey do update
     set chapters = excluded.chapters, note = excluded.note, updated_at = now();
  update public.group_plan_done d
     set done = coalesce((select array_agg(x) from unnest(d.done) x where x = any (clean)), '{}')
   where d.group_id = plan_set.group_id and d.week = plan_set.week;
  if not existed and plan_set.week <= this_week + 7 then
    perform private.notify_group(plan_set.group_id, me, 'plan_set');
  end if;
  return jsonb_build_object('status', 'saved');
end;
$$;

create or replace function public.plan_progress(group_id uuid, week date, done text[])
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  plan text[];
  clean text[];
begin
  if not private.group_active(plan_progress.group_id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  select p.chapters into plan from public.group_plans p
   where p.group_id = plan_progress.group_id and p.week = plan_progress.week;
  if plan is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  select coalesce(array_agg(distinct x), '{}') into clean
    from unnest(coalesce(plan_progress.done, '{}')) x
   where x = any (plan);
  insert into public.group_plan_done as d (group_id, week, user_id, done)
  values (plan_progress.group_id, plan_progress.week, me, clean)
  on conflict on constraint group_plan_done_pkey do update set done = excluded.done, updated_at = now();
  return jsonb_build_object('status', 'saved');
end;
$$;

create or replace function public.group_plan(group_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  this_week date := private.plan_week((now() at time zone 'Asia/Kolkata')::date);
begin
  if not private.group_active(group_plan.group_id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'this_week', this_week,
    'weeks', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'week', p.week,
                 'chapters', to_jsonb(p.chapters),
                 'note', p.note,
                 'members', coalesce((
                   select jsonb_agg(
                            private.chat_face(m.user_id)
                            || jsonb_build_object(
                                 'me', m.user_id = me,
                                 'done', to_jsonb(coalesce((
                                   select d.done from public.group_plan_done d
                                    where d.group_id = p.group_id and d.week = p.week and d.user_id = m.user_id
                                 ), '{}'::text[]))
                               )
                            order by m.joined_at
                          )
                     from public.group_members m
                    where m.group_id = p.group_id and m.status = 'active'
                      and (m.user_id = me or not private.network_blocked(me, m.user_id))
                 ), '[]'::jsonb)
               )
               order by p.week
             )
        from public.group_plans p
       where p.group_id = group_plan.group_id
         and p.week between this_week - 7 and this_week + 84
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.class_create(uuid, text, text, timestamptz, integer, text, text) from public, anon;
revoke execute on function public.class_update(uuid, text, text, timestamptz, integer, text, text) from public, anon;
revoke execute on function public.class_cancel(uuid) from public, anon;
revoke execute on function public.class_recording(uuid, text) from public, anon;
revoke execute on function public.class_rsvp(uuid, text) from public, anon;
revoke execute on function public.group_classes(uuid) from public, anon;
revoke execute on function public.plan_set(uuid, date, text[], text) from public, anon;
revoke execute on function public.plan_progress(uuid, date, text[]) from public, anon;
revoke execute on function public.group_plan(uuid) from public, anon;

grant execute on function public.class_create(uuid, text, text, timestamptz, integer, text, text) to authenticated;
grant execute on function public.class_update(uuid, text, text, timestamptz, integer, text, text) to authenticated;
grant execute on function public.class_cancel(uuid) to authenticated;
grant execute on function public.class_recording(uuid, text) to authenticated;
grant execute on function public.class_rsvp(uuid, text) to authenticated;
grant execute on function public.group_classes(uuid) to authenticated;
grant execute on function public.plan_set(uuid, date, text[], text) to authenticated;
grant execute on function public.plan_progress(uuid, date, text[]) to authenticated;
grant execute on function public.group_plan(uuid) to authenticated;

create or replace function public.push_jobs()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  jobs jsonb := '[]'::jsonb;
  mock_ids uuid[];
  class_ids uuid[];
  note_ids bigint[];
  goal_ids bigint[];
begin
  select coalesce(array_agg(m.id), '{}') into mock_ids
    from public.peer_mocks m
   where m.status = 'accepted' and m.reminded_at is null
     and m.at between now() + interval '5 minutes' and now() + interval '20 minutes';

  jobs := jobs || coalesce((
    select jsonb_agg(jsonb_build_object(
             'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
             'title', 'Mock interview in ' || greatest(1, round(extract(epoch from (m.at - now())) / 60))::int || ' minutes',
             'body', 'With ' || coalesce(nullif(o.network_card ->> 'name', ''), o.display_name, 'your friend') || '. Open it to join the call.',
             'url', '/mock/peer/' || m.id,
             'tag', 'mock-' || m.id))
      from public.peer_mocks m
      join public.push_subs s on s.user_id in (m.host, m.guest) and s.mocks
      join public.profiles o on o.id = case when s.user_id = m.host then m.guest else m.host end
     where m.id = any (mock_ids)
  ), '[]'::jsonb);
  update public.peer_mocks m set reminded_at = now() where m.id = any (mock_ids);

  select coalesce(array_agg(c.id), '{}') into class_ids
    from public.group_classes c
   where c.status = 'scheduled' and c.reminded_at is null
     and c.at between now() + interval '5 minutes' and now() + interval '20 minutes';

  jobs := jobs || coalesce((
    select jsonb_agg(jsonb_build_object(
             'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
             'title', 'Class in ' || greatest(1, round(extract(epoch from (c.at - now())) / 60))::int || ' minutes',
             'body', c.title || ' · ' || g.name,
             'url', '/groups#group-' || c.group_id,
             'tag', 'class-' || c.id))
      from public.group_classes c
      join public.study_groups g on g.id = c.group_id
      join public.group_members m on m.group_id = c.group_id and m.status = 'active'
      join public.push_subs s on s.user_id = m.user_id and s.mocks
     where c.id = any (class_ids)
       and not exists (
         select 1 from public.class_rsvps r where r.class_id = c.id and r.user_id = m.user_id and r.answer = 'no'
       )
  ), '[]'::jsonb);

  insert into public.notifications (user_id, actor, kind, ref)
  select m.user_id, c.host, 'class_soon', c.group_id::text
    from public.group_classes c
    join public.group_members m on m.group_id = c.group_id and m.status = 'active'
   where c.id = any (class_ids)
     and not exists (
       select 1 from public.class_rsvps r where r.class_id = c.id and r.user_id = m.user_id and r.answer = 'no'
     );
  update public.group_classes c set reminded_at = now() where c.id = any (class_ids);

  select coalesce(array_agg(n.id), '{}') into note_ids
    from public.notifications n
   where n.pushed_at is null and n.read_at is null
     and n.created_at > now() - interval '30 minutes'
     and n.kind in ('request', 'buddy_request', 'group_request', 'mock_invite', 'mock_accepted', 'mock_scored',
                    'mock_cancelled', 'race_invite', 'invite_joined', 'group_joined', 'buddy_accepted', 'cheer_nudge',
                    'message', 'class_new', 'class_moved', 'class_cancelled', 'class_recording', 'plan_set');

  jobs := jobs || coalesce((
    select jsonb_agg(jsonb_build_object(
             'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
             'title', 'Groundwork',
             'body', coalesce(nullif(a.network_card ->> 'name', ''), a.display_name, 'Someone') || ' ' ||
                     case n.kind
                       when 'request' then 'wants to connect'
                       when 'buddy_request' then 'asked you to be study buddies'
                       when 'group_request' then 'wants to join your study group'
                       when 'mock_invite' then 'invited you to a mock interview'
                       when 'mock_accepted' then 'accepted your mock interview'
                       when 'mock_scored' then 'sent your mock interview feedback'
                       when 'mock_cancelled' then 'cancelled a mock interview'
                       when 'race_invite' then 'challenged your group to a race'
                       when 'invite_joined' then 'joined with your invite link'
                       when 'group_joined' then 'added you to a study group'
                       when 'buddy_accepted' then 'is your study buddy now'
                       when 'message' then 'sent you a message'
                       when 'class_new' then 'scheduled a live class in your group'
                       when 'class_moved' then 'moved a live class to a new time'
                       when 'class_cancelled' then 'cancelled a live class'
                       when 'class_recording' then 'added a class recording'
                       when 'plan_set' then 'set this week''s chapter plan'
                       else 'nudged you to study today'
                     end,
             'url', case
                      when n.kind = 'message' and n.ref is not null then '/messages?c=' || n.ref
                      when n.kind like 'mock%' and n.ref is not null then '/mock/peer/' || n.ref
                      when (n.kind like 'group%' or n.kind like 'race%' or n.kind like 'class%' or n.kind like 'plan%')
                           and n.ref is not null then '/groups#group-' || n.ref
                      else '/people'
                    end,
             'tag', 'note-' || n.id))
      from public.notifications n
      join public.push_subs s on s.user_id = n.user_id and s.news
      left join public.profiles a on a.id = n.actor
     where n.id = any (note_ids)
  ), '[]'::jsonb);
  update public.notifications n set pushed_at = now() where n.id = any (note_ids);

  select coalesce(array_agg(s.id), '{}') into goal_ids
    from public.push_subs s
   where s.goal
     and extract(hour from now() at time zone s.tz) = 19
     and (s.goal_sent is null or s.goal_sent < (now() at time zone s.tz)::date);

  jobs := jobs || coalesce((
    select jsonb_agg(jsonb_build_object(
             'endpoint', x.endpoint, 'p256dh', x.p256dh, 'auth', x.auth,
             'title', case when x.done = 0 then 'Nothing done today yet' else x.done || ' of ' || x.goal || ' today' end,
             'body', (x.goal - x.done) || ' more to hit your daily goal and keep your streak.',
             'url', '/progress',
             'tag', 'goal'))
      from (
        select s.endpoint, s.p256dh, s.auth,
               coalesce((select case when jsonb_typeof(st.value -> to_char((now() at time zone s.tz)::date, 'YYYY-MM-DD')) = 'number'
                                     then (st.value ->> to_char((now() at time zone s.tz)::date, 'YYYY-MM-DD'))::int end
                           from public.user_state st where st.user_id = s.user_id and st.key = 'jsnotes:activity'), 0) as done,
               coalesce((select case when st.value ->> 'goal' in ('1', '3', '5', '8') then (st.value ->> 'goal')::int end
                           from public.user_state st where st.user_id = s.user_id and st.key = 'groundwork:plan'), 3) as goal
          from public.push_subs s
         where s.id = any (goal_ids)
      ) x
     where x.done < x.goal
  ), '[]'::jsonb);
  update public.push_subs s set goal_sent = (now() at time zone s.tz)::date where s.id = any (goal_ids);

  return jobs;
end;
$$;
