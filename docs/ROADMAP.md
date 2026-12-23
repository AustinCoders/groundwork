# Roadmap

What is left to build, in the order it is worth building, and why. Market figures are cited, with the
weaker ones marked. The exercise and word columns in section 0 were measured on 15 September 2026; the
topic and chapter counts were recounted from `lib/content` on 23 December 2026.

The site is production-ready as it stands: static pages on a CDN, security headers, and CI
(`.github/workflows/check.yml`) that typechecks, lints, checks comments, formatting and spelling, runs the
unit tests, builds the site and runs one Playwright smoke spec. The old browser accessibility suite was
removed, and Lighthouse budgets run only on request (`npm run build && npm run test:perf`). Nothing below
is broken. It is what the site needs in order to grow.

A visual version of this file, with progress bars, is [`roadmap.html`](roadmap.html).

---

## 0. Content — the half the engineering serves

Counted on 23 December 2026: **6 of the 55 topics in `content/topics.ts` have written chapters, plus
Git's 18 standalone sections** — 253 chapters written in all, Git's sections among them, and 783 still
outlines.

| Topic             | Written   | Exercises | Words | Cheat page |
| ----------------- | --------- | --------- | ----- | ---------- |
| JavaScript        | 41        | 99        | 54k   | yes        |
| React             | 57        | 135       | 42k   | yes        |
| DSA               | 48        | 277       | 48k   | **no**     |
| System Design     | 36        | **0**     | 95k   | **no**     |
| Interview book    | 27 rounds | **0**     | 61k   | —          |
| How this is built | 26        | —         | 7k    | —          |
| Git               | 18        | **0**     | —     | yes        |
| The other 48      | outline   | —         | —     | —          |

**One correction.** The last version of this file said the interview book held 405 questions.
Counted one question object at a time, it holds **230** across 27 rounds.

The fourteen outlines — Node 41, TypeScript 29, Next.js 29, Nest.js 26, CSS 25, SQL & Databases 25,
Testing 24, Web Security 24, Cloud & DevOps 24, Kubernetes 24, HTML 22, Docker 22, GraphQL 22,
Redis 21 — were planned before anyone checked which of them readers are actually hired for. Section
0.1 checks; section 0.2 turns the answer into an order.

The site now covers software development in general rather than JavaScript alone, so the topic list is
grouped into eight categories: Languages, Web, Backend and APIs, Data, Computer science, DevOps and
cloud, Engineering practice, and AI. Eleven topics were added as coming-soon outlines with no
chapter plan yet: Python, Java, C++, Rust, Ruby, Go, MongoDB, DBMS, Computer Networks, Operating
Systems, and Claude and AI tools. Each has a cover that says it is being planned; what each one
contains is a separate spec still to be written.

There is still no engineering blocker on any of it. Adding a chapter means adding a file under
`content/<topic>/`; routes, search index, sitemap, reading time and progress all follow from there.

### 0.1 What the job market is asking for — September 2026

Twelve findings. Primary sources (GitHub, Stack Overflow, State of JS, Naukri, framework release
notes) carry the weight. Figures from vendor blogs and job-board write-ups are marked
**directional** — reliable for which way things are moving, not for the exact number.

**1. TypeScript is the default, not the upgrade.** TypeScript became the most-used language on GitHub
by monthly contributors in August 2025, passing Python and JavaScript — 2.6 million contributors, up
66% in a year ([Octoverse 2025][octoverse]). Frontend hiring guides report candidates without
TypeScript being screened out earlier than a year ago.
_For Groundwork:_ the largest gap on the shelf. Every written JavaScript, React and Node-adjacent
chapter assumes TypeScript; the topic behind that assumption is an outline.

**2. React is settled; Next.js is where the questions are.** React is used by 83.6% of State of JS
2025 respondents ([State of JS][stateofjs]). Next.js is used by 59% of them, leads meta-frameworks,
and is losing satisfaction at the same time ([InfoQ][infoq]). Next.js 16 made caching opt-in with
`use cache` and Cache Components ([Next.js 16][next16]). React Compiler 1.0 shipped in October 2025
and is on by default in new Next.js and Vite apps. Server Component security advisories landed in
December 2025.
_For Groundwork:_ Next.js is P0 and must be written against 16 — anything about App Router caching
written before it is now wrong by default. React needs three new sections: the Compiler, the RSC
security advisories, and Actions in depth.

**3. Node and Postgres are the backend half of nearly every job description.** Node.js is the most-used
web technology in the 2025 Stack Overflow survey at 49.1%, ahead of React. PostgreSQL has been the
most admired and most wanted database three years running ([Stack Overflow 2025][so-tech]). Redis
shows up wherever caching, rate limits or queues do; Prisma and Drizzle are the two ORM names in
2026 writing ([directional][drizzle]).
_For Groundwork:_ Node.js is P0. SQL & Databases is P1, written Postgres-first with a real ORM and
migrations rather than as a survey of every database. Redis shrinks to what a product engineer uses.

