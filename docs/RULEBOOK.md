# Groundwork rule book

The rules every change to Groundwork follows, from the first commit to production. They apply to people and to AI agents alike. When a rule and a habit disagree, the rule wins; when a rule is wrong, change this file in a pull request.

## How we work today

The numbered sections below are the target. Until the GitHub plan allows branch protection, the day-to-day practice is
simpler, and this is it:

- Two developers work on short-lived `feature/`, `fix/`, `chore/`, `refactor/` and `test/` branches cut from `develop`.
- Finished branches are merged into `develop` locally, not through pull requests; the owner pushes `develop` and `main`
  from the owner's Mac, and only the AustinCoders account merges into `main`.
- CI (`.github/workflows/check.yml`) runs on every push to a working branch, to `develop` and to `main`, so every
  change is checked on GitHub even without a pull request. Push the branch and wait for green before merging it.
- Pull requests, required reviews and branch protection (sections 4 and 16) are turned on as soon as the GitHub plan
  allows. Until then, review means reading the branch's diff before the local merge.

## 1. Branches

Two branches live forever. Everything else is short-lived and starts from `develop`.

| Branch           | Holds                                                                                           | Changed by                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `main`           | Exactly what is live on groundwork.austincoders.com. Vercel deploys every commit to production. | Only the AustinCoders account, by merging a reviewed pull request from `develop` or a `hotfix/` branch. |
| `develop`        | Finished work waiting for the next release. Vercel builds a preview for every push.             | Pull requests from short-lived branches.                                                                |
| `feature/<name>` | One new feature.                                                                                | Cut from `develop`, merged into `develop`, then deleted.                                                |
| `fix/<name>`     | One bug fix that can wait for the next release.                                                 | Same as a feature branch.                                                                               |
| `chore/<name>`   | Tooling, dependencies, docs, refactors with no user-facing change.                              | Same as a feature branch.                                                                               |
| `hotfix/<name>`  | An urgent fix for something broken in production.                                               | Cut from `main`, merged into `main`, then merged into `develop` the same day.                           |

- Branch names are lowercase words joined by hyphens: `feature/aptitude-chapters`, `fix/narrator-403`.
- No branch other than `main` and `develop` lives longer than two weeks. Work that has to pause is kept as a tag, `archive/<name>`, not as a branch.
- Nobody pushes directly to `main` or `develop`, and nobody force-pushes either of them.
- Dependabot does not open pull requests. Dependencies are updated by hand about once a month on a `chore/` branch cut from `develop`, checked with `npm run check`, the build and the browser tests.

## 2. Day-to-day workflow

1. `git switch develop && git pull`
2. `git switch -c feature/<name>`
3. Make the change, in small commits.
4. Run `npm run check`, `npm run build` and `npm run test:e2e` locally.
5. Push the branch and open a pull request into `develop`.
6. Merge when CI is green and the review is done; delete the branch locally and on GitHub.

## 3. Commits

- One logical change per commit. A commit that mixes a feature, a refactor and a formatting pass is three commits.
- The subject is imperative and under 72 characters: "Add the aptitude outline", "Fix the narrator fallback". The body says why, when the subject cannot.
- Commits are authored as akshataustin. No co-author trailers.
- Never commit secrets, `.env.local`, build output, `public/wasm/` copies or editor files.
- The pre-commit hook runs eslint, prettier and the spell checker on staged files; the pre-push hook runs the comments check. Do not skip hooks.
- The pre-push hook prunes old Vercel deployments only when asked: `GW_VERCEL_CLEANUP=1 git push` dispatches the `vercel-cleanup` workflow first. Without the variable it skips at once, because the cleanup can delete the `develop` preview and older production deployments.

## 4. Pull requests and review

