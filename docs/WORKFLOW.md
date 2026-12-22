# How work reaches production

Groundwork keeps two long-lived branches. Everything else is short-lived and starts from `develop`.

| Branch                                         | What it holds                                                                                        | Who changes it                                                                                  |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `main`                                         | Exactly what is live on groundwork.austincoders.com. Vercel deploys every commit here to production. | Only the AustinCoders account, by merging a reviewed pull request from `develop` (or a hotfix). |
| `develop`                                      | Finished work waiting for the next release. Vercel builds a preview for every push.                  | Pull requests from short-lived branches.                                                        |
| `feature/<name>`, `fix/<name>`, `chore/<name>` | One task each.                                                                                       | Cut from an up-to-date `develop`, merged back into `develop`, then deleted.                     |
| `hotfix/<name>`                                | An urgent fix for something broken in production.                                                    | Cut from `main`, merged into `main`, then merged back into `develop` the same day.              |

## Day to day

1. `git switch develop && git pull`, then `git switch -c feature/<name>`.
2. Keep the branch small: one task, ideally under 400 changed lines, merged within a few days.
3. Run `npm run check`, `npm run build` and `npm run test:e2e` before pushing.
4. Open a pull request into `develop`. It merges only when CI is green and someone other than the author has looked at it.
5. Delete the branch locally and on GitHub after it merges.

## Releasing to production

1. Open a pull request from `develop` into `main`, titled with the release date, listing what changes for users.
2. Apply any new Supabase migrations to production **before** merging. Migrations must be additive (new tables, new columns, new functions) so the code already on `main` keeps working with them. Removing or renaming something takes two releases: stop using it first, remove it in a later release.
3. The AustinCoders account merges the pull request. Vercel deploys `main`.
4. Check the live site: sign in, the pages that changed, and the Vercel runtime errors for the next hour.
5. Tag the release: `git tag vYYYY.MM.DD && git push origin --tags`.
6. If something breaks, roll back with Vercel's instant rollback first, then fix forward with a hotfix branch.

## Rules for the repository

- Nobody pushes directly to `main` or `develop`; changes arrive by pull request. Never force-push either branch.
- CI (`.github/workflows/check.yml`) must pass: typecheck, lint, comments, format, spelling, unit tests, build and the e2e smoke spec.
- Commits are authored as akshataustin and describe what changed and why, in the imperative ("Add …", "Fix …").
- Secrets never go in the code or in commits. They live in Vercel environment variables, Supabase Vault or edge-function secrets, and GitHub Actions secrets.
- Unfinished work stays on its branch, or ships switched off behind a flag; `develop` must always be releasable.
- Dependencies are updated on a branch like any other change, with `npm audit` clean before release.
- Every account that can change production (GitHub, Vercel, Supabase, Cloudflare, GoDaddy, Resend) uses two-step sign-in.

## Settings that enforce this on GitHub

Branch protection (or rulesets) on `main` and `develop`: require a pull request, require the `Check` workflow to pass, block force-pushes and deletion, and on `main` allow only the AustinCoders account to merge. On a private repository these settings need a paid GitHub plan (Pro or Team); until then the rules above are kept by habit and by the pre-push hook. The default branch on GitHub is `develop`, so new pull requests target it.

Old work that is not on `develop` is kept as a tag rather than a branch, for example `archive/live-whiteboard`.