**4. AI engineering is now a web-developer skill.** Naukri recorded AI/ML hiring in India up 33% year
on year in July 2026 while overall IT hiring stayed modest ([JobSpeak July][naukri-jul]). 84% of
developers use or plan to use AI tools, 51% of professionals daily ([Stack Overflow 2025][so-ai]).
Every major agent framework now ships a first-class TypeScript path — the Vercel AI SDK, Mastra (1.0
in January 2026), LangGraph.js — and MCP has become the interoperability standard
([directional][arcade]).
_For Groundwork:_ the one important topic not on the shelf at all, and the fastest-growing line in
the Indian data. A new topic, **AI engineering for JavaScript developers**, is P0.

**5. Interviews now include an AI round, and a code-reading one.** Meta replaced one of its two onsite
coding rounds with an AI-enabled one from October 2025: sixty minutes in a multi-file codebase — fix a
bug, implement, optimise — with a model in a side panel ([Hello Interview][meta]). Google is piloting
a code-comprehension round with Gemini available and grades "AI fluency": prompting, validating
output, debugging it ([Exponent][google]).
_For Groundwork:_ the interview book has no round for either. Add them, and add a practice format built
on reading and fixing an existing project rather than writing from a blank file.

**6. DSA still gates FAANG, but it is not the whole loop.** A review of 74 recent loops found at least
two dedicated coding rounds at every FAANG company, while Stripe, OpenAI and Anthropic leaned towards
multi-part implementation and debugging ([LeetCode discuss][leetcode]). India's product companies
keep the machine-coding round — Flipkart's frontend version is a two-hour build in plain HTML, CSS and
JavaScript ([Flipkart SDE2][flipkart]).
_For Groundwork:_ the 277 DSA exercises stay worth it. Missing is practice for the other formats — a
machine-coding exercise type and multi-part implementation problems.

**7. Frontend system design is its own round now.** Guides describe the 2026 frontend loop the same way:
recruiter screen, technical screen, coding, a frontend system design round, behavioural
([Front End Interview Handbook][fe-handbook]). The prompts repeat — feed with infinite scroll,
autocomplete, chat, collaborative editor, email client. AI-product design prompts — a chatbot, a RAG
document assistant, a coding agent — are standard for AI-adjacent roles ([GenAI guide][genai-sd]).
_For Groundwork:_ System Design is 61k words of backend design with no frontend track, no GenAI track,
no cheat page and no exercises. Add both tracks, about eight frontend and four GenAI walkthroughs,
with a prompt-and-rubric exercise format.

**8. Docker is expected; Kubernetes mostly is not.** Docker usage jumped 17 points to 71% in the 2025
Stack Overflow survey, the largest move of any tool ([press release][so-press]). Writing on
JavaScript roles puts Docker and CI/CD among required skills at the senior band and treats Kubernetes
as needed only where the job names it ([directional][docker-js]).
_For Groundwork:_ Docker with CI/CD (GitHub Actions) is P1. Kubernetes drops to P3 and shrinks from 24
planned chapters to about eight.

**9. Playwright won end-to-end testing.** Playwright is described as the default for new projects in
2026, with roughly half of surveyed QA professionals on it against Cypress at around 14%
([directional][bugbug]).
_For Groundwork:_ Testing is P1, Playwright-first for end-to-end and Vitest for units. This repository
runs both in CI, which makes it the worked example.

**10. OWASP rewrote its Top 10, and accessibility became law.** The OWASP Top 10:2025 adds Software
Supply Chain Failures and Mishandling of Exceptional Conditions, moves Security Misconfiguration to
second, and folds SSRF into Broken Access Control ([GitLab][owasp]). The European Accessibility Act
has been enforceable since 28 June 2025 against WCAG 2.1 AA ([Chromatic][eaa]), and senior frontend
interviews ask for an accessible combobox.
_For Groundwork:_ Web Security should be structured on the 2025 list. HTML is worth writing mainly for
its accessibility half, and accessibility should be a required section in every frontend system
design walkthrough.

**11. GraphQL plateaued.** GraphQL is reported settled at around a quarter of enterprise applications
after its 2021–22 peak, with REST near-universal and tRPC appearing in TypeScript-and-Next.js
listings ([directional][api-layers]).
_For Groundwork:_ do not write 22 GraphQL chapters. Fold it into one API-design unit inside Node —
REST, GraphQL, tRPC, and when each wins — of about six chapters.

