create table public.cert_tracks (
  id text primary key check (id ~ '^[a-z][a-z-]{1,29}$'),
  title text not null check (char_length(title) between 2 and 80),
  minutes integer not null default 0 check (minutes >= 0),
  chapters text[] not null check (cardinality(chapters) between 1 and 500),
  updated_at timestamptz not null default now()
);

alter table public.cert_tracks enable row level security;

create table public.certificates (
  code text primary key check (code ~ '^[A-HJ-NP-Z2-9]{10}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  track text not null references public.cert_tracks (id),
  name text not null check (char_length(name) between 2 and 60),
  chapters integer not null check (chapters > 0),
  minutes integer not null default 0,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (user_id, track)
);

create index certificates_track on public.certificates (track);

alter table public.certificates enable row level security;

insert into public.cert_tracks (id, title, minutes, chapters) values
  ('javascript', 'JavaScript', 335, array['setup-mental-model', 'execution-context', 'var-let-const', 'scope', 'single-thread', 'in-the-browser', 'types-values', 'strings-numbers-math', 'operators-flow', 'functions-basics', 'objects-arrays-basics', 'this-keyword', 'closures', 'dom-events', 'basic-async', 'errors-tools', 'guided-project-todo', 'scope-functions', 'objects-deep', 'prototypes-oop', 'async-properly', 'modules-tooling', 'regex-dates-apis', 'error-handling-debugging', 'realtime-connections', 'offline-storage', 'browser-apis-deep', 'modern-js', 'engine-memory', 'advanced-async', 'metaprogramming', 'types-data', 'patterns-architecture', 'performance', 'security', 'ecosystem-professional', 'testing-in-js', 'browser-observability', 'interview-bank', 'build-it-yourself', 'cheat']::text[]),
  ('react', 'React', 495, array['react-setup-jsx', 'react-thinking', 'react-components', 'react-props', 'react-usestate', 'react-events-conditionals', 'react-lists-keys', 'react-forms', 'react-useeffect-basics', 'react-lifting-styling', 'react-guided-project', 'react-useref', 'react-context', 'react-usereducer', 'react-custom-hooks', 'react-effects-depth', 'react-router', 'react-state-architecture', 'react-memoisation', 'react-boundaries-portals', 'react-data-fetching', 'react-forms-at-scale', 'react-state-libraries', 'react-auth', 'react-server-state', 'react-testing', 'react-typescript', 'react-animation', 'react-e2e', 'react-i18n', 'react-file-uploads', 'react-realtime', 'react-shadcn', 'react-fiber', 'react-concurrent', 'react-suspense', 'react-server-components', 'react-server-actions', 'react-use-hook', 'react-rendering-strategies', 'react-effect-timing', 'react-sync-external-store', 'react-refs-depth', 'react-advanced-patterns', 'react-performance', 'react-accessibility', 'react-design-systems', 'react-advanced-typescript', 'react-architecture-scale', 'react-custom-renderers', 'react-migration', 'react-debugging-production', 'react-review-judgement', 'react-state-machines', 'react-feature-flags', 'react-interview-bank', 'react-cheat']::text[]),
  ('dsa', 'Data Structures and Algorithms', 1688, array['dsa-complexity-analysis', 'dsa-js-toolkit', 'dsa-arrays-strings', 'dsa-prefix-sums', 'dsa-hashing', 'dsa-two-pointers', 'dsa-sliding-window', 'dsa-binary-search', 'dsa-basic-recursion', 'dsa-sorting-algorithms', 'dsa-stacks-queues', 'dsa-linked-lists', 'dsa-trees', 'dsa-bst-operations', 'dsa-tree-problems', 'dsa-heaps-priority-queues', 'dsa-graphs-representation-traversal', 'dsa-grid-bfs', 'dsa-graph-problems', 'dsa-topological-patterns', 'dsa-backtracking', 'dsa-dp-1d', 'dsa-dp-2d', 'dsa-dp-state-machines', 'dsa-greedy', 'dsa-intervals', 'dsa-bit-manipulation', 'dsa-matrix-problems', 'dsa-tries', 'dsa-monotonic-stack-queue', 'dsa-math', 'dsa-design-simulation', 'dsa-divide-conquer', 'dsa-randomization-sampling', 'dsa-advanced-dp', 'dsa-union-find', 'dsa-advanced-graph-algorithms', 'dsa-minimum-spanning-tree', 'dsa-graph-structure', 'dsa-segment-fenwick-trees', 'dsa-sparse-table', 'dsa-string-algorithms', 'dsa-design-problems', 'dsa-advanced-backtracking', 'dsa-games-probability-dp', 'dsa-ordered-structures', 'dsa-sweep-line-geometry', 'dsa-interview-strategy']::text[]),
  ('system-design', 'System Design', 744, array['sysdes-interview-mental-model', 'sysdes-client-server-basics', 'sysdes-scaling-vertical-horizontal', 'sysdes-databases-in-design', 'sysdes-caching-fundamentals', 'sysdes-apis-communication', 'sysdes-walkthrough-simple', 'sysdes-load-balancing-depth', 'sysdes-cdns', 'sysdes-message-queues-async', 'sysdes-consistency-models', 'sysdes-replication', 'sysdes-rate-limiting', 'sysdes-availability-design', 'sysdes-storage-systems', 'sysdes-search-systems', 'sysdes-microservices-discovery', 'sysdes-security-basics', 'sysdes-walkthrough-medium', 'sysdes-walkthrough-notifications', 'sysdes-cap-theorem-depth', 'sysdes-transactions-isolation', 'sysdes-storage-engines', 'sysdes-sharding-partitioning', 'sysdes-time-ordering-ids', 'sysdes-distributed-consensus', 'sysdes-batch-stream-processing', 'sysdes-fault-tolerance', 'sysdes-observability-scale', 'sysdes-release-safety', 'sysdes-capacity-estimation', 'sysdes-case-studies', 'sysdes-walkthrough-kv-store', 'sysdes-walkthrough-crawler', 'sysdes-walkthrough-payments', 'sysdes-tradeoff-thinking']::text[]),
  ('git', 'Git', 196, array['git-model', 'git-objects', 'git-areas', 'git-config', 'git-daily', 'git-branch', 'git-remote', 'git-merge', 'git-rebase', 'git-github', 'git-flow', 'git-undo', 'git-tools', 'git-danger', 'git-hygiene', 'git-scale', 'git-interview', 'git-cheat']::text[])
on conflict (id) do update
  set title = excluded.title,
      minutes = excluded.minutes,
      chapters = excluded.chapters,
      updated_at = now();

create or replace function private.cert_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  raw bytea := extensions.gen_random_bytes(10);
  out text := '';
begin
  for i in 0..9 loop
    out := out || substr(letters, (get_byte(raw, i) % 32) + 1, 1);
  end loop;
  return out;
end;
$$;

revoke execute on function private.cert_code() from public, anon, authenticated;

create or replace function private.cert_json(c public.certificates)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', c.code,
    'track', c.track,
    'title', (select t.title from public.cert_tracks t where t.id = c.track),
    'name', c.name,
    'chapters', c.chapters,
    'minutes', c.minutes,
    'issued_at', c.issued_at,
    'revoked', c.revoked_at is not null
  );
