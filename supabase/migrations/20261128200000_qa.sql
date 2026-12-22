alter table public.profiles add column qa_rep integer not null default 0;

create table public.qa_questions (
  id bigint generated always as identity primary key,
  author uuid references auth.users (id) on delete set null,
  title text not null check (char_length(title) between 15 and 150),
  body text not null check (char_length(body) between 30 and 10000),
  tags text[] not null check (cardinality(tags) between 1 and 5),
  score integer not null default 0,
  answers integer not null default 0,
  accepted bigint,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  last_at timestamptz not null default now(),
  deleted_at timestamptz,
  search tsvector generated always as (
    setweight(to_tsvector('english', title), 'A') || setweight(to_tsvector('english', body), 'B')
  ) stored
);

create index qa_questions_search on public.qa_questions using gin (search);
create index qa_questions_tags on public.qa_questions using gin (tags);
create index qa_questions_last on public.qa_questions (last_at desc) where deleted_at is null;
create index qa_questions_new on public.qa_questions (created_at desc) where deleted_at is null;
create index qa_questions_author on public.qa_questions (author, created_at desc);

create table public.qa_answers (
  id bigint generated always as identity primary key,
  question_id bigint not null references public.qa_questions (id) on delete cascade,
  author uuid references auth.users (id) on delete set null,
  body text not null check (char_length(body) between 20 and 10000),
  score integer not null default 0,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);

create index qa_answers_question on public.qa_answers (question_id, score desc, id);
create index qa_answers_author on public.qa_answers (author, created_at desc);

alter table public.qa_questions
  add constraint qa_questions_accepted_fkey foreign key (accepted) references public.qa_answers (id) on delete set null;

create table public.qa_votes (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('q', 'a')),
  target bigint not null,
  value smallint not null check (value in (-1, 1)),
  at timestamptz not null default now(),
  primary key (user_id, kind, target)
);

create index qa_votes_target on public.qa_votes (kind, target);

alter table public.reports
  add column qa_kind text check (qa_kind is null or qa_kind in ('q', 'a')),
  add column qa_id bigint;

alter table public.qa_questions enable row level security;
alter table public.qa_answers enable row level security;
alter table public.qa_votes enable row level security;
revoke all on public.qa_questions, public.qa_answers, public.qa_votes from public, anon, authenticated;

create or replace function private.qa_me()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller uuid := private.network_me();
begin
  if not exists (select 1 from public.profiles p where p.id = caller and p.username is not null) then
    raise exception 'no_username' using errcode = '42501';
  end if;
  return caller;
end;
$$;

revoke execute on function private.qa_me() from public, anon, authenticated;

create or replace function private.qa_face(who uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when p.id is null then null else jsonb_build_object(
    'username', p.username,
    'name', coalesce(nullif(p.network_card ->> 'name', ''), p.display_name, p.username),
    'color', p.network_card ->> 'color',
    'art', p.network_card ->> 'art',
    'rep', greatest(p.qa_rep, 0)
  ) end
    from (select 1) one
    left join public.profiles p on p.id = who and p.username is not null;
$$;

revoke execute on function private.qa_face(uuid) from public, anon, authenticated;

create or replace function private.qa_rep(who uuid, delta integer)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.profiles p set qa_rep = p.qa_rep + delta where p.id = who and who is not null;
$$;

revoke execute on function private.qa_rep(uuid, integer) from public, anon, authenticated;

create or replace function private.qa_tags(raw text[])
returns text[]
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_agg(distinct t), '{}')
    from (
      select lower(btrim(x)) as t from unnest(coalesce(raw, '{}')) x
    ) y
   where t ~ '^[a-z0-9][a-z0-9.+#-]{0,24}$';
$$;

revoke execute on function private.qa_tags(text[]) from public, anon, authenticated;

create or replace function private.qa_item(q public.qa_questions)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', q.id,
    'title', q.title,
    'excerpt', left(regexp_replace(regexp_replace(q.body, '```[\s\S]*?```', ' [code] ', 'g'), '\s+', ' ', 'g'), 220),
    'tags', to_jsonb(q.tags),
    'score', q.score,
    'answers', q.answers,
    'accepted', q.accepted is not null,
    'views', q.views,
    'at', q.created_at,
    'last', q.last_at,
    'author', private.qa_face(q.author)
  );