**12. Juniors are hired on judgement, not boilerplate.** US write-ups put entry-level hiring down about
two-thirds since 2022 ([directional][dice]). India's data points the other way: Naukri recorded
fresher (0–3 years) hiring up 15–17% year on year through 2026 ([JobSpeak June][naukri-jun]). Both
agree on what gets screened for — reading unfamiliar code, reviewing AI output, debugging.
_For Groundwork:_ the audience this site is written for is in the better half of that split. The
practice should match the screen: debugging and code-review exercises, not only write-from-scratch.

### 0.2 What to write next

Priority is market signal against what already exists here. "Planned" is the current outline;
"proposed" is where the research says the outline is the wrong size.

| P   | Topic                            | Size               | Why                                                                      |
| --- | -------------------------------- | ------------------ | ------------------------------------------------------------------------ |
| P0  | TypeScript                       | 29 planned         | #1 on GitHub; screened for early; assumed by every written topic         |
| P0  | Next.js                          | 29 planned         | The meta-framework JDs name; write against 16                            |
| P0  | Node.js                          | 41 planned         | Most-used web technology; absorbs the API-design unit                    |
| P0  | AI engineering for JS devs (new) | ~16 proposed       | LLM calls, streaming UI, tools, structured output, RAG, evals, MCP, cost |
| P1  | SQL & Databases                  | 25 planned         | Postgres-first, with an ORM and migrations                               |
| P1  | Testing                          | 24 planned         | Playwright and Vitest, this repo's CI as the example                     |
| P1  | Docker + CI/CD                   | 22 + part of 24    | Merge with the CI half of Cloud & DevOps                                 |
| P1  | System Design: frontend + GenAI  | ~12 proposed       | Two missing tracks inside a written topic                                |
| P1  | System Design: design drills     | 6 built, 3 to come | Built for the 6 written walkthroughs; each new walkthrough needs one     |
| P1  | Interview book: new rounds       | 3 rounds           | AI-assisted coding, code comprehension, frontend system design           |
| P2  | Nest.js                          | 26 planned         | Strong in Indian listings; after Node                                    |
| P2  | Web Security                     | 24 planned         | Restructure on OWASP Top 10:2025                                         |
| P2  | HTML & accessibility             | 22 planned         | Accessibility-led since the EAA                                          |
| P2  | CSS                              | 25 planned         | Layout, container queries, Tailwind as used                              |
| P2  | Redis                            | 21 → ~12           | Caching, rate limits, queues, sessions                                   |
| P3  | Kubernetes                       | 24 → ~8            | Read a manifest, work with a platform team                               |
| P3  | GraphQL                          | 22 → ~6, into Node | Folded into the API-design unit                                          |

P0 comes to about 115 chapters. At the length the JavaScript track settled on — around 1,350 words a
chapter — that is roughly the size of everything written on the site today. It is a quarter of work,
not a sprint, which is the reason to write the chapter template (section 0.4) before starting.

### 0.3 The gaps inside what is already written

**JavaScript is closed.** It has been audited three times and every verified finding fixed each time:
41 chapters, 99 exercises, a Build-it-yourself chapter, a Strings, numbers & Math chapter, and 20
output-prediction drills in the interview bank. Each audit over-counted — the first listed 28 gaps
and had 3 — so the rule stands: check an audit's claims against the content before writing anything.

**React: down to a handful open.** i18n, state machines and feature flags — once named but not
taught — are now written, and a component sandbox (an in-browser JSX bundler, tested through a real
DOM) added 92 hands-on component exercises across 42 of the 57 chapters. What remains from the
market: the React Compiler, the December 2025 Server Components security advisories, and Actions in
depth are new; streaming SSR, file upload, micro-frontends and React Native each still deserve a
section. Separately, 9 of 57 chapters still open into no exercise — mostly the ones that fit a
different format instead (fiber and effect timing have step-through visualisers; server components
and rendering strategies are server-only; the interview bank, cheat sheet and judgement-practice
chapters are reference, not practice).

**System Design: the largest gap inside a written topic.** No frontend track, no GenAI track, no cheat
page, zero exercises across 61k words. The exercise format is a prompt and a rubric, not a test
runner. The two "(surface)" chapters still have no code blocks, where a minimal Raft state machine
would earn its place.

**Interview book: two separate problems.** Five rounds — TypeScript, Next.js, Node/Nest,
Databases/Redis, AWS/Docker/CI-CD — have no written topic behind them; the P0 and P1 list closes most
of that. And the book has no round for AI-assisted coding, code comprehension or frontend system
design.

**DSA and Git.** DSA's 15 listed gaps are still unchecked, and it has no cheat page. Git's 8 listed
gaps are unchecked and it has no exercises.

### 0.4 The patterns that repeat across every topic

| Every topic should have  | Has it                 |
| ------------------------ | ---------------------- |
| Runnable exercises       | JavaScript, DSA, React |
| A cheat page             | JavaScript, Git, React |
| An inline interview bank | Git, JavaScript, React |
| A guided project         | JavaScript, React      |

