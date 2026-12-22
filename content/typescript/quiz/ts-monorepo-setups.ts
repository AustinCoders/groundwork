import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsmono-why-shared-package",
      chapter: "ts-monorepo-setups",
      level: "advanced",
      skill: "concept",
      section: "why-one-repository-holds-several-packages",
      kind: "single",
      prompt:
        "<p>A React app and a Node API live in two repositories, and each has its own copy of a <code>User</code> type. The API team renames <code>fullName</code> to <code>name</code>. Both projects still compile, and the app shows blank names. What does moving both into one monorepo, with <code>User</code> in a shared package that both import, change?</p>",
      choices: [
        {
          id: "a",
          text: "The API now validates its responses against User at run time, so the bad response is rejected.",
          why: "Types are erased. A shared type adds no run-time check; that needs a schema the server actually runs.",
        },
        {
          id: "b",
          text: "The package manager installs one hoisted copy of every dependency at the repository root, which keeps the two separate User types in sync on every install.",
          why: "The User types were never dependencies; they were copied source. Deduplicated dependencies are a separate benefit.",
        },
        {
          id: "c",
          text: "Nothing, because the app and the API still run as separate processes and only share JSON.",
          why: "They still exchange JSON, but the code on both sides is now written against the same type, so a change to it is checked everywhere.",
        },
        {
          id: "d",
          text: "There is one definition, so the rename changes the type both sides compile against, and the app's use of fullName fails to compile in the same change.",
          why: "Right. The drift came from two definitions. With one, the compiler checks every use of the type on both sides whenever it changes.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsmono-workspace-protocol-npm",
      chapter: "ts-monorepo-setups",
      level: "advanced",
      skill: "diagnose",
      section: "workspaces-packages-linked-by-name",
      kind: "single",
      prompt:
        '<p>A repository moves from pnpm to npm workspaces. <code>npm install</code> now stops with <code>EUNSUPPORTEDPROTOCOL</code> and <code>Unsupported URL Type "workspace:": workspace:*</code>. What is the fix?</p>',
      choices: [
        {
          id: "a",
          text: 'Add the workspace folders to the root package.json "workspaces" field; npm then understands the workspace:* ranges as they are.',
          why: "npm needs that field, but it still rejects the workspace: protocol itself. The ranges must change too.",
        },
        {
          id: "b",
          text: "Run npm install --legacy-peer-deps, which skips protocol checks.",
          why: "That flag changes how peer dependency conflicts are handled. It does not teach npm a new protocol.",
        },
        {
          id: "c",
          text: "Publish the internal packages to the registry first, so npm can download them.",
          why: "That brings back the publish-and-upgrade cycle a monorepo avoids, and does not remove the unsupported ranges.",
        },
        {
          id: "d",
          text: 'Replace each workspace: range with an ordinary range the local version satisfies, such as "*" or "^1.0.0".',
          why: "Right. npm links a workspace package when its version satisfies an ordinary range. The protocol belongs to pnpm and Yarn 2 and later.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsmono-source-strict-consumer",
      chapter: "ts-monorepo-setups",
      level: "advanced",
      skill: "diagnose",
      section: "consuming-source",
      kind: "single",
      prompt:
        "<p><code>@acme/shared</code> points its <code>exports</code> at <code>./src/index.ts</code>. Checking <code>shared</code> on its own passes. Checking <code>apps/server</code> reports <code>packages/shared/src/index.ts(3,63): error TS18048: 'x' is possibly 'undefined'.</code> Why does the error only appear from <code>server</code>?</p>",
      choices: [
        {
          id: "a",
          text: "server resolved a stale copy of shared from the registry instead of the workspace.",
          why: "The path in the error is the workspace source file, so the right copy was read.",
        },
        {
          id: "b",
          text: "shared's source is part of server's program, so server's options, which include a stricter check such as noUncheckedIndexedAccess, apply to it.",
          why: "Right. A source package is checked by each consumer under the consumer's tsconfig, so it must satisfy the strictest one. A shared base config prevents this.",
        },
        {
          id: "c",
          text: "skipLibCheck is off in server, so it checks files in node_modules that shared's own check skips.",
          why: "skipLibCheck only concerns .d.ts files. This is a .ts source file, which is always checked.",
        },
        {
          id: "d",
          text: "tsc checks files reached through node_modules only in build mode, and server runs in build mode.",
          why: "Source files reached through node_modules are checked by every mode. Build mode is not involved.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsmono-stale-declarations",
      chapter: "ts-monorepo-setups",
      level: "advanced",
      skill: "diagnose",
      section: "consuming-built-output-with-project-references",
      kind: "single",
      prompt:
        "<p><code>@acme/shared</code> exports <code>./dist/index.d.ts</code> and is a composite project referenced by <code>apps/server</code>. A developer adds a required field to <code>Money</code> in <code>shared/src</code>. <code>tsc -p apps/server --noEmit</code> passes, but CI, which runs <code>tsc -b</code>, fails in <code>server</code>. Which explanation fits?</p>",
      choices: [
        {
          id: "a",
          text: "tsc -p read the old dist/index.d.ts; tsc -b rebuilt shared first because its source was newer, then checked server against the new declarations.",
          why: "Right. With built output, a check that does not go through the build order reads whatever declarations are on disk, which can be stale.",
        },
        {
          id: "b",
          text: "CI uses a different TypeScript version that checks optional fields more strictly.",
          why: "The difference is explained by which declaration file each command read; no version difference is needed.",
        },
        {
          id: "c",
          text: "tsc -p ignores the references field, so it never loaded shared's types at all.",
          why: "It did load them; that is why the import resolved. It loaded yesterday's .d.ts instead of today's.",
        },
        {
          id: "d",
          text: "The developer's editor cached the old type, and tsc -p reuses the editor's cache.",
          why: "tsc does not share state with the editor. The stale data is the .d.ts file on disk.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsmono-custom-condition-order",
      chapter: "ts-monorepo-setups",
      level: "advanced",
      skill: "concept",
      section: "a-custom-condition-for-source-in-development",
      kind: "single",
      prompt:
        '<p>Every package\'s tsconfig sets <code>"customConditions": ["@acme/source"]</code>. Which <code>exports</code> entry for <code>@acme/shared</code> makes the compiler read <code>src/index.ts</code> inside the repository while Node without flags loads <code>dist/index.js</code>?</p>',
      choices: [
        {
          id: "a",
          text: '{ "types": "./dist/index.d.ts", "@acme/source": "./src/index.ts", "default": "./dist/index.js" }',
          why: "The compiler always has the types condition and takes the first matching key, so it stops at dist/index.d.ts and never reaches the custom one.",
        },
        {
          id: "b",
          text: '{ "@acme/source": "./src/index.ts", "types": "./dist/index.d.ts", "default": "./dist/index.js" }',
          why: "Right. The compiler matches the custom condition first. Node has neither @acme/source nor types, so it falls through to default.",
        },
        {
          id: "c",
          text: '{ "default": "./dist/index.js", "@acme/source": "./src/index.ts", "types": "./dist/index.d.ts" }',
          why: "default matches every tool, so with it first nobody ever reaches the keys after it.",
        },
        {
          id: "d",
          text: "Any of them: conditions are matched by priority, and custom conditions have the highest priority.",
          why: "There is no priority among conditions. The order of keys in the package decides, and the first key the tool has wins.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsmono-affected-set",
      chapter: "ts-monorepo-setups",
      level: "advanced",
      skill: "concept",
      section: "type-checking-only-what-changed",
      kind: "multi",
      prompt:
        "<p>The graph: <code>ui</code>, <code>api-client</code> and <code>server</code> depend on <code>shared</code>; <code>web</code> depends on <code>ui</code> and <code>api-client</code>. A pull request changes only <code>packages/ui/src/button.tsx</code>. Which packages must be type-checked again? Choose all that apply.</p>",
      choices: [
        {
          id: "a",
          text: "ui",
          why: "Yes. It owns the changed file.",
        },
        {
          id: "b",
          text: "web",
          why: "Yes. It imports ui, so a change in ui can break it.",
        },
        {
          id: "c",
          text: "shared",
          why: "No. shared is a dependency of ui and never sees ui's code, so nothing in ui can change whether it compiles.",
        },
        {
          id: "d",
          text: "api-client",
          why: "No. It neither imports ui nor is imported by it on any path that ui's change can travel.",
        },
        {
          id: "e",
          text: "server",
          why: "No. server depends only on shared, which did not change.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "tsmono-paths-alias",
      chapter: "ts-monorepo-setups",
      level: "advanced",
      skill: "tradeoff",
      section: "path-aliases-versus-package-names",
      kind: "single",
      prompt:
        '<p>A team shares code with <code>"paths": { "@acme/shared": ["../../packages/shared/src/index.ts"] }</code> in each app\'s tsconfig instead of workspaces. <code>server</code>, which has <code>"rootDir": "src"</code>, now fails with TS6059. What is the best long-term fix?</p>',
      choices: [
        {
          id: "a",
          text: "Delete rootDir from server's tsconfig, so the shared file fits under the root folder that tsc computes.",
          why: "The error goes, but tsc then emits shared's file inside server's dist under a new folder layout, and the emitted import of @acme/shared still has nothing to resolve to at run time.",
        },
        {
          id: "b",
          text: "Set rootDir to the repository root.",
          why: "Same problem in another form: server's output nests every source under apps/server/... and packages/shared/..., and shared is compiled again inside every app.",
        },
        {
          id: "c",
          text: "Make shared a workspace package and import it by package name, removing the alias.",
          why: "Right. A real package resolves for the checker and the runtime alike, goes through its exports, and is not treated as one of server's own source files.",
        },
        {
          id: "d",
          text: "Add packages/shared/src to server's include.",
          why: "That makes shared's files server's own sources even more explicitly, so rootDir still does not contain them.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsmono-runner-steps",
      chapter: "ts-monorepo-setups",
      level: "advanced",
      skill: "sequence",
      section: "task-runners-and-caching",
      kind: "order",
      prompt: "<p>Put the steps a caching task runner takes for <code>typecheck --affected</code> in order.</p>",
      items: [
        { id: "graph", text: "Read the package graph from every package.json" },
        { id: "select", text: "Select the packages that own changed files, plus their dependents" },
        { id: "order", text: "Order the selected tasks so each package's dependencies come first" },
        { id: "hash", text: "Hash each task's inputs together with the hashes of its dependencies' tasks" },
        { id: "run", text: "On a known hash restore the saved output; otherwise run the task and save it" },
      ],
      why: "Selection needs the graph to find dependents. A task's hash includes its dependencies' hashes, so they must be computed first, which is what the topological order gives. Only with the hash can the runner decide between restoring and running.",
    },
  ],
};