$$;

revoke execute on function private.qa_item(public.qa_questions) from public, anon, authenticated;

create or replace function public.qa_list(sort text, tag text, query text, page integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  per_page constant integer := 20;
  skip integer := greatest(0, least(coalesce(qa_list.page, 1), 50) - 1) * per_page;
  clean_tag text := lower(btrim(coalesce(qa_list.tag, '')));
  words tsquery;
  rows jsonb;
  more boolean;
begin
  if clean_tag !~ '^[a-z0-9][a-z0-9.+#-]{0,24}$' then
    clean_tag := '';
  end if;
  if char_length(btrim(coalesce(qa_list.query, ''))) between 2 and 120 then
    words := websearch_to_tsquery('english', btrim(qa_list.query));
  end if;
  with picked as (
    select q.*
      from public.qa_questions q
     where q.deleted_at is null
       and (clean_tag = '' or clean_tag = any (q.tags))
       and (words is null or q.search @@ words)
       and (coalesce(qa_list.sort, '') <> 'unanswered' or q.answers = 0)
     order by
       case when words is not null and coalesce(qa_list.sort, '') = 'relevant' then ts_rank(q.search, words) end desc nulls last,
       case when qa_list.sort = 'top' then q.score end desc nulls last,
       case when qa_list.sort = 'new' or qa_list.sort = 'unanswered' then q.created_at end desc nulls last,
       q.last_at desc
     offset skip
     limit per_page + 1
  )
  select coalesce(jsonb_agg(private.qa_item(p.*)), '[]'::jsonb), count(*) > per_page
    into rows, more
    from (select * from picked limit per_page) p;
  return jsonb_build_object(
    'items', rows,
    'more', coalesce(more, false),
    'total', (
      select count(*) from public.qa_questions q
       where q.deleted_at is null
         and (clean_tag = '' or clean_tag = any (q.tags))
         and (words is null or q.search @@ words)
         and (coalesce(qa_list.sort, '') <> 'unanswered' or q.answers = 0)
    )
  );
end;
$$;

create or replace function public.qa_sidebar()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'tags', coalesce((
      select jsonb_agg(jsonb_build_object('tag', t.tag, 'count', t.n) order by t.n desc, t.tag)
        from (
          select x as tag, count(*) as n
            from public.qa_questions q, unnest(q.tags) x
           where q.deleted_at is null
           group by x
           order by count(*) desc, x
           limit 30
        ) t
    ), '[]'::jsonb),
    'top', coalesce((
      select jsonb_agg(private.qa_face(p.id) order by p.qa_rep desc)
        from (
          select p.id, p.qa_rep from public.profiles p
           where p.username is not null and p.qa_rep > 0
           order by p.qa_rep desc
           limit 8
        ) p
    ), '[]'::jsonb),
    'questions', (select count(*) from public.qa_questions q where q.deleted_at is null),
    'answers', (select count(*) from public.qa_answers a where a.deleted_at is null)
  );
$$;

create or replace function public.qa_get(question_id bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  viewer uuid := (select auth.uid());
  q public.qa_questions%rowtype;
begin
  select * into q from public.qa_questions x where x.id = qa_get.question_id and x.deleted_at is null;
  if q.id is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'question', jsonb_build_object(
      'id', q.id,
      'title', q.title,
      'body', q.body,
      'tags', to_jsonb(q.tags),
      'score', q.score,
      'views', q.views,
      'at', q.created_at,
      'edited', q.edited_at,
      'accepted', q.accepted,
      'author', private.qa_face(q.author),
      'mine', viewer is not null and q.author = viewer,
      'vote', (select v.value from public.qa_votes v where v.user_id = viewer and v.kind = 'q' and v.target = q.id)
    ),
    'answers', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'id', a.id,
                 'body', a.body,
                 'score', a.score,
                 'at', a.created_at,
                 'edited', a.edited_at,
                 'accepted', a.id = q.accepted,
                 'author', private.qa_face(a.author),
                 'mine', viewer is not null and a.author = viewer,
                 'vote', (select v.value from public.qa_votes v where v.user_id = viewer and v.kind = 'a' and v.target = a.id)
               )
               order by (a.id = q.accepted) desc nulls last, a.score desc, a.id
             )
        from public.qa_answers a
       where a.question_id = q.id and a.deleted_at is null
    ), '[]'::jsonb),
    'related', coalesce((
      select jsonb_agg(jsonb_build_object('id', r.id, 'title', r.title, 'answers', r.answers, 'accepted', r.accepted is not null))
        from (
          select r.* from public.qa_questions r
           where r.deleted_at is null and r.id <> q.id and r.tags && q.tags
           order by cardinality(array(select unnest(r.tags) intersect select unnest(q.tags))) desc, r.score desc, r.last_at desc
           limit 6
        ) r
    ), '[]'::jsonb),
    'signed_in', viewer is not null
  );