Git's shape — model, internals, commands, workflow, danger zone, interview bank, cheat sheet — is the
template. With 115 P0 chapters ahead, write it down once and build every new topic against it from
the first chapter, rather than retrofitting pieces afterwards the way JavaScript and React were.

**New from the research: practice formats.** Every exercise on the site is "write a function from a
blank file until the tests pass". The loops above also test **machine coding** (build a small UI to a
spec), **code comprehension** (read and fix an existing multi-file project), and **design** (a prompt
answered against a rubric). The sandbox already runs multi-file code; the missing piece is the
exercise shape.

The rest, briefly: per-chapter recall cards for the spaced-repetition review page — the evidence for
combining spaced repetition with active recall keeps holding up ([2025 study][recall]); a placement
test; a prerequisite map; references on advanced chapters; and last-updated stamps, which matter more
now that Next.js 16 changed a default that most existing writing still describes the old way.

---

## Quick wins from the December 2026 product review (status 2026-12-22)

Built on `develop`, not yet released. Release steps are in `docs/handoff.md`.

| Item                                    | Status                                                                                                                                                                     |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Today page for signed-in readers        | Done: `/today` with waiting work, today's plan, the next 14 days and the tools                                                                                             |
| Grouped menu and one search box         | Done: menu groups (Learn, Practice, Interview, Community, You) and Ctrl+K search over chapters, problems, company and interview questions, plus Q&A                        |
| Chat: code, photos, replies, mentions   | Done: needs migration `20261222100000_chat_upgrade` and the `chat-image-cleanup` function on release                                                                       |
| System Design and Git quizzes and cards | Done: 44 questions each, also flashcard decks                                                                                                                              |
| Faster phone home page                  | Done: welcome card after the first scroll on phones, menu drawer split into its own chunk                                                                                  |
| Certificates                            | Done: `/certificates` and `/certificate/<code>`; needs migration `20261222200000_certificates`. Track chapter lists live in `cert_tracks`; re-seed them when a track grows |
| Git sandbox                             | Done: a terminal and commit graph on a simulated repository (`lib/play/git/`), 10 scenarios, embedded as `data-play="git-…"` in the Rebase and Undoing anything chapters   |
| Certificate table grants                | Open: revoke the default `anon` and `authenticated` grants on `cert_tracks` and `certificates` in a new migration; see `tests/db/`                                         |
| React quiz answer lengths               | Open: in 37 of 42 React questions the right answer is the longest choice; rebalance like the new banks                                                                     |

---

## Bucket list

Ideas kept for later, not planned yet. Each one needs an owner decision before work starts.

| Item                      | Why it waits                                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| AI helper (first big bet) | Parked on 2026-12-22 so content and interactivity come first. Needs a provider, a key and a daily budget decided by the owner |

---

## P0 from the November 2026 benchmark (status 2026-11-22)

| Item                                         | Status                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Optional login and cross-device sync         | Built on `feature/p0-accounts-sync`; owner setup in `docs/accounts.md`                                                                                                                                                                                                                                                               |
| README "Handwritten" claim                   | Fixed                                                                                                                                                                                                                                                                                                                                |
| `feature/chapter-sources`                    | Merged to `main`                                                                                                                                                                                                                                                                                                                     |
| CI running `npm run check`                   | `.github/workflows/check.yml`: check, `npm audit`, build and the e2e smoke spec on pull requests and on pushes to `main`, `develop` and every working branch                                                                                                                                                                         |
| React: 15 interview chapters to the standard | Done on `feature/p0-accounts-sync`: all 15 at 3,500 to 4,100 words by the chapter-standards count, each with a traced table, pitfalls, an interview block and a before-you-move-on list, and every behaviour quoted run against React 19.3.1 in jsdom first. Every exercise on these chapters has three hints and at least six tests |
| JS and React 5-question self-checks          | Not started. Reuse the System Design practice-card path (`lib/designPool.ts`, no saved state) rather than the DSA check, which routes through placement                                                                                                                                                                              |
| Dependabot dev-tooling PR                    | Closed: Dependabot version updates were turned off on 2026-12-22 and its config removed. Dependencies are updated by hand on a `chore/` branch; keep `typescript` below 7, which ships without the JavaScript compiler API the playground imports in the browser                                                                     |

---

## 1. Progress that survives the browser

**Built on `feature/p0-accounts-sync` (2026-11-22).** Optional accounts on Supabase (project `groundwork`,
`ap-south-1`), called from the browser so pages stay static. One `user_state` row per synced
`localStorage` key, merged per key type (union for progress and lists, newer side for drafts and
settings), migrated from local data at first sign-in, and gated views for `/progress`, `/review`, the
mock readiness board and the saved-boards list. Setup and what is still to do by hand (SMTP, Google
and GitHub apps, Vercel variables) are in `docs/accounts.md`.

Still open:

