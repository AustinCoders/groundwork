alter table public.messages drop constraint messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text', 'board', 'image'));
alter table public.messages add column reply_to bigint references public.messages (id) on delete set null;

create index messages_reply_to on public.messages (reply_to) where reply_to is not null;
create index messages_images on public.messages (chat_id, ref) where kind = 'image';

alter table public.chat_reads add column muted boolean not null default false;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-images', 'chat-images', false, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create or replace function private.chat_image_chat(object_name text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when object_name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[a-z0-9]{16}\.(webp|jpg|png)$'
      then split_part(object_name, '/', 1)::uuid
  end;
$$;

create or replace function private.chat_image_can_read(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(private.chat_member(private.chat_image_chat(object_name), (select auth.uid())), false);
$$;

create or replace function private.chat_image_can_add(object_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  chat uuid := private.chat_image_chat(object_name);
begin
  if me is null or chat is null or not private.chat_member(chat, me) then
    return false;
  end if;
  if (select count(*) from storage.objects o
       where o.bucket_id = 'chat-images' and o.owner_id = me::text and o.created_at > now() - interval '1 hour') >= 30 then
    return false;
  end if;
  return (select count(*) from storage.objects o
           where o.bucket_id = 'chat-images' and o.owner_id = me::text and o.created_at > now() - interval '1 day')
         < case when private.new_account(me) then 20 else 150 end;
end;
$$;

revoke execute on function private.chat_image_chat(text) from public, anon;
revoke execute on function private.chat_image_can_read(text) from public, anon;
revoke execute on function private.chat_image_can_add(text) from public, anon;
grant execute on function private.chat_image_chat(text) to authenticated;
grant execute on function private.chat_image_can_read(text) to authenticated;
grant execute on function private.chat_image_can_add(text) to authenticated;

create policy "chat images: members read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'chat-images'
    and (select private.second_step_satisfied())
    and private.chat_image_can_read(name)
  );

create policy "chat images: members add" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'chat-images'
    and (select private.second_step_satisfied())
    and private.chat_image_can_add(name)
  );

create policy "chat images: remove own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'chat-images'
    and owner_id = (select auth.uid())::text
  );