$$;

revoke execute on function private.cert_json(public.certificates) from public, anon, authenticated;

create or replace function public.cert_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  done jsonb := coalesce((
    select s.value -> 'chapters' from public.user_state s where s.user_id = me and s.key = 'jsnotes:progress'
  ), '{}'::jsonb);
begin
  return jsonb_build_object(
    'status', 'ok',
    'tracks', coalesce((
      select jsonb_agg(jsonb_build_object(
               'track', t.id,
               'total', cardinality(t.chapters),
               'synced', (select count(*) from unnest(t.chapters) ch where done ? ch)
             ) order by t.id)
        from public.cert_tracks t
    ), '[]'::jsonb),
    'mine', coalesce((
      select jsonb_agg(private.cert_json(c) order by c.issued_at desc)
        from public.certificates c
       where c.user_id = me
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.cert_issue(track text, name text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.network_me();
  t public.cert_tracks%rowtype;
  clean text := regexp_replace(btrim(coalesce(cert_issue.name, '')), '\s+', ' ', 'g');
  done jsonb;
  missing integer;
  existing public.certificates%rowtype;
  new_code text;
begin
  select * into t from public.cert_tracks x where x.id = cert_issue.track;
  if t.id is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  if char_length(clean) < 2 or char_length(clean) > 60 or clean ~ '[<>{}\[\]\\/@#$%^*=+|~`_]' or clean ~* 'https?:' then
    return jsonb_build_object('status', 'bad_name');
  end if;
  select * into existing from public.certificates c where c.user_id = me and c.track = t.id;
  if existing.code is not null then
    if existing.name <> clean and existing.revoked_at is null then
      update public.certificates c set name = clean where c.code = existing.code returning * into existing;
    end if;
    return jsonb_build_object('status', 'issued', 'certificate', private.cert_json(existing));
  end if;
  if (select count(*) from public.certificates c where c.user_id = me and c.issued_at > now() - interval '1 day') >= 10 then
    return jsonb_build_object('status', 'slow');
  end if;
  done := coalesce((
    select s.value -> 'chapters' from public.user_state s where s.user_id = me and s.key = 'jsnotes:progress'
  ), '{}'::jsonb);
  select count(*) into missing from unnest(t.chapters) ch where not (done ? ch);
  if missing > 0 then
    return jsonb_build_object('status', 'incomplete', 'missing', missing, 'total', cardinality(t.chapters));
  end if;
  loop
    new_code := private.cert_code();
    exit when not exists (select 1 from public.certificates c where c.code = new_code);
  end loop;
  insert into public.certificates (code, user_id, track, name, chapters, minutes)
  values (new_code, me, t.id, clean, cardinality(t.chapters), t.minutes)
  returning * into existing;
  return jsonb_build_object('status', 'issued', 'certificate', private.cert_json(existing));
end;
$$;

create or replace function public.cert_get(code text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select jsonb_build_object('status', 'ok', 'certificate', private.cert_json(c))
       from public.certificates c
      where c.code = upper(cert_get.code)),
    jsonb_build_object('status', 'not_found')
  );
$$;

revoke execute on function public.cert_status() from public, anon;
revoke execute on function public.cert_issue(text, text) from public, anon;
revoke execute on function public.cert_get(text) from public;
grant execute on function public.cert_status() to authenticated;
grant execute on function public.cert_issue(text, text) to authenticated;
grant execute on function public.cert_get(text) to anon, authenticated;