- Custom SMTP and the two OAuth apps (owner, in dashboards).
- CAPTCHA (Turnstile) on sign-up before heavy traffic; needs a CSP change.
- Deletions do not travel between devices (union merge); a tombstone per chapter would fix it.
- The paywall: `profiles.plan` exists and only the service role can write it; a payment webhook is next.

---

## 2. Content pipeline

Chapters are TypeScript files compiled into the bundle, and bodies are HTML strings with no schema. An
editing mistake is caught only by the integrity tests in `tests/content.test.ts`.

With roughly 115 P0 chapters to write, this matters more than it did.

**Options, cheapest first**

1. **A schema.** Zod over the chapter shape, so a malformed chapter fails the build with a useful
   message. Half a day; catches the most common mistake.
2. **MDX files on disk.** One file per chapter, real markdown, components for the callout boxes.
3. **A CMS with ISR.** Publishing stops being a deploy. More moving parts and a monthly bill.

Whichever way this goes, search, sitemap, reading time and progress all read from `lib/content.ts` —
that is the interface to keep stable.

---

## 3. Search that scales

Search fetches a per-topic JSON index on the first keystroke and greps it.

**Trimmed — shipped.** Four indexes had grown past 100 KB gzip. HTML tags were already being stripped;
what made them large was demo `<script>` source indexed as if it were prose, raw HTML entities, and
every word repeated as often as the chapter used it. `components/reader/searchIndex.ts` now indexes
only reader-visible text, decodes entities, and keeps each distinct word once — dropping any word that
already appears inside a longer kept word. Measured on the build:

| Index            | Raw before → after | gzip before → after |
| ---------------- | ------------------ | ------------------- |
| `/notes` (JS)    | 457 → 172 KB       | 148 → **70 KB**     |
| `/system-design` | 394 → 166 KB       | 146 → **69 KB**     |
| `/interview`     | 378 → 152 KB       | 135 → **65 KB**     |
| `/dsa`           | 339 → 130 KB       | 115 → **54 KB**     |
| `/react`         | 293 → 145 KB       | 99 → **57 KB**      |

Search matches exactly the same chapters as before, and `tests/search-index.test.ts` proves it for
every chapter on the site: every kept word is an original word, and every original word is still
findable. The one visible change is the sidebar: it marks which chapters matched instead of showing
how many times, because per-word counts were most of what the trim removed. The same test fails the
build if any topic's index passes 85 KB gzip — raised from 75 on 2026-09-24, after the dry-run-table
and checklist pass across every chapter pushed JS to 76 KB and React and System Design to 74-76 KB on
real content growth, not bloat.

**Next, when it is needed:** the budget test is the trigger. When a topic crosses it, the options are
a precomputed inverted index sharded per topic, or a hosted service (Algolia, Typesense, Meilisearch).

---

## 4. The interview book as a product

27 rounds and 230 questions, with three market-driven rounds to add, is the most obvious thing on the
site to charge for. It needs, in order: accounts (section 1), payments (Stripe, or Razorpay if buyers
are mostly Indian), a gate with free rounds as the sample, and the existing all-rights-reserved
licence on `content/`. Do not start here; everything in this section sits on accounts.

---

## 5. Knowing what readers actually do

Vercel Analytics gives pageviews. The questions that would change the writing — which chapter people
leave from, which exercise is opened and abandoned, whether anyone uses the narrator — need a small
event schema sent to PostHog or Plausible: `chapter_read`, `exercise_run`, `exercise_solved`,
`narration_started`, `search_no_results`.

`search_no_results` is the most valuable: it is a list of chapters that should exist, and it is a
check on section 0.2's priorities from the readers' side rather than the job market's.

---

## 6. Deploy size — now a limit

The Hobby plan's deployment storage reached **11.21 GB of 10 GB**. A weekly GitHub Action
(`.github/workflows/vercel-cleanup.yml`) now deletes all but the live deployment, the five most
recent production and preview deployments, and anything under a day old; the first run took the
count from 121 to 15.

That fixes the total. It does not fix the size of each deployment: `public/wasm/` is still 18 MB —
Pyodide 15 MB, sql.js 1.5 MB, TypeScript's lib files 1.2 MB — copied by
`scripts/copy-wasm-assets.mjs` into every deploy, and loaded only when a reader picks Python or SQL in
the playground.

**Do this now rather than later:** serve Pyodide from its CDN and drop it from the copy step. The
tradeoff is a third-party origin in the CSP and a dependency on their uptime for the Python runner.

---

## 7. Smaller things worth doing

**Three pages still render nothing for a crawler.** Measured on the current build: `/git` emits 42
characters of visible text, `/review` 38 and `/progress` 23. `/problems` emits over 20,000. The Git
guide is still invisible to search engines. The fix is the shape `/architecture` already uses:
server-render the body, keep only the interactive shell as a client component.