- Every change reaches `develop` and `main` through a pull request.
- Keep a pull request small: one task, ideally under 400 changed lines of code. Content chapters may be longer.
- The description says what changed, why, how it was checked, and anything the reviewer should look at first. Include screenshots for visual changes in the Paper and Night themes and at phone width.
- A pull request merges only when the `Check` workflow is green and someone other than the author has reviewed it.
- Review reads the diff, runs the preview, and checks: correctness, security (access rules, input handling, secrets), tests for the change, accessibility, and that no unrelated change rode along.
- Pull requests into `develop` are squash-merged; release pull requests into `main` are merged with a merge commit so the release is one visible step.

## 5. Code rules

- TypeScript everywhere, with no `any` unless a library forces it. `npm run typecheck` must pass.
- No comments in source code; `npm run comments` fails them. Names carry the meaning.
- Style with CSS modules and theme tokens (`--ink`, `--sheet`, `--paper`, `--line`, `--c-*`). Never hard-code a colour, and never use white or black directly: every theme and the contrast tests depend on the tokens.
- Every interactive element works with a keyboard, has a visible focus ring and an accessible name. Respect reduced motion.
- Pages stay static where they can. Anything that reads the browser's storage goes through `useSyncExternalStore`, never straight into render.
- New spelling words are appended to the end of `.cspell/project-words.txt`; the file is never re-sorted.
- Read the Next.js guide in `node_modules/next/dist/docs/` before using an API you have not used in this version.

## 6. Content rules

- Every chapter, new or rewritten, follows `docs/content-standard.md`: 3,500 to 5,000 words, every code block run, every number checked for the current year, exercises with at least 6 tests and 3 hints, a self-check, and interview questions with model answers.
- New topics start as outlines in `content/topics.ts` with a notes file of `ready: false` chapters; a chapter opens to readers only when it is written to the standard.
- After content changes, run `npm run claims:sync` so the "How this is built" chapters keep stating true numbers.
- AI-assisted writing is reviewed by someone who did not write it before it merges.

## 7. Tests and CI

- `npm run check` runs typecheck, lint, the comments check, formatting, spelling and the unit tests. `npm run build` and `npm run test:e2e` run the production build and the browser smoke spec.
- GitHub Actions runs all of it, plus `npm audit --omit=dev --audit-level=moderate`, on every pull request and on every push to `main`, `develop` or a `feature/`, `fix/`, `chore/`, `refactor/` or `test/` branch. A red check blocks the merge; fix the cause, never skip or delete the test.
- A bug fix comes with a test that fails without the fix.
- Numbers written into `content/architecture/` are asserted by `tests/claims.test.ts`.

## 8. Database rules (Supabase)

- Every schema change is a new file in `supabase/migrations/`, never an edit in the dashboard and never a change to an applied migration.
- Row-level security is on for every table. Tables with no direct policy are reached only through functions that check `auth.uid()`.
- Every function sets its `search_path`. A `security definer` function checks who is calling before it reads or writes, and is granted only to the roles that need it.
- Migrations are additive: new tables, columns and functions. Removing or renaming something takes two releases: stop using it, then remove it later.
- Each migration is run against a local Postgres first, inside a transaction that rolls back, with tests for the access rules.
- Production migrations are applied **before** the release merge, so the live code never meets a database it does not expect.

**Database tests.** `tests/db/` applies every migration in order to a fresh in-process Postgres (PGlite, no Docker)
with stand-ins for Supabase's `auth`, `storage`, `vault`, `realtime`, `cron` and `net`, and the default grants Supabase
gives `anon`, `authenticated` and `service_role` in `public`. They run inside `npm test`, so `npm run check`, the
pre-push hook and CI run them too; `npx vitest run tests/db` runs only them. `catalog.test.ts` checks every table has
row-level security, that no table grant reaches `anon` or `authenticated` without a policy, that every function sets
`search_path = ''` and that `anon` can execute only a pinned allow-list. The other files act as `anon`, two users and
`service_role` against the real functions. Every new migration comes with tests here: behaviour tests for each new
access rule, and a reviewed change to the pinned lists in `catalog.test.ts` when it grants something new.