create or replace function private.chat_name(who uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(nullif(p.network_card ->> 'name', ''), nullif(p.display_name, ''), p.username, 'Someone')
    from public.profiles p
   where p.id = who;
$$;

revoke execute on function private.chat_name(uuid) from public, anon, authenticated;

create or replace function private.chat_last(chat uuid, me uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'body', case
              when m.deleted_at is not null then ''
              when m.kind = 'board' then 'Opened a whiteboard: ' || m.body
              when m.kind = 'image' then 'Sent a photo' || case when m.body <> '' then ': ' || left(m.body, 100) else '' end
              else left(m.body, 120)
            end,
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
      'muted', coalesce((select r.muted from public.chat_reads r where r.chat_id = c.id and r.user_id = me), false),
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
                   'who', private.chat_face(m.sender),
                   'reply', case when m.reply_to is not null and m.deleted_at is null then (
                     select jsonb_build_object(
                              'id', r.id,
                              'kind', r.kind,
                              'body', case
                                        when r.deleted_at is not null then ''
                                        when r.sender is not null and r.sender <> me and private.network_blocked(me, r.sender) then ''
                                        else left(r.body, 160)
                                      end,
                              'deleted', r.deleted_at is not null,
                              'mine', r.sender = me,
                              'who', coalesce(private.chat_name(r.sender), 'Someone'))
                       from public.messages r
                      where r.id = m.reply_to and r.chat_id = m.chat_id
                   ) end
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
   where n.user_id = me
     and n.kind in ('message', 'chat_group', 'chat_mention', 'chat_reply')
     and n.ref = chat_read.chat_id::text
     and n.read_at is null;
  return jsonb_build_object('status', 'read');
end;
$$;

drop function private.chat_post(uuid, uuid, text, text, text);

create function private.chat_post(chat uuid, me uuid, what text, text_body text, reference text, reply bigint default null)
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
  reply_owner uuid;
  told uuid[] := '{}';
  target uuid;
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
  if reply is not null then
    select r.sender into reply_owner
      from public.messages r
     where r.id = reply and r.chat_id = c.id and r.deleted_at is null and r.created_at > now() - interval '90 days';
    if not found then
      reply := null;
    end if;
  end if;
  insert into public.messages (chat_id, sender, kind, body, ref, reply_to) values (c.id, me, what, text_body, reference, reply)
  returning id into new_id;
  update public.chats x set last_at = now() where x.id = c.id;
  insert into public.chat_reads (chat_id, user_id, last_read) values (c.id, me, new_id)
  on conflict (chat_id, user_id) do update set last_read = greatest(public.chat_reads.last_read, excluded.last_read);

  if c.kind = 'direct' then
    other := case when c.user_a = me then c.user_b else c.user_a end;
    if not exists (
      select 1 from public.chat_reads r where r.chat_id = c.id and r.user_id = other and r.muted
    ) and not exists (
      select 1 from public.notifications n
       where n.user_id = other and n.actor = me and n.kind = 'message' and n.ref = c.id::text
         and n.read_at is null and n.created_at > now() - interval '30 minutes'
    ) then
      perform private.notify(other, me, 'message', c.id::text);
    end if;
    return jsonb_build_object('status', 'sent', 'id', new_id);
  end if;

  for target in
    select p.id
      from (
        select distinct lower(x.m[1]) as username
          from regexp_matches(coalesce(text_body, ''), '(?:^|[^a-zA-Z0-9_@])@([a-zA-Z0-9][a-zA-Z0-9-]{1,28}[a-zA-Z0-9])', 'g') as x(m)
         limit 5
      ) mention
      join public.profiles p on p.username = mention.username
      join public.group_members g on g.group_id = c.group_id and g.user_id = p.id and g.status = 'active'
     where p.id <> me
  loop
    perform private.notify(target, me, 'chat_mention', c.id::text);
    told := told || target;
  end loop;

  if reply_owner is not null and reply_owner <> me and not reply_owner = any (told)
     and private.chat_member(c.id, reply_owner) then
    perform private.notify(reply_owner, me, 'chat_reply', c.id::text);
    told := told || reply_owner;
  end if;

  insert into public.notifications (user_id, actor, kind, ref)
  select g.user_id, me, 'chat_group', c.id::text
    from public.group_members g
   where g.group_id = c.group_id
     and g.status = 'active'
     and g.user_id <> me
     and not g.user_id = any (told)
     and not private.network_blocked(g.user_id, me)
     and not exists (
       select 1 from public.chat_reads r where r.chat_id = c.id and r.user_id = g.user_id and r.muted
     )
     and not exists (
       select 1 from public.notifications n
        where n.user_id = g.user_id
          and n.kind in ('chat_group', 'chat_mention', 'chat_reply')
          and n.ref = c.id::text
          and n.read_at is null
          and n.created_at > now() - interval '1 day'
     );

  return jsonb_build_object('status', 'sent', 'id', new_id);
end;
$$;

revoke execute on function private.chat_post(uuid, uuid, text, text, text, bigint) from public, anon, authenticated;

drop function public.chat_send(uuid, text);

create function public.chat_send(chat_id uuid, body text, reply_to bigint default null)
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
  return private.chat_post(chat_send.chat_id, me, 'text', clean, null, chat_send.reply_to);
end;
$$;

revoke execute on function public.chat_send(uuid, text, bigint) from public, anon;
grant execute on function public.chat_send(uuid, text, bigint) to authenticated;

create or replace function public.chat_send_image(chat_id uuid, name text, caption text default '', reply_to bigint default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  clean text := btrim(coalesce(chat_send_image.caption, ''));
begin
  if chat_send_image.name is null or chat_send_image.name !~ '^[a-z0-9]{16}\.(webp|jpg|png)$' then
    return jsonb_build_object('status', 'bad_image');
  end if;
  if char_length(clean) > 2000 then
    return jsonb_build_object('status', 'too_long');
  end if;
  if not exists (
    select 1 from storage.objects o
     where o.bucket_id = 'chat-images'
       and o.name = chat_send_image.chat_id::text || '/' || chat_send_image.name
       and o.owner_id = me::text
  ) then
    return jsonb_build_object('status', 'bad_image');
  end if;
  if exists (
    select 1 from public.messages m
     where m.chat_id = chat_send_image.chat_id and m.kind = 'image' and m.ref = chat_send_image.name
  ) then
    return jsonb_build_object('status', 'bad_image');
  end if;
  return private.chat_post(chat_send_image.chat_id, me, 'image', clean, chat_send_image.name, chat_send_image.reply_to);
end;
$$;

revoke execute on function public.chat_send_image(uuid, text, text, bigint) from public, anon;
grant execute on function public.chat_send_image(uuid, text, text, bigint) to authenticated;

create or replace function public.chat_mute(chat_id uuid, muted boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
begin
  if chat_mute.muted is null or not private.chat_member(chat_mute.chat_id, me) then
    return jsonb_build_object('status', 'not_found');
  end if;
  insert into public.chat_reads (chat_id, user_id, muted) values (chat_mute.chat_id, me, chat_mute.muted)
  on conflict on constraint chat_reads_pkey do update set muted = excluded.muted;
  return jsonb_build_object('status', 'ok', 'muted', chat_mute.muted);
end;
$$;

revoke execute on function public.chat_mute(uuid, boolean) from public, anon;
grant execute on function public.chat_mute(uuid, boolean) to authenticated;

create or replace function public.chat_images_stale()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(x.name), '[]'::jsonb)
    from (
      select o.name
        from storage.objects o
       where o.bucket_id = 'chat-images'
         and o.created_at < now() - interval '1 day'
         and not exists (
           select 1 from public.messages m
            where m.kind = 'image'
              and m.deleted_at is null
              and m.chat_id = private.chat_image_chat(o.name)
              and m.ref = split_part(o.name, '/', 2)
         )
       order by o.created_at
       limit 500
    ) x;
$$;

revoke execute on function public.chat_images_stale() from public, anon, authenticated;
grant execute on function public.chat_images_stale() to service_role;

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
                    'message', 'class_new', 'class_moved', 'class_cancelled', 'class_recording', 'plan_set', 'qa_answer', 'qa_accepted',
                    'chat_group', 'chat_mention', 'chat_reply');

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
                       when 'chat_group' then 'wrote in your study group chat'
                       when 'chat_mention' then 'mentioned you in a chat'
                       when 'chat_reply' then 'replied to your message'
                       when 'class_new' then 'scheduled a live class in your group'
                       when 'class_moved' then 'moved a live class to a new time'
                       when 'class_cancelled' then 'cancelled a live class'
                       when 'class_recording' then 'added a class recording'
                       when 'plan_set' then 'set this week''s chapter plan'
                       when 'qa_answer' then 'answered your question'
                       when 'qa_accepted' then 'accepted your answer'
                       else 'nudged you to study today'
                     end,
             'url', case
                      when n.kind in ('message', 'chat_group', 'chat_mention', 'chat_reply') and n.ref is not null then '/messages?c=' || n.ref
                      when n.kind like 'qa%' and n.ref is not null then '/questions/' || n.ref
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

do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'cron') then
    perform cron.schedule(
      'chat-image-cleanup',
      '41 3 * * *',
      $job$
      select net.http_post(
        url := 'https://wlyfdbfqwwqvfbfxmeay.supabase.co/functions/v1/chat-image-cleanup',
        headers := jsonb_build_object(
          'content-type', 'application/json',
          'x-push-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'push_tick_secret')
        ),
        body := '{}'::jsonb,
        timeout_milliseconds := 30000
      );
      $job$
    );
  end if;
end;
$$;