**Error service.** Client errors still post to `/api/client-error` and land in the function log: no
grouping, no alerting, and the log expires. `components/ErrorReporter.tsx` is the seam; no error
service is installed. Sentry needs `connect-src` in the CSP and a tunnel route if ad blockers matter.

**Offline reading.** `app/manifest.ts` exists; the service worker does not. The App Router serves RSC
payloads as well as HTML, so caching has to cover both, and the playground's wasm should never be
precached by default.

**Rate limiting.** The edge rule's action and threshold live in the Vercel dashboard and are
deliberately not written in this public repository. Check Firewall → Overview there. Keep
`lib/rateLimit.ts`; the two fail in different ways.

**`Kalam 300`.** `lib/fonts.ts` still loads Kalam at weights 300, 400 and 700. The 300 weight serves a
handful of elements and costs its own font file.

---

## 8. What to do next, and roughly how long

Estimates are focused working days for one person who knows this codebase. The content order is
section 0.2; this is the engineering that should run alongside it.

| #   | Item                  | Effort        | Why here                                               |
| --- | --------------------- | ------------- | ------------------------------------------------------ |
| 1   | Wasm off every deploy | **0.5–1 day** | Deployment storage is already over the plan limit      |
| 2   | Chapter schema        | **0.5 day**   | Before 115 new chapters, not after                     |
| 3   | Server-render `/git`  | **0.5–1 day** | One of the best pages on the site, invisible to search |
| 4   | Error service         | **0.5–1 day** | Wanted before there are accounts to break              |
| 5   | New exercise formats  | **2–3 days**  | Machine coding, code comprehension, design rubrics     |
| 6   | Offline reading       | **2–3 days**  | Content is static; mostly a caching problem            |
| 7   | Accounts and sync     | **Built**     | `feature/p0-accounts-sync`; see section 1              |

**Total: roughly 11 to 17.5 focused days.** The first four come to about two and a half days together
and none depends on another. The search index trim that led this list has shipped (section 3).

**New exercise formats** is the item the research added. The sandbox already runs multi-file code;
the work is an exercise shape for "here is a small project with a bug", "build this UI to a spec, then
compare against a reference", and "answer this design prompt, then check it against a rubric" — the
last one needs no test runner at all.

**Accounts still go last** because they are the only item that adds ongoing work rather than removing
it: a database to keep alive, auth email deliverability, and an account-deletion path. Decide you want
those before starting.

---

## Left over from the topic redesign

- `app/error.tsx` has no automated test; a throwing test route is needed (checked by hand on 2026-10-05).
- The route-groups diagram in `content/architecture/arch-routes.ts` has a gap where `/soon` was.
- Build-output figures in `arch-performance.ts` and `arch-health.ts` ("1,742 prerendered routes", "1,762 outputs", "1,746 static pages") disagree with each other and were not recomputed from a build.
- The cover `ChapterCard` ignores `ready`, and `PartSection` totals mix written and outline chapters (TP-2).
- No test for the cover's interview-book footer link (TP-2).
- The Chapters-sheet accessibility state across the nine themes is unverified (TP-3).
- No layout-shift check for the loading skeleton (TP-4).
- The Chapters sheet has no keyboard test since the old browser suite was cut; it was only ever checked on a Git chapter, not on a How-this-is-built chapter (TP-8).

## Open work carried over from the retired planning tickets

These were the open entries in the BMad planning folder before it was removed. The full ticket text, specs and audits are in git history: `git show 2da0b19:_bmad-output/<path>` (list them with `git ls-tree -r --name-only 2da0b19 _bmad-output`).

**DSA: the Play it engine**

- Layout views for the player: grid, graph, tree and forest, each state labelled in text.
- List views: linked list, call stack, hash buckets, chips and bars.
- Port the array and grid demos (two pointers, sliding window, next greater, LCS) to tested tracers and remove their inline scripts.
- Port the heap, graph (BFS and DFS) and union-find demos to tracers.
- Presets, a "Try your own input" control with parser limits, and a table view of every frame's variables.
- Puzzles built from a tracer's frames: order the steps and pick the next step.
- Per-language code in the player (JavaScript, Python, Java and C++) with the highlight following the frame.

**DSA: chapter checks and placement**

- Show check states (checked, not checked, read before checks, tested out) in text on the rail, the cover and the path.
- Generated trace questions from tracer frames, and a predict-the-next-step mode in the player.
- A placement flow: three doors on `/dsa`, a static `/dsa/placement` route with no timer and at most 18 questions, a plan, and Re-check.
- An end-of-chapter popup that asks "Mark this chapter done?" once.
- A complexity round of two questions at the end of a chapter.
- Badges: First check passed and A level checked.

**DSA: understanding aids and the release**