end;
$$;

create or replace function public.qa_view(question_id bigint)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.qa_questions q set views = q.views + 1 where q.id = qa_view.question_id and q.deleted_at is null;
$$;

create or replace function public.qa_ask(title text, body text, tags text[])
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.qa_me();
  clean_title text := btrim(regexp_replace(coalesce(qa_ask.title, ''), '\s+', ' ', 'g'));
  clean_body text := btrim(coalesce(qa_ask.body, ''));
  clean_tags text[] := private.qa_tags(qa_ask.tags);
  new_id bigint;
begin
  if char_length(clean_title) < 15 or char_length(clean_title) > 150 then
    return jsonb_build_object('status', 'bad_title');
  end if;
  if char_length(clean_body) < 30 or char_length(clean_body) > 10000 then
    return jsonb_build_object('status', 'bad_body');
  end if;
  if cardinality(clean_tags) < 1 or cardinality(clean_tags) > 5 then
    return jsonb_build_object('status', 'bad_tags');
  end if;
  if (select count(*) from public.qa_questions q where q.author = me and q.created_at > now() - interval '1 day')
     >= (case when private.new_account(me) then 2 else 6 end) then
    return jsonb_build_object('status', 'limit');
  end if;
  if exists (
    select 1 from public.qa_questions q
     where q.author = me and lower(q.title) = lower(clean_title) and q.deleted_at is null
  ) then
    return jsonb_build_object('status', 'duplicate');
  end if;
  insert into public.qa_questions (author, title, body, tags) values (me, clean_title, clean_body, clean_tags)
  returning id into new_id;
  return jsonb_build_object('status', 'posted', 'id', new_id);
end;
$$;

