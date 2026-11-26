create table public.chats (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('direct', 'group')),
  user_a uuid references auth.users (id) on delete cascade,
  user_b uuid references auth.users (id) on delete cascade,
  group_id uuid unique references public.study_groups (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  check (
    (kind = 'direct' and user_a is not null and user_b is not null and user_a < user_b and group_id is null)
    or (kind = 'group' and group_id is not null and user_a is null and user_b is null)
  )
);

create unique index chats_direct on public.chats (user_a, user_b) where kind = 'direct';
create index chats_user_a on public.chats (user_a);
create index chats_user_b on public.chats (user_b);

create table public.messages (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.chats (id) on delete cascade,
  sender uuid references auth.users (id) on delete set null,
  kind text not null default 'text' check (kind in ('text', 'board')),
  body text not null default '' check (char_length(body) <= 2000),
  ref text check (ref is null or char_length(ref) <= 60),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index messages_chat on public.messages (chat_id, id desc);
create index messages_sender on public.messages (sender, created_at desc);
create index messages_created on public.messages (created_at);

create table public.chat_reads (
  chat_id uuid not null references public.chats (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  last_read bigint not null default 0,
  primary key (chat_id, user_id)
);

create index chat_reads_user on public.chat_reads (user_id);

create table public.live_boards (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60),
  created_by uuid references auth.users (id) on delete set null,
  els jsonb not null default '[]'::jsonb check (jsonb_typeof(els) = 'array' and octet_length(els::text) <= 1500000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index live_boards_chat on public.live_boards (chat_id, updated_at desc);

alter table public.reports add column message_id bigint references public.messages (id) on delete set null;

alter table public.chats enable row level security;
alter table public.messages enable row level security;
alter table public.chat_reads enable row level security;
alter table public.live_boards enable row level security;
revoke all on public.chats, public.messages, public.chat_reads, public.live_boards from public, anon, authenticated;

create or replace function private.chat_member(chat uuid, who uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.chats c
     where c.id = chat
       and (
         (c.kind = 'direct'
            and who in (c.user_a, c.user_b)
            and private.connected(c.user_a, c.user_b)
            and not private.network_blocked(c.user_a, c.user_b))
         or (c.kind = 'group'
            and exists (
              select 1 from public.group_members m
               where m.group_id = c.group_id and m.user_id = who and m.status = 'active'
            ))
       )
  );
$$;

revoke execute on function private.chat_member(uuid, uuid) from public, anon;
grant execute on function private.chat_member(uuid, uuid) to authenticated;

grant select on public.messages to authenticated;

create policy "messages: members read" on public.messages
  for select to authenticated
  using ((select private.chat_member(chat_id, (select auth.uid()))));

create policy "messages: second step when enrolled" on public.messages
  as restrictive for all to authenticated
  using ((select private.second_step_satisfied()));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;

create or replace function private.chat_face(who uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'username', p.username,
    'name', coalesce(nullif(p.network_card ->> 'name', ''), p.display_name, p.username),
    'color', p.network_card ->> 'color',
    'art', p.network_card ->> 'art'
  )
    from public.profiles p
   where p.id = who;
$$;

revoke execute on function private.chat_face(uuid) from public, anon, authenticated;

create or replace function private.chat_last(chat uuid, me uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'body', case when m.deleted_at is not null then '' when m.kind = 'board' then 'Opened a whiteboard: ' || m.body else left(m.body, 120) end,
    'at', m.created_at,
    'mine', m.sender = me,
    'deleted', m.deleted_at is not null,
    'who', coalesce(nullif(p.network_card ->> 'name', ''), p.display_name, p.username)
  )
    from public.messages m
    left join public.profiles p on p.id = m.sender
   where m.chat_id = chat
   order by m.id desc
   limit 1;
$$;

revoke execute on function private.chat_last(uuid, uuid) from public, anon, authenticated;

create or replace function private.chat_unread_in(chat uuid, me uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.messages m
   where m.chat_id = chat
     and m.sender is distinct from me
     and m.deleted_at is null
     and m.id > coalesce((select r.last_read from public.chat_reads r where r.chat_id = chat and r.user_id = me), 0)
     and m.created_at > now() - interval '90 days';
$$;

revoke execute on function private.chat_unread_in(uuid, uuid) from public, anon, authenticated;

create or replace function public.chat_list()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
begin
  if not private.network_member(me) then
    return jsonb_build_object('status', 'not_member', 'items', '[]'::jsonb);
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'items', coalesce((
      select jsonb_agg(x.item order by x.sort_at desc)
        from (
          select c.last_at as sort_at,
                 jsonb_build_object(
                   'id', c.id,
                   'kind', 'direct',
                   'other', private.chat_face(case when c.user_a = me then c.user_b else c.user_a end),
                   'last', private.chat_last(c.id, me),
                   'unread', private.chat_unread_in(c.id, me)
                 ) as item
            from public.chats c
           where c.kind = 'direct' and me in (c.user_a, c.user_b)
             and private.connected(c.user_a, c.user_b)
             and not private.network_blocked(c.user_a, c.user_b)
             and private.network_member(case when c.user_a = me then c.user_b else c.user_a end)
          union all
          select coalesce(c.last_at, s.created_at) as sort_at,
                 jsonb_build_object(
                   'id', c.id,
                   'kind', 'group',
                   'group', jsonb_build_object('id', s.id, 'name', s.name),
                   'count', (select count(*) from public.group_members x where x.group_id = s.id and x.status = 'active'),
                   'last', case when c.id is null then null else private.chat_last(c.id, me) end,
                   'unread', case when c.id is null then 0 else private.chat_unread_in(c.id, me) end
                 ) as item
            from public.group_members m
            join public.study_groups s on s.id = m.group_id
            left join public.chats c on c.group_id = s.id
           where m.user_id = me and m.status = 'active'
        ) x
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.chat_unread()
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
begin
  return coalesce((
    select sum(private.chat_unread_in(c.id, me))::integer
      from public.chats c
     where (c.kind = 'direct' and me in (c.user_a, c.user_b)
              and private.connected(c.user_a, c.user_b)
              and not private.network_blocked(c.user_a, c.user_b))
        or (c.kind = 'group' and exists (
              select 1 from public.group_members m
               where m.group_id = c.group_id and m.user_id = me and m.status = 'active'
            ))
  ), 0);
end;
$$;

create or replace function public.chat_open(name text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  other uuid;
  found_id uuid;
begin
  if not private.network_member(me) then
    return jsonb_build_object('status', 'not_member');
  end if;
  other := private.network_user(name);
  if other is null or other = me or private.network_blocked(me, other) then
    return jsonb_build_object('status', 'not_found');
  end if;
  if not private.connected(me, other) then
    return jsonb_build_object('status', 'not_connected');
  end if;
  insert into public.chats (kind, user_a, user_b)
  values ('direct', least(me, other), greatest(me, other))
  on conflict do nothing;
  select c.id into found_id from public.chats c
   where c.kind = 'direct' and c.user_a = least(me, other) and c.user_b = greatest(me, other);
  return jsonb_build_object('status', 'ok', 'id', found_id);
end;
$$;

create or replace function public.chat_open_group(group_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  found_id uuid;
begin
  if not exists (
    select 1 from public.group_members m
     where m.group_id = chat_open_group.group_id and m.user_id = me and m.status = 'active'
  ) then
    return jsonb_build_object('status', 'not_found');
  end if;
  insert into public.chats as x (kind, group_id) values ('group', chat_open_group.group_id)
  on conflict on constraint chats_group_id_key do nothing;
  select c.id into found_id from public.chats c where c.group_id = chat_open_group.group_id;
  return jsonb_build_object('status', 'ok', 'id', found_id);
end;
$$;

create or replace function public.chat_messages(chat_id uuid, before bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  c public.chats%rowtype;
begin
  select * into c from public.chats x where x.id = chat_messages.chat_id;
  if c.id is null or not private.chat_member(c.id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'chat', jsonb_build_object(
      'id', c.id,
      'kind', c.kind,
      'other', case when c.kind = 'direct' then private.chat_face(case when c.user_a = me then c.user_b else c.user_a end) end,
      'group', case when c.kind = 'group' then (
        select jsonb_build_object('id', s.id, 'name', s.name,
                                  'count', (select count(*) from public.group_members x where x.group_id = s.id and x.status = 'active'))
          from public.study_groups s where s.id = c.group_id
      ) end,
      'read', coalesce((select r.last_read from public.chat_reads r where r.chat_id = c.id and r.user_id = me), 0),
      'other_read', case when c.kind = 'direct' then coalesce((
        select r.last_read from public.chat_reads r
         where r.chat_id = c.id and r.user_id = case when c.user_a = me then c.user_b else c.user_a end
      ), 0) end
    ),
    'items', coalesce((
      select jsonb_agg(x.item order by x.id)
        from (
          select m.id,
                 jsonb_build_object(
                   'id', m.id,
                   'kind', m.kind,
                   'body', case when m.deleted_at is null then m.body else '' end,
                   'ref', case when m.deleted_at is null then m.ref end,
                   'at', m.created_at,
                   'mine', m.sender = me,
                   'deleted', m.deleted_at is not null,
                   'who', private.chat_face(m.sender)
                 ) as item
            from public.messages m
           where m.chat_id = c.id
             and (chat_messages.before is null or m.id < chat_messages.before)
             and m.created_at > now() - interval '90 days'
             and (m.sender is null or m.sender = me or not private.network_blocked(me, m.sender))
           order by m.id desc
           limit 50
        ) x
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.chat_read(chat_id uuid, upto bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
begin
  if not private.chat_member(chat_read.chat_id, me) or chat_read.upto is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  insert into public.chat_reads (chat_id, user_id, last_read) values (chat_read.chat_id, me, chat_read.upto)
  on conflict on constraint chat_reads_pkey do update set last_read = greatest(public.chat_reads.last_read, excluded.last_read);
  update public.notifications n set read_at = now()
   where n.user_id = me and n.kind = 'message' and n.ref = chat_read.chat_id::text and n.read_at is null;
  return jsonb_build_object('status', 'read');
end;
$$;

create or replace function private.chat_post(chat uuid, me uuid, what text, text_body text, reference text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  c public.chats%rowtype;
  new_id bigint;
  other uuid;
  per_day integer;
begin
  select * into c from public.chats x where x.id = chat;
  if c.id is null or not private.chat_member(c.id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  if (select count(*) from public.messages m where m.sender = me and m.created_at > now() - interval '1 minute') >= 20 then
    return jsonb_build_object('status', 'slow');
  end if;
  per_day := case when private.new_account(me) then 100 else 2000 end;
  if (select count(*) from public.messages m where m.sender = me and m.created_at > now() - interval '1 day') >= per_day then
    return jsonb_build_object('status', 'limit');
  end if;
  insert into public.messages (chat_id, sender, kind, body, ref) values (c.id, me, what, text_body, reference)
  returning id into new_id;
  update public.chats x set last_at = now() where x.id = c.id;
  insert into public.chat_reads (chat_id, user_id, last_read) values (c.id, me, new_id)
  on conflict (chat_id, user_id) do update set last_read = greatest(public.chat_reads.last_read, excluded.last_read);
  if c.kind = 'direct' then
    other := case when c.user_a = me then c.user_b else c.user_a end;
    if not exists (
      select 1 from public.notifications n
       where n.user_id = other and n.actor = me and n.kind = 'message' and n.ref = c.id::text
         and n.read_at is null and n.created_at > now() - interval '30 minutes'
    ) then
      perform private.notify(other, me, 'message', c.id::text);
    end if;
  end if;
  return jsonb_build_object('status', 'sent', 'id', new_id);
end;
$$;

revoke execute on function private.chat_post(uuid, uuid, text, text, text) from public, anon, authenticated;

create or replace function public.chat_send(chat_id uuid, body text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  clean text := btrim(coalesce(chat_send.body, ''));
begin
  if char_length(clean) = 0 then
    return jsonb_build_object('status', 'empty');
  end if;
  if char_length(clean) > 2000 then
    return jsonb_build_object('status', 'too_long');
  end if;
  return private.chat_post(chat_send.chat_id, me, 'text', clean, null);
end;
$$;

create or replace function public.chat_delete(message_id bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
begin
  update public.messages m set deleted_at = now(), body = '', ref = null
   where m.id = chat_delete.message_id and m.sender = me and m.deleted_at is null;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object('status', 'deleted');
end;
$$;

create or replace function public.chat_report(message_id bigint, reason text, note text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  m public.messages%rowtype;
begin
  select * into m from public.messages x where x.id = chat_report.message_id;
  if m.id is null or m.sender is null or m.sender = me or not private.chat_member(m.chat_id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  if chat_report.reason not in ('spam', 'harassment', 'fake', 'inappropriate', 'other') then
    return jsonb_build_object('status', 'bad_reason');
  end if;
  if not private.network_allow(me, 'report', 10) then
    return jsonb_build_object('status', 'limit');
  end if;
  insert into public.reports (reporter, reported, reason, note, message_id)
  values (me, m.sender, chat_report.reason, left(coalesce(chat_report.note, ''), 500), m.id);
  return jsonb_build_object('status', 'reported');
end;
$$;

create or replace function public.board_create(chat_id uuid, title text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  clean text := left(btrim(coalesce(board_create.title, '')), 60);
  new_id uuid;
  posted jsonb;
begin
  if not private.chat_member(board_create.chat_id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  if char_length(clean) = 0 then
    clean := 'Whiteboard';
  end if;
  if not private.network_allow(me, 'board', 30) then
    return jsonb_build_object('status', 'limit');
  end if;
  insert into public.live_boards (chat_id, title, created_by) values (board_create.chat_id, clean, me)
  returning id into new_id;
  posted := private.chat_post(board_create.chat_id, me, 'board', clean, new_id::text);
  return jsonb_build_object('status', 'created', 'id', new_id);
end;
$$;

create or replace function public.board_get(board_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  b public.live_boards%rowtype;
  c public.chats%rowtype;
begin
  select * into b from public.live_boards x where x.id = board_get.board_id;
  if b.id is null or not private.chat_member(b.chat_id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  select * into c from public.chats x where x.id = b.chat_id;
  return jsonb_build_object(
    'status', 'ok',
    'id', b.id,
    'title', b.title,
    'els', b.els,
    'updated', b.updated_at,
    'chat', jsonb_build_object(
      'id', c.id,
      'title', case when c.kind = 'group'
                    then (select s.name from public.study_groups s where s.id = c.group_id)
                    else (private.chat_face(case when c.user_a = me then c.user_b else c.user_a end) ->> 'name') end
    ),
    'me', private.chat_face(me)
  );
end;
$$;

create or replace function public.board_save(board_id uuid, els jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  b public.live_boards%rowtype;
begin
  select * into b from public.live_boards x where x.id = board_save.board_id;
  if b.id is null or not private.chat_member(b.chat_id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  if board_save.els is null or jsonb_typeof(board_save.els) <> 'array' or jsonb_array_length(board_save.els) > 5000 then
    return jsonb_build_object('status', 'bad_board');
  end if;
  if octet_length(board_save.els::text) > 1500000 then
    return jsonb_build_object('status', 'too_big');
  end if;
  update public.live_boards x set els = board_save.els, updated_at = now() where x.id = b.id;
  return jsonb_build_object('status', 'saved');
end;
$$;

create or replace function public.board_rename(board_id uuid, title text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  clean text := left(btrim(coalesce(board_rename.title, '')), 60);
begin
  if char_length(clean) = 0 then
    return jsonb_build_object('status', 'empty');
  end if;
  update public.live_boards x set title = clean
   where x.id = board_rename.board_id and private.chat_member(x.chat_id, me);
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object('status', 'saved');
end;
$$;

create or replace function private.board_topic_ok(topic text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if topic is null or topic !~ '^board:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return exists (
    select 1 from public.live_boards b
     where b.id = substr(topic, 7)::uuid
       and private.chat_member(b.chat_id, (select auth.uid()))
  );
end;
$$;

revoke execute on function private.board_topic_ok(text) from public, anon;
grant execute on function private.board_topic_ok(text) to authenticated;

do $$
begin
  if to_regclass('realtime.messages') is not null then
    execute $p$
      create policy "live boards: members listen" on realtime.messages
        for select to authenticated
        using ((select private.board_topic_ok(realtime.topic())))
    $p$;
    execute $p$
      create policy "live boards: members send" on realtime.messages
        for insert to authenticated
        with check ((select private.board_topic_ok(realtime.topic())))
    $p$;
  end if;
end;
$$;

revoke execute on function public.chat_list() from public, anon;
revoke execute on function public.chat_unread() from public, anon;
revoke execute on function public.chat_open(text) from public, anon;
revoke execute on function public.chat_open_group(uuid) from public, anon;
revoke execute on function public.chat_messages(uuid, bigint) from public, anon;
revoke execute on function public.chat_read(uuid, bigint) from public, anon;
revoke execute on function public.chat_send(uuid, text) from public, anon;
revoke execute on function public.chat_delete(bigint) from public, anon;
revoke execute on function public.chat_report(bigint, text, text) from public, anon;
revoke execute on function public.board_create(uuid, text) from public, anon;
revoke execute on function public.board_get(uuid) from public, anon;
revoke execute on function public.board_save(uuid, jsonb) from public, anon;
revoke execute on function public.board_rename(uuid, text) from public, anon;

grant execute on function public.chat_list() to authenticated;
grant execute on function public.chat_unread() to authenticated;
grant execute on function public.chat_open(text) to authenticated;
grant execute on function public.chat_open_group(uuid) to authenticated;
grant execute on function public.chat_messages(uuid, bigint) to authenticated;
grant execute on function public.chat_read(uuid, bigint) to authenticated;
grant execute on function public.chat_send(uuid, text) to authenticated;
grant execute on function public.chat_delete(bigint) to authenticated;
grant execute on function public.chat_report(bigint, text, text) to authenticated;
grant execute on function public.board_create(uuid, text) to authenticated;
grant execute on function public.board_get(uuid) to authenticated;
grant execute on function public.board_save(uuid, jsonb) to authenticated;
grant execute on function public.board_rename(uuid, text) to authenticated;

create or replace function private.chat_cleanup()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.messages m where m.created_at < now() - interval '90 days';
  delete from public.live_boards b where b.updated_at < now() - interval '180 days';
$$;

revoke execute on function private.chat_cleanup() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'cron') then
    perform cron.schedule('chat-cleanup', '17 3 * * *', 'select private.chat_cleanup()');
  end if;
end;
$$;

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

  select coalesce(array_agg(n.id), '{}') into note_ids
    from public.notifications n
   where n.pushed_at is null and n.read_at is null
     and n.created_at > now() - interval '30 minutes'
     and n.kind in ('request', 'buddy_request', 'group_request', 'mock_invite', 'mock_accepted', 'mock_scored',
                    'mock_cancelled', 'race_invite', 'invite_joined', 'group_joined', 'buddy_accepted', 'cheer_nudge',
                    'message');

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
                       else 'nudged you to study today'
                     end,
             'url', case
                      when n.kind = 'message' and n.ref is not null then '/messages?c=' || n.ref
                      when n.kind like 'mock%' and n.ref is not null then '/mock/peer/' || n.ref
                      when (n.kind like 'group%' or n.kind like 'race%') and n.ref is not null then '/groups#group-' || n.ref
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

create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.admin_me();
begin
  return jsonb_build_object(
    'stats', jsonb_build_object(
      'users', (select count(*) from auth.users),
      'new_week', (select count(*) from auth.users u where u.created_at > now() - interval '7 days'),
      'members', (select count(*) from public.profiles p where p.network_on),
      'groups', (select count(*) from public.study_groups),
      'mocks', (select count(*) from public.peer_mocks m where m.status = 'accepted'),
      'open_reports', (select count(*) from public.reports r where r.resolved_at is null),
      'suspended', (select count(*) from auth.users u where u.banned_until > now())
    ),
    'reports', coalesce((
      select jsonb_agg(x.item order by x.created_at desc)
        from (
          select r.created_at,
                 jsonb_build_object(
                   'id', r.id,
                   'at', r.created_at,
                   'reason', r.reason,
                   'note', r.note,
                   'message', (select left(mm.body, 500) from public.messages mm where mm.id = r.message_id),
                   'resolved', r.resolved_at is not null,
                   'resolution', r.resolution,
                   'reporter', jsonb_build_object('username', rp.username, 'name', rp.display_name),
                   'reported', jsonb_build_object(
                     'id', r.reported,
                     'username', tp.username,
                     'name', tp.display_name,
                     'headline', coalesce(tp.network_card ->> 'headline', ''),
                     'joined', tu.created_at,
                     'reports', (select count(*) from public.reports z where z.reported = r.reported),
                     'suspended_until', case when tu.banned_until > now() then tu.banned_until end
                   )
                 ) as item
            from public.reports r
            left join public.profiles rp on rp.id = r.reporter
            left join public.profiles tp on tp.id = r.reported
            left join auth.users tu on tu.id = r.reported
           order by r.resolved_at is not null, r.created_at desc
           limit 100
        ) x
    ), '[]'::jsonb),
    'suspended', coalesce((
      select jsonb_agg(jsonb_build_object('id', u.id, 'username', p.username, 'name', p.display_name, 'until', u.banned_until) order by u.banned_until)
        from auth.users u
        left join public.profiles p on p.id = u.id
       where u.banned_until > now()
    ), '[]'::jsonb),
    'log', coalesce((
      select jsonb_agg(jsonb_build_object('action', l.action, 'detail', l.detail, 'at', l.at,
                                          'admin', (select p.display_name from public.profiles p where p.id = l.admin))
                       order by l.at desc)
        from (select * from private.admin_log order by at desc limit 30) l
    ), '[]'::jsonb)
  );
end;
$$;