- `/review` asks two check questions of a due DSA chapter.
- A which-pattern drill at `/dsa/patterns`.
- Cheat-sheet pages at `/dsa/cheat-sheet/<pattern>` and an index.
- A shaky list on `/review` made of questions missed in checks, the complexity round and review.
- A revision list on `/dsa` by interview style and by pattern.
- Release gate: a completeness test, the nine themes and a phone walk; then merge and a production check.

**Refactor sweeps**, one at the end of each DSA group (foundations, play engine, checks, beginner, intermediate, advanced, aids): one voice, one box style, cross-links, and a Python, Java and C++ translation for every chapter code block and tracer that still lacks one.

**Groundwork**

- Turn on error reporting (set `NEXT_PUBLIC_SENTRY_DSN` for Production on Vercel) and submit the sitemap in Search Console and Bing.

## Sources

Primary: [GitHub Octoverse 2025][octoverse] · [Stack Overflow Developer Survey 2025][so] ·
[State of JavaScript 2025][stateofjs] · [Next.js 16][next16] · [Naukri JobSpeak, June 2026][naukri-jun]

Secondary and directional: [Naukri JobSpeak July 2026 summary][naukri-jul] · [InfoQ on State of JS][infoq] ·
[Meta's AI-enabled coding interview][meta] · [Google's AI-assisted coding interview][google] ·
[Where LeetCode still matters][leetcode] · [Front End Interview Handbook][fe-handbook] ·
[GenAI system design interview][genai-sd] · [TypeScript agent frameworks][arcade] ·
[Drizzle vs Prisma][drizzle] · [Docker for JavaScript developers][docker-js] ·
[Cypress vs Playwright][bugbug] · [OWASP Top 10:2025][owasp] · [European Accessibility Act][eaa] ·
[API layers in 2026][api-layers] · [The new junior developer][dice] · [Flipkart frontend SDE2][flipkart] ·
[Spaced repetition and active recall][recall]

[octoverse]: https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/
[so]: https://survey.stackoverflow.co/2025/
[so-tech]: https://survey.stackoverflow.co/2025/technology
[so-ai]: https://survey.stackoverflow.co/2025/ai
[so-press]: https://stackoverflow.co/company/press/archive/stack-overflow-2025-developer-survey/
[stateofjs]: https://2025.stateofjs.com/en-US/libraries/front-end-frameworks/
[infoq]: https://www.infoq.com/news/2026/03/state-of-js-survey-2025
[next16]: https://nextjs.org/blog/next-16
[naukri-jun]: https://www.naukri.com/blog/naukri-jobspeak-white-collar-hiring-grows-6-in-june-2026-ai-ml-and-fresher-hiring-lead-the-charge/
[naukri-jul]: https://www.ownyourcareer.in/blog/naukri-jobspeak-july-2026-it-hiring-ai-jobs-rebound
[meta]: https://www.hellointerview.com/blog/meta-ai-enabled-coding
[google]: https://www.tryexponent.com/blog/google-ai-coding-interview
[leetcode]: https://leetcode.com/discuss/post/8446005/
[fe-handbook]: https://www.frontendinterviewhandbook.com/front-end-system-design
[genai-sd]: https://www.systemdesignhandbook.com/guides/generative-ai-system-design-interview/
[arcade]: https://www.arcade.dev/blog/typescript-ai-agent-frameworks/
[drizzle]: https://www.hirenodejs.com/blog/drizzle-vs-prisma-nodejs-2026
[docker-js]: https://jsgurujobs.com/blog/docker-for-javascript-developers-in-2026-and-the-infrastructure-skill-missing-from-your-resume-that-s-costing-you-the-senior-role
[bugbug]: https://bugbug.io/blog/test-automation-tools/cypress-vs-playwright/
[owasp]: https://about.gitlab.com/blog/2025-owasp-top-10-whats-changed-and-why-it-matters/
[eaa]: https://www.chromatic.com/blog/developers-guide-to-european-accessibility-act-2025/
[api-layers]: https://pockit.tools/blog/rest-graphql-trpc-grpc-api-comparison-2026/
[dice]: https://www.dice.com/career-advice/the-new-junior-developer-harder-to-land-harder-to-replace
[flipkart]: https://roundz.substack.com/p/flipkart-interview-experience-frontend-engineer-sde2
[recall]: https://www.sciencedirect.com/science/article/abs/pii/S187712972500231X

## Company questions: Phase 2 and Phase 3 (both shipped on branches)

Phase 1 shipped the structure: `/company-questions` hub, a page per company (22, including ten Indian startups) with
its interview process as a timeline of rounds, design and coding answers, problems linked to the playground, and
"Asked at" on problem pages. Decisions made with the owner: the Interview book stays (it teaches, the company section
reports; they link both ways and share data, never copy); the mock interview gets no company option; every claim carries
an evidence label, because companies do not publish questions.

**Phase 2 shipped (branch `feature/company-pages-phase2`):**