create or replace function public.qa_answer(question_id bigint, body text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.qa_me();
  q public.qa_questions%rowtype;
  clean_body text := btrim(coalesce(qa_answer.body, ''));
  new_id bigint;
begin
  select * into q from public.qa_questions x where x.id = qa_answer.question_id and x.deleted_at is null;
  if q.id is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  if char_length(clean_body) < 20 or char_length(clean_body) > 10000 then
    return jsonb_build_object('status', 'bad_body');
  end if;
  if (select count(*) from public.qa_answers a where a.author = me and a.created_at > now() - interval '1 day')
     >= (case when private.new_account(me) then 5 else 30 end) then
    return jsonb_build_object('status', 'limit');
  end if;
  if (select count(*) from public.qa_answers a where a.author = me and a.question_id = q.id and a.deleted_at is null) >= 2 then
    return jsonb_build_object('status', 'already');
  end if;
  insert into public.qa_answers (question_id, author, body) values (q.id, me, clean_body) returning id into new_id;
  update public.qa_questions x set answers = x.answers + 1, last_at = now() where x.id = q.id;
  if q.author is not null and q.author <> me then
    perform private.notify(q.author, me, 'qa_answer', q.id::text);
  end if;
  return jsonb_build_object('status', 'posted', 'id', new_id);
end;
$$;

create or replace function public.qa_edit(kind text, target bigint, title text, body text, tags text[])
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.qa_me();
  clean_title text := btrim(regexp_replace(coalesce(qa_edit.title, ''), '\s+', ' ', 'g'));
  clean_body text := btrim(coalesce(qa_edit.body, ''));
  clean_tags text[] := private.qa_tags(qa_edit.tags);
begin
  if qa_edit.kind = 'q' then
    if char_length(clean_title) < 15 or char_length(clean_title) > 150 then
      return jsonb_build_object('status', 'bad_title');
    end if;
    if char_length(clean_body) < 30 or char_length(clean_body) > 10000 then
      return jsonb_build_object('status', 'bad_body');
    end if;
    if cardinality(clean_tags) < 1 or cardinality(clean_tags) > 5 then
      return jsonb_build_object('status', 'bad_tags');
    end if;
    update public.qa_questions q
       set title = clean_title, body = clean_body, tags = clean_tags, edited_at = now(), last_at = now()
     where q.id = qa_edit.target and q.author = me and q.deleted_at is null;
  elsif qa_edit.kind = 'a' then
    if char_length(clean_body) < 20 or char_length(clean_body) > 10000 then
      return jsonb_build_object('status', 'bad_body');
    end if;
    update public.qa_answers a set body = clean_body, edited_at = now()
     where a.id = qa_edit.target and a.author = me and a.deleted_at is null;
  else
    return jsonb_build_object('status', 'not_found');
  end if;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object('status', 'saved');
end;
$$;

create or replace function private.qa_remove(kind text, target bigint)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  a public.qa_answers%rowtype;
begin
  if kind = 'q' then
    update public.qa_questions q set deleted_at = now() where q.id = target and q.deleted_at is null;
  else
    select * into a from public.qa_answers x where x.id = target and x.deleted_at is null;
    if a.id is null then
      return;
    end if;
    update public.qa_answers x set deleted_at = now() where x.id = a.id;
    update public.qa_questions q
       set answers = greatest(q.answers - 1, 0),
           accepted = case when q.accepted = a.id then null else q.accepted end
     where q.id = a.question_id;
  end if;
end;
$$;

revoke execute on function private.qa_remove(text, bigint) from public, anon, authenticated;

create or replace function public.qa_delete(kind text, target bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.qa_me();
begin
  if qa_delete.kind = 'q' then
    if not exists (select 1 from public.qa_questions q where q.id = qa_delete.target and q.author = me and q.deleted_at is null) then
      return jsonb_build_object('status', 'not_found');
    end if;
    if exists (
      select 1 from public.qa_answers a
       where a.question_id = qa_delete.target and a.deleted_at is null and a.author is distinct from me and a.score > 0
    ) then
      return jsonb_build_object('status', 'has_answers');
    end if;
  elsif qa_delete.kind = 'a' then
    if not exists (select 1 from public.qa_answers a where a.id = qa_delete.target and a.author = me and a.deleted_at is null) then
      return jsonb_build_object('status', 'not_found');
    end if;
  else
    return jsonb_build_object('status', 'not_found');
  end if;
  perform private.qa_remove(qa_delete.kind, qa_delete.target);
  return jsonb_build_object('status', 'deleted');
end;
$$;

create or replace function public.qa_vote(kind text, target bigint, value integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.qa_me();
  owner uuid;
  old smallint;
  new_value smallint := case when qa_vote.value > 0 then 1 when qa_vote.value < 0 then -1 else 0 end;
  per_up integer := case when qa_vote.kind = 'q' then 5 else 10 end;
  score_now integer;
begin
  if qa_vote.kind = 'q' then
    select q.author into owner from public.qa_questions q where q.id = qa_vote.target and q.deleted_at is null;
    if not found then
      return jsonb_build_object('status', 'not_found');
    end if;
  elsif qa_vote.kind = 'a' then
    select a.author into owner from public.qa_answers a where a.id = qa_vote.target and a.deleted_at is null;
    if not found then
      return jsonb_build_object('status', 'not_found');
    end if;
  else
    return jsonb_build_object('status', 'not_found');
  end if;
  if owner = me then
    return jsonb_build_object('status', 'own');
  end if;
  if new_value = -1 and (select p.qa_rep from public.profiles p where p.id = me) < 15 then
    return jsonb_build_object('status', 'need_rep');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('qa-vote:' || me::text || qa_vote.kind || qa_vote.target::text, 0));
  select v.value into old from public.qa_votes v where v.user_id = me and v.kind = qa_vote.kind and v.target = qa_vote.target;
  if coalesce(old, 0) = new_value then
    return jsonb_build_object('status', 'same');
  end if;
  if old is null and not private.network_allow(me, 'vote', 60) then
    return jsonb_build_object('status', 'limit');
  end if;
  if new_value = 0 then
    delete from public.qa_votes v where v.user_id = me and v.kind = qa_vote.kind and v.target = qa_vote.target;
  else
    insert into public.qa_votes as v (user_id, kind, target, value) values (me, qa_vote.kind, qa_vote.target, new_value)
    on conflict on constraint qa_votes_pkey do update set value = excluded.value, at = now();
  end if;
  if qa_vote.kind = 'q' then
    update public.qa_questions q set score = q.score - coalesce(old, 0) + new_value where q.id = qa_vote.target
    returning q.score into score_now;
  else
    update public.qa_answers a set score = a.score - coalesce(old, 0) + new_value where a.id = qa_vote.target
    returning a.score into score_now;
  end if;
  perform private.qa_rep(owner,
    (case when new_value = 1 then per_up when new_value = -1 then -2 else 0 end)
    - (case when old = 1 then per_up when old = -1 then -2 else 0 end));
  return jsonb_build_object('status', 'voted', 'score', score_now, 'vote', new_value);
end;
$$;

create or replace function public.qa_accept(answer_id bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.qa_me();
  a public.qa_answers%rowtype;
  q public.qa_questions%rowtype;
  previous public.qa_answers%rowtype;
begin
  select * into a from public.qa_answers x where x.id = qa_accept.answer_id and x.deleted_at is null;
  if a.id is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  select * into q from public.qa_questions x where x.id = a.question_id and x.deleted_at is null for update;
  if q.id is null or q.author is distinct from me then
    return jsonb_build_object('status', 'not_owner');
  end if;
  if q.accepted = a.id then
    update public.qa_questions x set accepted = null where x.id = q.id;
    if a.author <> me then
      perform private.qa_rep(a.author, -15);
      perform private.qa_rep(me, -2);
    end if;
    return jsonb_build_object('status', 'unaccepted');
  end if;
  if q.accepted is not null then
    select * into previous from public.qa_answers x where x.id = q.accepted;
    if previous.author is not null and previous.author <> me then
      perform private.qa_rep(previous.author, -15);
      perform private.qa_rep(me, -2);
    end if;
  end if;
  update public.qa_questions x set accepted = a.id, last_at = now() where x.id = q.id;
  if a.author <> me then
    perform private.qa_rep(a.author, 15);
    perform private.qa_rep(me, 2);
    perform private.notify(a.author, me, 'qa_accepted', q.id::text);
  end if;
  return jsonb_build_object('status', 'accepted');
end;
$$;

create or replace function public.qa_report(kind text, target bigint, reason text, note text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  owner uuid;
begin
  if qa_report.kind = 'q' then
    select q.author into owner from public.qa_questions q where q.id = qa_report.target and q.deleted_at is null;
  elsif qa_report.kind = 'a' then
    select a.author into owner from public.qa_answers a where a.id = qa_report.target and a.deleted_at is null;
  end if;
  if owner is null or owner = me then
    return jsonb_build_object('status', 'not_found');
  end if;
  if qa_report.reason not in ('spam', 'harassment', 'fake', 'inappropriate', 'other') then
    return jsonb_build_object('status', 'bad_reason');
  end if;
  if not private.network_allow(me, 'report', 10) then
    return jsonb_build_object('status', 'limit');
  end if;
  insert into public.reports (reporter, reported, reason, note, qa_kind, qa_id)
  values (me, owner, qa_report.reason, left(coalesce(qa_report.note, ''), 500), qa_report.kind, qa_report.target);
  return jsonb_build_object('status', 'reported');
end;
$$;

create or replace function public.admin_qa_delete(kind text, target bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.admin_me();
begin
  if admin_qa_delete.kind not in ('q', 'a') then
    return jsonb_build_object('status', 'not_found');
  end if;
  perform private.qa_remove(admin_qa_delete.kind, admin_qa_delete.target);
  insert into private.admin_log (admin, action, target, detail)
  values (me, 'qa_delete', null, admin_qa_delete.kind || ' ' || admin_qa_delete.target);
  return jsonb_build_object('status', 'deleted');
end;
$$;

create or replace function public.qa_user(name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who uuid;
begin
  select p.id into who from public.profiles p where p.username = lower(left(coalesce(qa_user.name, ''), 40));
  if who is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'rep', (select greatest(p.qa_rep, 0) from public.profiles p where p.id = who),
    'questions', (select count(*) from public.qa_questions q where q.author = who and q.deleted_at is null),
    'answers', (select count(*) from public.qa_answers a where a.author = who and a.deleted_at is null),
    'accepted', (
      select count(*) from public.qa_answers a
        join public.qa_questions q on q.accepted = a.id
       where a.author = who and a.deleted_at is null and q.deleted_at is null
    ),
    'top', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'score', x.score, 'accepted', x.accepted) order by x.score desc, x.at desc)
        from (
          select q.id, q.title, a.score, q.accepted = a.id as accepted, a.created_at as at
            from public.qa_answers a
            join public.qa_questions q on q.id = a.question_id and q.deleted_at is null
           where a.author = who and a.deleted_at is null
           order by a.score desc, a.created_at desc
           limit 5
        ) x
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.qa_list(text, text, text, integer) from public;
revoke execute on function public.qa_sidebar() from public;
revoke execute on function public.qa_get(bigint) from public;
revoke execute on function public.qa_view(bigint) from public;
revoke execute on function public.qa_user(text) from public;
revoke execute on function public.qa_ask(text, text, text[]) from public, anon;
revoke execute on function public.qa_answer(bigint, text) from public, anon;
revoke execute on function public.qa_edit(text, bigint, text, text, text[]) from public, anon;
revoke execute on function public.qa_delete(text, bigint) from public, anon;
revoke execute on function public.qa_vote(text, bigint, integer) from public, anon;
revoke execute on function public.qa_accept(bigint) from public, anon;
revoke execute on function public.qa_report(text, bigint, text, text) from public, anon;
revoke execute on function public.admin_qa_delete(text, bigint) from public, anon;

grant execute on function public.qa_list(text, text, text, integer) to anon, authenticated;
grant execute on function public.qa_sidebar() to anon, authenticated;
grant execute on function public.qa_get(bigint) to anon, authenticated;
grant execute on function public.qa_view(bigint) to anon, authenticated;
grant execute on function public.qa_user(text) to anon, authenticated;
grant execute on function public.qa_ask(text, text, text[]) to authenticated;
grant execute on function public.qa_answer(bigint, text) to authenticated;
grant execute on function public.qa_edit(text, bigint, text, text, text[]) to authenticated;
grant execute on function public.qa_delete(text, bigint) to authenticated;
grant execute on function public.qa_vote(text, bigint, integer) to authenticated;
grant execute on function public.qa_accept(bigint) to authenticated;
grant execute on function public.qa_report(text, bigint, text, text) to authenticated;
grant execute on function public.admin_qa_delete(text, bigint) to authenticated;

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
                    'message', 'class_new', 'class_moved', 'class_cancelled', 'class_recording', 'plan_set', 'qa_answer', 'qa_accepted');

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
                       when 'qa_answer' then 'answered your question'
                       when 'qa_accepted' then 'accepted your answer'
                       else 'nudged you to study today'
                     end,
             'url', case
                      when n.kind = 'message' and n.ref is not null then '/messages?c=' || n.ref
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
                   'qa', case
                     when r.qa_kind = 'q' then (
                       select jsonb_build_object('kind', 'q', 'id', qq.id, 'question', qq.id, 'text', left(qq.title || ' — ' || qq.body, 500), 'deleted', qq.deleted_at is not null)
                         from public.qa_questions qq where qq.id = r.qa_id
                     )
                     when r.qa_kind = 'a' then (
                       select jsonb_build_object('kind', 'a', 'id', qa.id, 'question', qa.question_id, 'text', left(qa.body, 500), 'deleted', qa.deleted_at is not null)
                         from public.qa_answers qa where qa.id = r.qa_id
                     )
                   end,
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