## 9. Security and secrets

- Secrets live only in Vercel environment variables, Supabase Vault or edge-function secrets, and GitHub Actions secrets. They are never pasted into chat, issues, commits or screenshots.
- The publishable Supabase key is the only key the browser sees. The service role key never leaves the server side.
- Every account that can change production uses two-step sign-in: GitHub, Vercel, Supabase, Cloudflare, GoDaddy and Resend.
- Sign-in is protected by Cloudflare Turnstile and rate limits; passwords need 10 characters with a small letter, a capital letter and a number.
- `npm audit` is clean before every release. Dependencies are updated on a `chore/` branch like any other change.
- A suspected leak is handled first: rotate the secret, then investigate.

## 10. Environments

| Environment | Branch                      | Where                                      | Data                                                              |
| ----------- | --------------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| Production  | `main`                      | groundwork.austincoders.com                | The production Supabase project                                   |
| Preview     | `develop` and pull requests | Vercel preview URLs, behind Vercel sign-in | The production Supabase project, so test with a test account only |
| Local       | any                         | `npm run dev` on your machine              | Your own `.env.local`                                             |

Never run destructive scripts, seed data or load tests against production.

## 11. Releasing to production

1. Open a pull request from `develop` into `main`, titled with the release date, listing what changes for users.
2. Check the `develop` preview: sign in, the changed pages, and the Paper and Night themes on a phone.
3. Apply any new migrations to production and confirm the Supabase advisors show no new security warnings.
4. Change any production setting the release needs (for example an auth rule) at the same moment as the merge.
5. The AustinCoders account merges the pull request; Vercel deploys `main`.
6. Watch the live site and the Vercel runtime errors for an hour.
7. Tag the release: `git tag vYYYY.MM.DD && git push origin --tags`, and add a line to the changelog page.

## 12. When production breaks

1. Roll back first: Vercel's instant rollback to the last good deployment.
2. Fix on a `hotfix/<name>` branch cut from `main`, through a pull request, with a test for the bug.
3. Merge into `main`, then into `develop` the same day.
4. Write three lines in `docs/handoff.md`: what broke, why, and what stops it happening again.

## 13. Monitoring and backups

- The `site-check` function probes the site every 10 minutes and emails the admins when it fails and when it recovers.
- The weekly encrypted backup (`.github/workflows/db-backup.yml`) keeps 90 days. Restore one into a local database once a quarter to prove it works.
- Errors go to Sentry when its key is set, otherwise to the server log through `/api/client-error`.
- Vercel deployments are pruned daily by `.github/workflows/vercel-cleanup.yml`.

## 14. Access

- The AustinCoders GitHub account owns the repository and is the only account that merges into `main`.
- Give each person the least access their work needs, and remove access the day it is no longer needed.
- Admin rights on the site (`private.admins`) are given only to the owners.

## 15. Working with AI agents

- Agents follow this rule book and `AGENTS.md`. They work on their own branch from `develop`, and commit, push or merge only when an owner asks.
- Agents never type passwords, keys or sign-in codes; the owner enters them.
- At most five or six agents at a time; give each a short brief that points to this file rather than pasting it.
- An agent's work is reviewed like anyone else's, by reading the diff.
- At the end of a big task, update `docs/handoff.md` in five lines or fewer per section.

## 16. GitHub settings that enforce these rules

- Default branch: `develop`, so new pull requests target it.
- Branch protection or rulesets on `main` and `develop`: require a pull request, require the `Check` workflow, block force-pushes and deletion; on `main`, restrict merging to the AustinCoders account.
- Delete head branches automatically after merge; allow squash merges for `develop` and merge commits for `main`.
- Secret scanning and Dependabot alerts on.

On a private repository, branch protection and rulesets need a paid GitHub plan (Pro or Team). Until then, sections 1 to 4 are kept by habit and by the hooks.
