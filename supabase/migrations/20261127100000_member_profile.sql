create or replace function public.network_profile(name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  target uuid;
  rel text;
  since timestamptz;
  close_enough boolean;
  findable boolean;
begin
  if not private.network_member(me) then
    return jsonb_build_object('status', 'not_member');
  end if;
  target := private.network_user(name);
  if target is null or not private.network_member(target) or private.network_blocked(me, target) then
    return jsonb_build_object('status', 'not_found');
  end if;
  select case
           when c.status = 'accepted' then 'connected'
           when c.requester = me then 'sent'
           else 'received'
         end,
         coalesce(c.responded_at, c.created_at)
    into rel, since
    from public.connections c
   where least(c.requester, c.addressee) = least(me, target)
     and greatest(c.requester, c.addressee) = greatest(me, target);
  rel := case when target = me then 'self' else coalesce(rel, 'none') end;
  select p.discoverable into findable from public.profiles p where p.id = target;
  if rel = 'none' and not coalesce(findable, false) then
    return jsonb_build_object('status', 'not_found');
  end if;
  close_enough := rel in ('self', 'connected');

  return jsonb_build_object(
    'status', 'ok',
    'face', private.network_face(target),
    'relation', rel,
    'since', since,
    'joined', (select u.created_at from auth.users u where u.id = target),
    'counts', jsonb_build_object(
      'connections', (
        select count(*) from public.connections c
         where (c.requester = target or c.addressee = target) and c.status = 'accepted'
      ),
      'groups', (select count(*) from public.group_members m where m.user_id = target and m.status = 'active'),
      'mocks', (
        select count(*) from public.peer_mocks m
         where (m.host = target or m.guest = target) and m.status = 'accepted' and m.at < now()
      )
    ),
    'mutual', coalesce((
      select jsonb_agg(private.network_face(x.other) order by x.other)
        from (
          select case when c.requester = me then c.addressee else c.requester end as other
            from public.connections c
           where (c.requester = me or c.addressee = me) and c.status = 'accepted'
          intersect
          select case when c.requester = target then c.addressee else c.requester end
            from public.connections c
           where (c.requester = target or c.addressee = target) and c.status = 'accepted'
           limit 24
        ) x
       where x.other not in (me, target)
         and private.network_member(x.other)
         and not private.network_blocked(me, x.other)
    ), '[]'::jsonb),
    'connections', case when close_enough then coalesce((
      select jsonb_agg(private.network_face(x.other) order by x.at desc)
        from (
          select case when c.requester = target then c.addressee else c.requester end as other, c.responded_at as at
            from public.connections c
           where (c.requester = target or c.addressee = target) and c.status = 'accepted'
           order by c.responded_at desc
           limit 48
        ) x
       where x.other <> me
         and private.network_member(x.other)
         and not private.network_blocked(me, x.other)
    ), '[]'::jsonb) else '[]'::jsonb end,
    'groups', coalesce((
      select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name)
        from public.study_groups s
        join public.group_members a on a.group_id = s.id and a.user_id = target and a.status = 'active'
        join public.group_members b on b.group_id = s.id and b.user_id = me and b.status = 'active'
    ), '[]'::jsonb),
    'buddy', case when close_enough then (
      select private.network_face(case when b.requester = target then b.addressee else b.requester end)
        from public.buddies b
       where (b.requester = target or b.addressee = target) and b.status = 'active'
       limit 1
    ) end,
    'feed', case when close_enough then coalesce((
      select jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'data', f.data, 'at', f.created_at) order by f.created_at desc)
        from (
          select f.* from public.feed_posts f
            join public.profiles p on p.id = f.user_id
           where f.user_id = target and not (f.kind = any (p.feed_off))
           order by f.created_at desc
           limit 12
        ) f
    ), '[]'::jsonb) else '[]'::jsonb end
  );
end;
$$;

revoke execute on function public.network_profile(text) from public, anon;
grant execute on function public.network_profile(text) to authenticated;

create or replace function public.my_notifications()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
begin
  return jsonb_build_object(
    'unread', (
      select count(*) from public.notifications n
       where n.user_id = me and n.read_at is null
         and (n.actor is null or not private.network_blocked(me, n.actor))
    ),
    'items', coalesce((
      select jsonb_agg(x.item order by x.created_at desc)
        from (
          select n.created_at,
                 jsonb_build_object(
                   'id', n.id,
                   'kind', n.kind,
                   'ref', n.ref,
                   'at', n.created_at,
                   'read', n.read_at is not null,
                   'open', case n.kind
                     when 'request' then exists (
                       select 1 from public.connections c
                        where c.requester = n.actor and c.addressee = me and c.status = 'pending'
                     )
                     when 'buddy_request' then exists (
                       select 1 from public.buddies b
                        where b.requester = n.actor and b.addressee = me and b.status = 'pending'
                     )
                     when 'group_request' then exists (
                       select 1 from public.group_members m
                         join public.study_groups s on s.id = m.group_id
                        where s.id::text = n.ref and s.owner = me and m.user_id = n.actor and m.status = 'pending'
                     )
                     when 'mock_invite' then exists (
                       select 1 from public.peer_mocks m
                        where m.id::text = n.ref and m.guest = me and m.status = 'invited' and m.at > now()
                     )
                     else false
                   end,
                   'actor', case when n.actor is null then null else jsonb_build_object(
                     'username', p.username,
                     'name', coalesce(nullif(p.network_card ->> 'name', ''), p.display_name, p.username),
                     'color', p.network_card ->> 'color',
                     'art', p.network_card ->> 'art'
                   ) end
                 ) as item
            from public.notifications n
            left join public.profiles p on p.id = n.actor
           where n.user_id = me
             and (n.actor is null or not private.network_blocked(me, n.actor))
           order by n.created_at desc
           limit 30
        ) x
    ), '[]'::jsonb)
  );
end;
$$;