- 26 machine coding and LLD answers (`/company-questions/lld/<id>`): class map and sequence diagrams, runnable
  deterministic JavaScript with 6 to 10 checks, extend-it follow-ups. Data: `lld-batch1-5.ts`, `lld-diagrams1-5.ts`.
- Five CS and SQL sets (`/company-questions/cs/<os|dbms|networks|sql|oop>`), 93 questions with short model answers,
  company tags and sources. The SQL set carries a schema, queries and results verified on sqlite3. Data: `cs-*.ts`.
- People rounds on all 22 company pages: values, probed themes, questions with what is checked and how to frame it,
  Interview-book links, offer conversation notes, gaps. All 16 Amazon Leadership Principles. Data: `people-a/b/c.ts`.
- "What can be asked" model answers for every item of every round type (`rounds-model.ts`), shown in the round explorer
  and on company pages.
- Fourteen coding answers for thin companies (CRED 4, Zerodha 4, plus Zomato, Myntra, PhonePe, Flipkart, Swiggy,
  Razorpay), with seven new playground exercises. Zerodha is guide level only: no candidate reports are readable.
- Pipeline as before: research agent, writer, independent reviewer (code re-run and fuzzed, claims and sources
  re-checked). Reviewers changed most output; LLD alone had about 50 real bugs fixed.

**Still open from Phase 2:**

- The `/os`, `/dbms`, `/networks` and `/databases` topics have no written chapters, so the sets link to topic roots only.
  Add deep links once chapters exist.
- SQL set leaves out four topics that have no single query (DDL, keys, injection, query tuning); the DBMS set covers them.
- Senior (SDE-3 and above) CS and behavioural evidence is thin; Google, Meta, Netflix and Zerodha have almost no CS reports.
- Naukri Code 360, LeetCode Discuss and Medium pages are bot-walled; they were read in a browser by reviewers and
  `npm run sources` lists them as "needs a manual look".

**Phase 3: whiteboard (shipped on branch `feature/company-whiteboard`).**

- Every design (38) and LLD (26) answer has an "Open on the whiteboard" button under its diagrams, and coding answers
  have one under the dry-run table. It opens `/whiteboard?from=<design|lld|coding>/<id>`, which fetches
  `/company-boards/<kind>/<id>` (a static route handler, `app/company-boards/`) and saves the result as a new board, so
  `content/` never reaches the client bundle and the user's own boards are untouched.
- `lib/whiteboard/diagramBoard.ts` converts the flow and sequence diagrams: it reuses `layoutFlow` for node cells and
  edge routes (scaled 1.25 by 1.4), maps node kinds to shapes (store and cache to cylinders, queue to a parallelogram,
  external to a cloud, decision to a hexagon), keeps arrows attached to their nodes, and places each arrow label
  where it hits neither a node nor another label (`El.labelAt`, a new optional fraction along the arrow).
  All diagrams of an answer stack on one board.
- Walkthrough mode (`lib/whiteboard/walk.ts`, `WalkBar.tsx`): one step per numbered edge or sequence message, with its
  caption, the new arrow highlighted, and the camera following. A flow without numbered edges is one step with its
  caption. Arrow keys step, Escape or "Show everything" leaves. The board is read-only while walking; the walk itself is
  not saved, only the board.
- `lib/whiteboard/traceBoard.ts` draws coding dry runs, one strip per table row, with pointers: array and string
  traces with left, right, slow, fast, i, centre or window pointers, search-space traces (low, mid, high over a range),
  one linked-list trace, and four tree traces with the visited node marked. The structure comes from the first test
  case that agrees with the trace (value and character columns are checked against it); a trace that does not fit
  is skipped, so no wrong picture is drawn. 15 of the 66 coding answers qualify (list in
  `tests/company-trace-boards.test.ts`); the other 51 (hash maps, stacks, heaps, graphs, DP tables, intervals, design
  classes) have no button.
- Tests: `tests/company-boards.test.ts` converts all 64 answers and checks no shape or label overlaps, no dangling or
  crossing arrows, unique ids, load round trip and a well-formed walk; `tests/company-trace-boards.test.ts` does the
  same for the 15 traces and pins their arrays and trees.
- Still open: the walk is not saved with the board (reopening the board shows it all); graph, DP-table, interval, stack
  and hash-map traces; tree traces where the tree is built or annotated (distribute coins, lock tree, in and post
  order); text on phones is small at the zoom a whole step needs, pinch to read more.

**Also open:** a yearly refresh of the evidence labels. Done since: every theme (nine) was checked on the hub, company,
design, machine coding, coding and CS pages (text contrast at least 4.5 on all of them, heroes and diagrams looked
right), and coding and machine coding answers now run in place (`RunPanel`: runs the shipped code against its test
cases in the existing sandboxed worker, plus a "try your own input" box).
