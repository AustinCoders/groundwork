import type { TopicsData } from "./types";

export const topics: TopicsData = {
  levels: [
    {
      id: "beginner",
      name: "Beginner",
      mark: "1",
      tagline: "I can write working code.",
      blurb:
        "Start at the bottom of the ladder — what the engine does with your code before line 1 runs, why one thread is enough, and then types, values, operators and functions.",
      bullets: [
        "You have written a few scripts",
        "<code>this</code>, closures and hoisting still feel like magic",
        "You want the foundation, in order, once",
      ],
      checkpoint: "you can build a to-do list app that survives a refresh, without copying a tutorial.",
      syllabus: [
        {
          title: "Setup & mental model",
          chapter: "setup-mental-model",
          items: [
            "What JS is: single-threaded, dynamic, weakly typed",
            "Engine vs runtime (browser / Node)",
            "Where code runs: console, <script>, Node",
            "var / let / const, naming, comments",
            "'use strict', script vs module",
          ],
        },
        {
          title: "Execution context",
          chapter: "execution-context",
          items: [
            "The creation phase and the execution phase",
            "What a context holds: memory, outer reference, this",
            "Hoisting as it actually works, not as code moving",
            "The Temporal Dead Zone, precisely",
            "When a var and a function share a name",
            "A fresh context per call: parameters, arguments, and what outlives it",
            "The outer reference: a first look at the scope chain",
          ],
        },
        {
          title: "var, let and const",
          chapter: "var-let-const",
          items: [
            "Created, initialised, assigned: the three moments of a binding",
            "Function scope vs block scope, and the braces that fool you",
            "Shadowing, and the TDZ trap hiding inside it",
            "The TDZ is about time, not position",
            "const locks the name, not the value; Object.freeze is shallow",
            "Redeclaration is a parse-time error",
            "Loops: one box vs a fresh box per iteration",
            "The top of a file: window, shared script scope, modules",
          ],
        },
        {
          title: "Scope",
          chapter: "scope",
          items: [
            "Scope vs lifetime vs this: three different questions",
            "Every kind of scope: global, script, module, function, block, and the hidden ones",
            "Lexical vs dynamic scope, and the [[Environment]] link behind it",
            "The lookup, step by step: outward only, never sideways, first match wins",
            "Shadowing, and reaching a shadowed global",
            "Writes walk the chain too: implicit globals and strict mode",
            "Scope as privacy: IIFE, blocks, modules",
            "What bends scope: eval, with, new Function",
          ],
        },
        {
          title: "One thread, one stack",
          chapter: "single-thread",
          items: [
            "The call stack, and why a stack trace is that stack",
            "Why JavaScript is single-threaded: the DOM and no locks",
            "What blocking actually freezes",
            "How async works anyway: host APIs, the queue, the event loop",
            "setTimeout's delay is a minimum",
            "When you genuinely need a Web Worker",
          ],
        },
        {
          title: "Inside the browser",
          chapter: "in-the-browser",
          items: [
            "HTML to DOM, and the script tag that stops the parser",
            "defer vs async vs plain",
            "What the engine does: tokens, AST, bytecode, JIT",
            "The frame budget: style, layout, paint, composite",
            "DOMContentLoaded vs load",
          ],
        },
        {
          title: "Types & values",
          chapter: "types-values",
          items: [
            "7 primitives + object",
            "typeof, null vs undefined",
            "Numbers: NaN, Infinity, parseInt/parseFloat, toFixed",
            "Strings: template literals, common methods, escaping",
            "Booleans, truthy/falsy (the 8)",
            "Explicit conversion: String(), Number(), Boolean()",
            "== vs ===",
          ],
        },
        {
          title: "Strings, numbers & Math",
          chapter: "strings-numbers-math",
          items: [
            "startsWith/endsWith, padStart/padEnd, repeat",
            "localeCompare, sorting text properly",
            "Math.round/floor/ceil/trunc/abs, min/max",
            "A random integer in a range",
            "toFixed vs toLocaleString",
          ],
        },
        {
          title: "Operators & flow",
          chapter: "operators-flow",
          items: [
            "Arithmetic, assignment, comparison, logical",
            "&& / || short-circuit, ??, ?., ternary",
            "in, delete, bitwise operators",
            "if/else, switch",
            "Loops: for, while, for...of, for...in, break/continue",
          ],
        },
        {
          title: "Functions",
          chapter: "functions-basics",
          items: [
            "Declarations vs expressions vs arrows",
            "Parameters, arguments, return, default params",
            "Scope basics, hoisting basics",
          ],
        },
        {
          title: "Objects & arrays",
          chapter: "objects-arrays-basics",
          items: [
            "Object literals, dot vs bracket, nesting",
            "Array basics, indexing, length",
            "push/pop/shift/unshift/slice/splice/indexOf/includes",
            "map / filter / find / forEach / reduce (basic use)",
            "Destructuring, spread/rest (basic)",
          ],
        },
        {
          title: "The this keyword",
          chapter: "this-keyword",
          items: [
            "this is decided by the call, not the definition",
            "The four rules, ranked: new, explicit, implicit, default",
            "call / apply / bind",
            "Arrow functions have no this of their own",
            "How this gets lost, and the three fixes",
            "this in classes and event handlers",
          ],
        },
        {
          title: "Closures",
          chapter: "closures",
          items: [
            "A function keeps a link to where it was created",
            "Why the variable survives after the call returns",
            "A live link, not a snapshot",
            "One closure per call, not per function",
            "Factories, privacy, memoize, once, debounce/throttle",
            "The memory closures hold on to, and the leaks that follow",
          ],
        },
        {
          title: "DOM & events",
          chapter: "dom-events",
          items: [
            "Selecting: querySelector, getElementById",
            "Reading/changing text, HTML, attributes, classes",
            "Creating, appending, removing nodes",
            "addEventListener, the event object, preventDefault",
            "Forms and input values",
          ],
        },
        {
          title: "Callbacks, then promises",
          chapter: "basic-async",
          items: [
            "What a callback actually is, sync and async",
            "setTimeout / setInterval, and clearing them",
            "Error-first callbacks, and why try/catch can't reach them",
            "A promise's three states, and settling once",
            "Chaining: what each .then returns, .catch and .finally",
            "async / await as the same thing, respelled",
            "fetch and response.ok",
            "JSON.parse / JSON.stringify",
          ],
        },
        {
          title: "Errors & tools",
          chapter: "errors-tools",
          items: ["try/catch, reading a stack trace", "console.log/table/error, browser DevTools basics"],
        },
        {
          title: "Guided project: a to-do app",
          chapter: "guided-project-todo",
          items: ["State, render, events and storage in one small build"],
        },
      ],
    },
    {
      id: "intermediate",
      name: "Intermediate",
      mark: "2",
      tagline: "I understand why it works.",
      blurb:
        "You know the syntax. Now learn the machinery: objects and prototypes, async that holds up on a real network, modules, and the browser APIs every real app reaches for.",
      bullets: [
        "Comfortable with functions, arrays and objects",
        "Promises work, until they don't",
        "You want to stop memorising and start reasoning",
      ],
      checkpoint:
        "you can explain prototypes and promise ordering to someone else, run independent requests in parallel, and cancel or retry one without guessing.",
      syllabus: [
        {
          title: "Scope & functions, properly",
          chapter: "scope-functions",
          items: [
            "Function declarations inside blocks: sloppy vs strict",
            "Default parameters and their own scope",
            "Named function expressions, and the spec's two environments",
            "A closure is the same lookup, still working",
            "Arrows and this through the scope chain; new beats bind",
            "fn.length, fn.name",
            "Higher-order functions, currying, partial application, composition",
            "Recursion + base cases",
          ],
        },
        {
          title: "Objects deeply",
          chapter: "objects-deep",
          items: [
            "Computed keys, shorthand methods, getters/setters",
            "Object.keys/values/entries/assign/fromEntries/hasOwn",
            "Shallow vs deep copy, structuredClone",
            "Nested destructuring, defaults in params",
            "Mutating vs non-mutating array methods",
            "Array.from, flat/flatMap, sort comparators, at()",
            "Map, Set, WeakMap, WeakSet",
            "JSON edge cases: replacer, reviver, what gets dropped",
            "Optional chaining on deep data",
          ],
        },
        {
          title: "Prototypes & OOP",
          chapter: "prototypes-oop",
          items: [
            "Prototype chain, __proto__ vs prototype",
            "Object.create, getPrototypeOf, instanceof, hasOwnProperty",
            "Constructor functions, what new does (4 steps)",
            "class, extends, super, static, #private, getters/setters",
            "Composition vs inheritance, mixins",
          ],
        },
        {
          title: "Async, properly",
          chapter: "async-properly",
          items: [
            "Event loop: call stack, task vs microtask queue, render step",
            "Promises: states, chaining, error propagation, .finally",
            "Promise.all / allSettled / race / any",
            "async / await, try/catch, sequential vs parallel",
            "AbortController, timeouts, retries",
            "fetch in depth: res.ok, headers, methods, CORS basics",
          ],
        },
        {
          title: "Modules & tooling",
          chapter: "modules-tooling",
          items: [
            "ESM import/export, default vs named, live bindings",
            "CommonJS vs ESM",
            "Dynamic import(), code splitting",
            "npm, package.json, semver, lockfiles",
            "A bundler (Vite/webpack), transpiling, source maps",
            "Linting + formatting (ESLint, Prettier)",
          ],
        },
        {
          title: "Regex & dates",
          chapter: "regex-dates-apis",
          items: [
            "Regex — literals, groups, flags, match/replace/matchAll",
            "Lookahead/lookbehind, the ReDoS trap, the sticky flag",
            "Dates — Date, timezones, Temporal, Intl",
          ],
        },
        {
          title: "Browser APIs, in depth",
          chapter: "browser-apis-deep",
          items: [
            "localStorage/sessionStorage, URL/URLSearchParams",
            "History API, IntersectionObserver",
            "Events in depth — bubbling, capturing, delegation, stopPropagation, custom events",
          ],
        },
        {
          title: "Modern JavaScript, ES2023 to ES2026",
          chapter: "modern-js",
          items: [
            "Iterator helpers, Promise.try, RegExp.escape, Error.isError, Set methods, Temporal",
            "Spec year versus Baseline support, feature detection, polyfills versus transpiling",
          ],
        },
        {
          title: "Error handling & debugging",
          chapter: "error-handling-debugging",
          items: [
            "Error handling patterns — custom error classes, cause, unhandled rejections",
            "Immutability and why frameworks care",
            "Debugging — breakpoints, watch, conditional breakpoints, network tab",
          ],
        },
        {
          title: "Real-time connections",
          chapter: "realtime-connections",
          items: [
            "WebSocket — handshake, onmessage, sending data, reconnect logic",
            "Server-Sent Events / EventSource — one-way, auto-reconnect built in",
            "Long polling — when it's still the right answer",
            "WebSocket vs SSE vs polling — a decision table",
          ],
        },
        {
          title: "Offline & storage",
          chapter: "offline-storage",
          items: [
            "IndexedDB — past localStorage's size limit, structured and binary data",
            "The Cache API",
            "Service Worker lifecycle — install, activate, fetch",
            "PWA basics — manifest, installability",
            "navigator.onLine, background sync",
            "Storage comparison: localStorage vs sessionStorage vs IndexedDB vs Cache vs cookies",
          ],
        },
      ],
    },
    {
      id: "advanced",
      name: "Advanced",
      mark: "3",
      tagline: "I can reason about the engine and the ecosystem.",
      blurb:
        "Memory, generators, Proxy, performance, security and testing — and how V8 actually stores your objects. The layers almost nobody can explain out loud.",
      bullets: [
        "You can already explain closures and <code>this</code>",
        "You debug performance and memory, not just bugs",
        "You want the why under every behaviour",
      ],
      checkpoint:
        "you can find a memory leak from a heap snapshot, explain why a function deoptimized, and defend an architectural choice with tradeoffs.",
      syllabus: [
        {
          title: "Engine & memory",
          chapter: "engine-memory",
          items: [
            "Stack vs heap, execution contexts, environment records",
            "GC: reachability, mark-and-sweep, generational collection",
            "Memory leaks: timers, detached nodes, closures, unbounded caches",
            "Heap snapshots, allocation timelines",
            "Hidden classes, inline caches, monomorphic vs megamorphic",
            "JIT, deoptimization, why shape and type stability matter",
          ],
        },
        {
          title: "Advanced async",
          chapter: "advanced-async",
          items: [
            "Microtask starvation, queueMicrotask, process.nextTick",
            "Node event loop phases, setImmediate",
            "Generators, yield*, sending values in",
            "Async generators, for await...of",
            "Streams (Web Streams / Node streams), backpressure",
            "Web Workers, SharedArrayBuffer, Atomics",
            "Concurrency control: semaphores, batching, queues",
          ],
        },
        {
          title: "Metaprogramming",
          chapter: "metaprogramming",
          items: [
            "Symbol and well-known symbols (Symbol.iterator, toPrimitive, hasInstance, toStringTag)",
            "Iteration and async-iteration protocols",
            "Proxy + Reflect — traps, use cases (validation, observability, ORMs)",
            "Property descriptors, freeze/seal, invariants",
            "Object.defineProperty vs Proxy reactivity (Vue 2 vs Vue 3)",
            "eval, new Function, and why not",
          ],
        },
        {
          title: "Types & data",
          chapter: "types-data",
          items: [
            "BigInt, typed arrays, ArrayBuffer, DataView",
            "Binary data, Blob, File, FileReader",
            "Intl — collation, number/date/relative-time formatting",
            "Unicode: code points vs code units, surrogate pairs, normalization",
          ],
        },
        {
          title: "Patterns & architecture",
          chapter: "patterns-architecture",
          items: [
            "Functional programming: purity, immutability, transducers",
            "Design patterns in JS: module, observer, strategy, factory, singleton, pub/sub",
            "Dependency injection, inversion of control",
            "State machines, event-driven architecture",
            "Error boundaries and resilience patterns",
            "API design: idempotency, retries with backoff, caching",
          ],
        },
        {
          title: "Performance",
          chapter: "performance",
          items: [
            "Critical rendering path, reflow vs repaint",
            "Debounce/throttle, requestAnimationFrame, requestIdleCallback",
            "Long tasks, INP/LCP/CLS, Lighthouse",
            "Virtual lists, lazy loading, prefetching",
            "Tree shaking, side effects, bundle analysis",
          ],
        },
        {
          title: "Security",
          chapter: "security",
          items: [
            "XSS (stored/reflected/DOM), sanitization, CSP",
            "CSRF, SameSite cookies, CORS in depth",
            "Prototype pollution, supply-chain risk",
            "Safe use of innerHTML, postMessage origin checks",
            "Auth in practice — token storage, JWT structure, session vs token, refresh flow, logout",
          ],
        },
        {
          title: "Ecosystem & professional",
          chapter: "ecosystem-professional",
          items: [
            "TypeScript: structural typing, generics, narrowing, utility types",
            "Node: modules, streams, cluster, worker threads, AsyncLocalStorage",
            "Build tooling internals, ASTs, Babel plugins, codemods",
            "Polyfills vs transpilation, core-js, browser targeting",
            "Reading the ECMAScript spec, TC39 stages",
          ],
        },
        {
          title: "Testing",
          chapter: "testing-in-js",
          items: [
            "Unit vs integration vs E2E — what each actually catches",
            "describe/it/expect, and what a test runner is doing underneath",
            "Mocking, spies, and why dependency injection makes both easier",
            "Fake timers — testing code that uses setTimeout/setInterval",
            "Testing async code, and what makes a test flaky",
            "Testing the DOM: query by role, not by class",
            "What coverage % actually tells you — and what it doesn't",
          ],
        },
        {
          title: "Browser observability",
          chapter: "browser-observability",
          items: ["Error reporting, source maps, Web Vitals from the field"],
        },
        {
          title: "Interview bank",
          chapter: "interview-bank",
          items: ["34 questions, split by the level they are asked at"],
        },
        {
          title: "Build it yourself",
          chapter: "build-it-yourself",
          items: [
            "A minimal spec-shaped Promise, from scratch",
            "call/apply/bind, hand-rolled — and where they diverge from the real thing",
            "debounce and throttle",
            "A deep clone that survives circular references",
            "A deep equal, and where a naive one lies",
            "An O(1) LRU cache built on Map's insertion order",
          ],
        },
      ],
    },
  ],

  curriculumNotes: [
    "DOM and events are the most commonly missing piece — for most jobs that's half the actual work. It sits beside the beginner objects/arrays chapter, not off at the end.",
    'Regex, dates and Intl are the "boring" topics that show up in every real codebase and every interview take-home.',
    'Security and testing aren\'t optional at the advanced tier — they\'re often what separates "senior" from "writes good code."',
  ],

  topics: [
    {
      id: "js",
      category: "languages",
      name: "JavaScript",
      mark: "JS",
      accent: "yellow",
      tagline: "The whole map, 41 sections deep",
      status: "ready",
      notes: "notes.html",
      blurb:
        "Beginner, intermediate and advanced, laid out in full and all written — from what the engine does before line 1 runs, through the event loop, to security and testing.",

      levels: null,
      curriculumNotes: null,
    },
    {
      id: "html",
      category: "web",
      name: "HTML",
      mark: "</>",
      accent: "red",
      tagline: "Structure, semantics, accessibility",
      status: "ready",
      notes: "html.html",
      blurb:
        "Semantic elements, forms that actually validate, the accessibility tree, and why div soup costs you later. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "Accessibility shows up twice on purpose — labels and alt text as a beginner habit, ARIA patterns and keyboard traps as an advanced skill once the basics are automatic.",
        "Forms get their own beginner AND intermediate chapter because native form validation alone quietly replaces a surprising amount of JavaScript.",
        "Web components and the parsing algorithm are the deepest, most-skipped layer — most people who write HTML daily never need them, but the advanced tier doesn't skip them.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can structure a real page.",
          blurb:
            "Start with the document itself — what a browser actually builds from your markup, and the elements that carry real meaning.",
          bullets: [
            "You've copied HTML before without knowing why each tag was there",
            "You want semantic elements, not div soup",
            "You want forms, links and images that actually work without JS",
          ],
          checkpoint:
            "you can hand-build a semantic, accessible multi-section page with a working form, without reaching for a div for everything.",
          syllabus: [
            {
              title: "Document structure & the parser",
              chapter: "html-document-structure",
              items: ["doctype, head/body, how the DOM is built from markup"],
            },
            {
              title: "Text & semantic elements",
              chapter: "html-semantic-elements",
              items: ["Headings, sections, articles, lists"],
            },
            {
              title: "Links, images & media",
              chapter: "html-links-images-media",
              items: ["Anchors, img, figure, audio/video basics"],
            },
            {
              title: "Forms basics",
              chapter: "html-forms-basics",
              items: ["Inputs, labels, buttons, form submission"],
            },
            {
              title: "Tables",
              chapter: "html-tables",
              items: ["Table structure, and when a table is the right tool"],
            },
            {
              title: "Attributes & global attributes",
              chapter: "html-attributes",
              items: ["id/class/data-*, aria basics"],
            },
            {
              title: "Meta tags & the document head",
              chapter: "html-meta-head",
              items: ["charset, viewport, basic SEO tags"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can structure a real application.",
          blurb:
            "You know the elements. Now learn the landmarks, the accessibility tree, and the forms/validation that hold up a real app.",
          bullets: [
            "Comfortable with semantic elements and basic forms",
            "You've had a screen reader (or a lighthouse audit) tell you something you didn't expect",
            "You want a page structure a real user with a keyboard or screen reader can actually use",
          ],
          checkpoint:
            "you can build a landmark-correct, keyboard-navigable page with real form validation, and pass a basic accessibility audit.",
          syllabus: [
            {
              title: "Semantic landmarks & document outline",
              chapter: "html-landmarks",
              items: ["header/nav/main/footer/aside, the document outline"],
            },
            {
              title: "Forms in depth",
              chapter: "html-forms-depth",
              items: ["Input types, validation attributes, fieldset/legend"],
            },
            {
              title: "Accessibility fundamentals",
              chapter: "html-accessibility-fundamentals",
              items: ["Roles, labels, alt text, focus order"],
            },
            {
              title: "Embedded content",
              chapter: "html-embedded-content",
              items: ["iframe, object/embed, inline SVG basics"],
            },
            {
              title: "Web components (intro)",
              chapter: "html-web-components-intro",
              items: ["Custom elements, shadow DOM, templates/slots"],
            },
            {
              title: "Microdata & structured data",
              chapter: "html-structured-data",
              items: ["schema.org basics, Open Graph tags"],
            },
            {
              title: "Progressive enhancement",
              chapter: "html-progressive-enhancement",
              items: ["Graceful degradation, feature detection"],
            },
            {
              title: "The Constraint Validation API",
              chapter: "html-constraint-validation",
              items: ["Native form validation, custom validity messages"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the parser and the a11y tree.",
          blurb:
            "ARIA patterns that actually work, the parsing algorithm, and the performance/SEO decisions behind a page that scales.",
          bullets: [
            "You can already build landmark-correct, validated forms",
            "You debug focus traps and screen-reader announcements, not just layout",
            "You want the why under the HTML parser and resource loading",
          ],
          checkpoint:
            "you can build a fully keyboard-and-screen-reader-accessible widget from scratch, and explain how the browser recovers from malformed markup.",
          syllabus: [
            {
              title: "Accessibility in depth",
              chapter: "html-accessibility-depth",
              items: ["ARIA patterns, live regions, keyboard traps"],
            },
            {
              title: "Performance",
              chapter: "html-performance",
              items: ["Resource hints (preload/prefetch/preconnect), lazy loading"],
            },
            {
              title: "Responsive images",
              chapter: "html-responsive-images",
              items: ["srcset/sizes, the picture element, art direction"],
            },
            {
              title: "Web components in depth",
              chapter: "html-web-components-depth",
              items: ["Lifecycle callbacks, styling shadow DOM"],
            },
            {
              title: "Security",
              chapter: "html-security",
              items: ["Sandboxing iframes, CSP from the HTML side"],
            },
            {
              title: "The HTML parsing algorithm",
              chapter: "html-parsing-algorithm",
              items: ["Error recovery — why malformed HTML still renders"],
            },
            {
              title: "HTML for SEO & sharing at scale",
              chapter: "html-seo-sharing-scale",
              items: ["Canonical URLs, hreflang, rich snippets"],
            },
          ],
        },
      ],
    },
    {
      id: "css",
      category: "web",
      name: "CSS",
      mark: "{ }",
      accent: "mint",
      tagline: "Layout, cascade, and why it moved",
      status: "ready",
      notes: "css.html",
      blurb:
        "The cascade and specificity, box model, flexbox and grid, stacking contexts, and modern layout without hacks. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "Flexbox comes before Grid on purpose — most real layouts are one-dimensional, and Grid clicks faster once flex's mental model is automatic.",
        "Cascade layers and :has() are 2023+ CSS that quietly replace a lot of specificity hacks and JS-driven class toggling — they sit at the top of advanced because everything else assumes the old cascade rules first.",
        "Houdini and paint worklets are the deepest, rarest layer — most working CSS developers never touch them, but the advanced tier doesn't skip them.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can lay out a real page.",
          blurb:
            "Start with the cascade and the box model — the rules every other CSS explanation assumes you already know — then flexbox, the layout you'll use constantly.",
          bullets: [
            "You've written CSS by trial and error before",
            "The cascade and specificity still feel like guesswork",
            "You want the box model and flexbox once, in order",
          ],
          checkpoint:
            "you can lay out a real page with flexbox, responsive to screen size, without fighting the cascade.",
          syllabus: [
            {
              title: "The cascade, specificity & inheritance",
              chapter: "css-cascade-specificity",
              items: ["How rules win, source order, inheritance"],
            },
            {
              title: "The box model",
              chapter: "css-box-model",
              items: ["content/padding/border/margin, box-sizing"],
            },
            {
              title: "Selectors",
              chapter: "css-selectors",
              items: ["Combinators, pseudo-classes, pseudo-elements"],
            },
            {
              title: "Display types",
              chapter: "css-display-types",
              items: ["block/inline/inline-block, visibility vs display:none"],
            },
            {
              title: "Colors, units & typography",
              chapter: "css-colors-units-typography",
              items: ["px/em/rem/%, font properties, color formats"],
            },
            {
              title: "Backgrounds & borders",
              chapter: "css-backgrounds-borders",
              items: ["Gradients, shadows, border-radius"],
            },
            {
              title: "Flexbox",
              chapter: "css-flexbox",
              items: ["The model, main/cross axis, common patterns"],
            },
            {
              title: "Basic responsive design",
              chapter: "css-responsive-basics",
              items: ["Media queries, mobile-first"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can lay out a real application.",
          blurb:
            "You know flexbox. Now learn Grid, positioning, animation, custom properties, and the architecture that keeps a real stylesheet sane.",
          bullets: [
            "Comfortable with flexbox and the box model",
            "You've fought z-index and lost at least once",
            "You want a stylesheet that scales past one page",
          ],
          checkpoint:
            "you can build a responsive, themeable app layout with Grid and custom properties, and explain why an element is stacking where it is.",
          syllabus: [
            {
              title: "Grid",
              chapter: "css-grid",
              items: ["The model, template areas, auto-placement"],
            },
            {
              title: "Positioning & stacking contexts",
              chapter: "css-positioning-stacking",
              items: ["relative/absolute/fixed/sticky, z-index"],
            },
            {
              title: "Transitions & animations",
              chapter: "css-transitions-animations",
              items: ["Keyframes, timing functions, transforms"],
            },
            {
              title: "Custom properties",
              chapter: "css-custom-properties",
              items: ["CSS variables — scoping, theming"],
            },
            {
              title: "Responsive design in depth",
              chapter: "css-responsive-depth",
              items: ["Container queries, clamp/min/max"],
            },
            {
              title: "CSS architecture",
              chapter: "css-architecture",
              items: ["BEM, utility-first (Tailwind), CSS Modules"],
            },
            {
              title: "Pseudo-classes & selectors in depth",
              chapter: "css-selectors-depth",
              items: [":has, :is, :where, nth-child"],
            },
            {
              title: "Print & other media types",
              chapter: "css-media-types",
              items: ["@media print and beyond"],
            },
            {
              title: "Forms styling",
              chapter: "css-forms-styling",
              items: ["appearance, accent-color, styling native controls"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the rendering pipeline.",
          blurb:
            "Stacking contexts and layout algorithms in depth, scroll-driven animation, cascade layers, and the performance work behind a fast page.",
          bullets: [
            "You can already build a responsive, themeable layout with Grid",
            "You debug jank and layout thrash, not just visual bugs",
            "You want the why under containment, layers and the paint pipeline",
          ],
          checkpoint:
            "you can diagnose a layout-thrash performance bug, explain a stacking-context surprise, and design a themeable design-token system.",
          syllabus: [
            {
              title: "Stacking contexts & layout algorithms in depth",
              chapter: "css-layout-algorithms-depth",
              items: ["BFC/IFC, containment"],
            },
            {
              title: "Advanced animation",
              chapter: "css-advanced-animation",
              items: ["Scroll-driven animations, the View Transitions API"],
            },
            {
              title: "CSS architecture at scale",
              chapter: "css-architecture-scale",
              items: ["Design tokens, theming systems"],
            },
            {
              title: "Performance",
              chapter: "css-performance",
              items: ["Critical CSS, containment, will-change, reflow/repaint"],
            },
            {
              title: "Modern layout techniques",
              chapter: "css-modern-layout",
              items: ["Subgrid, :has()-driven layouts"],
            },
            {
              title: "Cascade layers & scope",
              chapter: "css-cascade-layers-scope",
              items: ["@layer and @scope"],
            },
            {
              title: "Houdini & the future of CSS",
              chapter: "css-houdini",
              items: ["Custom paint/properties (surface level)"],
            },
            {
              title: "Cross-browser & fallback strategies",
              chapter: "css-cross-browser",
              items: ["Feature queries (@supports), progressive enhancement"],
            },
          ],
        },
      ],
    },
    {
      id: "react",
      category: "web",
      name: "React",
      mark: "⚛",
      accent: "blue",
      tagline: "Components, state, re-renders",
      status: "ready",
      notes: "react.html",
      blurb:
        "What actually triggers a re-render, hooks and their rules, state that lives in the right place, and effects you can reason about. Beginner through advanced, laid out the same way the JavaScript curriculum is — all of it written, with an exercise in almost every chapter.",
      curriculumNotes: [
        "Hooks rules and stale closures are where most intermediate bugs actually live — they sit right after custom hooks, not off in a footnote.",
        "Server Components, Server Actions and the use() hook are 2024+ React — they only make sense once rendering strategies (SSR/SSG/streaming) already do.",
        "Accessibility and performance profiling aren't optional at the advanced tier — they're usually what a senior React review actually checks.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a working screen.",
          blurb:
            "Start with a component on the page. JSX, props, state and the handful of hooks that cover almost everything you'll build before anything else matters.",
          bullets: [
            "You know JavaScript basics (functions, arrays, objects)",
            "You haven't built a real component tree yet",
            "You want the core loop — render, state, event — once, in order",
          ],
          checkpoint:
            "you can build a small app (forms, a list, a fetch call) from a blank Vite project without copying a tutorial.",
          syllabus: [
            {
              title: "Project setup & JSX",
              chapter: "react-setup-jsx",
              items: [
                "Setting up a project with Vite (or Create React App)",
                "JSX syntax, expressions, and rules (single parent, className, self-closing tags)",
              ],
            },
            {
              title: "Thinking in React",
              chapter: "react-thinking",
              items: ["Breaking a mockup into a component tree", "Finding the minimal state, and where it lives"],
            },
            {
              title: "Components & composition",
              chapter: "react-components",
              items: ["Function components, composition, and file structure"],
            },
            {
              title: "Props",
              chapter: "react-props",
              items: ["Passing data, destructuring, children, default values"],
            },
            {
              title: "State with useState",
              chapter: "react-usestate",
              items: ["State with useState"],
            },
            {
              title: "Events & conditional rendering",
              chapter: "react-events-conditionals",
              items: [
                "Event handling (onClick, onChange, synthetic events)",
                "Conditional rendering (ternary, &&, early return)",
              ],
            },
            {
              title: "Lists with .map() and keys",
              chapter: "react-lists-keys",
              items: ["Lists with .map() and the key prop"],
            },
            {
              title: "Controlled forms",
              chapter: "react-forms",
              items: ["Controlled forms and inputs"],
            },
            {
              title: "useEffect basics",
              chapter: "react-useeffect-basics",
              items: ["useEffect basics — fetching data, dependency array, cleanup"],
            },
            {
              title: "Lifting state up & basic styling",
              chapter: "react-lifting-styling",
              items: [
                "Lifting state up and passing callbacks down",
                "Basic styling: CSS modules, inline styles, Tailwind",
              ],
            },
            {
              title: "Guided project: a task board",
              chapter: "react-guided-project",
              items: [
                "Building a full app from data model to persistence",
                "The machine-coding round, start to finish",
              ],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I understand why it re-renders.",
          blurb:
            "You know the hooks. Now learn the machinery underneath: refs, context, routing, memoisation, and the fetching patterns that don't race themselves.",
          bullets: [
            "Comfortable with props, state and the basic hooks",
            "You've hit a stale-closure or an infinite effect loop and guessed your way out",
            "You want real apps — routing, forms at scale, server state",
          ],
          checkpoint:
            "you can build a routed, tested app with a real data-fetching library and explain every re-render in it.",
          syllabus: [
            {
              title: "useRef",
              chapter: "react-useref",
              items: ["useRef — DOM access and mutable values that don't trigger re-renders"],
            },
            {
              title: "Context API",
              chapter: "react-context",
              items: ["useContext + Context API for cross-tree state"],
            },
            {
              title: "useReducer",
              chapter: "react-usereducer",
              items: ["useReducer for complex state transitions"],
            },
            {
              title: "Custom hooks",
              chapter: "react-custom-hooks",
              items: ["Custom hooks and the rules of hooks"],
            },
            {
              title: "Effects in depth",
              chapter: "react-effects-depth",
              items: ["Component lifecycle in the hooks mental model; effect timing and stale closures"],
            },
            {
              title: "React Router",
              chapter: "react-router",
              items: ["React Router: routes, nested routes, params, navigation, protected routes"],
            },
            {
              title: "State architecture",
              chapter: "react-state-architecture",
              items: ["Lifting vs. colocating state; prop drilling and how to avoid it"],
            },
            {
              title: "Memoisation",
              chapter: "react-memoisation",
              items: ["Memoization: useMemo, useCallback, React.memo, and when not to use them"],
            },
            {
              title: "Error boundaries, portals & keys in depth",
              chapter: "react-boundaries-portals",
              items: ["Error boundaries", "Portals", "Fragments and keys in depth (reconciliation basics)"],
            },
            {
              title: "Data fetching patterns",
              chapter: "react-data-fetching",
              items: ["Data fetching patterns: loading/error states, abort controllers, race conditions"],
            },
            {
              title: "Auth in React",
              chapter: "react-auth",
              items: ["Where the token lives, guards, refresh without a stampede"],
            },
            {
              title: "Forms at scale",
              chapter: "react-forms-at-scale",
              items: ["Forms at scale — React Hook Form or Formik, plus validation (Zod/Yup)"],
            },
            {
              title: "State management libraries",
              chapter: "react-state-libraries",
              items: ["State management libraries — Zustand, Redux Toolkit, or Jotai"],
            },
            {
              title: "Server state with TanStack Query",
              chapter: "react-server-state",
              items: ["Server state — TanStack Query (caching, invalidation, optimistic updates)"],
            },
            {
              title: "Testing React",
              chapter: "react-testing",
              items: ["Testing: React Testing Library, Vitest/Jest, user-event"],
            },
            {
              title: "TypeScript with React",
              chapter: "react-typescript",
              items: ["TypeScript with React: typing props, hooks, generics in components"],
            },
            {
              title: "Animation and transitions",
              chapter: "react-animation",
              items: [
                "CSS transitions, delayed unmount, and motion libraries",
                "FLIP, View Transitions, and prefers-reduced-motion",
              ],
            },
            {
              title: "End-to-end testing",
              chapter: "react-e2e",
              items: [
                "Playwright: web-first assertions, auth state, traces",
                "What belongs in E2E and what belongs one layer down",
              ],
            },
            {
              title: "Internationalisation",
              chapter: "react-i18n",
              items: ["i18n: whole messages, plurals, Intl formatting, react-i18next and next-intl, right-to-left"],
            },
            {
              title: "File uploads",
              chapter: "react-file-uploads",
              items: ["Progress, drag and drop with a keyboard fallback, presigned URLs, server-side checks"],
            },
            {
              title: "Real-time UI",
              chapter: "react-realtime",
              items: ["Polling, Server-Sent Events and WebSockets, reconnecting with backoff, the query cache"],
            },
            {
              title: "shadcn/ui",
              chapter: "react-shadcn",
              items: ["Copied, owned components on Base UI or Radix, Tailwind, cva, registries"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the render tree and the server boundary.",
          blurb:
            "Reconciliation, concurrent rendering, Server Components, and the patterns behind every component library you've ever imported.",
          bullets: [
            "You can already explain hooks, context and memoisation",
            "You debug re-render storms and hydration mismatches, not just bugs",
            "You want the why under Suspense, RSC and the compiler",
          ],
          checkpoint:
            "you can profile a slow tree in React DevTools, explain the client/server component boundary, and defend a component-library API with tradeoffs.",
          syllabus: [
            {
              title: "Reconciliation & Fiber",
              chapter: "react-fiber",
              items: ["Reconciliation and the Fiber architecture; how re-renders actually propagate"],
            },
            {
              title: "Concurrent features",
              chapter: "react-concurrent",
              items: ["Concurrent features: useTransition, useDeferredValue, startTransition"],
            },
            {
              title: "Suspense & code splitting",
              chapter: "react-suspense",
              items: ["Suspense for data fetching and code splitting (React.lazy)"],
            },
            {
              title: "Server Components",
              chapter: "react-server-components",
              items: ['Server Components vs. Client Components (RSC boundary, "use client")'],
            },
            {
              title: "Server Actions",
              chapter: "react-server-actions",
              items: ["Server Actions and useActionState / useFormStatus / useOptimistic"],
            },
            {
              title: "The use() hook",
              chapter: "react-use-hook",
              items: ["use() hook for promises and context"],
            },
            {
              title: "Rendering strategies",
              chapter: "react-rendering-strategies",
              items: ["SSR, SSG, ISR, streaming, and hydration (typically via Next.js or Remix)"],
            },
            {
              title: "Effect timing",
              chapter: "react-effect-timing",
              items: ["useLayoutEffect vs. useEffect, and useInsertionEffect"],
            },
            {
              title: "useSyncExternalStore",
              chapter: "react-sync-external-store",
              items: ["useSyncExternalStore for external store subscriptions"],
            },
            {
              title: "Refs in depth",
              chapter: "react-refs-depth",
              items: ["useImperativeHandle and forwardRef (note: ref-as-prop in React 19)"],
            },
            {
              title: "Advanced component patterns",
              chapter: "react-advanced-patterns",
              items: [
                "Advanced patterns: compound components, render props, headless components, controlled/uncontrolled hybrids, provider composition",
              ],
            },
            {
              title: "Performance work",
              chapter: "react-performance",
              items: [
                "Performance work: profiling with React DevTools, virtualization (TanStack Virtual), bundle analysis, avoiding unnecessary renders",
                "Code splitting and lazy loading strategies",
              ],
            },
            {
              title: "Accessibility",
              chapter: "react-accessibility",
              items: ["Accessibility: focus management, ARIA, keyboard navigation"],
            },
            {
              title: "Design systems",
              chapter: "react-design-systems",
              items: ["Building a design system / component library"],
            },
            {
              title: "Advanced TypeScript with React",
              chapter: "react-advanced-typescript",
              items: [
                "Advanced TypeScript: polymorphic components, discriminated union props, generic constrained components",
              ],
            },
            {
              title: "Architecture at scale",
              chapter: "react-architecture-scale",
              items: ["Monorepos, module federation, micro-frontends"],
            },
            {
              title: "Custom renderers",
              chapter: "react-custom-renderers",
              items: ["Writing custom renderers or understanding react-reconciler (rare, but the deepest layer)"],
            },
            {
              title: "Migrating and upgrading",
              chapter: "react-migration",
              items: ["Strangler over rewrite, version by version, classes and Redux"],
            },
            {
              title: "Debugging in production",
              chapter: "react-debugging-production",
              items: ["Source maps, leaks, field vitals at p75"],
            },
            {
              title: "Review and judgement",
              chapter: "react-review-judgement",
              items: ["What to look for, and when not to use React"],
            },
            {
              title: "State machines and XState",
              chapter: "react-state-machines",
              items: ["States and transitions instead of booleans, XState v5, guards, delays, actors"],
            },
            {
              title: "Feature flags",
              chapter: "react-feature-flags",
              items: ["Deploy versus release, sticky percentage rollouts, server evaluation, OpenFeature"],
            },
            {
              title: "Interview bank",
              chapter: "react-interview-bank",
              items: ["46 questions by level, and 20 output drills"],
            },
          ],
        },
      ],
    },
    {
      id: "nextjs",
      category: "web",
      name: "Next.js",
      mark: "N",
      accent: "ink",
      tagline: "Routing, rendering, the server",
      status: "ready",
      notes: "nextjs.html",
      blurb:
        "App router, server vs client components, caching layers, and the rendering strategy behind each page. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "The server/client component boundary shows up right after routing on purpose — almost every other intermediate topic (data fetching, server actions, middleware) assumes you already know which side of it you're on.",
        "Next's caching model is famously confusing because it's four separate caches stacked on each other — it gets its own advanced chapter instead of being folded into data fetching.",
        "Deployment and the edge runtime sit at the end of advanced because they're where every earlier decision (rendering strategy, caching, middleware) actually gets tested.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a working site.",
          blurb:
            "Start with the App Router — pages, layouts, and a small site that fetches data, styled and linked together.",
          bullets: [
            "You know React (components, props, state, useEffect)",
            "You haven't built a routed, multi-page Next app yet",
            "You want the file-based routing model once, in order",
          ],
          checkpoint:
            "you can build a small multi-page site with the App Router, fetching data, styled, with images and fonts handled properly.",
          syllabus: [
            {
              title: "What Next.js is & project setup",
              chapter: "next-setup",
              items: ["create-next-app, project structure, file conventions"],
            },
            {
              title: "The App Router",
              chapter: "next-app-router",
              items: ["Pages, layouts, nested routes"],
            },
            {
              title: "Routing",
              chapter: "next-routing",
              items: ["Dynamic routes, route groups, not-found and error pages"],
            },
            {
              title: "Rendering basics",
              chapter: "next-rendering-basics",
              items: ["SSR vs SSG vs CSR — the overview"],
            },
            {
              title: "Data fetching (basic)",
              chapter: "next-data-fetching-basic",
              items: ["fetch in server components, caching defaults (surface level)"],
            },
            {
              title: "Styling in Next",
              chapter: "next-styling",
              items: ["CSS Modules, Tailwind, global styles"],
            },
            {
              title: "Images & fonts",
              chapter: "next-images-fonts",
              items: ["next/image, next/font"],
            },
            {
              title: "Linking & navigation",
              chapter: "next-linking-navigation",
              items: ["next/link, useRouter/useParams/usePathname"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I understand the server/client boundary.",
          blurb:
            "You can route and render. Now learn where server ends and client begins — data fetching, server actions, middleware, and how auth actually fits in.",
          bullets: [
            "Comfortable with the App Router and basic data fetching",
            "You've hit a \"you're importing a Client Component into a Server Component\" error and guessed your way past it",
            "You want a real app — auth, forms, SEO, tested",
          ],
          checkpoint:
            "you can ship an authenticated app with Server Actions, proper metadata, and tests, and explain why each component is server or client.",
          syllabus: [
            {
              title: "Server vs Client Components",
              chapter: "next-server-client-components",
              items: ['The boundary, "use client", composition patterns'],
            },
            {
              title: "Parallel & intercepting routes",
              chapter: "next-parallel-intercepting-routes",
              items: [
                "@slot parallel routes, default.tsx",
                "Intercepting routes — (.), (..), the modal-over-route pattern",
              ],
            },
            {
              title: "Data fetching in depth",
              chapter: "next-data-fetching-depth",
              items: ["Revalidation, cache tags, dynamic vs static rendering"],
            },
            {
              title: "API routes / Route Handlers",
              chapter: "next-route-handlers",
              items: ["Building a backend inside Next with Route Handlers"],
            },
            {
              title: "Server Actions",
              chapter: "next-server-actions",
              items: ["Mutations, forms, useFormStatus / useActionState"],
            },
            {
              title: "Middleware",
              chapter: "next-middleware",
              items: ["Auth checks, redirects, edge middleware"],
            },
            {
              title: "Metadata & SEO",
              chapter: "next-metadata-seo",
              items: ["generateMetadata, sitemap.ts, robots.ts"],
            },
            {
              title: "Environment & config",
              chapter: "next-env-config",
              items: ["Env vars, next.config.js essentials"],
            },
            {
              title: "Authentication in Next",
              chapter: "next-auth",
              items: ["NextAuth/Auth.js patterns"],
            },
            {
              title: "Error handling",
              chapter: "next-error-handling",
              items: ["error.tsx, not-found.tsx, loading.tsx"],
            },
            {
              title: "Testing a Next app",
              chapter: "next-testing",
              items: ["Component testing and route testing"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the cache layers.",
          blurb:
            "ISR, streaming, the four caches stacked on top of each other, and the deployment decisions behind a production Next app.",
          bullets: [
            "You can already ship an authenticated app with Server Actions",
            "You debug stale data and cache-invalidation bugs, not just component bugs",
            "You want the why under ISR, streaming and the edge runtime",
          ],
          checkpoint:
            "you can explain which of Next's four caches is serving a stale response, choose a rendering strategy with tradeoffs, and defend a deployment target (edge vs Node runtime).",
          syllabus: [
            {
              title: "Rendering strategies in depth",
              chapter: "next-rendering-depth",
              items: ["ISR, streaming, partial prerendering"],
            },
            {
              title: "Caching architecture",
              chapter: "next-caching-architecture",
              items: ["The four cache layers: request, data, full route, router"],
            },
            {
              title: "Performance",
              chapter: "next-performance",
              items: ["Bundle analysis, code splitting, Core Web Vitals"],
            },
            {
              title: "Deployment",
              chapter: "next-deployment",
              items: ["Vercel vs self-hosted, edge runtime vs Node runtime"],
            },
            {
              title: "Internationalization",
              chapter: "next-i18n",
              items: ["i18n routing strategies"],
            },
            {
              title: "Monorepos with Next.js",
              chapter: "next-monorepos",
              items: ["Turborepo, shared packages across apps"],
            },
            {
              title: "Advanced Server Actions patterns",
              chapter: "next-server-actions-advanced",
              items: ["Optimistic UI, useOptimistic"],
            },
            {
              title: "Databases in Next",
              chapter: "next-databases",
              items: ["Connection handling in a serverless/edge environment"],
            },
            {
              title: "Security in Next",
              chapter: "next-security",
              items: ["Server Action security, headers, CSP"],
            },
            {
              title: "Migrating Pages Router to App Router",
              chapter: "next-migration",
              items: ["Incremental adoption strategy"],
            },
          ],
        },
      ],
    },
    {
      id: "nestjs",
      category: "backend",
      name: "Nest.js",
      mark: "Ne",
      accent: "red",
      tagline: "Modules, DI, and structure",
      status: "ready",
      notes: "nestjs.html",
      blurb:
        "Dependency injection done properly, modules and providers, pipes and guards, and how a request flows through the app. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "Dependency injection gets a beginner pass (just enough to build something) and a full intermediate chapter — DI is the one idea that makes or breaks how well you understand Nest.",
        "Auth and testing sit in intermediate, same as Node's plain-Express curriculum, because that's genuinely when real Nest work starts.",
        "Microservices and dynamic modules are the deepest, rarest layer — most working Nest developers never build them, but the advanced tier doesn't skip them.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a working resource.",
          blurb:
            "Start with a controller, a provider and a module — the three pieces every Nest app is assembled from — and a small CRUD resource end to end.",
          bullets: [
            "You know Node/Express and basic TypeScript",
            "You haven't organized an app around dependency injection before",
            "You want the core loop — controller, provider, module — once, in order",
          ],
          checkpoint:
            "you can build a small CRUD resource with Nest's CLI, validated input, and a database connection, without copying a tutorial.",
          syllabus: [
            {
              title: "Project setup & the Nest CLI",
              chapter: "nest-setup-cli",
              items: ["Modules, controllers and providers — the overview"],
            },
            {
              title: "Controllers & routing",
              chapter: "nest-controllers-routing",
              items: ["Decorators, request/response, DTOs (intro)"],
            },
            {
              title: "Providers & dependency injection",
              chapter: "nest-providers-di-basics",
              items: ["The basics — @Injectable, constructor injection"],
            },
            {
              title: "Modules",
              chapter: "nest-modules",
              items: ["Organizing an app, imports/exports/providers"],
            },
            {
              title: "Basic validation",
              chapter: "nest-validation-basics",
              items: ["class-validator, pipes (intro)"],
            },
            {
              title: "Configuration",
              chapter: "nest-configuration",
              items: ["@nestjs/config, environment variables"],
            },
            {
              title: "Connecting a database (basics)",
              chapter: "nest-database-basics",
              items: ["TypeORM/Prisma module setup"],
            },
            {
              title: "Building your first CRUD resource",
              chapter: "nest-first-resource",
              items: ["Putting it together: a full resource end to end"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can ship a real Nest service.",
          blurb:
            "You can build a resource. Now learn the request lifecycle in depth, real auth, testing, and the repository patterns behind a production app.",
          bullets: [
            "Comfortable with controllers, providers and modules",
            "You've hit a circular dependency or a scope bug and guessed your way out",
            "You want a tested, authenticated, deployable Nest service",
          ],
          checkpoint:
            "you can ship a tested, authenticated Nest API with guards, interceptors, and a real repository layer.",
          syllabus: [
            {
              title: "Dependency injection in depth",
              chapter: "nest-di-depth",
              items: ["Provider scopes, custom providers, injection tokens"],
            },
            {
              title: "Pipes, guards & interceptors",
              chapter: "nest-pipes-guards-interceptors",
              items: ["The request lifecycle, in order"],
            },
            {
              title: "Middleware in Nest",
              chapter: "nest-middleware",
              items: ["Global vs route-scoped middleware"],
            },
            {
              title: "Exception filters",
              chapter: "nest-exception-filters",
              items: ["Custom error handling"],
            },
            {
              title: "Authentication",
              chapter: "nest-authentication",
              items: ["Passport strategies, JWT guards"],
            },
            {
              title: "Authorization",
              chapter: "nest-authorization",
              items: ["Roles/permissions, custom guards"],
            },
            {
              title: "Testing in Nest",
              chapter: "nest-testing",
              items: ["Unit tests, e2e tests, testing modules"],
            },
            {
              title: "Database & repository patterns",
              chapter: "nest-repository-patterns",
              items: ["TypeORM/Prisma repositories, transactions"],
            },
            {
              title: "OpenAPI/Swagger integration",
              chapter: "nest-openapi-swagger",
              items: ["Documenting a Nest API"],
            },
            {
              title: "Task scheduling & queues",
              chapter: "nest-scheduling-queues",
              items: ["@nestjs/schedule, Bull integration"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the module graph.",
          blurb:
            "Microservices, GraphQL, custom decorators, and the module patterns behind a Nest app that's outgrown a single service.",
          bullets: [
            "You can already ship a tested, authenticated Nest API",
            "You debug DI scope bugs and module boundaries, not just endpoint bugs",
            "You want the why under dynamic modules and Nest's microservice transporters",
          ],
          checkpoint:
            "you can split a Nest app into microservices with a real transporter, add a GraphQL resolver layer, and defend a dynamic-module design.",
          syllabus: [
            {
              title: "Microservices with Nest",
              chapter: "nest-microservices",
              items: ["Transporters (TCP/Redis/Kafka), hybrid apps"],
            },
            {
              title: "GraphQL with Nest",
              chapter: "nest-graphql",
              items: ["Code-first vs schema-first, resolvers"],
            },
            {
              title: "WebSockets & gateways",
              chapter: "nest-websockets-gateways",
              items: ["Building a real-time gateway"],
            },
            {
              title: "Custom decorators & metadata reflection",
              chapter: "nest-custom-decorators",
              items: ["Param decorators, reflect-metadata"],
            },
            {
              title: "Advanced module patterns",
              chapter: "nest-advanced-modules",
              items: ["Dynamic modules, global modules"],
            },
            {
              title: "Performance & caching",
              chapter: "nest-performance-caching",
              items: ["Interceptor-based caching, CacheModule"],
            },
            {
              title: "Monorepo Nest apps",
              chapter: "nest-monorepo",
              items: ["Nx/Nest workspaces"],
            },
            {
              title: "Production readiness",
              chapter: "nest-production-readiness",
              items: ["Health checks, graceful shutdown, logging"],
            },
          ],
        },
      ],
    },
    {
      id: "typescript",
      category: "languages",
      name: "TypeScript",
      mark: "TS",
      accent: "blue",
      tagline: "Types that describe real code",
      status: "ready",
      notes: "typescript.html",
      blurb:
        "Structural typing, generics that stay readable, narrowing, and the compiler settings that actually matter. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "Narrowing and discriminated unions are where most people actually start writing idiomatic TypeScript instead of fighting the compiler — they sit early in intermediate on purpose.",
        "Utility and mapped types get asked about constantly in interviews, but they only click once generics already do — that's why generics comes first.",
        "The compiler API and migrating a real JS codebase are the deepest, least-common layer — most working TS developers never touch them, but the advanced tier doesn't skip them.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can type a real function.",
          blurb:
            "Start with the compiler and the basic type vocabulary — primitives, objects, functions and classes with real types on them.",
          bullets: [
            "You know JavaScript comfortably",
            "You've seen TypeScript in a codebase but never configured it yourself",
            "You want the vocabulary — types, interfaces, generics by name — once, in order",
          ],
          checkpoint:
            "you can add TypeScript to a small JS project, type its functions and objects, and get real compiler errors instead of runtime surprises.",
          syllabus: [
            {
              title: "Setup & the compiler",
              chapter: "ts-setup-compiler",
              items: [
                "tsc, tsconfig.json basics, strict mode (surface level)",
                "ts-node and running TypeScript directly",
              ],
            },
            {
              title: "Basic types",
              chapter: "ts-basic-types",
              items: [
                "Primitives, arrays, tuples",
                "any, unknown, never — and why they're different",
                "Type inference: when you don't need to annotate",
              ],
            },
            {
              title: "Functions",
              chapter: "ts-functions",
              items: ["Parameter and return types, optional and default params", "Function overloads (surface level)"],
            },
            {
              title: "Interfaces & type aliases",
              chapter: "ts-interfaces-aliases",
              items: ["Object shapes, readonly, optional properties", "interface vs type — when it matters"],
            },
            {
              title: "Union & intersection types",
              chapter: "ts-union-intersection",
              items: ["Union & intersection types, basic usage"],
            },
            {
              title: "Enums & literal types",
              chapter: "ts-enums-literals",
              items: ["Enums, const enums, string/number literal types"],
            },
            {
              title: "Classes in TypeScript",
              chapter: "ts-classes",
              items: ["Access modifiers, readonly fields", "implements, abstract classes (surface level)"],
            },
            {
              title: "Working with the DOM & JSON",
              chapter: "ts-dom-json",
              items: ["Typing DOM APIs, event handlers", "Typing JSON data, JSON.parse and unknown"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can design a real type.",
          blurb:
            "You know the vocabulary. Now learn to shape it: narrowing, generics, the utility types everyone uses, and a tsconfig that fits a real project.",
          bullets: [
            "Comfortable with interfaces, unions and basic generics",
            "You've written `as any` to make an error go away and known it was wrong",
            "You want types that describe your actual data, not just satisfy the compiler",
          ],
          checkpoint:
            "you can design a generic, narrowed, well-typed module that a teammate can use without reading its implementation.",
          syllabus: [
            {
              title: "Structural typing & inference in depth",
              chapter: "ts-structural-typing",
              items: [
                "Structural vs nominal typing, excess property checks",
                "Contextual typing, inference in generics",
              ],
            },
            {
              title: "Narrowing",
              chapter: "ts-narrowing",
              items: ["typeof/in/instanceof guards, custom type guards", "Discriminated unions"],
            },
            {
              title: "Runtime validation with Zod",
              chapter: "ts-runtime-validation",
              items: [
                "Why types disappear at runtime — the compile-time/runtime gap",
                "Zod schemas, z.infer, parsing vs validating",
                "Validating API responses and form input at the boundary",
              ],
            },
            {
              title: "Generics",
              chapter: "ts-generics",
              items: ["Generic functions, interfaces and classes", "Constraints, default type parameters"],
            },
            {
              title: "Utility types",
              chapter: "ts-utility-types",
              items: ["Partial, Pick, Omit, Record, ReturnType and friends"],
            },
            {
              title: "Mapped & conditional types",
              chapter: "ts-mapped-conditional",
              items: ["Mapped types, conditional types, the basics of infer"],
            },
            {
              title: "Modules, namespaces & declaration files",
              chapter: "ts-modules-declarations",
              items: ["ESM/CJS module typing, namespaces (when they still matter)", "Writing a .d.ts file"],
            },
            {
              title: "Configuring tsconfig for real projects",
              chapter: "ts-tsconfig-real-projects",
              items: ["target/module/lib/paths, strict family flags one by one"],
            },
            {
              title: "Working with third-party types",
              chapter: "ts-third-party-types",
              items: ["@types packages, module augmentation, ambient declarations"],
            },
            {
              title: "Typing async code",
              chapter: "ts-async-typing",
              items: ["Typing promises, async functions, error handling patterns"],
            },
            {
              title: "Testing typed code",
              chapter: "ts-testing-typed-code",
              items: ["ts-jest/Vitest with TypeScript, type-checking in CI"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can design a type system.",
          blurb:
            "Conditional and recursive types, the compiler API, and the judgment calls behind migrating a real codebase or shipping a type-safe library.",
          bullets: [
            "You can already design generic, narrowed modules",
            "You read library .d.ts files for fun, or at least without flinching",
            "You want the why under template literal types and the compiler itself",
          ],
          checkpoint:
            "you can design a small type-safe library with conditional/mapped types, explain a gnarly inference error, and defend a migration plan from JS to TS.",
          syllabus: [
            {
              title: "Advanced generics",
              chapter: "ts-advanced-generics",
              items: ["Variance (surface level), the infer keyword"],
            },
            {
              title: "Conditional & recursive types",
              chapter: "ts-conditional-recursive-types",
              items: ["Template literal types, recursive type definitions"],
            },
            {
              title: "Type-level programming",
              chapter: "ts-type-level-programming",
              items: ["Branded/opaque types, building a type-safe API surface"],
            },
            {
              title: "Decorators & metadata",
              chapter: "ts-decorators",
              items: ["Decorators, reflect-metadata (surface level)"],
            },
            {
              title: "Structural vs nominal typing tradeoffs",
              chapter: "ts-structural-vs-nominal",
              items: ["When structural typing bites, simulating nominal types"],
            },
            {
              title: "Type-checking performance",
              chapter: "ts-build-performance",
              items: ["Project references, incremental builds, why builds get slow"],
            },
            {
              title: "Monorepo & multi-package setups",
              chapter: "ts-monorepo-setups",
              items: ["Shared tsconfigs, path aliases, package boundaries"],
            },
            {
              title: "Migrating a JS codebase to TypeScript",
              chapter: "ts-migrating-js",
              items: ["allowJs, checkJs, incremental adoption strategy"],
            },
            {
              title: "The TypeScript compiler API",
              chapter: "ts-compiler-api",
              items: ["Writing a simple transform or codemod"],
            },
            {
              title: "End-to-end type safety",
              chapter: "ts-fullstack-type-safety",
              items: ["TypeScript across React, Node and GraphQL boundaries"],
            },
          ],
        },
      ],
    },
    {
      id: "python",
      category: "languages",
      name: "Python",
      mark: "Py",
      accent: "blue",
      tagline: "Readable code, batteries included",
      status: "ready",
      notes: "python.html",
      blurb:
        "The language from first script to production service: data types, functions, classes, the standard library and the tooling around it. It will also cover the parts interviews probe, such as iterators, generators and how the interpreter manages memory.",
      levels: [],
    },
    {
      id: "java",
      category: "languages",
      name: "Java",
      mark: "Jv",
      accent: "orange",
      tagline: "Typed, object-oriented, everywhere",
      status: "ready",
      notes: "java.html",
      blurb:
        "Syntax, classes and interfaces, generics, collections and the streams API, then how the JVM runs your code. It will also cover concurrency and the memory model, which is where most Java interview questions end up.",
      levels: [],
    },
    {
      id: "cpp",
      category: "languages",
      name: "C++",
      mark: "C++",
      accent: "purple",
      tagline: "Close to the machine, on purpose",
      status: "ready",
      notes: "cpp.html",
      blurb:
        "Types, pointers and references, classes, the standard library and how memory is owned and released. It will also cover templates, move semantics and the modern idioms that replace manual memory management.",
      levels: [],
    },
    {
      id: "rust",
      category: "languages",
      name: "Rust",
      mark: "Rs",
      accent: "orange",
      tagline: "Memory safety without a garbage collector",
      status: "ready",
      notes: "rust.html",
      blurb:
        "Ownership, borrowing and lifetimes first, since everything else in Rust rests on them. It will then cover traits, error handling, iterators and concurrency, and how to read the compiler's complaints.",
      levels: [],
    },
    {
      id: "ruby",
      category: "languages",
      name: "Ruby",
      mark: "Rb",
      accent: "red",
      tagline: "Expressive code that reads like prose",
      status: "ready",
      notes: "ruby.html",
      blurb:
        "Objects, blocks and the core library, then modules, metaprogramming and how Ruby resolves a method call. It will also cover the conventions that make a Rails codebase easy to read.",
      levels: [],
    },
    {
      id: "go",
      category: "languages",
      name: "Go",
      mark: "Go",
      accent: "teal",
      tagline: "Small language, strong concurrency",
      status: "ready",
      notes: "go.html",
      blurb:
        "Types, slices and maps, interfaces, errors and packages, then goroutines and channels. It will also cover the standard library, testing and how to build and ship a small service.",
      levels: [],
    },
    {
      id: "node",
      category: "backend",
      name: "Node.js",
      mark: "No",
      accent: "mint",
      tagline: "The runtime on the server side",
      status: "ready",
      notes: "node.html",
      blurb:
        "The other runtime around the same engine: modules, streams, the event loop phases, and how I/O really works. Beginner through advanced, laid out the same way as the rest of the shelf — the shelf is up, each section opens the moment it's written.",
      curriculumNotes: [
        'The event loop shows up twice on purpose — once as "here\'s the shape" in beginner, once as "here\'s why your app actually stalled" in advanced, with real profiling in between.',
        "Databases, auth and testing sit in the intermediate tier because that's when most real Node work actually starts — a server that can't persist or verify anything isn't a backend yet.",
        "Native addons and building a custom renderer for Node's internals are the deepest, rarest layer — most working backend engineers never need them, but the advanced tier doesn't skip them.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a working server.",
          blurb:
            "Start with a process that talks over a socket. The runtime, modules, the file system, and a small HTTP API — the loop every Node backend is built from.",
          bullets: [
            "You know JavaScript basics (functions, arrays, objects, async/await)",
            "You haven't run JS outside a browser tab before",
            "You want the core loop — request in, response out — once, in order",
          ],
          checkpoint:
            "you can build a small CRUD API with Express, reading and writing a file or a simple store, without copying a tutorial.",
          syllabus: [
            {
              title: "Runtime & tooling",
              chapter: "node-runtime-tooling",
              items: [
                "What Node is: V8 + libuv, how it differs from the browser",
                "node, npm, npx and the REPL",
                "Node globals vs browser globals",
              ],
            },
            {
              title: "Modules & npm",
              chapter: "node-modules-npm",
              items: [
                "CommonJS require/module.exports",
                'ESM in Node ("type": "module", import/export)',
                "package.json, npm install, scripts, semver",
              ],
            },
            {
              title: "File system & paths",
              chapter: "node-fs-paths",
              items: ["fs read/write — sync vs async vs promises API", "The path module, __dirname vs import.meta.url"],
            },
            {
              title: "Core HTTP",
              chapter: "node-http-core",
              items: ["The http module: creating a server", "Request and response objects, basic routing by hand"],
            },
            {
              title: "Express basics",
              chapter: "node-express-basics",
              items: ["Routes, middleware, req/res", "Serving static files, parsing JSON bodies"],
            },
            {
              title: "Environment & config",
              chapter: "node-env-config",
              items: [
                "process.env, .env files, process.argv",
                "The process object: exit codes, signals (surface level)",
              ],
            },
            {
              title: "Async in Node",
              chapter: "node-async",
              items: ["Callbacks and the error-first convention", "util.promisify, async/await with fs and http"],
            },
            {
              title: "Error handling & debugging",
              chapter: "node-error-handling-debugging",
              items: [
                "try/catch, uncaughtException and unhandledRejection (surface level)",
                "console, node --inspect, reading a stack trace",
              ],
            },
            {
              title: "Building your first API",
              chapter: "node-first-api",
              items: ["Putting it together: a small CRUD API end to end"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can ship a real backend.",
          blurb:
            "You can build a server. Now learn what makes it a real service: the event loop under load, streams, a real database, auth, tests, and how it actually gets deployed.",
          bullets: [
            "Comfortable with Express, async/await and basic file I/O",
            "You've hit a blocked event loop or a memory-hungry endpoint and guessed your way out",
            "You want a real, tested, deployable service — not a toy server",
          ],
          checkpoint:
            "you can ship a tested REST API with a real database, auth, structured logging, and a Docker image someone else can run.",
          syllabus: [
            {
              title: "The event loop in Node",
              chapter: "node-event-loop",
              items: [
                "libuv phases: timers, poll, check, close callbacks",
                "Timers vs setImmediate vs microtasks in Node",
              ],
            },
            {
              title: "EventEmitter & the observer pattern",
              chapter: "node-event-emitter",
              items: [
                "The EventEmitter class — on/emit/once/removeListener",
                "Why http, streams and most of Node's core API extend it",
                "Custom events, error events, the maxListeners warning",
              ],
            },
            {
              title: "Streams & buffers",
              chapter: "node-streams-buffers",
              items: ["Readable, writable, duplex and transform streams", "Piping, backpressure, the Buffer type"],
            },
            {
              title: "REST APIs at scale",
              chapter: "node-rest-apis-scale",
              items: ["Middleware chains and error-handling middleware", "Request validation (Zod/Joi)"],
            },
            {
              title: "REST API design principles",
              chapter: "node-api-design",
              items: [
                "Versioning, pagination, filtering, sorting",
                "Idempotency, and using status codes correctly",
                "API docs (OpenAPI/Swagger), HATEOAS (surface level)",
              ],
            },
            {
              title: "Databases",
              chapter: "node-databases",
              items: ["SQL and NoSQL clients, connection pooling", "Migrations and ORMs (Prisma, Mongoose)"],
            },
            {
              title: "Caching with Redis",
              chapter: "node-caching",
              items: [
                "Cache-aside vs write-through, TTLs and invalidation",
                "Redis as a cache vs Redis as a queue backend",
              ],
            },
            {
              title: "Authentication & sessions",
              chapter: "node-auth-sessions",
              items: ["JWTs, cookies, bcrypt", "Sessions and CSRF basics"],
            },
            {
              title: "Testing Node apps",
              chapter: "node-testing",
              items: ["Jest/Vitest, supertest for HTTP", "Mocking, fixtures, test databases"],
            },
            {
              title: "Child processes & the OS",
              chapter: "node-child-processes-os",
              items: ["spawn, exec, fork", "The os module"],
            },
            {
              title: "Logging & monitoring",
              chapter: "node-logging-monitoring",
              items: ["Structured logging: morgan, winston, pino", "Health checks"],
            },
            {
              title: "Security fundamentals",
              chapter: "node-security-fundamentals",
              items: ["helmet, input sanitization, rate limiting, CORS"],
            },
            {
              title: "Real-time with WebSockets",
              chapter: "node-websockets",
              items: ["ws and Socket.IO basics"],
            },
            {
              title: "Background jobs & queues",
              chapter: "node-background-jobs",
              items: ["Cron jobs, Redis-backed queues (BullMQ)"],
            },
            {
              title: "Deployment basics",
              chapter: "node-deployment-basics",
              items: ["Process managers (PM2), Docker basics", "Config across environments"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the runtime under load.",
          blurb:
            "libuv internals, worker threads, profiling a leak, and the architecture decisions behind every production Node service you've ever deployed.",
          bullets: [
            "You can already ship a tested, deployed REST API",
            "You debug latency spikes and memory leaks, not just bugs",
            "You want the why under the event loop, streams and scaling",
          ],
          checkpoint:
            "you can profile a memory leak from a heap snapshot, explain why an endpoint blocked the event loop, and defend a scaling decision (cluster vs workers vs microservices) with tradeoffs.",
          syllabus: [
            {
              title: "Node internals",
              chapter: "node-internals",
              items: ["The libuv thread pool, event loop phases in depth", "process.nextTick, microtask starvation"],
            },
            {
              title: "Worker threads & clustering",
              chapter: "node-worker-threads-clustering",
              items: ["worker_threads for CPU-bound work", "The cluster module, scaling across cores"],
            },
            {
              title: "Streams at scale",
              chapter: "node-streams-scale",
              items: ["Custom streams, transform pipelines", "Backpressure tuning, Web Streams in Node"],
            },
            {
              title: "Performance & profiling",
              chapter: "node-performance-profiling",
              items: ["--prof, clinic.js, heap snapshots", "Memory leaks, flame graphs, benchmarking"],
            },
            {
              title: "AsyncLocalStorage & async_hooks",
              chapter: "node-async-local-storage",
              items: ["Request-scoped context without threading params", "Structured concurrency, cancellation"],
            },
            {
              title: "Scalable architectures",
              chapter: "node-scalable-architectures",
              items: ["Microservices and service boundaries", "API gateways and service discovery (surface level)"],
            },
            {
              title: "Message queues & event-driven systems",
              chapter: "node-message-queues",
              items: [
                "RabbitMQ vs Kafka: topics, partitions, consumer groups",
                "At-least-once vs exactly-once delivery, dead-letter queues",
                "Event-driven architecture vs request/response",
              ],
            },
            {
              title: "Serverless architectures",
              chapter: "node-serverless",
              items: [
                "The execution model: Lambda, Vercel, Cloudflare Workers",
                "Cold starts, statelessness, timeouts",
                "When serverless helps, and when it doesn't",
              ],
            },
            {
              title: "GraphQL & advanced APIs",
              chapter: "node-graphql-apis",
              items: ["Schema design, the N+1 problem, dataloaders"],
            },
            {
              title: "Security in depth",
              chapter: "node-security-depth",
              items: ["OWASP for Node APIs, prototype pollution", "Dependency auditing, secrets management"],
            },
            {
              title: "Native addons",
              chapter: "node-native-addons",
              items: ["N-API basics, when to reach for native code"],
            },
            {
              title: "Observability",
              chapter: "node-observability",
              items: ["Distributed tracing (OpenTelemetry), metrics, APM tooling"],
            },
            {
              title: "TypeScript in Node at scale",
              chapter: "node-typescript-scale",
              items: ["tsconfig for Node, ts-node vs a build step", "Typed environment and config"],
            },
            {
              title: "Build tooling & monorepos",
              chapter: "node-build-tooling-monorepos",
              items: ["Bundling server code, ESM/CJS interop edge cases", "Monorepo tooling for Node services"],
            },
            {
              title: "CI/CD pipelines",
              chapter: "node-ci-cd",
              items: [
                "Pipeline stages: lint, test, build, deploy",
                "GitHub Actions (or equivalent) for a Node service",
                "Environments, secrets in CI, deployment gates",
              ],
            },
            {
              title: "Production readiness",
              chapter: "node-production-readiness",
              items: ["Graceful shutdown, zero-downtime deploys", "Circuit breakers, retries with backoff"],
            },
            {
              title: "Advanced HTTP",
              chapter: "node-advanced-http",
              items: ["HTTP/2, keep-alive tuning, compression, caching headers"],
            },
          ],
        },
      ],
    },
    {
      id: "architecture",
      name: "How this is built",
      mark: "▤",
      accent: "blue",
      tagline: "The system design of this site",
      status: "ready",
      notes: "architecture.html",
      blurb:
        "A worked example rather than a lesson: the architecture of the site you are reading. The request path, the build, the content model, where state lives, how the playground runs code without a server, and what would break first. Every figure was measured against the running site.",
      curriculumNotes: [
        "This is the only topic on the shelf about the site itself, which is why it reads as a reference rather than a course \u2014 there is no exercise to do, only a system to understand.",
        "The advanced tier is the point of it. Anyone can describe an architecture that works; the chapters on performance, current health and what breaks first are the ones that make it a design review rather than a tour.",
        "It doubles as the missing practice for System Design: a real system, with real numbers, including the parts that are wrong.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I want to know what this thing is.",
          blurb:
            "Orientation \u2014 the one decision that shaped the site, every dependency and why it is there, where the code lives, how the content is modelled, and what is written versus what is still an outline.",
          bullets: [
            "You have opened the repository and want the map",
            "You want the stack without reading package.json",
            "You want to know what is real and what is planned",
          ],
          checkpoint: "you can say what the site is built from and why it has no database",
          syllabus: [
            {
              title: "What this site is",
              chapter: "arch-overview",
              items: [
                "One decision shaped everything else: the site is a build artifact, and the heavy work runs in your browser.",
              ],
            },
            {
              title: "The tech stack",
              chapter: "arch-tech-stack",
              items: ["Every dependency, what it does here, where it runs, and what it would cost to remove."],
            },
            {
              title: "Where everything lives",
              chapter: "arch-repo-map",
              items: ["Ten directories, the rule each one follows, and the places the rules bend."],
            },
            {
              title: "The content model",
              chapter: "arch-content-model",
              items: ["Four types, two special cases, and one record that turns into several routes."],
            },
            {
              title: "What is written and what is not",
              chapter: "arch-coming-soon",
              items: ["Seven of twenty-one topics are written. The other fourteen say so rather than pretending."],
            },
            {
              title: "Every route and why the URLs look the way they do",
              chapter: "arch-routes",
              items: ["53 pages, 27 route handlers, the metadata files, and the links that live after the # sign."],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I want to know how it runs.",
          blurb:
            "The moving parts: what happens on a request, how 559 pages are produced, where the server ends and the browser begins, where a reader's state lives, how the playground executes code, the four endpoints, and search without a search service.",
          bullets: [
            "You are comfortable with the map and want the mechanics",
            "You want to know why every page route is static",
            "You want the server/client boundary explained with numbers",
          ],
          checkpoint: "you can trace a request from the browser to the file that answers it",
          syllabus: [
            {
              title: "What happens when you open a page",
              chapter: "arch-request-path",
              items: [
                "Every page and every JSON file is already a file when you ask for it. Four handlers under /api are the only code that runs per request, plus one quiet exception.",
              ],
            },
            {
              title: "How 1,762 files get made",
              chapter: "arch-build",
              items: [
                "One source of truth, one pass, and every page, index, test case and preview image is derived from it in about thirty seconds.",
              ],
            },
            {
              title: "Server, client, and the line between them",
              chapter: "arch-rendering",
              items: [
                "Every page is rendered on the server once, at build time. The work is in deciding what crosses into the browser and making sure the first client render matches what the server wrote.",
              ],
            },
            {
              title: "Where a reader's state lives",
              chapter: "arch-state",
              items: [
                "Thirty-six localStorage keys, two sessionStorage keys, a query string and a URL hash. There are no cookies; an optional account copies the learning keys to a database so they follow you.",
              ],
            },
            {
              title: "An editor inside a web page",
              chapter: "arch-playground",
              items: [
                "CodeMirror, a worker full of tools, files that live in localStorage, and links that carry code.",
              ],
            },
            {
              title: "Eleven languages, no server",
              chapter: "arch-runtimes",
              items: [
                "Three workers, two iframes, one database on the main thread, and a C compiler that downloads itself.",
              ],
            },
            {
              title: "How an answer gets checked",
              chapter: "arch-grading",
              items: [
                "Tests written once in JavaScript, replayed in six other languages, and a React sandbox in an iframe.",
              ],
            },
            {
              title: "Stepping through a run",
              chapter: "arch-debugger",
              items: ["Record every statement once, then scrub through the recording as if it were live."],
            },
            {
              title: "The whiteboard",
              chapter: "arch-whiteboard",
              items: ["An infinite SVG board built on plain arrays, pure functions and one history stack."],
            },
            {
              title: "The mock interview engine",
              chapter: "arch-mock",
              items: ["A loop planner, a pure session reducer and a hiring committee, all in the browser."],
            },
            {
              title: "Every endpoint, and how each one fails",
              chapter: "arch-apis",
              items: [
                "Four route handlers run per request, and three families of JSON routes were run once, at build time. This chapter covers what each takes, what it caches and what the reader sees when it breaks.",
              ],
            },
            {
              title: "Search without a search service",
              chapter: "arch-search",
              items: [
                "Twenty-one JSON files written at build time, fetched on the first keystroke and scanned in the browser, with a test that fails the build when one grows too large.",
              ],
            },
            {
              title: "The design system",
              chapter: "arch-design-system",
              items: [
                "Nine themes and seven fonts as CSS variables, two page shells, and the checks that keep them readable.",
              ],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I want to know whether it holds up.",
          blurb:
            "The design review: what was measured and what changed, the security posture, what the local checks cover, the current health of the project including what is failing, what breaks first under pressure, and what is next.",
          bullets: [
            "You want the regressions, not the highlights",
            "You want to know where this design stops being right",
            "You are looking for a worked example for a design interview",
          ],
          checkpoint: "you can name what would break first, and what it would take to fix",
          syllabus: [
            {
              title: "Performance, and how it is kept",
              chapter: "arch-performance",
              items: [
                "Budgets that fail the check, code that loads only when it is asked for, and two places where the browser is told to skip work.",
              ],
            },
            {
              title: "Security: strangers' code and strangers' links",
              chapter: "arch-security",
              items: [
                "Code runs in workers and sandboxed frames, share links are parsed as hostile, and a policy says who the page may talk to.",
              ],
            },
            {
              title: "Tests and hooks",
              chapter: "arch-testing",
              items: [
                "Unit tests, one small browser smoke spec, and one test that checks what these pages say about the site.",
              ],
            },
            {
              title: "How code reaches readers",
              chapter: "arch-delivery",
              items: [
                "A branch, a preview, a merge, and a daily job that deletes what Vercel would otherwise keep forever.",
              ],
            },
            {
              title: "Current health: what is actually wrong",
              chapter: "arch-health",
              items: [
                "The checks pass. The debt is in a stuck framework version, a few very large files, repeated code, and documents that have drifted from the code.",
              ],
            },
            {
              title: "What breaks first",
              chapter: "arch-scaling",
              items: [
                "Traffic is the least of it. The limits that are close are a search index, a storage plan and a few files that grow with every exercise.",
              ],
            },
            {
              title: "What is missing on purpose, and what is next",
              chapter: "arch-roadmap",
              items: [
                "Half of the old list has shipped. What is left is a schema, offline reading, accounts, and a short list this rewrite turned up.",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "git",
      category: "engineering",
      name: "Git",
      mark: "⑂",
      accent: "yellow",
      tagline: "Commits, branches, and undo",
      status: "ready",
      notes: "git.html",
      blurb: "What a commit really is, how branches move, rebase vs merge, and how to undo anything without panic.",
    },
    {
      id: "interview",
      name: "Interview book",
      mark: "◎",
      accent: "red",
      tagline: "Every round, every question, the answer",
      status: "ready",
      notes: "interview.html",
      blurb:
        "The whole loop, in order — screening call through the offer number. What each round is really testing, the answer, the code, the wrong answer that loses the room, and the follow-up they push with next.",
    },
    {
      id: "dsa",
      category: "cs",
      name: "DSA",
      mark: "Σ",
      accent: "ink",
      tagline: "Patterns, not puzzle answers",
      status: "ready",
      completion: "quiz",
      notes: "dsa.html",
      blurb:
        'Complexity you can estimate, every classic pattern from two pointers to segment trees, and the interview strategy to turn all of it into offers. Beginner through advanced, laid out the same way as the rest of the shelf — built for top-tier interview prep, not just "pass an easy problem."',
      curriculumNotes: [
        "This curriculum is deliberately pattern-first, not problem-first — every chapter is \"the shape of problem this solves,\" because that's what actually transfers to a problem you've never seen in an interview.",
        "Trees and graphs each get a structure chapter and a problems chapter, with the topics that depend on them (BSTs, grid BFS, topological sort, tries, the monotonic stack) placed in intermediate right after, because that split is where most intermediate candidates plateau.",
        "Interview strategy is its own advanced chapter, not an afterthought — knowing the patterns and communicating your thinking clearly under pressure are different skills, and top offers depend on both.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can solve easy problems reliably.",
          blurb:
            "Start with complexity analysis and the JavaScript toolkit, then what every pattern is built from: arrays, prefix sums, hashing, two pointers, sliding window, binary search, recursion, sorting, stacks and linked lists.",
          bullets: [
            "You know JavaScript's arrays, objects and functions comfortably",
            "You can solve some LeetCode Easy problems, slowly, by trial and error",
            "You want Big-O and the foundational patterns once, in order",
          ],
          checkpoint:
            "you can solve most LeetCode Easy problems in one pass, state the time/space complexity of your solution without guessing, and recognize which basic pattern a new problem wants.",
          syllabus: [
            {
              title: "Complexity analysis",
              chapter: "dsa-complexity-analysis",
              items: ["Big-O, time/space tradeoffs, analyzing your own code"],
            },
            {
              title: "The JavaScript toolkit for DSA",
              chapter: "dsa-js-toolkit",
              items: [
                "Map, Set and array operation costs",
                "Comparators for sort",
                "No built-in heap, deque or TreeMap, and what to do instead",
                "The head-index queue",
                "Recursion depth limits",
                "String building",
                "Typed arrays",
              ],
            },
            {
              title: "Arrays & strings",
              chapter: "dsa-arrays-strings",
              items: ["Fundamentals, in-place operations, common gotchas"],
            },
            {
              title: "Prefix sums and difference arrays",
              chapter: "dsa-prefix-sums",
              items: [
                "Prefix array and range sums",
                "Prefix sums with a hash map: subarray sum equals k, with negatives",
                "Difference arrays",
                "2D prefix sums",
              ],
            },
            {
              title: "Hashing",
              chapter: "dsa-hashing",
              items: ["Hash maps/sets — when they turn O(n²) into O(n)"],
            },
            {
              title: "Two pointers",
              chapter: "dsa-two-pointers",
              items: ["Opposite-end pointers, fast/slow pointers"],
            },
            {
              title: "Sliding window",
              chapter: "dsa-sliding-window",
              items: ["Fixed-size and variable-size windows"],
            },
            {
              title: "Binary search",
              chapter: "dsa-binary-search",
              items: ["On sorted arrays, and on the answer itself"],
            },
            {
              title: "Basic recursion",
              chapter: "dsa-basic-recursion",
              items: ["Base cases, the call stack, drawing a recursion tree"],
            },
            {
              title: "Sorting algorithms",
              chapter: "dsa-sorting-algorithms",
              items: ["How they work, when to use which, stability"],
            },
            {
              title: "Stacks & queues",
              chapter: "dsa-stacks-queues",
              items: ["The pattern, and a first look at monotonic stacks"],
            },
            {
              title: "Linked lists",
              chapter: "dsa-linked-lists",
              items: ["Traversal, reversal, fast/slow pointer tricks"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can solve mediums and recognize the pattern fast.",
          blurb:
            "You have the toolkit. Now learn the structures and techniques that cover most real interview questions: trees and BSTs, graphs and grid BFS, topological sort, backtracking, DP, greedy, tries, the monotonic stack, bit tricks and math.",
          bullets: [
            "Comfortable with two pointers, sliding window and basic recursion",
            "You can solve LeetCode Mediums, but slower than you'd like in a live interview",
            "You want tree/graph/DP problems to stop feeling like a fresh puzzle every time",
          ],
          checkpoint:
            "you can solve most LeetCode Medium problems within a 30-45 minute interview window, and explain why you reached for that pattern before you've finished coding it.",
          syllabus: [
            {
              title: "Trees",
              chapter: "dsa-trees",
              items: ["Binary trees, traversals (in/pre/post-order), BST properties"],
            },
            {
              title: "BST operations and ordered data",
              chapter: "dsa-bst-operations",
              items: [
                "Insert, delete, successor and kth smallest",
                "BST iterator",
                "No TreeMap in JavaScript: sorted array with binary search, and heaps",
              ],
            },
            {
              title: "Tree problems in depth",
              chapter: "dsa-tree-problems",
              items: ["Construction, LCA, balance checks, serialization"],
            },
            {
              title: "Heaps & priority queues",
              chapter: "dsa-heaps-priority-queues",
              items: ["The pattern, top-K problems"],
            },
            {
              title: "Graphs: representation & traversal",
              chapter: "dsa-graphs-representation-traversal",
              items: ["Adjacency list/matrix, BFS/DFS"],
            },
            {
              title: "BFS on grids and implicit graphs",
              chapter: "dsa-grid-bfs",
              items: ["Direction arrays", "Distance layers", "Multi-source BFS", "Word-ladder style state graphs"],
            },
            {
              title: "Graph problems",
              chapter: "dsa-graph-problems",
              items: ["Connected components, cycle detection, bipartite checks"],
            },
            {
              title: "Topological patterns",
              chapter: "dsa-topological-patterns",
              items: ["Kahn and DFS order, course scheduling, alien dictionary, longest path in a DAG"],
            },
            {
              title: "Backtracking",
              chapter: "dsa-backtracking",
              items: ["Subsets, permutations, combinations, the N-Queens pattern"],
            },
            {
              title: "Dynamic programming: 1D",
              chapter: "dsa-dp-1d",
              items: ["Memoization to tabulation, the classic 1D problems"],
            },
            {
              title: "Dynamic programming: 2D",
              chapter: "dsa-dp-2d",
              items: ["Grid DP, the knapsack pattern"],
            },
            {
              title: "DP state machines and the knapsack family",
              chapter: "dsa-dp-state-machines",
              items: ["Stock buy and sell series", "0/1, unbounded and bounded knapsack", "Subset sum and partition"],
            },
            {
              title: "Greedy algorithms",
              chapter: "dsa-greedy",
              items: ["When greedy actually works, interval scheduling"],
            },
            {
              title: "Intervals",
              chapter: "dsa-intervals",
              items: ["Merge, insert, overlap problems"],
            },
            {
              title: "Bit manipulation",
              chapter: "dsa-bit-manipulation",
              items: ["Common tricks, XOR-based patterns"],
            },
            {
              title: "Matrix problems",
              chapter: "dsa-matrix-problems",
              items: ["Traversal patterns, rotation, spiral order"],
            },
            {
              title: "Tries",
              chapter: "dsa-tries",
              items: ["Implementation, word search / autocomplete-style problems"],
            },
            {
              title: "Monotonic stack & queue in depth",
              chapter: "dsa-monotonic-stack-queue",
              items: ["Next-greater-element and sliding-window-maximum patterns"],
            },
            {
              title: "Math for interviews",
              chapter: "dsa-math",
              items: [
                "gcd and lcm",
                "Modulo 1e9+7",
                "BigInt and safe integers",
                "Modular fast power",
                "Sieve of Eratosthenes",
                "nCr mod p and the modular inverse",
              ],
            },
            {
              title: "Design and simulation problems",
              chapter: "dsa-design-simulation",
              items: [
                "Iterators: flatten nested list, peeking, zigzag",
                "Tic-Tac-Toe and Snake with O(1) state",
                "Time-versioned data: snapshot array, browser history",
                "Feeds: merging k streams with a heap (Design Twitter)",
                "Logs and counters: hit counter, rate limiter, underground system",
                "Operation tables and invariants for any design question",
              ],
            },
            {
              title: "Divide and conquer and selection",
              chapter: "dsa-divide-conquer",
              items: [
                "The split, solve, combine template and its recurrence",
                "Quickselect: Lomuto, Hoare, random pivot, three-way",
                "Merge-sort counting: inversions, reverse pairs, smaller after self",
                "Maximum subarray by divide and conquer, and why Kadane wins",
                "Skyline merge, closest pair idea, different ways to add parentheses",
                "The n log n lower bound for comparison sorts",
              ],
            },
            {
              title: "Randomization and sampling",
              chapter: "dsa-randomization-sampling",
              items: [
                "Fisher-Yates and why a sort-based shuffle is biased",
                "Reservoir sampling, k = 1 and k > 1, with the proof",
                "Weighted random pick with prefix sums and binary search",
                "Rejection sampling: rand10 from rand7, random point in a circle",
                "Random pick index and linked list random node",
                "Expected versus worst-case wording in interviews",
              ],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can solve hards and design the efficient answer.",
          blurb:
            "Advanced DP, union-find, shortest paths, spanning trees, SCC and bridges, segment trees and sparse tables — plus the interview strategy that turns pattern knowledge into offers.",
          bullets: [
            "You can already solve most Mediums within an interview window",
            "LeetCode Hards feel possible, not hopeless, but still take too long",
            "You want the deepest structures and a real interview strategy, not just more problems",
          ],
          checkpoint:
            "you can solve most LeetCode Hard problems by recognizing which advanced structure or DP shape it wants, and run a full mock interview — thinking out loud, handling a hint, landing on a working solution.",
          syllabus: [
            {
              title: "Advanced DP",
              chapter: "dsa-advanced-dp",
              items: ["DP on trees, bitmask DP, digit and interval DP"],
            },
            {
              title: "Union-Find (Disjoint Set)",
              chapter: "dsa-union-find",
              items: ["Path compression, union by rank, real applications"],
            },
            {
              title: "Advanced graph algorithms",
              chapter: "dsa-advanced-graph-algorithms",
              items: ["Dijkstra, Bellman-Ford, shortest paths"],
            },
            {
              title: "Minimum Spanning Tree",
              chapter: "dsa-minimum-spanning-tree",
              items: ["Kruskal's and Prim's algorithms"],
            },
            {
              title: "Advanced graphs: SCC, bridges, Euler paths, LCA",
              chapter: "dsa-graph-structure",
              items: [
                "Tarjan and Kosaraju for strongly connected components",
                "Bridges and articulation points",
                "Euler paths: reconstruct itinerary",
                "LCA by binary lifting",
              ],
            },
            {
              title: "Segment trees & Fenwick trees",
              chapter: "dsa-segment-fenwick-trees",
              items: ["Range queries, point updates"],
            },
            {
              title: "Sparse tables and range tricks",
              chapter: "dsa-sparse-table",
              items: ["Range minimum queries", "Binary lifting reuse", "Square-root decomposition"],
            },
            {
              title: "String algorithms",
              chapter: "dsa-string-algorithms",
              items: ["KMP, Rabin-Karp, longest-palindromic-substring techniques"],
            },
            {
              title: "Design problems",
              chapter: "dsa-design-problems",
              items: ["LRU/LFU cache, designing a data structure from requirements"],
            },
            {
              title: "Advanced backtracking",
              chapter: "dsa-advanced-backtracking",
              items: ["Pruning strategies, constraint satisfaction"],
            },
            {
              title: "Game theory and probability DP",
              chapter: "dsa-games-probability-dp",
              items: [
                "Win and lose states, and minimax turned into DP",
                "Score-difference DP: stone game, predict the winner",
                "Bitmask-memoized games: can I win",
                "Nim and XOR, Sprague-Grundy awareness",
                "Expected value by linearity and by DP",
                "Probability DP and floating-point limits",
              ],
            },
            {
              title: "Ordered sets without a TreeMap",
              chapter: "dsa-ordered-structures",
              items: [
                "The ordered-set API: floor, ceiling, rank, range",
                "Sorted array plus binary search, and its insert cost",
                "Sqrt-bucket sorted list, treap or skip list from scratch",
                "Interval maps: My Calendar I, II and III",
                "Sliding window median and contains duplicate III",
                "When a Fenwick tree over compressed coordinates is easier",
              ],
            },
            {
              title: "Sweep line, offline queries and geometry",
              chapter: "dsa-sweep-line-geometry",
              items: [
                "Event sorting and tie-breaking, the active set",
                "The skyline problem and rectangle union",
                "Offline queries sorted by key, coordinate compression",
                "Cross product, orientation and segment intersection",
                "Rectangle overlap and area, slope hashing with gcd",
                "Convex hull by monotone chain",
              ],
            },
            {
              title: "Interview strategy",
              chapter: "dsa-interview-strategy",
              items: [
                "Approaching an unseen problem, thinking out loud, handling hints",
                "Practise the full round in the mock interview and the interview book",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "docker",
      category: "devops",
      name: "Docker",
      mark: "🐳",
      accent: "ink",
      tagline: "Images, containers, and Compose",
      status: "ready",
      notes: "docker.html",
      blurb:
        "What a container actually is, writing a Dockerfile that doesn't bloat, and the Compose/registry/CI workflow behind a real deployment. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        'Compose shows up in beginner as "run two containers together" and again in intermediate as "run them correctly" — healthchecks and dependency order aren\'t optional once a real app has a database.',
        'Registries and CI get their own intermediate chapter because "it works on my machine" usually breaks exactly at the push-an-image step.',
        'Orchestration (Kubernetes/Swarm) is deliberately kept to "when you need it" — this curriculum teaches Docker deeply, not Kubernetes shallowly.',
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can containerize a working app.",
          blurb:
            "Start with what a container actually is, then a Dockerfile, then running it — and a small multi-container app with Compose.",
          bullets: [
            "You've run `docker run` off a tutorial without knowing what happened",
            "You haven't written a Dockerfile from scratch",
            "You want images, containers and Compose once, in order",
          ],
          checkpoint:
            "you can containerize a small app with its own Dockerfile and run it alongside a database using Compose, without copying a tutorial.",
          syllabus: [
            {
              title: "What containers are",
              chapter: "docker-what-are-containers",
              items: ["Images vs containers, Docker vs VMs"],
            },
            {
              title: "Dockerfile basics",
              chapter: "docker-dockerfile-basics",
              items: ["FROM/COPY/RUN/CMD, building an image"],
            },
            {
              title: "Running containers",
              chapter: "docker-running-containers",
              items: ["docker run, ports, volumes (intro), env vars"],
            },
            {
              title: "The Docker CLI",
              chapter: "docker-cli",
              items: ["ps/logs/exec/stop/rm, image management"],
            },
            {
              title: ".dockerignore & build context",
              chapter: "docker-dockerignore-context",
              items: ["What gets sent to the daemon, and why it's slow without this"],
            },
            {
              title: "Multi-stage builds (intro)",
              chapter: "docker-multistage-builds-intro",
              items: ["Why a build stage shouldn't ship in the final image"],
            },
            {
              title: "Docker Compose basics",
              chapter: "docker-compose-basics",
              items: ["Services, one multi-container app"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can ship a real image.",
          blurb:
            "You can containerize an app. Now learn to do it well: caching, networking, persistence, and the registry/CI workflow that gets it to production.",
          bullets: [
            "Comfortable with a Dockerfile and basic Compose",
            "You've waited on a slow rebuild or a stale volume and guessed your way past it",
            "You want an image small and fast enough to actually deploy",
          ],
          checkpoint:
            "you can write a cache-efficient, non-root Dockerfile, wire real networking and persistence in Compose, and push a tagged image through CI.",
          syllabus: [
            {
              title: "Dockerfile best practices",
              chapter: "docker-dockerfile-best-practices",
              items: ["Layer caching, image size, non-root users"],
            },
            {
              title: "Networking",
              chapter: "docker-networking",
              items: ["Bridge networks, container-to-container communication"],
            },
            {
              title: "Volumes & persistence",
              chapter: "docker-volumes-persistence",
              items: ["Named volumes vs bind mounts"],
            },
            {
              title: "Docker Compose in depth",
              chapter: "docker-compose-depth",
              items: ["Dependencies, healthchecks, profiles"],
            },
            {
              title: "Environment-specific configs",
              chapter: "docker-env-configs",
              items: ["Dev vs prod compose files"],
            },
            {
              title: "Debugging containers",
              chapter: "docker-debugging",
              items: ["exec, logs, inspecting layers"],
            },
            {
              title: "Registries",
              chapter: "docker-registries",
              items: ["Docker Hub, pushing/pulling, tagging strategy"],
            },
            {
              title: "Docker with CI/CD",
              chapter: "docker-ci-cd",
              items: ["Building and pushing images in a pipeline"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the build and the daemon.",
          blurb:
            "Build caching internals, security hardening, and the orchestration decisions behind a container platform running in production.",
          bullets: [
            "You can already ship a small, cached, non-root image through CI",
            'You debug slow builds and container security findings, not just "it won\'t start"',
            "You want the why under namespaces, cgroups and BuildKit",
          ],
          checkpoint:
            "you can profile and shrink a slow build, defend a hardening checklist for a production image, and explain when Docker Compose stops being enough.",
          syllabus: [
            {
              title: "Orchestration basics",
              chapter: "docker-orchestration-basics",
              items: ["When you need Kubernetes or Swarm"],
            },
            {
              title: "Security",
              chapter: "docker-security",
              items: ["Image scanning, least privilege, secrets management"],
            },
            {
              title: "Build performance",
              chapter: "docker-build-performance",
              items: ["BuildKit caching strategies, image layer optimization"],
            },
            {
              title: "Production Compose / Swarm",
              chapter: "docker-production-compose-swarm",
              items: ["Compose/Swarm for small production deployments"],
            },
            {
              title: "Observability for containers",
              chapter: "docker-observability",
              items: ["Logging drivers, metrics"],
            },
            {
              title: "Multi-arch builds",
              chapter: "docker-multiarch-builds",
              items: ["buildx, ARM vs x86"],
            },
            {
              title: "Container internals",
              chapter: "docker-internals",
              items: ['Namespaces, cgroups — what "container" actually means'],
            },
          ],
        },
      ],
    },
    {
      id: "databases",
      category: "data",
      name: "SQL & Databases",
      mark: "DB",
      accent: "mint",
      tagline: "Schemas, queries, and scale",
      status: "ready",
      notes: "databases.html",
      blurb:
        "The relational model, indexes and query plans, transactions, and the scaling decisions behind a database that holds up. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "Indexes and EXPLAIN plans sit in intermediate, not advanced — reading a query plan is an everyday skill, not a rare one, for anyone shipping real queries.",
        "NoSQL gets one honest intermediate chapter on when to choose it, not a whole separate track — the goal is a working mental model, not a second curriculum.",
        "Sharding, consensus and distributed transactions are the deepest, rarest layer — most working backend engineers never operate at that scale, but the advanced tier doesn't skip it.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can query and shape real data.",
          blurb: "Start with tables, rows and keys, then SELECT, JOIN and the basic shape of a schema.",
          bullets: [
            "You've copied SQL queries before without fully trusting them",
            "You haven't designed a schema from scratch",
            "You want SELECT, JOIN and basic schema design once, in order",
          ],
          checkpoint:
            "you can design a small normalized schema and write the SELECT/JOIN/aggregate queries to answer real questions against it.",
          syllabus: [
            {
              title: "The relational model",
              chapter: "sql-relational-model",
              items: ["Tables, rows, columns, keys"],
            },
            {
              title: "SELECT fundamentals",
              chapter: "sql-select-fundamentals",
              items: ["Filtering, sorting, limiting"],
            },
            {
              title: "Joins",
              chapter: "sql-joins",
              items: ["Inner/left/right/full, when to use each"],
            },
            {
              title: "Aggregations",
              chapter: "sql-aggregations",
              items: ["GROUP BY, HAVING, common aggregate functions"],
            },
            {
              title: "Inserting, updating, deleting",
              chapter: "sql-insert-update-delete",
              items: ["Writing data safely"],
            },
            {
              title: "Data types & constraints",
              chapter: "sql-data-types-constraints",
              items: ["NOT NULL, UNIQUE, CHECK, defaults"],
            },
            {
              title: "Basic schema design",
              chapter: "sql-schema-design-basics",
              items: ["Primary/foreign keys, normalization (intro)"],
            },
            {
              title: "Using a database client",
              chapter: "sql-db-client-basics",
              items: ["psql/mysql CLI or a GUI client, the basics"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can design and tune a real database.",
          blurb:
            "You can query. Now learn what makes it fast and safe: indexes, transactions, query plans, and when to reach for an ORM or NoSQL instead.",
          bullets: [
            "Comfortable with SELECT/JOIN/GROUP BY and basic schema design",
            "You've had a query go from instant to slow as data grew, and guessed why",
            "You want to design a schema and read a query plan with confidence",
          ],
          checkpoint:
            "you can add the right index to fix a slow query, explain a transaction's isolation level, and choose SQL vs NoSQL for a given problem with reasons.",
          syllabus: [
            {
              title: "Normalization in depth",
              chapter: "sql-normalization-depth",
              items: ["1NF/2NF/3NF, when to denormalize on purpose"],
            },
            {
              title: "Indexes",
              chapter: "sql-indexes",
              items: ["How they work (B-trees), when they help or hurt"],
            },
            {
              title: "Transactions",
              chapter: "sql-transactions",
              items: ["ACID, isolation levels, locking"],
            },
            {
              title: "Subqueries & CTEs",
              chapter: "sql-subqueries-ctes",
              items: ["Recursive CTEs, window functions"],
            },
            {
              title: "Query performance",
              chapter: "sql-query-performance",
              items: ["EXPLAIN/EXPLAIN ANALYZE, reading a query plan"],
            },
            {
              title: "NoSQL fundamentals",
              chapter: "sql-nosql-fundamentals",
              items: ["Document/key-value/column stores, when to choose NoSQL"],
            },
            {
              title: "ORMs",
              chapter: "sql-orms",
              items: ["Prisma/TypeORM/Mongoose mental models, the N+1 problem"],
            },
            {
              title: "Migrations",
              chapter: "sql-migrations",
              items: ["Schema versioning, safe migrations on live data"],
            },
            {
              title: "Backups & replication basics",
              chapter: "sql-backups-replication",
              items: ["Backup strategy, basic replication concepts"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the storage engine.",
          blurb:
            "MVCC, sharding, the CAP theorem, and the case-study thinking behind designing a schema for a system that has to scale.",
          bullets: [
            "You can already tune indexes and read a query plan",
            "You debug replication lag and lock contention, not just slow queries",
            "You want the why under MVCC, sharding and distributed transactions",
          ],
          checkpoint:
            "you can design a sharding strategy for a growing table, explain MVCC's role in your database's isolation guarantees, and defend a schema for a real case study.",
          syllabus: [
            {
              title: "Database internals",
              chapter: "sql-database-internals",
              items: ["Storage engines, MVCC, how a B-tree index actually works"],
            },
            {
              title: "Scaling reads",
              chapter: "sql-scaling-reads",
              items: ["Replication, read replicas, connection pooling at scale"],
            },
            {
              title: "Scaling writes",
              chapter: "sql-scaling-writes",
              items: ["Sharding strategies, partitioning"],
            },
            {
              title: "Advanced transactions",
              chapter: "sql-advanced-transactions",
              items: ["Distributed transactions, the CAP theorem"],
            },
            {
              title: "Caching layers in front of a database",
              chapter: "sql-caching-layers",
              items: ["Redis, materialized views"],
            },
            {
              title: "Database security in depth",
              chapter: "sql-security-depth",
              items: ["Least privilege, SQL injection prevention in depth"],
            },
            {
              title: "Time-series & analytical databases",
              chapter: "sql-timeseries-analytical",
              items: ["Surface level — when OLTP isn't the right tool"],
            },
            {
              title: "Designing a schema for a real system",
              chapter: "sql-schema-case-study",
              items: ["Case-study thinking, end to end"],
            },
          ],
        },
      ],
    },
    {
      id: "mongodb",
      category: "data",
      name: "MongoDB",
      mark: "Mg",
      accent: "green",
      tagline: "Documents instead of rows",
      status: "ready",
      notes: "mongodb.html",
      blurb:
        "The document model, CRUD and querying, indexes and the aggregation pipeline. It will also cover schema design for documents, replication and sharding, and when a document store is the wrong choice.",
      levels: [],
    },
    {
      id: "dbms",
      category: "data",
      name: "DBMS",
      mark: "DM",
      accent: "purple",
      tagline: "How a database works underneath",
      status: "ready",
      notes: "dbms.html",
      blurb:
        "The relational model, normalisation, transactions and the ACID guarantees, and how the engine stores and finds data. It will also cover isolation levels, locking and recovery, the theory behind every database on this shelf.",
      levels: [],
    },
    {
      id: "system-design",
      category: "cs",
      name: "System Design",
      mark: "SD",
      accent: "yellow",
      tagline: "How the pieces fit at scale",
      status: "ready",
      notes: "system-design.html",
      blurb:
        'Load balancers, caches, queues and the tradeoff thinking behind every "design X" interview question. Beginner through advanced, laid out the same way as the rest of the shelf.',
      curriculumNotes: [
        "This curriculum leans on the other topics on this shelf on purpose — the databases chapter here assumes you already have SQL & Databases, the queues chapter assumes Node's message-queues chapter. System design is where they combine.",
        "Every level ends in a walkthrough (URL shortener → news feed → real case studies) because tradeoff thinking is a conversation skill, not a fact you memorize.",
        "Distributed consensus and chaos engineering are the deepest, rarest layer — most system design interviews never go there, but the advanced tier doesn't skip it.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can reason about a simple system.",
          blurb:
            "Start with the client-server model and the handful of building blocks — load balancers, databases, caches, APIs — that every design question reuses.",
          bullets: [
            "You can build an app, but haven't been asked to design one at scale",
            '"System design interview" sounds intimidating and vague right now',
            "You want the building blocks once, in order, before the tradeoffs",
          ],
          checkpoint:
            "you can walk through designing something like a URL shortener end to end — client, API, database, cache — and explain each choice.",
          syllabus: [
            {
              title: "What system design interviews test",
              chapter: "sysdes-interview-mental-model",
              items: ["The mental model behind the question"],
            },
            {
              title: "Client-server basics",
              chapter: "sysdes-client-server-basics",
              items: ["DNS, load balancers, the request lifecycle"],
            },
            {
              title: "Scaling: vertical vs horizontal",
              chapter: "sysdes-scaling-vertical-horizontal",
              items: ["The two knobs, and why horizontal wins eventually"],
            },
            {
              title: "Databases in system design",
              chapter: "sysdes-databases-in-design",
              items: ["SQL vs NoSQL choice, read/write patterns"],
            },
            {
              title: "Caching fundamentals",
              chapter: "sysdes-caching-fundamentals",
              items: ["Where caches go, cache invalidation basics"],
            },
            {
              title: "APIs & communication",
              chapter: "sysdes-apis-communication",
              items: ["REST vs RPC vs GraphQL at a system level"],
            },
            {
              title: "Walkthrough: a URL shortener",
              chapter: "sysdes-walkthrough-simple",
              items: ["A simple end-to-end design, start to finish"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can design for real traffic.",
          blurb:
            "You know the building blocks. Now learn how they behave under real load: load balancing algorithms, CDNs, queues, and consistency tradeoffs.",
          bullets: [
            "Comfortable with the client/server/cache/database building blocks",
            'You\'ve heard "eventual consistency" and nodded without being sure',
            "You want a medium-sized design (a feed, a chat app) to feel tractable",
          ],
          checkpoint:
            "you can design a medium-sized system (a news feed or chat app) with load balancing, caching, queues and a stated consistency model.",
          syllabus: [
            {
              title: "Load balancing in depth",
              chapter: "sysdes-load-balancing-depth",
              items: ["Algorithms, L4 vs L7, health checks"],
            },
            {
              title: "CDNs",
              chapter: "sysdes-cdns",
              items: ["How they work, cache-control, edge caching"],
            },
            {
              title: "Message queues & async processing",
              chapter: "sysdes-message-queues-async",
              items: ["Decoupling services with a queue"],
            },
            {
              title: "Consistency models",
              chapter: "sysdes-consistency-models",
              items: ["Strong vs eventual consistency"],
            },
            {
              title: "Replication",
              chapter: "sysdes-replication",
              items: ["Leaders and followers, failover, multi-leader and leaderless"],
            },
            {
              title: "Rate limiting & throttling",
              chapter: "sysdes-rate-limiting",
              items: ["Strategies and where they live in the stack"],
            },
            {
              title: "Designing for availability",
              chapter: "sysdes-availability-design",
              items: ["Redundancy, failover, health checks"],
            },
            {
              title: "Storage systems",
              chapter: "sysdes-storage-systems",
              items: ["Object/blob storage, when to use what"],
            },
            {
              title: "Search systems (surface)",
              chapter: "sysdes-search-systems",
              items: ["Inverted indexes, Elasticsearch basics"],
            },
            {
              title: "Microservices & service discovery",
              chapter: "sysdes-microservices-discovery",
              items: ["When to split, data ownership, discovery, gateway and mesh"],
            },
            {
              title: "Security basics for design",
              chapter: "sysdes-security-basics",
              items: ["Authn vs authz, OAuth and PKCE, JWT pitfalls, password hashing, envelope encryption"],
            },
            {
              title: "Walkthrough: a news feed / chat app",
              chapter: "sysdes-walkthrough-medium",
              items: ["A medium end-to-end design, start to finish"],
            },
            {
              title: "Walkthrough: a notification system",
              chapter: "sysdes-walkthrough-notifications",
              items: ["Push, SMS and email providers, preferences, retries, de-duplication"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can defend a design under pressure.",
          blurb:
            "The CAP theorem in depth, sharding at scale, distributed consensus, and the capacity math behind designing something like Twitter or Uber.",
          bullets: [
            "You can already design a medium-sized system with tradeoffs",
            'You want to defend a design against "what if this fails" follow-ups',
            "You want the why under consensus, sharding and capacity estimation",
          ],
          checkpoint:
            "you can run a full system design interview conversation for a large-scale system, with back-of-envelope numbers and a defensible failure story.",
          syllabus: [
            {
              title: "The CAP theorem in depth",
              chapter: "sysdes-cap-theorem-depth",
              items: ["Consistency tradeoffs, real-world examples"],
            },
            {
              title: "Transactions & isolation",
              chapter: "sysdes-transactions-isolation",
              items: ["Isolation levels, write skew, two-phase commit, sagas"],
            },
            {
              title: "Storage engines",
              chapter: "sysdes-storage-engines",
              items: ["LSM trees vs B-trees, write-ahead logs, column stores"],
            },
            {
              title: "Sharding & partitioning at scale",
              chapter: "sysdes-sharding-partitioning",
              items: ["Strategies, rebalancing, hot shards"],
            },
            {
              title: "Time, ordering & IDs",
              chapter: "sysdes-time-ordering-ids",
              items: ["Clocks, Lamport and vector clocks, TrueTime, ID schemes"],
            },
            {
              title: "Distributed consensus (surface)",
              chapter: "sysdes-distributed-consensus",
              items: ["Leader election, Raft/Paxos concepts"],
            },
            {
              title: "Batch & stream processing",
              chapter: "sysdes-batch-stream-processing",
              items: ["MapReduce to Flink, event time, windows, exactly-once, change data capture"],
            },
            {
              title: "Designing for fault tolerance",
              chapter: "sysdes-fault-tolerance",
              items: ["Circuit breakers, bulkheads, chaos engineering"],
            },
            {
              title: "Observability at scale",
              chapter: "sysdes-observability-scale",
              items: ["SLIs/SLOs/SLAs, distributed tracing"],
            },
            {
              title: "Release safety & incident response",
              chapter: "sysdes-release-safety",
              items: ["Canaries, flags, rollback-safe changes, incident command, postmortems"],
            },
            {
              title: "Capacity estimation",
              chapter: "sysdes-capacity-estimation",
              items: ["Back-of-envelope math"],
            },
            {
              title: "Real-world case studies",
              chapter: "sysdes-case-studies",
              items: ["Designing something like Twitter/Uber/Netflix, high level"],
            },
            {
              title: "Walkthrough: a key-value store",
              chapter: "sysdes-walkthrough-kv-store",
              items: ["A Dynamo-style store: ring, quorums, hinted handoff, Merkle repair"],
            },
            {
              title: "Walkthrough: a web crawler",
              chapter: "sysdes-walkthrough-crawler",
              items: ["URL frontier, politeness, robots.txt, near-duplicates, spider traps"],
            },
            {
              title: "Walkthrough: a payment system",
              chapter: "sysdes-walkthrough-payments",
              items: ["Idempotency keys, double-entry ledger, reconciliation, PCI scope"],
            },
            {
              title: "Tradeoff thinking",
              chapter: "sysdes-tradeoff-thinking",
              items: ["How to run the conversation, not just the design"],
            },
          ],
        },
      ],
    },
    {
      id: "networks",
      category: "cs",
      name: "Computer Networks",
      mark: "Net",
      accent: "teal",
      tagline: "From a cable to a web request",
      status: "ready",
      notes: "networks.html",
      blurb:
        "The layers from the link up to the application, how IP addressing and routing move packets, and how TCP and UDP differ. It will also cover DNS, HTTP and TLS, so a request to a web page can be followed end to end.",
      levels: [],
    },
    {
      id: "os",
      category: "cs",
      name: "Operating Systems",
      mark: "OS",
      accent: "ink",
      tagline: "What runs underneath your program",
      status: "ready",
      notes: "os.html",
      blurb:
        "Processes and threads, scheduling, memory management and virtual memory, and how files and devices are handled. It will also cover concurrency primitives and deadlocks, which is where interview questions on this subject concentrate.",
      levels: [],
    },
    {
      id: "testing",
      category: "engineering",
      name: "Testing",
      mark: "✓",
      accent: "mint",
      tagline: "Unit, integration, e2e, and trust",
      status: "ready",
      notes: "testing.html",
      blurb:
        "The testing pyramid, mocking that doesn't lie, and the e2e/contract/visual layers that catch what unit tests can't. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "This is the one topic on the shelf that's explicitly cross-stack — every other topic has its own testing chapter for that stack's tools, this one is about testing as a discipline: what to test where, and why.",
        "TDD gets its own intermediate chapter, not a beginner one, on purpose — red-green-refactor only clicks once you've written enough tests the boring way to feel the difference.",
        "Mutation testing and contract testing are the deepest, rarest layer — most working developers never reach for them, but the advanced tier doesn't skip them.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can write a trustworthy unit test.",
          blurb:
            "Start with why we test at all, then the mechanics — assertions, structure, mocking, async — on plain functions before anything else.",
          bullets: [
            "You've written a script and hoped it worked, rather than proved it",
            "You haven't used a test runner (Jest/Vitest) on your own project",
            "You want the testing pyramid and the basics once, in order",
          ],
          checkpoint:
            "you can write a well-structured unit test suite for a small module, including async code and basic mocks, and read a coverage report honestly.",
          syllabus: [
            {
              title: "Why we test",
              chapter: "testing-why-pyramid",
              items: ["The testing pyramid: unit / integration / e2e"],
            },
            {
              title: "Unit testing fundamentals",
              chapter: "testing-unit-fundamentals",
              items: ["Jest/Vitest basics, assertions, the AAA test structure"],
            },
            {
              title: "Testing pure functions",
              chapter: "testing-pure-functions",
              items: ["The easiest case, and why it's a good place to start"],
            },
            {
              title: "Mocking basics",
              chapter: "testing-mocking-basics",
              items: ["Mocking modules, functions and timers"],
            },
            {
              title: "Testing async code",
              chapter: "testing-async-code",
              items: ["Promises and async/await inside a test"],
            },
            {
              title: "Code coverage",
              chapter: "testing-code-coverage",
              items: ["What it measures, and what it can't tell you"],
            },
            {
              title: "Running tests in CI",
              chapter: "testing-in-ci",
              items: ["The basics of wiring a test run into a pipeline"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can test a real application.",
          blurb:
            "You can unit test a function. Now test a real app: components, APIs, databases, and the discipline (TDD/BDD) behind writing tests first.",
          bullets: [
            "Comfortable with a test runner, assertions and basic mocks",
            "You've had a passing test suite miss a real bug",
            "You want tests that catch regressions, not just satisfy a coverage number",
          ],
          checkpoint:
            "you can test a component and its backing API end to end, with realistic fixtures and network mocking, and explain when a test is flaky vs actually broken.",
          syllabus: [
            {
              title: "Test-driven development",
              chapter: "testing-tdd",
              items: ["Red-green-refactor, in practice"],
            },
            {
              title: "Testing UI components",
              chapter: "testing-ui-components",
              items: ["Testing Library queries, user-event, testing behavior not implementation"],
            },
            {
              title: "Testing APIs & backends",
              chapter: "testing-apis-backends",
              items: ["supertest, integration tests against a real server"],
            },
            {
              title: "Snapshot testing",
              chapter: "testing-snapshots",
              items: ["When it helps, when it just lies to you"],
            },
            {
              title: "Fixtures & test data",
              chapter: "testing-fixtures-data",
              items: ["Factories, seeding, test isolation"],
            },
            {
              title: "Mocking network requests",
              chapter: "testing-mocking-network",
              items: ["Mock Service Worker (MSW) and friends"],
            },
            {
              title: "Testing against a database",
              chapter: "testing-databases",
              items: ["Test databases, per-test transactions, in-memory DBs"],
            },
            {
              title: "Behavior-driven development",
              chapter: "testing-bdd",
              items: ["Gherkin/Cucumber, surface level"],
            },
            {
              title: "Flaky tests",
              chapter: "testing-flaky-tests",
              items: ["Common causes, and how to actually fix them"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can design a test strategy.",
          blurb:
            "End-to-end, visual regression, contract and mutation testing — and the judgment call of what to test where, at the scale of a real system.",
          bullets: [
            "You can already test components and APIs with realistic fixtures",
            "You've owned a flaky, slow suite that nobody trusted",
            "You want the why under contract testing and test architecture at scale",
          ],
          checkpoint:
            'you can design a test strategy for a multi-service system — what runs where, what\'s e2e vs contract-tested — and defend it against "why not just test everything end to end."',
          syllabus: [
            {
              title: "End-to-end testing",
              chapter: "testing-e2e",
              items: ["Cypress vs Playwright, the page object pattern"],
            },
            {
              title: "Visual regression testing",
              chapter: "testing-visual-regression",
              items: ["Screenshot diffing, and its false positives"],
            },
            {
              title: "Contract testing",
              chapter: "testing-contract",
              items: ["Pact, consumer-driven contracts between services"],
            },
            {
              title: "Performance testing",
              chapter: "testing-performance",
              items: ["Load testing (k6/Artillery), benchmarking"],
            },
            {
              title: "Accessibility testing",
              chapter: "testing-accessibility",
              items: ["Automated checks (axe) plus manual testing"],
            },
            {
              title: "Test architecture at scale",
              chapter: "testing-architecture-scale",
              items: ["Organizing a large suite, parallelization"],
            },
            {
              title: "Mutation testing",
              chapter: "testing-mutation",
              items: ["Measuring test quality beyond coverage"],
            },
            {
              title: "Test strategy",
              chapter: "testing-strategy",
              items: ["What to test where — the pyramid, in practice"],
            },
          ],
        },
      ],
    },
    {
      id: "security",
      category: "engineering",
      name: "Web Security",
      mark: "🔒",
      accent: "red",
      tagline: "OWASP, auth, and the attacker's view",
      status: "ready",
      notes: "security.html",
      blurb:
        "Injection, XSS, CSRF, broken auth, and the OWASP Top 10 — from the mistakes that cause them to the architecture that prevents them. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        'Every beginner chapter here pairs a real vulnerability with the specific mistake that causes it — security sticks better as "here\'s what goes wrong" than as a rulebook.',
        "The OWASP Top 10 itself is an advanced chapter, not the first one — by then most of it is already familiar from earlier chapters, and it reads as a checklist instead of a wall of jargon.",
        "Compliance (GDPR/SOC2) is the deepest, least code-focused layer — most developers never own it directly, but the advanced tier doesn't skip why it shapes engineering decisions.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can spot the obvious mistakes.",
          blurb:
            "Start with the mindset, then the classics — injection, XSS, weak auth — the mistakes that show up in almost every real breach.",
          bullets: [
            "You've shipped a login form without thinking hard about it",
            '"XSS" and "SQL injection" are names you\'ve heard, not things you\'ve prevented on purpose',
            "You want the common vulnerabilities once, in order, with the fix each time",
          ],
          checkpoint:
            "you can look at a form or API endpoint and name the injection/XSS/auth risks in it, plus the specific fix for each.",
          syllabus: [
            {
              title: "The security mindset",
              chapter: "security-mindset",
              items: ["Why security is everyone's job, basic threat modeling"],
            },
            {
              title: "Injection attacks",
              chapter: "security-injection",
              items: ["SQL injection, command injection — how they actually happen"],
            },
            {
              title: "Cross-Site Scripting (XSS)",
              chapter: "security-xss",
              items: ["Stored, reflected, and DOM-based XSS"],
            },
            {
              title: "Authentication basics",
              chapter: "security-auth-basics",
              items: ["Password hashing (bcrypt), common mistakes"],
            },
            {
              title: "HTTPS & transport security",
              chapter: "security-transport",
              items: ["TLS basics, why plain HTTP isn't enough"],
            },
            {
              title: "Sensitive data exposure",
              chapter: "security-data-exposure",
              items: ["What not to log, store, or return in a response"],
            },
            {
              title: "Security headers",
              chapter: "security-headers",
              items: ["CSP, X-Frame-Options, HSTS — surface level"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can secure a real application.",
          blurb:
            "You know the classics. Now learn CSRF, access control, OAuth, and the API/dependency/config hygiene that closes the rest of the gaps.",
          bullets: [
            "Comfortable with XSS/injection and basic password hashing",
            'You\'ve wired up "Login with Google" without fully understanding the flow',
            "You want a real app's auth and API surface actually secured",
          ],
          checkpoint:
            "you can secure a real API's auth, sessions, and CORS/CSRF surface, and explain an OAuth flow well enough to debug it.",
          syllabus: [
            {
              title: "CSRF",
              chapter: "security-csrf",
              items: ["Tokens, SameSite cookies"],
            },
            {
              title: "Broken access control",
              chapter: "security-access-control",
              items: ["IDOR, privilege escalation"],
            },
            {
              title: "Session management",
              chapter: "security-session-management",
              items: ["Secure cookies, session fixation, token expiry"],
            },
            {
              title: "OAuth & OpenID Connect",
              chapter: "security-oauth-oidc",
              items: ["The flows, and the common mistakes in implementing them"],
            },
            {
              title: "API security",
              chapter: "security-api",
              items: ["Rate limiting, API keys, validating input at the boundary"],
            },
            {
              title: "Dependency & supply-chain security",
              chapter: "security-supply-chain",
              items: ["npm audit, lockfiles, SBOM basics"],
            },
            {
              title: "CORS in depth",
              chapter: "security-cors-depth",
              items: ["What it actually protects against — and what it doesn't"],
            },
            {
              title: "Security misconfiguration",
              chapter: "security-misconfiguration",
              items: ["Default credentials, verbose errors, open ports"],
            },
            {
              title: "Secrets management",
              chapter: "security-secrets",
              items: ["Env vars, vaults, never committing secrets"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can think like an attacker.",
          blurb:
            "The full OWASP Top 10 in context, cryptography basics, and the architecture (zero trust, defense in depth) behind a security-mature system.",
          bullets: [
            "You can already secure a real app's auth, sessions and API surface",
            "You want to run a security review, not just fix findings handed to you",
            "You want the why under SSRF, prototype pollution and zero trust",
          ],
          checkpoint:
            "you can run a security review against the OWASP Top 10, explain a cryptographic misuse bug, and defend an incident-response plan.",
          syllabus: [
            {
              title: "The OWASP Top 10",
              chapter: "security-owasp-top-10",
              items: ["The full list, in context, one pass"],
            },
            {
              title: "Prototype pollution & deserialization attacks",
              chapter: "security-prototype-pollution-deserialization",
              items: ["How untrusted data becomes code execution"],
            },
            {
              title: "Server-Side Request Forgery (SSRF)",
              chapter: "security-ssrf",
              items: ["Tricking a server into requesting what it shouldn't"],
            },
            {
              title: "Security testing",
              chapter: "security-testing-tools",
              items: ["SAST/DAST tools, penetration testing basics"],
            },
            {
              title: "Cryptography for developers",
              chapter: "security-cryptography",
              items: ["Symmetric vs asymmetric, common misuse"],
            },
            {
              title: "Zero trust & defense in depth",
              chapter: "security-zero-trust",
              items: ["Architectural thinking, not just a checklist"],
            },
            {
              title: "Incident response",
              chapter: "security-incident-response",
              items: ["What to actually do when a breach happens"],
            },
            {
              title: "Compliance basics",
              chapter: "security-compliance-basics",
              items: ["GDPR/SOC2, surface level — why they shape engineering"],
            },
          ],
        },
      ],
    },
    {
      id: "cloud-devops",
      category: "devops",
      name: "Cloud & DevOps",
      mark: "☁",
      accent: "blue",
      tagline: "AWS/GCP, IaC, and shipping it",
      status: "ready",
      notes: "cloud-devops.html",
      blurb:
        "Compute, storage, IAM, and the pipeline that gets code from a laptop to production — provider-agnostic where it can be, concrete where it has to be. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        'IAM shows up in beginner as "the four ideas you need" and again in advanced as "cross-account, federated, at scale" — access control is the thing that quietly causes the worst incidents either way.',
        "This deliberately bridges into Docker and Kubernetes rather than re-teaching them — containers-as-a-service (ECS/Cloud Run) is the advanced chapter's bridge, not a rebuild of either curriculum.",
        "FinOps and multi-account strategy are the deepest, most organization-shaped layer — most individual developers never own them, but the advanced tier doesn't skip them.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can deploy a working app to the cloud.",
          blurb:
            'Start with what "the cloud" actually is — compute, storage, networking, IAM — and get a small app deployed and reachable.',
          bullets: [
            "You've deployed to something like Vercel/Netlify but not a raw cloud provider",
            "EC2, S3 and IAM are names you've seen, not things you've configured",
            "You want the building blocks once, in order, before Terraform and pipelines",
          ],
          checkpoint:
            "you can deploy a small app to a cloud VM or serverless function yourself, with the right IAM role and no exposed secrets.",
          syllabus: [
            {
              title: "Cloud computing fundamentals",
              chapter: "cloud-fundamentals",
              items: ["IaaS/PaaS/SaaS, why cloud at all"],
            },
            {
              title: "Compute basics",
              chapter: "cloud-compute-basics",
              items: ["EC2/VMs vs serverless functions"],
            },
            {
              title: "Storage basics",
              chapter: "cloud-storage-basics",
              items: ["Object storage (S3), block storage, when to use each"],
            },
            {
              title: "Networking basics",
              chapter: "cloud-networking-basics",
              items: ["VPCs, subnets, security groups — surface level"],
            },
            {
              title: "IAM",
              chapter: "cloud-iam-basics",
              items: ["Users, roles, policies, least privilege"],
            },
            {
              title: "Deploying a simple app",
              chapter: "cloud-first-deploy",
              items: ["Putting it together end to end"],
            },
            {
              title: "The cloud provider landscape",
              chapter: "cloud-provider-landscape",
              items: ["AWS vs GCP vs Azure — picking one"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can run a real service in the cloud.",
          blurb:
            "You can deploy an app. Now learn what a real service needs: a managed database, autoscaling, IaC, and a pipeline that ships changes safely.",
          bullets: [
            "Comfortable deploying a single app manually",
            "You've clicked through a console to change something and known it wasn't repeatable",
            "You want infrastructure defined as code, and a pipeline you trust",
          ],
          checkpoint:
            "you can stand up a load-balanced, autoscaled service with a managed database, defined in Terraform, deployed by a CI/CD pipeline.",
          syllabus: [
            {
              title: "Managed databases",
              chapter: "cloud-managed-databases",
              items: ["RDS-style managed Postgres/Mongo, backups"],
            },
            {
              title: "Load balancers & auto-scaling",
              chapter: "cloud-load-balancing-autoscaling",
              items: ["Distributing traffic, scaling with demand"],
            },
            {
              title: "Serverless in depth",
              chapter: "cloud-serverless-depth",
              items: ["Lambda/Cloud Functions, triggers, cold starts"],
            },
            {
              title: "Infrastructure as Code",
              chapter: "cloud-iac",
              items: ["Terraform/CloudFormation basics"],
            },
            {
              title: "CI/CD pipelines in the cloud",
              chapter: "cloud-ci-cd",
              items: ["A deploy pipeline, end to end"],
            },
            {
              title: "Monitoring & logging",
              chapter: "cloud-monitoring-logging",
              items: ["CloudWatch/Cloud Logging basics"],
            },
            {
              title: "Environments & config",
              chapter: "cloud-environments-config",
              items: ["Dev/staging/prod, secrets in the cloud"],
            },
            {
              title: "CDN & edge",
              chapter: "cloud-cdn-edge",
              items: ["CloudFront/Cloud CDN"],
            },
            {
              title: "Cost management",
              chapter: "cloud-cost-management",
              items: ["Reading a cloud bill, avoiding surprises"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can architect for real scale.",
          blurb:
            "Multi-region availability, container platforms, and the security/cost decisions behind a cloud footprint that spans an organization.",
          bullets: [
            "You can already ship a service via IaC and a real pipeline",
            "You debug regional outages and IAM edge cases, not just deploy failures",
            "You want the why under multi-account strategy and disaster recovery",
          ],
          checkpoint:
            "you can design a multi-region, highly-available architecture, defend a disaster-recovery plan (RTO/RPO), and explain the shared-responsibility model.",
          syllabus: [
            {
              title: "Multi-region & high availability",
              chapter: "cloud-multiregion-ha",
              items: ["Designing for a region going down"],
            },
            {
              title: "Container services",
              chapter: "cloud-container-services",
              items: ["ECS/Fargate/Cloud Run — the bridge to Kubernetes"],
            },
            {
              title: "Advanced IAM",
              chapter: "cloud-advanced-iam",
              items: ["Cross-account roles, federated identity"],
            },
            {
              title: "Disaster recovery",
              chapter: "cloud-disaster-recovery",
              items: ["Backup strategy, RTO/RPO"],
            },
            {
              title: "Observability at scale",
              chapter: "cloud-observability-scale",
              items: ["Distributed tracing in the cloud"],
            },
            {
              title: "Security in the cloud",
              chapter: "cloud-security",
              items: ["Shared responsibility model, encryption at rest/transit"],
            },
            {
              title: "Landing zones & multi-account strategy",
              chapter: "cloud-landing-zones",
              items: ["Organizing many accounts/projects at scale"],
            },
            {
              title: "FinOps",
              chapter: "cloud-finops",
              items: ["Optimizing cost at scale"],
            },
          ],
        },
      ],
    },
    {
      id: "graphql",
      category: "backend",
      name: "GraphQL",
      mark: "◈",
      accent: "ink",
      tagline: "One endpoint, a real type system",
      status: "ready",
      notes: "graphql.html",
      blurb:
        "The schema, resolvers, and the N+1 problem — then federation, caching, and the security tradeoffs behind a production GraphQL API. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        'The N+1 problem and DataLoader get their own intermediate chapter because it\'s the single most common "why is this GraphQL API slow" answer — it deserves more than a footnote inside resolvers.',
        "GraphQL vs REST vs tRPC is placed in advanced, not beginner, on purpose — that comparison only means something once you've actually built resolvers, pagination and auth in GraphQL yourself.",
        "Federation is the deepest, most infrastructure-shaped layer — most teams building a single GraphQL API never need it, but the advanced tier doesn't skip it.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a working GraphQL API.",
          blurb:
            "Start with the schema and the type system, then queries, mutations and resolvers — a small API and a client talking to it.",
          bullets: [
            "You know REST APIs and basic Node/Express",
            "You haven't written a GraphQL schema or resolver yourself",
            "You want queries, mutations and resolvers once, in order",
          ],
          checkpoint:
            "you can design a small schema, write its resolvers, and query it from a real client, without copying a tutorial.",
          syllabus: [
            {
              title: "What GraphQL is & why",
              chapter: "graphql-what-why",
              items: ["vs REST, the core ideas"],
            },
            {
              title: "Schema & types",
              chapter: "graphql-schema-types",
              items: ["Scalars, object types, the type system"],
            },
            {
              title: "Queries",
              chapter: "graphql-queries",
              items: ["Fields, arguments, variables"],
            },
            {
              title: "Mutations",
              chapter: "graphql-mutations",
              items: ["Writing data"],
            },
            {
              title: "Resolvers",
              chapter: "graphql-resolvers",
              items: ["How a query actually becomes data"],
            },
            {
              title: "Setting up a GraphQL server",
              chapter: "graphql-server-setup",
              items: ["Apollo Server / GraphQL Yoga basics"],
            },
            {
              title: "A GraphQL client",
              chapter: "graphql-client-basics",
              items: ["Apollo Client / urql basics, fetching in a UI"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can design a real schema.",
          blurb:
            "You can query and mutate. Now design a schema that scales: nullability, pagination, auth, real-time subscriptions, and a cache that stays correct.",
          bullets: [
            "Comfortable with queries, mutations and basic resolvers",
            "You've hit the N+1 problem and just added more resolvers",
            "You want a schema and client cache a real app can grow into",
          ],
          checkpoint:
            "you can design a paginated, authenticated schema with DataLoader-batched resolvers, and keep a normalized client cache correct after mutations.",
          syllabus: [
            {
              title: "Schema design",
              chapter: "graphql-schema-design",
              items: ["Nullability, input types, enums, interfaces/unions"],
            },
            {
              title: "The N+1 problem & DataLoader",
              chapter: "graphql-n-plus-one-dataloader",
              items: ["Batching and caching resolver calls"],
            },
            {
              title: "Authentication & authorization",
              chapter: "graphql-auth",
              items: ["Guarding fields and resolvers"],
            },
            {
              title: "Error handling",
              chapter: "graphql-error-handling",
              items: ["Errors in a GraphQL response, partial data"],
            },
            {
              title: "Pagination patterns",
              chapter: "graphql-pagination",
              items: ["Cursor-based (Relay-style) vs offset pagination"],
            },
            {
              title: "Subscriptions",
              chapter: "graphql-subscriptions",
              items: ["Real-time GraphQL"],
            },
            {
              title: "Caching in GraphQL clients",
              chapter: "graphql-client-caching",
              items: ["Normalized caches, updating after a mutation"],
            },
            {
              title: "Testing a GraphQL API",
              chapter: "graphql-testing",
              items: ["Testing resolvers and schema behavior"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can run GraphQL in production.",
          blurb:
            "Federation, query-cost security, and the honest comparison against REST and tRPC — the decisions behind a GraphQL gateway at scale.",
          bullets: [
            "You can already design a paginated, authenticated schema",
            "You debug slow resolvers and abusive queries, not just N+1s",
            "You want the why under federation and query-complexity limits",
          ],
          checkpoint:
            "you can split a graph across services with federation, defend a query-cost limiting strategy, and make the call between GraphQL, REST and tRPC with reasons.",
          syllabus: [
            {
              title: "Federation & schema stitching",
              chapter: "graphql-federation",
              items: ["Splitting a graph across services"],
            },
            {
              title: "Performance",
              chapter: "graphql-performance",
              items: ["Query complexity limits, depth limiting, persisted queries"],
            },
            {
              title: "Security in GraphQL",
              chapter: "graphql-security",
              items: ["Introspection in production, rate limiting by query cost"],
            },
            {
              title: "Code-first vs schema-first at scale",
              chapter: "graphql-codefirst-schemafirst",
              items: ["The tradeoffs once a team is involved"],
            },
            {
              title: "GraphQL vs REST vs tRPC",
              chapter: "graphql-vs-rest-vs-trpc",
              items: ["When each one actually wins"],
            },
            {
              title: "Monitoring a GraphQL API",
              chapter: "graphql-monitoring",
              items: ["Tracing resolver performance"],
            },
            {
              title: "A production-grade GraphQL gateway",
              chapter: "graphql-production-gateway",
              items: ["Putting the pieces together"],
            },
          ],
        },
      ],
    },
    {
      id: "redis",
      category: "data",
      name: "Redis",
      mark: "◆",
      accent: "red",
      tagline: "Cache, queue, and pub/sub, fast",
      status: "ready",
      notes: "redis.html",
      blurb:
        "In-memory data structures, the cache-aside pattern, and the pub/sub, rate-limiting and queue patterns Redis quietly powers everywhere. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "Redis's data types get a whole beginner chapter to themselves — hashes, sets and sorted sets solve real problems (leaderboards, dedup, tagging) that a plain key-value cache can't.",
        "Rate limiting is intermediate, not advanced, because it's one of the most common reasons a working app reaches for Redis at all — it's not a niche use case.",
        "Redis as a primary datastore and Redis Streams are the deepest, least common layer — most Redis usage is \"just a cache,\" but the advanced tier doesn't skip when it's more than that.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can use Redis as a cache.",
          blurb:
            "Start with what Redis actually is and its core data types, then the cache-aside pattern — the 80% use case.",
          bullets: [
            "You've seen Redis mentioned in a docker-compose file without knowing what it did",
            "You haven't written to or read from Redis yourself",
            "You want the core data types and caching once, in order",
          ],
          checkpoint:
            "you can add a Redis cache in front of a slow query, with correct TTLs and invalidation, and explain why it's faster.",
          syllabus: [
            {
              title: "What Redis is",
              chapter: "redis-what-is-it",
              items: ["An in-memory data store, and why that makes it fast"],
            },
            {
              title: "Basic data types",
              chapter: "redis-data-types-basics",
              items: ["Strings, hashes, lists, sets, sorted sets"],
            },
            {
              title: "Setting up & connecting",
              chapter: "redis-setup-connecting",
              items: ["redis-cli, a client library"],
            },
            {
              title: "Expiration & TTLs",
              chapter: "redis-ttls",
              items: ["How keys expire, and why that matters"],
            },
            {
              title: "Redis as a cache",
              chapter: "redis-cache-aside",
              items: ["The cache-aside pattern"],
            },
            {
              title: "A caching example end to end",
              chapter: "redis-caching-example",
              items: ["Putting the basic commands into a real flow"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can use Redis for more than caching.",
          blurb:
            "You can cache with Redis. Now learn pub/sub, sessions, rate limiting, queues, and the persistence/transaction model underneath it all.",
          bullets: [
            "Comfortable with the core data types and basic caching",
            "You've reached for a heavier tool when Redis pub/sub would've done the job",
            "You want Redis as a session store, rate limiter and lightweight queue",
          ],
          checkpoint:
            "you can build a sliding-window rate limiter and a real-time pub/sub feature in Redis, and explain RDB vs AOF tradeoffs.",
          syllabus: [
            {
              title: "Pub/Sub",
              chapter: "redis-pubsub",
              items: ["Real-time messaging with Redis"],
            },
            {
              title: "Redis as a session store",
              chapter: "redis-session-store",
              items: ["Storing and expiring sessions"],
            },
            {
              title: "Rate limiting with Redis",
              chapter: "redis-rate-limiting",
              items: ["Sliding window, token bucket"],
            },
            {
              title: "Redis for queues",
              chapter: "redis-queues",
              items: ["Simple job queues, and where BullMQ fits"],
            },
            {
              title: "Persistence",
              chapter: "redis-persistence",
              items: ["RDB vs AOF, when it actually matters"],
            },
            {
              title: "Data structures in depth",
              chapter: "redis-data-structures-depth",
              items: ["Sorted sets for leaderboards, HyperLogLog"],
            },
            {
              title: "Transactions in Redis",
              chapter: "redis-transactions",
              items: ["MULTI/EXEC, optimistic locking with WATCH"],
            },
            {
              title: "Connecting Redis to a real app",
              chapter: "redis-real-app-connection",
              items: ["Connection pooling, error handling"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can run Redis in production.",
          blurb:
            "Clustering, high availability, and the performance tuning behind a Redis deployment that's more than a single-instance cache.",
          bullets: [
            "You can already build rate limiters and pub/sub features in Redis",
            "You debug memory pressure and eviction surprises, not just cache misses",
            "You want the why under clustering, Sentinel and eviction policies",
          ],
          checkpoint:
            "you can design a highly-available Redis deployment (Cluster + Sentinel), tune eviction policy for a memory-constrained workload, and defend using Redis as more than a cache.",
          syllabus: [
            {
              title: "Redis Cluster",
              chapter: "redis-cluster",
              items: ["Sharding and replication"],
            },
            {
              title: "High availability",
              chapter: "redis-high-availability",
              items: ["Sentinel, failover"],
            },
            {
              title: "Performance tuning",
              chapter: "redis-performance-tuning",
              items: ["Memory management, eviction policies"],
            },
            {
              title: "Redis as a primary datastore",
              chapter: "redis-primary-datastore",
              items: ["When it's more than a cache"],
            },
            {
              title: "Redis Streams",
              chapter: "redis-streams",
              items: ["Event-sourcing-style patterns"],
            },
            {
              title: "Security",
              chapter: "redis-security",
              items: ["ACLs, TLS, avoiding exposed instances"],
            },
            {
              title: "Scaling Redis in production",
              chapter: "redis-scaling-production",
              items: ["Real-world case-study thinking"],
            },
          ],
        },
      ],
    },
    {
      id: "kubernetes",
      category: "devops",
      name: "Kubernetes",
      mark: "☸",
      accent: "mint",
      tagline: "Orchestration, at the object level",
      status: "ready",
      notes: "kubernetes.html",
      blurb:
        "Pods, Deployments and Services first, then the networking, storage and RBAC that make a cluster production-grade — and the operator/GitOps layer on top. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "This assumes Docker already — it starts at \"why one container isn't enough,\" not at what a container is. If that's shaky, the Docker topic on this shelf comes first.",
        "Helm shows up in intermediate, not beginner, on purpose — templating manifests only makes sense once you've felt the pain of writing several by hand.",
        "Service meshes and GitOps are the deepest, most infrastructure-team layer — most application developers on a cluster never operate them directly, but the advanced tier doesn't skip them.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can run a working app on a cluster.",
          blurb:
            "Start with the core objects — Pods, Deployments, Services — and a local cluster you can actually deploy to.",
          bullets: [
            "You're comfortable with Docker and a Dockerfile",
            "You haven't run kubectl against a real cluster before",
            "You want Pods, Deployments and Services once, in order",
          ],
          checkpoint:
            "you can write a Deployment and Service manifest from scratch and run it on a local cluster (minikube/kind), without copying a tutorial.",
          syllabus: [
            {
              title: "What Kubernetes is & why",
              chapter: "k8s-what-why",
              items: ["The orchestration problem it actually solves"],
            },
            {
              title: "Pods, Deployments & Services",
              chapter: "k8s-core-objects",
              items: ["The core objects, and how they relate"],
            },
            {
              title: "kubectl basics",
              chapter: "k8s-kubectl-basics",
              items: ["The CLI workflow"],
            },
            {
              title: "Namespaces & basic organization",
              chapter: "k8s-namespaces-basics",
              items: ["Grouping resources sensibly"],
            },
            {
              title: "ConfigMaps & Secrets",
              chapter: "k8s-configmaps-secrets",
              items: ["Getting config and secrets into a Pod"],
            },
            {
              title: "A local cluster",
              chapter: "k8s-local-cluster",
              items: ["minikube/kind, running your first app"],
            },
            {
              title: "YAML manifests",
              chapter: "k8s-yaml-manifests",
              items: ["Reading and writing them without fear"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can run a real cluster.",
          blurb:
            "You can deploy a Pod. Now learn what a real cluster needs: networking, storage, health checks, autoscaling, Helm, and RBAC.",
          bullets: [
            "Comfortable with core objects and kubectl",
            "You've had a Pod crash-loop and stared at `kubectl get pods` for answers",
            "You want a cluster that's actually production-shaped",
          ],
          checkpoint:
            "you can deploy an app with an Ingress, persistent storage, health checks and autoscaling, packaged as a Helm chart, through a CI/CD pipeline.",
          syllabus: [
            {
              title: "Deployments in depth",
              chapter: "k8s-deployments-depth",
              items: ["Rolling updates, rollbacks, replicas"],
            },
            {
              title: "Services & networking",
              chapter: "k8s-services-networking",
              items: ["ClusterIP, NodePort, LoadBalancer, Ingress"],
            },
            {
              title: "Persistent storage",
              chapter: "k8s-persistent-storage",
              items: ["PersistentVolumes, PersistentVolumeClaims"],
            },
            {
              title: "Health checks",
              chapter: "k8s-health-checks",
              items: ["Liveness, readiness, startup probes"],
            },
            {
              title: "Resource management",
              chapter: "k8s-resource-management",
              items: ["Requests/limits, autoscaling (HPA)"],
            },
            {
              title: "Helm",
              chapter: "k8s-helm",
              items: ["Packaging and templating manifests"],
            },
            {
              title: "Namespaces & RBAC",
              chapter: "k8s-rbac",
              items: ["Access control basics"],
            },
            {
              title: "CI/CD to Kubernetes",
              chapter: "k8s-ci-cd",
              items: ["Deploying from a pipeline"],
            },
            {
              title: "Debugging a cluster",
              chapter: "k8s-debugging",
              items: ["Logs, exec, describe, common failure modes"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can reason about the control plane.",
          blurb:
            "Cluster architecture, custom resources, service meshes, and the GitOps/observability layer behind a cluster run at organizational scale.",
          bullets: [
            "You can already ship a production-shaped app to a cluster",
            "You debug scheduler and networking edge cases, not just crash loops",
            "You want the why under the control plane, meshes and GitOps",
          ],
          checkpoint:
            "you can explain the control plane's role in a scheduling decision, defend when a service mesh earns its complexity, and design a GitOps deployment flow.",
          syllabus: [
            {
              title: "Cluster architecture",
              chapter: "k8s-cluster-architecture",
              items: ["Control plane, etcd, kubelet, scheduler"],
            },
            {
              title: "Custom Resources & Operators",
              chapter: "k8s-crds-operators",
              items: ["Extending the API, automating operational knowledge"],
            },
            {
              title: "Service meshes",
              chapter: "k8s-service-mesh",
              items: ["Istio/Linkerd basics, when you actually need one"],
            },
            {
              title: "Multi-cluster & multi-tenancy",
              chapter: "k8s-multicluster-multitenancy",
              items: ["Strategies for running more than one cluster"],
            },
            {
              title: "Security",
              chapter: "k8s-security",
              items: ["Pod Security Standards, network policies, image scanning"],
            },
            {
              title: "Observability",
              chapter: "k8s-observability",
              items: ["Prometheus/Grafana on Kubernetes"],
            },
            {
              title: "Cost & resource optimization",
              chapter: "k8s-cost-optimization",
              items: ["Right-sizing at scale"],
            },
            {
              title: "GitOps",
              chapter: "k8s-gitops",
              items: ["ArgoCD/Flux, declarative cluster management"],
            },
          ],
        },
      ],
    },
    {
      id: "ai",
      category: "ai",
      name: "Claude & AI tools",
      mark: "AI",
      accent: "purple",
      tagline: "Working with models, not just prompting",
      status: "ready",
      notes: "ai.html",
      blurb:
        "How large language models are used in real software: prompting, tool use, retrieval and agents, and what to check before trusting their output. It will also cover Claude and the tools built around it for writing, reviewing and testing code.",
      levels: [],
    },
    {
      id: "csharp",
      category: "languages",
      name: "C# & .NET",
      mark: "C#",
      accent: "purple",
      tagline: "Typed, fast, and the whole Microsoft stack",
      status: "ready",
      notes: "csharp.html",
      blurb:
        "The C# language and the .NET runtime it runs on: types, classes, LINQ and async, then ASP.NET Core for web APIs. Beginner through advanced, laid out the same way as the rest of the shelf.",
      curriculumNotes: [
        "LINQ gets its own intermediate chapter because it changes how C# code reads more than any other feature.",
        "async and await appear twice: how to use them as an intermediate habit, and what the compiler and thread pool do with them at the advanced level.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can write working C#.",
          blurb:
            "Start with the language itself: types, control flow, methods and classes, and running a console app with the dotnet CLI.",
          bullets: [
            "You know another language and want C# in order",
            "You have opened Visual Studio but not understood a project file",
            "You want the basics once, without enterprise jargon",
          ],
          checkpoint: "you can build a small console app with classes, collections and tests, from an empty folder.",
          syllabus: [
            {
              title: "The .NET platform",
              chapter: "cs-the-net-platform",
              items: ["SDK, runtime, the dotnet CLI and a project file"],
            },
            {
              title: "Types and variables",
              chapter: "cs-types-and-variables",
              items: ["value vs reference types, var, nullable types"],
            },
            {
              title: "Control flow and methods",
              chapter: "cs-control-flow-and-methods",
              items: ["if, switch expressions, loops, parameters, out and ref"],
            },
            {
              title: "Classes and objects",
              chapter: "cs-classes-and-objects",
              items: ["fields, properties, constructors, access modifiers"],
            },
            { title: "Collections", chapter: "cs-collections", items: ["arrays, List<T>, Dictionary<TKey,TValue>"] },
            { title: "Exceptions", chapter: "cs-exceptions", items: ["try, catch, finally and when to throw"] },
            { title: "Your first tests", chapter: "cs-your-first-tests", items: ["xUnit, arrange-act-assert"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build a real app.",
          blurb:
            "Use the features that make C# productive: interfaces, generics, LINQ, records and async, then build a web API.",
          bullets: [
            "Comfortable with classes and collections",
            "LINQ and async still feel like magic",
            "You want to ship an API, not just a console app",
          ],
          checkpoint: "you can build an ASP.NET Core API with dependency injection, async data access and tests.",
          syllabus: [
            {
              title: "Interfaces and inheritance",
              chapter: "cs-interfaces-and-inheritance",
              items: ["abstract classes, interfaces, composition"],
            },
            { title: "Generics", chapter: "cs-generics", items: ["generic types, methods and constraints"] },
            { title: "LINQ", chapter: "cs-linq", items: ["query vs method syntax, deferred execution"] },
            {
              title: "Records and pattern matching",
              chapter: "cs-records-and-pattern-matching",
              items: ["immutability, with-expressions, switch patterns"],
            },
            {
              title: "async and await",
              chapter: "cs-async-and-await",
              items: ["Tasks, cancellation, common deadlocks"],
            },
            {
              title: "ASP.NET Core APIs",
              chapter: "cs-asp-net-core-apis",
              items: ["minimal APIs, controllers, routing, model binding"],
            },
            {
              title: "Dependency injection",
              chapter: "cs-dependency-injection",
              items: ["lifetimes: singleton, scoped, transient"],
            },
            {
              title: "Entity Framework Core",
              chapter: "cs-entity-framework-core",
              items: ["DbContext, migrations, queries"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I understand the runtime.",
          blurb:
            "What the CLR does with your code, how memory and threads work, and how to make .NET fast and observable in production.",
          bullets: [
            "You have shipped .NET code",
            "You have hit a memory leak or a thread-pool stall",
            "You want the answers senior interviews ask for",
          ],
          checkpoint:
            "you can explain garbage collection and the async state machine, profile a slow endpoint and fix it.",
          syllabus: [
            { title: "The CLR and JIT", chapter: "cs-the-clr-and-jit", items: ["IL, JIT tiers, AOT"] },
            {
              title: "Memory and the garbage collector",
              chapter: "cs-memory-and-the-garbage-collector",
              items: ["generations, the large object heap, IDisposable"],
            },
            {
              title: "Span<T> and performance",
              chapter: "cs-span-t-and-performance",
              items: ["stackalloc, pooling, allocation-free code"],
            },
            {
              title: "Threads and the thread pool",
              chapter: "cs-threads-and-the-thread-pool",
              items: ["locks, concurrent collections, channels"],
            },
            {
              title: "Inside async",
              chapter: "cs-inside-async",
              items: ["the state machine, SynchronizationContext, ConfigureAwait"],
            },
            {
              title: "Middleware and the request pipeline",
              chapter: "cs-middleware-and-the-request-pipeline",
              items: ["ordering, filters, custom middleware"],
            },
            {
              title: "Observability",
              chapter: "cs-observability",
              items: ["logging, metrics, tracing with OpenTelemetry"],
            },
          ],
        },
      ],
    },
    {
      id: "internet",
      category: "web",
      name: "Internet & Web Fundamentals",
      mark: "WWW",
      accent: "teal",
      tagline: "What happens between typing a URL and seeing a page",
      status: "ready",
      notes: "internet.html",
      blurb:
        "How the internet actually carries a web page: DNS, TCP, TLS, HTTP, caching and the browser's own work. The ground every web developer stands on, and the most common opening interview question.",
      curriculumNotes: [
        '"What happens when you type a URL" is the spine of the whole topic, and the advanced level answers it at every layer.',
        "HTTP gets two chapters because status codes, headers and caching explain most bugs that are not in your code.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I know how a page reaches me.",
          blurb: "The path from a URL to a rendered page, one step at a time, with the words people use in interviews.",
          bullets: [
            "You build websites but the network is a black box",
            "DNS and HTTPS are just words to you",
            "You want the basics once, in order",
          ],
          checkpoint: "you can explain, step by step, what happens when you type a URL and press Enter.",
          syllabus: [
            {
              title: "How the internet works",
              chapter: "inet-how-the-internet-works",
              items: ["clients, servers, packets, ISPs"],
            },
            {
              title: "IP addresses and ports",
              chapter: "inet-ip-addresses-and-ports",
              items: ["IPv4, IPv6, private vs public"],
            },
            { title: "DNS", chapter: "inet-dns", items: ["resolvers, records, TTL and why changes take time"] },
            { title: "URLs", chapter: "inet-urls", items: ["scheme, host, path, query, fragment"] },
            {
              title: "HTTP basics",
              chapter: "inet-http-basics",
              items: ["requests, responses, methods, status codes"],
            },
            { title: "HTTPS", chapter: "inet-https", items: ["what TLS protects and the padlock"] },
            {
              title: "Hosting and domains",
              chapter: "inet-hosting-and-domains",
              items: ["what a host, a domain and a CDN each do"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can debug the network.",
          blurb: "Read and reason about what travels over the wire, using the browser's network panel and curl.",
          bullets: [
            "You know the basics of HTTP",
            "Caching or CORS bugs have cost you hours",
            "You want to read a network trace with confidence",
          ],
          checkpoint:
            "you can diagnose a slow or failing request from its timing, headers and status, without guessing.",
          syllabus: [
            {
              title: "TCP and UDP",
              chapter: "inet-tcp-and-udp",
              items: ["handshakes, reliability, why video uses UDP"],
            },
            { title: "HTTP headers", chapter: "inet-http-headers", items: ["content type, cookies, authorization"] },
            { title: "Caching", chapter: "inet-caching", items: ["Cache-Control, ETag, the browser and CDN caches"] },
            {
              title: "Cookies and sessions",
              chapter: "inet-cookies-and-sessions",
              items: ["SameSite, Secure, HttpOnly"],
            },
            { title: "CORS", chapter: "inet-cors", items: ["the same-origin policy and preflight requests"] },
            {
              title: "The network panel and curl",
              chapter: "inet-the-network-panel-and-curl",
              items: ["reading timings and replaying requests"],
            },
            {
              title: "Web performance basics",
              chapter: "inet-web-performance-basics",
              items: ["latency, bandwidth, round trips"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I understand every layer.",
          blurb:
            "The full journey at depth: TLS handshakes, HTTP/2 and HTTP/3, CDNs, and how browsers turn bytes into pixels.",
          bullets: [
            "You debug network issues regularly",
            "You want to answer the URL question at any depth",
            "You care about shaving round trips",
          ],
          checkpoint:
            "you can explain the full URL journey across DNS, TCP or QUIC, TLS, HTTP and rendering, with trade-offs.",
          syllabus: [
            {
              title: "The TLS handshake",
              chapter: "inet-the-tls-handshake",
              items: ["certificates, chains of trust, session resumption"],
            },
            {
              title: "HTTP/2 and HTTP/3",
              chapter: "inet-http-2-and-http-3",
              items: ["multiplexing, head-of-line blocking, QUIC"],
            },
            {
              title: "CDNs and edge networks",
              chapter: "inet-cdns-and-edge-networks",
              items: ["caching keys, purging, anycast"],
            },
            {
              title: "Load balancers and proxies",
              chapter: "inet-load-balancers-and-proxies",
              items: ["layer 4 vs layer 7, reverse proxies"],
            },
            {
              title: "The browser rendering pipeline",
              chapter: "inet-the-browser-rendering-pipeline",
              items: ["parse, style, layout, paint, composite"],
            },
            {
              title: "WebSockets and server-sent events",
              chapter: "inet-websockets-and-server-sent-events",
              items: ["long-lived connections"],
            },
            {
              title: "The URL question, answered fully",
              chapter: "inet-the-url-question-answered-fully",
              items: ["a complete interview answer"],
            },
          ],
        },
      ],
    },
    {
      id: "tailwind",
      category: "web",
      name: "Tailwind CSS",
      mark: "Tw",
      accent: "teal",
      tagline: "Utility classes, done with a system",
      status: "ready",
      notes: "tailwind.html",
      blurb:
        "Styling with Tailwind's utility classes without losing structure: the core utilities, responsive and state variants, themes and dark mode, and keeping a large codebase readable.",
      curriculumNotes: [
        "This assumes the CSS topic's basics: Tailwind is a faster way to write CSS, not a replacement for knowing it.",
        "Design tokens come early, because a Tailwind codebase without a theme drifts into one-off values quickly.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can style a page with utilities.",
          blurb: "Install Tailwind and learn the utilities you use every day: spacing, type, colour, flex and grid.",
          bullets: [
            "You know basic CSS",
            "Long class lists look unreadable to you",
            "You want to style a real page quickly",
          ],
          checkpoint: "you can build a responsive landing page with Tailwind alone.",
          syllabus: [
            {
              title: "Why utility-first",
              chapter: "tw-why-utility-first",
              items: ["the trade-offs versus plain CSS and components"],
            },
            { title: "Setup", chapter: "tw-setup", items: ["install, config and the build step"] },
            {
              title: "Spacing, sizing and type",
              chapter: "tw-spacing-sizing-and-type",
              items: ["the scale and why it matters"],
            },
            {
              title: "Colour and backgrounds",
              chapter: "tw-colour-and-backgrounds",
              items: ["the palette, opacity, gradients"],
            },
            {
              title: "Flexbox and grid utilities",
              chapter: "tw-flexbox-and-grid-utilities",
              items: ["layouts in classes"],
            },
            {
              title: "Responsive design",
              chapter: "tw-responsive-design",
              items: ["breakpoints and mobile-first variants"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build a design system with it.",
          blurb: "Variants, themes and components, so a team's Tailwind code stays consistent.",
          bullets: [
            "You use Tailwind on a project",
            "Your class lists keep repeating",
            "You need dark mode and brand colours",
          ],
          checkpoint: "you can set up a themed component library with dark mode and no repeated magic values.",
          syllabus: [
            {
              title: "State variants",
              chapter: "tw-state-variants",
              items: ["hover, focus, disabled, group and peer"],
            },
            { title: "Dark mode", chapter: "tw-dark-mode", items: ["class vs media strategies"] },
            {
              title: "Themes and design tokens",
              chapter: "tw-themes-and-design-tokens",
              items: ["extending the config, CSS variables"],
            },
            { title: "Components", chapter: "tw-components", items: ["extracting patterns without @apply everywhere"] },
            {
              title: "Forms and typography plugins",
              chapter: "tw-forms-and-typography-plugins",
              items: ["the official plugins"],
            },
            {
              title: "Animations and transitions",
              chapter: "tw-animations-and-transitions",
              items: ["built-in and custom keyframes"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can run Tailwind at scale.",
          blurb: "How Tailwind builds CSS, keeps bundles small, and fits a large React or Next.js codebase.",
          bullets: [
            "You maintain a large Tailwind codebase",
            "Bundle size or class conflicts bite you",
            "You want to know what the compiler does",
          ],
          checkpoint:
            "you can explain how Tailwind generates CSS and keep a large codebase's styles small and conflict-free.",
          syllabus: [
            {
              title: "How the engine works",
              chapter: "tw-how-the-engine-works",
              items: ["content scanning and generated CSS"],
            },
            {
              title: "Arbitrary values and custom utilities",
              chapter: "tw-arbitrary-values-and-custom-utilities",
              items: ["when to reach for them"],
            },
            {
              title: "Class merging and variants libraries",
              chapter: "tw-class-merging-and-variants-libraries",
              items: ["tailwind-merge, cva"],
            },
            { title: "Accessibility", chapter: "tw-accessibility", items: ["focus rings, contrast, reduced motion"] },
            { title: "Performance", chapter: "tw-performance", items: ["CSS size, critical CSS, caching"] },
            {
              title: "Migrating to or from Tailwind",
              chapter: "tw-migrating-to-or-from-tailwind",
              items: ["an incremental plan"],
            },
          ],
        },
      ],
    },
    {
      id: "state-management",
      category: "web",
      name: "State Management",
      mark: "St",
      accent: "blue",
      tagline: "Where data lives in a front-end app",
      status: "ready",
      notes: "state-management.html",
      blurb:
        "How front-end apps keep and share data: local state, context, Redux Toolkit, Zustand, and server state with TanStack Query. When each one is the right tool, and when it is overkill.",
      curriculumNotes: [
        'Server state gets its own level of attention, because most "global state" in real apps is a cache of the server.',
        "Redux and Zustand are taught side by side, so the choice is made on trade-offs rather than habit.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I know where state should live.",
          blurb: "Local state, lifting it up and context, before any library.",
          bullets: [
            "You know React basics",
            "Props drilling has started to hurt",
            "You want to know whether you even need a library",
          ],
          checkpoint:
            "you can decide where each piece of state belongs and share it without a library when that is enough.",
          syllabus: [
            {
              title: "What state is",
              chapter: "sm-what-state-is",
              items: ["UI state, form state, server state, URL state"],
            },
            { title: "Local state", chapter: "sm-local-state", items: ["useState and useReducer"] },
            { title: "Lifting state up", chapter: "sm-lifting-state-up", items: ["sharing between siblings"] },
            { title: "Context", chapter: "sm-context", items: ["when it helps and when it re-renders everything"] },
            { title: "URL as state", chapter: "sm-url-as-state", items: ["query parameters and routing"] },
            { title: "Forms", chapter: "sm-forms", items: ["controlled vs uncontrolled, form libraries"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can manage app-wide state.",
          blurb: "Redux Toolkit, Zustand and TanStack Query on a real app, with the patterns teams use.",
          bullets: [
            "You have a growing React app",
            "Data fetching code is scattered and duplicated",
            "You need a store but do not want boilerplate",
          ],
          checkpoint:
            "you can build an app with a client store and cached server data, with loading and error states handled.",
          syllabus: [
            { title: "Redux Toolkit", chapter: "sm-redux-toolkit", items: ["slices, the store, selectors"] },
            { title: "Async with Redux", chapter: "sm-async-with-redux", items: ["thunks and RTK Query"] },
            { title: "Zustand", chapter: "sm-zustand", items: ["small stores and selectors"] },
            {
              title: "TanStack Query",
              chapter: "sm-tanstack-query",
              items: ["queries, mutations, cache invalidation"],
            },
            { title: "Optimistic updates", chapter: "sm-optimistic-updates", items: ["rolling back on failure"] },
            { title: "Choosing a tool", chapter: "sm-choosing-a-tool", items: ["a decision guide"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I understand the trade-offs deeply.",
          blurb: "Re-rendering, normalisation, sync across tabs and offline, and the internals interviewers ask about.",
          bullets: [
            "You maintain a large front-end",
            "Re-renders and stale data are your bugs",
            "You want the senior-level answers",
          ],
          checkpoint:
            "you can explain and fix re-render problems, normalise data and keep state consistent offline and across tabs.",
          syllabus: [
            {
              title: "Re-renders and selectors",
              chapter: "sm-re-renders-and-selectors",
              items: ["memoisation, equality, subscriptions"],
            },
            {
              title: "Normalising data",
              chapter: "sm-normalising-data",
              items: ["entities, ids, avoiding duplicates"],
            },
            { title: "State machines", chapter: "sm-state-machines", items: ["XState and explicit states"] },
            {
              title: "Sync across tabs and devices",
              chapter: "sm-sync-across-tabs-and-devices",
              items: ["storage events, broadcast channels"],
            },
            { title: "Offline-first", chapter: "sm-offline-first", items: ["persistence and conflict handling"] },
            { title: "Build your own store", chapter: "sm-build-your-own-store", items: ["a tiny Redux from scratch"] },
          ],
        },
      ],
    },
    {
      id: "frontend-machine-coding",
      category: "web",
      name: "Frontend Machine Coding",
      mark: "MC",
      accent: "orange",
      tagline: "Build the widget in the interview, then design the app",
      status: "ready",
      notes: "frontend-machine-coding.html",
      blurb:
        "The front-end interview rounds that are not algorithms: building a component live in 60 to 90 minutes, and designing a front-end system. Autocomplete, infinite scroll, carousels and their follow-ups.",
      curriculumNotes: [
        "Every machine-coding chapter is a real interview prompt with the follow-ups interviewers push with next.",
        "Front-end system design sits at the advanced level, after you can build the parts it is made of.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a widget under time.",
          blurb:
            "The approach to a timed build: clarify, plan the state, build the smallest working version, then polish.",
          bullets: [
            "You know HTML, CSS and JavaScript or React",
            "Timed builds make you freeze",
            "You want a repeatable approach",
          ],
          checkpoint: "you can build a working accordion, tabs or modal from scratch in under 45 minutes.",
          syllabus: [
            {
              title: "How machine coding rounds work",
              chapter: "fmc-how-machine-coding-rounds-work",
              items: ["what is scored and the time plan"],
            },
            {
              title: "Accordion and tabs",
              chapter: "fmc-accordion-and-tabs",
              items: ["state, keyboard support, ARIA"],
            },
            { title: "Modal dialog", chapter: "fmc-modal-dialog", items: ["focus trap, escape, scroll lock"] },
            {
              title: "Star rating and toggle",
              chapter: "fmc-star-rating-and-toggle",
              items: ["controlled components"],
            },
            { title: "Todo list", chapter: "fmc-todo-list", items: ["add, edit, filter, persist"] },
            {
              title: "Progress bar and timer",
              chapter: "fmc-progress-bar-and-timer",
              items: ["intervals and cleanup"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can handle the common prompts.",
          blurb: "The prompts that come up again and again, with performance and edge cases handled.",
          bullets: [
            "You can build simple widgets",
            "Follow-up questions catch you out",
            "You want the top prompts done properly",
          ],
          checkpoint:
            "you can build autocomplete, infinite scroll and a carousel with debouncing, cancellation and accessibility.",
          syllabus: [
            {
              title: "Autocomplete",
              chapter: "fmc-autocomplete",
              items: ["debounce, cancel stale requests, keyboard navigation"],
            },
            {
              title: "Infinite scroll and pagination",
              chapter: "fmc-infinite-scroll-and-pagination",
              items: ["IntersectionObserver, virtualised lists"],
            },
            { title: "Image carousel", chapter: "fmc-image-carousel", items: ["autoplay, swipe, preloading"] },
            { title: "Nested comments", chapter: "fmc-nested-comments", items: ["recursive components and state"] },
            {
              title: "File explorer tree",
              chapter: "fmc-file-explorer-tree",
              items: ["expand, collapse, add, delete"],
            },
            { title: "Polyfills", chapter: "fmc-polyfills", items: ["debounce, throttle, Promise.all, bind"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can design a front-end system.",
          blurb:
            "Front-end system design: requirements, components, data flow, performance and the trade-offs behind them.",
          bullets: [
            "You have shipped front-end features",
            "Design rounds feel open-ended and vague",
            "You target senior front-end roles",
          ],
          checkpoint: "you can design a news feed, chat or editor front end end-to-end and defend each choice.",
          syllabus: [
            {
              title: "The front-end design framework",
              chapter: "fmc-the-front-end-design-framework",
              items: ["requirements, components, data, APIs"],
            },
            {
              title: "Design a news feed",
              chapter: "fmc-design-a-news-feed",
              items: ["pagination, caching, optimistic updates"],
            },
            { title: "Design a chat app", chapter: "fmc-design-a-chat-app", items: ["realtime, ordering, offline"] },
            {
              title: "Design an autocomplete service",
              chapter: "fmc-design-an-autocomplete-service",
              items: ["client cache and API contract"],
            },
            {
              title: "Performance at scale",
              chapter: "fmc-performance-at-scale",
              items: ["code splitting, rendering strategies, Core Web Vitals"],
            },
            {
              title: "Accessibility and internationalisation",
              chapter: "fmc-accessibility-and-internationalisation",
              items: ["designing them in"],
            },
          ],
        },
      ],
    },
    {
      id: "rest-api",
      category: "backend",
      name: "REST API Design",
      mark: "API",
      accent: "green",
      tagline: "APIs other people enjoy using",
      status: "ready",
      notes: "rest-api.html",
      blurb:
        "Designing HTTP APIs that are clear, safe and stable: resources, methods, status codes, pagination, versioning, authentication and documentation with OpenAPI.",
      curriculumNotes: [
        "Errors get their own chapter: a consistent error shape is the most-missed part of API design.",
        "Versioning and idempotency sit at the advanced level, because they matter once real clients depend on you.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can design a clean API.",
          blurb: "Resources, URLs, methods and status codes, the way most public APIs use them.",
          bullets: [
            "You have called APIs but not designed one",
            "You are unsure about PUT vs PATCH or 400 vs 422",
            "You want the conventions once",
          ],
          checkpoint:
            "you can design the endpoints for a small app with correct methods, status codes and JSON shapes.",
          syllabus: [
            {
              title: "What REST means",
              chapter: "api-what-rest-means",
              items: ["resources, representations, statelessness"],
            },
            { title: "Designing URLs", chapter: "api-designing-urls", items: ["nouns, nesting, plural names"] },
            { title: "Methods", chapter: "api-methods", items: ["GET, POST, PUT, PATCH, DELETE and safety"] },
            { title: "Status codes", chapter: "api-status-codes", items: ["the ones you actually use"] },
            {
              title: "Request and response bodies",
              chapter: "api-request-and-response-bodies",
              items: ["JSON shapes and naming"],
            },
            { title: "Errors", chapter: "api-errors", items: ["one consistent error format"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build a production API.",
          blurb: "The features every real API needs: filtering, pagination, auth, validation and docs.",
          bullets: [
            "You have built a few endpoints",
            "Lists, auth and validation are ad hoc in your code",
            "You want an API others can rely on",
          ],
          checkpoint: "you can ship a documented, validated, paginated API with authentication and rate limits.",
          syllabus: [
            {
              title: "Filtering, sorting and searching",
              chapter: "api-filtering-sorting-and-searching",
              items: ["query parameter design"],
            },
            { title: "Pagination", chapter: "api-pagination", items: ["offset vs cursor"] },
            { title: "Validation", chapter: "api-validation", items: ["schemas and helpful messages"] },
            {
              title: "Authentication",
              chapter: "api-authentication",
              items: ["API keys, sessions, JWT, OAuth overview"],
            },
            { title: "Rate limiting", chapter: "api-rate-limiting", items: ["limits, headers, 429"] },
            {
              title: "Documentation with OpenAPI",
              chapter: "api-documentation-with-openapi",
              items: ["specs and generated docs"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can evolve an API safely.",
          blurb:
            "Change an API without breaking clients, make writes safe to retry, and compare REST with its alternatives.",
          bullets: [
            "Clients depend on your API",
            "You need to change it without breaking them",
            "Design interviews ask about trade-offs",
          ],
          checkpoint:
            "you can version an API, make writes idempotent and argue REST vs GraphQL vs gRPC for a given case.",
          syllabus: [
            { title: "Versioning", chapter: "api-versioning", items: ["URL, header, and avoiding breaking changes"] },
            { title: "Idempotency", chapter: "api-idempotency", items: ["idempotency keys and safe retries"] },
            { title: "Caching APIs", chapter: "api-caching-apis", items: ["ETags, conditional requests"] },
            { title: "Webhooks", chapter: "api-webhooks", items: ["delivery, retries, signatures"] },
            {
              title: "Long-running operations",
              chapter: "api-long-running-operations",
              items: ["async jobs and polling"],
            },
            {
              title: "REST vs GraphQL vs gRPC",
              chapter: "api-rest-vs-graphql-vs-grpc",
              items: ["choosing for the job"],
            },
          ],
        },
      ],
    },
    {
      id: "spring-boot",
      category: "backend",
      name: "Spring Boot",
      mark: "Sb",
      accent: "mint",
      tagline: "Java's most-used way to build services",
      status: "ready",
      notes: "spring-boot.html",
      blurb:
        "Building Java back ends with Spring Boot: dependency injection, REST controllers, Spring Data JPA, security and testing, then the production side. The most asked-for back-end framework in Indian job listings.",
      curriculumNotes: [
        "Dependency injection comes first, because every Spring annotation makes sense once you see the container.",
        "JPA gets two chapters, since the N+1 query problem and lazy loading are where Spring apps slow down.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a Spring Boot API.",
          blurb: "Start a project, understand the container, and build CRUD endpoints over a database.",
          bullets: ["You know core Java", "Spring annotations feel like magic", "You want a working API from scratch"],
          checkpoint: "you can build a CRUD REST API with Spring Boot, JPA and a database, with validation and tests.",
          syllabus: [
            {
              title: "What Spring Boot gives you",
              chapter: "sb-what-spring-boot-gives-you",
              items: ["starters, auto-configuration, the embedded server"],
            },
            {
              title: "Dependency injection",
              chapter: "sb-dependency-injection",
              items: ["beans, the container, @Component and @Autowired"],
            },
            {
              title: "REST controllers",
              chapter: "sb-rest-controllers",
              items: ["mappings, path variables, request bodies"],
            },
            { title: "Configuration", chapter: "sb-configuration", items: ["application properties and profiles"] },
            {
              title: "Spring Data JPA basics",
              chapter: "sb-spring-data-jpa-basics",
              items: ["entities and repositories"],
            },
            {
              title: "Validation and errors",
              chapter: "sb-validation-and-errors",
              items: ["Bean Validation, @ControllerAdvice"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build a real service.",
          blurb: "Relationships, transactions, security and testing, the way production Spring code does it.",
          bullets: [
            "You have a working Spring API",
            "JPA relationships and transactions confuse you",
            "You need login and roles",
          ],
          checkpoint:
            "you can build a secured service with JWT auth, related entities, transactions and integration tests.",
          syllabus: [
            {
              title: "JPA relationships",
              chapter: "sb-jpa-relationships",
              items: ["one-to-many, many-to-many, fetch types"],
            },
            { title: "Transactions", chapter: "sb-transactions", items: ["@Transactional and propagation"] },
            { title: "Spring Security", chapter: "sb-spring-security", items: ["authentication, authorisation, JWT"] },
            { title: "Testing", chapter: "sb-testing", items: ["unit tests, @SpringBootTest, Testcontainers"] },
            {
              title: "Calling other services",
              chapter: "sb-calling-other-services",
              items: ["RestClient and WebClient"],
            },
            { title: "Caching", chapter: "sb-caching", items: ["@Cacheable with Redis"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can run Spring in production.",
          blurb: "Performance, observability, messaging and the internals senior interviews ask about.",
          bullets: [
            "You run Spring services in production",
            "N+1 queries or slow startup hurt you",
            "You want the deep answers",
          ],
          checkpoint: "you can find and fix N+1 queries, observe a service and explain how auto-configuration works.",
          syllabus: [
            {
              title: "How auto-configuration works",
              chapter: "sb-how-auto-configuration-works",
              items: ["conditions and starters"],
            },
            { title: "JPA performance", chapter: "sb-jpa-performance", items: ["N+1, fetch joins, projections"] },
            {
              title: "Actuator and observability",
              chapter: "sb-actuator-and-observability",
              items: ["health, metrics, tracing"],
            },
            { title: "Messaging", chapter: "sb-messaging", items: ["Kafka and RabbitMQ with Spring"] },
            { title: "Reactive Spring", chapter: "sb-reactive-spring", items: ["WebFlux and when it helps"] },
            {
              title: "Packaging and deploying",
              chapter: "sb-packaging-and-deploying",
              items: ["Docker images, native images"],
            },
          ],
        },
      ],
    },
    {
      id: "python-backend",
      category: "backend",
      name: "FastAPI & Django",
      mark: "Fa",
      accent: "teal",
      tagline: "Python on the server",
      status: "ready",
      notes: "python-backend.html",
      blurb:
        "Building web back ends in Python: FastAPI for typed, fast APIs and Django for batteries-included apps, with databases, auth, background jobs and deployment.",
      curriculumNotes: [
        "FastAPI and Django are taught side by side, so you see what each framework decides for you.",
        "Async gets a careful chapter, because mixing sync and async code is the usual source of slow Python services.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a Python API.",
          blurb: "A first API in FastAPI and a first app in Django, with the shared ideas between them.",
          bullets: [
            "You know Python basics",
            "You have not built a web back end in Python",
            "You want to choose between the frameworks",
          ],
          checkpoint: "you can build a small CRUD API in FastAPI and the same app in Django.",
          syllabus: [
            {
              title: "Python web basics",
              chapter: "pyb-python-web-basics",
              items: ["WSGI vs ASGI, request and response"],
            },
            {
              title: "FastAPI first steps",
              chapter: "pyb-fastapi-first-steps",
              items: ["routes, path and query parameters"],
            },
            { title: "Pydantic models", chapter: "pyb-pydantic-models", items: ["validation and serialisation"] },
            { title: "Django first steps", chapter: "pyb-django-first-steps", items: ["projects, apps, views, URLs"] },
            { title: "The Django ORM", chapter: "pyb-the-django-orm", items: ["models, migrations, queries"] },
            { title: "Django admin", chapter: "pyb-django-admin", items: ["a free back office"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build a real service.",
          blurb: "Auth, databases, background work and tests for a production-shaped Python service.",
          bullets: ["You have a small Python API", "Auth and background jobs are next", "You want clean, tested code"],
          checkpoint: "you can ship an authenticated API with a database, background jobs and a test suite.",
          syllabus: [
            {
              title: "SQLAlchemy with FastAPI",
              chapter: "pyb-sqlalchemy-with-fastapi",
              items: ["sessions, models, Alembic migrations"],
            },
            {
              title: "Dependency injection in FastAPI",
              chapter: "pyb-dependency-injection-in-fastapi",
              items: ["Depends and its patterns"],
            },
            { title: "Authentication", chapter: "pyb-authentication", items: ["sessions, JWT, Django auth"] },
            {
              title: "Django REST Framework",
              chapter: "pyb-django-rest-framework",
              items: ["serializers and viewsets"],
            },
            { title: "Background jobs", chapter: "pyb-background-jobs", items: ["Celery and task queues"] },
            { title: "Testing", chapter: "pyb-testing", items: ["pytest, fixtures, test clients"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can run Python at scale.",
          blurb: "Async done right, performance, caching and deployment for Python services.",
          bullets: [
            "You run Python services in production",
            "Latency or worker counts are a problem",
            "You want the deeper answers",
          ],
          checkpoint: "you can profile and speed up a Python service and deploy it with the right workers and caching.",
          syllabus: [
            {
              title: "Async Python properly",
              chapter: "pyb-async-python-properly",
              items: ["the event loop, blocking calls, async ORMs"],
            },
            { title: "Performance", chapter: "pyb-performance", items: ["profiling, N+1 queries, caching"] },
            {
              title: "Workers and servers",
              chapter: "pyb-workers-and-servers",
              items: ["Gunicorn, Uvicorn, process models"],
            },
            {
              title: "WebSockets and streaming",
              chapter: "pyb-websockets-and-streaming",
              items: ["realtime with FastAPI and Channels"],
            },
            { title: "Security", chapter: "pyb-security", items: ["CSRF, injection, secrets"] },
            { title: "Deploying", chapter: "pyb-deploying", items: ["Docker, health checks, scaling"] },
          ],
        },
      ],
    },
    {
      id: "microservices",
      category: "backend",
      name: "Microservices & Queues",
      mark: "Ms",
      accent: "ink",
      tagline: "Splitting a system, and keeping it working",
      status: "ready",
      notes: "microservices.html",
      blurb:
        "When to split a monolith, how services talk to each other, and how message queues like Kafka and RabbitMQ keep them decoupled. Sagas, retries, observability and the failure modes in between.",
      curriculumNotes: [
        "The first chapter argues for the monolith, because splitting too early is the most common microservices mistake.",
        'Kafka and RabbitMQ are compared directly, since "which queue and why" is a standard design-round question.',
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I know when and how to split.",
          blurb: "What microservices are, what they cost, and how services communicate.",
          bullets: [
            "You know how to build one service",
            "Microservices sound like the default to you",
            "You want the trade-offs, not the hype",
          ],
          checkpoint:
            "you can explain when to split a monolith and sketch the services and their communication for a small product.",
          syllabus: [
            {
              title: "Monolith vs microservices",
              chapter: "ms-monolith-vs-microservices",
              items: ["the honest trade-offs"],
            },
            {
              title: "Finding service boundaries",
              chapter: "ms-finding-service-boundaries",
              items: ["domains and bounded contexts"],
            },
            { title: "Synchronous calls", chapter: "ms-synchronous-calls", items: ["REST and gRPC between services"] },
            { title: "Asynchronous messaging", chapter: "ms-asynchronous-messaging", items: ["queues vs topics"] },
            { title: "API gateways", chapter: "ms-api-gateways", items: ["routing, auth, rate limits"] },
            {
              title: "Service discovery and config",
              chapter: "ms-service-discovery-and-config",
              items: ["finding each other"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build with queues.",
          blurb:
            "RabbitMQ and Kafka in practice: delivery guarantees, retries and the patterns that keep data consistent.",
          bullets: [
            "You run more than one service",
            "Messages get lost or processed twice",
            "You need data consistent across services",
          ],
          checkpoint: "you can build an event-driven flow with retries, dead-letter queues and idempotent consumers.",
          syllabus: [
            { title: "RabbitMQ", chapter: "ms-rabbitmq", items: ["exchanges, queues, acknowledgements"] },
            { title: "Kafka", chapter: "ms-kafka", items: ["topics, partitions, consumer groups, offsets"] },
            {
              title: "Delivery guarantees",
              chapter: "ms-delivery-guarantees",
              items: ["at-most, at-least, exactly once"],
            },
            {
              title: "Idempotent consumers and dead-letter queues",
              chapter: "ms-idempotent-consumers-and-dead-letter",
              items: ["handling failure"],
            },
            { title: "The outbox pattern", chapter: "ms-the-outbox-pattern", items: ["publishing events reliably"] },
            { title: "Sagas", chapter: "ms-sagas", items: ["distributed transactions without two-phase commit"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can run a distributed system.",
          blurb: "Resilience, observability and data at scale across many services.",
          bullets: [
            "You operate several services",
            "Failures cascade and are hard to trace",
            "You target senior back-end roles",
          ],
          checkpoint: "you can design resilient service-to-service calls and trace a request across services.",
          syllabus: [
            {
              title: "Resilience patterns",
              chapter: "ms-resilience-patterns",
              items: ["timeouts, retries, circuit breakers, bulkheads"],
            },
            {
              title: "Distributed tracing",
              chapter: "ms-distributed-tracing",
              items: ["OpenTelemetry and trace context"],
            },
            {
              title: "Event sourcing and CQRS",
              chapter: "ms-event-sourcing-and-cqrs",
              items: ["when they are worth it"],
            },
            { title: "Schema evolution", chapter: "ms-schema-evolution", items: ["versioning events and contracts"] },
            { title: "Kafka at scale", chapter: "ms-kafka-at-scale", items: ["partitioning, ordering, rebalancing"] },
            {
              title: "Testing distributed systems",
              chapter: "ms-testing-distributed-systems",
              items: ["contract tests and chaos"],
            },
          ],
        },
      ],
    },
    {
      id: "postgresql",
      category: "data",
      name: "PostgreSQL & ORMs",
      mark: "Pg",
      accent: "blue",
      tagline: "The most-used database, used well",
      status: "ready",
      notes: "postgresql.html",
      blurb:
        "PostgreSQL in depth, beyond plain SQL: data types, indexes, query plans, transactions, JSON and full-text search, plus ORMs like Prisma and how to keep them from writing slow queries.",
      curriculumNotes: [
        "This follows the SQL & Databases topic: it assumes SELECT and JOIN and goes deep on Postgres itself.",
        "EXPLAIN ANALYZE appears early and often, because reading a query plan is the skill that fixes slow apps.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can use Postgres properly.",
          blurb: "Set up Postgres, model data with the right types and constraints, and use an ORM safely.",
          bullets: [
            "You know basic SQL",
            "You have used Postgres through an ORM only",
            "You want to know what Postgres gives you",
          ],
          checkpoint:
            "you can model an app's data in Postgres with constraints and query it from Prisma without surprises.",
          syllabus: [
            {
              title: "Postgres setup and psql",
              chapter: "pg-postgres-setup-and-psql",
              items: ["databases, schemas, roles"],
            },
            { title: "Data types", chapter: "pg-data-types", items: ["text, numeric, timestamps, UUIDs, arrays"] },
            { title: "Constraints", chapter: "pg-constraints", items: ["primary, foreign, unique, check"] },
            { title: "Prisma basics", chapter: "pg-prisma-basics", items: ["schema, migrations, client"] },
            { title: "Relations in an ORM", chapter: "pg-relations-in-an-orm", items: ["includes, nested writes"] },
            {
              title: "What the ORM writes",
              chapter: "pg-what-the-orm-writes",
              items: ["logging and reading generated SQL"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can make queries fast.",
          blurb: "Indexes, query plans, transactions and the Postgres features that replace extra services.",
          bullets: [
            "Your app has real data",
            "Some queries are slow and you do not know why",
            "You want fewer moving parts",
          ],
          checkpoint:
            "you can read EXPLAIN ANALYZE, add the right index and use JSON and full-text search where they fit.",
          syllabus: [
            { title: "Indexes", chapter: "pg-indexes", items: ["B-tree, composite, partial, covering"] },
            { title: "Query plans", chapter: "pg-query-plans", items: ["EXPLAIN ANALYZE, scans and joins"] },
            {
              title: "Transactions and isolation",
              chapter: "pg-transactions-and-isolation",
              items: ["read committed vs serializable"],
            },
            { title: "JSONB", chapter: "pg-jsonb", items: ["storing and indexing documents"] },
            { title: "Full-text search", chapter: "pg-full-text-search", items: ["tsvector and ranking"] },
            { title: "N+1 queries in ORMs", chapter: "pg-n-1-queries-in-orms", items: ["finding and fixing them"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can run Postgres at scale.",
          blurb: "Concurrency, maintenance, replication and the internals behind them.",
          bullets: [
            "You run Postgres in production",
            "Locks, bloat or connections have bitten you",
            "You want the deep answers",
          ],
          checkpoint: "you can explain MVCC, tune a busy database and plan replicas, pooling and backups.",
          syllabus: [
            { title: "MVCC and vacuum", chapter: "pg-mvcc-and-vacuum", items: ["row versions, bloat, autovacuum"] },
            { title: "Locks", chapter: "pg-locks", items: ["row and table locks, deadlocks"] },
            {
              title: "Connection pooling",
              chapter: "pg-connection-pooling",
              items: ["PgBouncer and serverless limits"],
            },
            {
              title: "Replication and backups",
              chapter: "pg-replication-and-backups",
              items: ["streaming replicas, point-in-time recovery"],
            },
            { title: "Partitioning", chapter: "pg-partitioning", items: ["range and list partitions"] },
            {
              title: "Row-level security",
              chapter: "pg-row-level-security",
              items: ["policies for multi-tenant apps"],
            },
          ],
        },
      ],
    },
    {
      id: "python-data",
      category: "data",
      name: "Python for Data",
      mark: "Pd",
      accent: "yellow",
      tagline: "NumPy, pandas and charts",
      status: "ready",
      notes: "python-data.html",
      blurb:
        "Working with data in Python: NumPy arrays, pandas data frames, cleaning messy data, grouping and joining, and charts that make a point. The first step towards data and machine learning work.",
      curriculumNotes: [
        "Cleaning data gets a full chapter, because it is most of the real work.",
        "Every chapter uses a real, messy data set rather than a toy table.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can explore a data set.",
          blurb: "Jupyter, NumPy and pandas basics: load a file, look at it and answer simple questions.",
          bullets: [
            "You know Python basics",
            "You have used Excel but not pandas",
            "You want to answer questions from data",
          ],
          checkpoint:
            "you can load a CSV in pandas, clean the obvious problems and answer questions with filters and summaries.",
          syllabus: [
            { title: "Jupyter notebooks", chapter: "pyd-jupyter-notebooks", items: ["cells, kernels, sharing"] },
            { title: "NumPy arrays", chapter: "pyd-numpy-arrays", items: ["shapes, vectorised operations"] },
            { title: "pandas basics", chapter: "pyd-pandas-basics", items: ["Series, DataFrame, reading files"] },
            {
              title: "Selecting and filtering",
              chapter: "pyd-selecting-and-filtering",
              items: ["loc, iloc, boolean masks"],
            },
            { title: "Summaries", chapter: "pyd-summaries", items: ["describe, value_counts, basic stats"] },
            { title: "First charts", chapter: "pyd-first-charts", items: ["matplotlib basics"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can clean and analyse data.",
          blurb: "Real cleaning, grouping, joining and time series, with charts that tell the story.",
          bullets: ["You can load and filter data", "Messy data slows you down", "You want analysis you can trust"],
          checkpoint: "you can clean, join and group a messy real data set and present the findings in clear charts.",
          syllabus: [
            { title: "Cleaning data", chapter: "pyd-cleaning-data", items: ["missing values, types, duplicates"] },
            {
              title: "Group by and aggregation",
              chapter: "pyd-group-by-and-aggregation",
              items: ["split-apply-combine"],
            },
            { title: "Joining data", chapter: "pyd-joining-data", items: ["merge, concat, keys"] },
            { title: "Time series", chapter: "pyd-time-series", items: ["dates, resampling, rolling windows"] },
            { title: "Charts with seaborn", chapter: "pyd-charts-with-seaborn", items: ["choosing the right chart"] },
            { title: "Reshaping", chapter: "pyd-reshaping", items: ["pivot, melt, wide vs long"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can work with data at scale.",
          blurb: "Performance, larger-than-memory data and the bridge to machine learning.",
          bullets: ["You analyse data regularly", "pandas is slow or runs out of memory", "You are heading towards ML"],
          checkpoint: "you can process data too big for pandas and prepare features for a machine learning model.",
          syllabus: [
            {
              title: "pandas performance",
              chapter: "pyd-pandas-performance",
              items: ["vectorising, dtypes, avoiding apply"],
            },
            { title: "Polars and DuckDB", chapter: "pyd-polars-and-duckdb", items: ["faster alternatives"] },
            { title: "SQL from Python", chapter: "pyd-sql-from-python", items: ["querying databases into frames"] },
            {
              title: "Statistics you need",
              chapter: "pyd-statistics-you-need",
              items: ["distributions, sampling, tests"],
            },
            {
              title: "Feature preparation",
              chapter: "pyd-feature-preparation",
              items: ["encoding, scaling, splitting"],
            },
            {
              title: "Reproducible analysis",
              chapter: "pyd-reproducible-analysis",
              items: ["environments and pipelines"],
            },
          ],
        },
      ],
    },
    {
      id: "oop-lld",
      category: "cs",
      name: "OOP & Low-Level Design",
      mark: "LLD",
      accent: "orange",
      tagline: "Classes, SOLID, patterns and the machine-coding round",
      status: "ready",
      notes: "oop-lld.html",
      blurb:
        "Object-oriented design the way interviews test it: the four pillars, SOLID, the design patterns that matter, UML basics, and full low-level designs such as a parking lot, elevator and splitwise.",
      curriculumNotes: [
        "The advanced level is entirely worked designs, matching the low-level design questions in Company questions.",
        "Patterns are taught by the problem they solve, not as a catalogue to memorise.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can model with objects.",
          blurb: "The four pillars of OOP and how to turn a problem statement into classes.",
          bullets: [
            "You can write classes in one language",
            "OOP interview questions feel theoretical",
            "You want to model problems cleanly",
          ],
          checkpoint:
            "you can turn a short problem statement into classes with clear responsibilities and relationships.",
          syllabus: [
            { title: "Classes and objects", chapter: "lld-classes-and-objects", items: ["state, behaviour, identity"] },
            { title: "Encapsulation", chapter: "lld-encapsulation", items: ["hiding state behind methods"] },
            { title: "Inheritance", chapter: "lld-inheritance", items: ["is-a, and when not to use it"] },
            { title: "Polymorphism", chapter: "lld-polymorphism", items: ["overriding, overloading, interfaces"] },
            { title: "Abstraction", chapter: "lld-abstraction", items: ["abstract classes vs interfaces"] },
            {
              title: "Composition over inheritance",
              chapter: "lld-composition-over-inheritance",
              items: ["has-a relationships"],
            },
            {
              title: "From requirements to classes",
              chapter: "lld-from-requirements-to-classes",
              items: ["nouns, verbs, responsibilities"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can design good classes.",
          blurb: "SOLID, the core design patterns and UML, applied to real code.",
          bullets: [
            "You know the OOP pillars",
            "Your classes grow too big or too tangled",
            "You want the patterns interviews ask about",
          ],
          checkpoint: "you can apply SOLID and the common patterns to refactor a messy design.",
          syllabus: [
            { title: "SOLID", chapter: "lld-solid", items: ["the five principles with examples"] },
            {
              title: "UML class and sequence diagrams",
              chapter: "lld-uml-class-and-sequence-diagrams",
              items: ["just enough"],
            },
            {
              title: "Creational patterns",
              chapter: "lld-creational-patterns",
              items: ["factory, builder, singleton"],
            },
            { title: "Structural patterns", chapter: "lld-structural-patterns", items: ["adapter, decorator, facade"] },
            {
              title: "Behavioural patterns",
              chapter: "lld-behavioural-patterns",
              items: ["strategy, observer, state, command"],
            },
            {
              title: "Designing for change",
              chapter: "lld-designing-for-change",
              items: ["dependency inversion in practice"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can ace the LLD round.",
          blurb: "Complete low-level designs, start to finish, the way the round is run.",
          bullets: [
            "You know SOLID and patterns",
            "You freeze on open LLD prompts",
            "You have LLD or machine-coding rounds coming",
          ],
          checkpoint: "you can design and code a parking lot, elevator or splitwise in 60 minutes, with extensions.",
          syllabus: [
            {
              title: "How the LLD round works",
              chapter: "lld-how-the-lld-round-works",
              items: ["requirements, classes, code, extensions"],
            },
            {
              title: "Design a parking lot",
              chapter: "lld-design-a-parking-lot",
              items: ["spots, tickets, pricing strategies"],
            },
            {
              title: "Design an elevator system",
              chapter: "lld-design-an-elevator-system",
              items: ["state and scheduling"],
            },
            { title: "Design splitwise", chapter: "lld-design-splitwise", items: ["balances and settle-up"] },
            {
              title: "Design a library or BookMyShow",
              chapter: "lld-design-a-library-or-bookmyshow",
              items: ["booking and concurrency"],
            },
            {
              title: "Design a rate limiter and LRU cache",
              chapter: "lld-design-a-rate-limiter-and",
              items: ["in code"],
            },
            { title: "Concurrency in LLD", chapter: "lld-concurrency-in-lld", items: ["locks and thread safety"] },
          ],
        },
      ],
    },
    {
      id: "discrete-math",
      category: "cs",
      name: "Discrete Math",
      mark: "Dm",
      accent: "red",
      tagline: "The maths under algorithms",
      status: "ready",
      notes: "discrete-math.html",
      blurb:
        "The maths that computer science leans on: logic, sets, proofs, counting, probability, graphs and number theory, each tied back to the algorithms and interview problems that use it.",
      curriculumNotes: [
        "Every chapter ends with the DSA problems that use its idea, so the maths never floats free.",
        "Proofs are kept practical: induction and invariants are the two that explain why algorithms work.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can read the maths.",
          blurb: "Logic, sets, functions and the notation that algorithm books assume.",
          bullets: [
            "Maths notation slows you down",
            "You skipped or forgot discrete maths",
            "You want to read Big-O proofs",
          ],
          checkpoint: "you can read and write basic proofs and the notation used in algorithm explanations.",
          syllabus: [
            { title: "Logic", chapter: "dm-logic", items: ["propositions, truth tables, implications"] },
            {
              title: "Sets and functions",
              chapter: "dm-sets-and-functions",
              items: ["operations, relations, mappings"],
            },
            {
              title: "Proof techniques",
              chapter: "dm-proof-techniques",
              items: ["direct, contradiction, contrapositive"],
            },
            { title: "Induction", chapter: "dm-induction", items: ["proving loops and recursion correct"] },
            {
              title: "Sequences and sums",
              chapter: "dm-sequences-and-sums",
              items: ["arithmetic, geometric, summations"],
            },
            { title: "Big-O, formally", chapter: "dm-big-o-formally", items: ["growth rates and limits"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can count and reason.",
          blurb: "Counting, probability and recurrences, the tools behind complexity and many interview puzzles.",
          bullets: [
            "You can read proofs",
            "Combinatorics questions stump you",
            "You want to analyse recursive algorithms",
          ],
          checkpoint:
            "you can solve counting and probability problems and solve recurrences for divide-and-conquer algorithms.",
          syllabus: [
            { title: "Counting", chapter: "dm-counting", items: ["permutations, combinations, pigeonhole"] },
            {
              title: "Probability",
              chapter: "dm-probability",
              items: ["events, conditional probability, expectation"],
            },
            { title: "Recurrences", chapter: "dm-recurrences", items: ["substitution and the master theorem"] },
            { title: "Modular arithmetic", chapter: "dm-modular-arithmetic", items: ["the operations behind hashing"] },
            { title: "Number theory", chapter: "dm-number-theory", items: ["GCD, primes, sieve"] },
            {
              title: "Bit manipulation, mathematically",
              chapter: "dm-bit-manipulation-mathematically",
              items: ["binary and XOR tricks"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can use graphs and advanced tools.",
          blurb: "Graph theory and the deeper maths behind advanced algorithms.",
          bullets: [
            "You know counting and recurrences",
            "Graph proofs and advanced DSA lean on maths",
            "You want the theory behind the patterns",
          ],
          checkpoint: "you can reason about graph properties and use advanced counting and number theory in problems.",
          syllabus: [
            { title: "Graph theory", chapter: "dm-graph-theory", items: ["degrees, paths, connectivity, trees"] },
            {
              title: "Graph colouring and matching",
              chapter: "dm-graph-colouring-and-matching",
              items: ["classic results"],
            },
            {
              title: "Inclusion-exclusion and generating functions",
              chapter: "dm-inclusion-exclusion-and-generating-functions",
              items: ["advanced counting"],
            },
            {
              title: "Modular inverse and fast exponentiation",
              chapter: "dm-modular-inverse-and-fast-exponentiation",
              items: ["in competitive problems"],
            },
            { title: "Randomised algorithms", chapter: "dm-randomised-algorithms", items: ["expected running time"] },
            {
              title: "Information theory basics",
              chapter: "dm-information-theory-basics",
              items: ["entropy and lower bounds"],
            },
          ],
        },
      ],
    },
    {
      id: "linux",
      category: "devops",
      name: "Linux & Command Line",
      mark: "$_",
      accent: "ink",
      tagline: "The terminal every server runs",
      status: "ready",
      notes: "linux.html",
      blurb:
        "Working in Linux from the terminal: files and permissions, processes, pipes, shell scripts, networking tools and the system skills you need before Docker, servers and DevOps make sense.",
      curriculumNotes: [
        "Pipes and text tools come early, because grep, awk and friends turn the terminal from scary to fast.",
        "Every chapter works on macOS's terminal too, with the differences noted.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I am at home in the terminal.",
          blurb: "Navigate, manage files, read logs and understand permissions.",
          bullets: ["You avoid the terminal", "Commands from tutorials feel like spells", "You want the basics once"],
          checkpoint: "you can navigate a server, manage files and permissions and find what you need in logs.",
          syllabus: [
            { title: "The shell", chapter: "lx-the-shell", items: ["terminals, shells, prompts, help"] },
            {
              title: "Files and directories",
              chapter: "lx-files-and-directories",
              items: ["the filesystem tree, paths"],
            },
            { title: "Viewing and editing", chapter: "lx-viewing-and-editing", items: ["cat, less, nano, vim basics"] },
            { title: "Permissions", chapter: "lx-permissions", items: ["users, groups, chmod, chown"] },
            { title: "Finding things", chapter: "lx-finding-things", items: ["find, grep, which"] },
            { title: "Pipes and redirection", chapter: "lx-pipes-and-redirection", items: ["stdin, stdout, stderr"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can automate with the shell.",
          blurb: "Processes, scripts, text processing and remote work over SSH.",
          bullets: ["You use the terminal daily", "You repeat the same commands by hand", "You manage a server or two"],
          checkpoint: "you can write a shell script that automates a task and run it safely on a remote server.",
          syllabus: [
            { title: "Processes", chapter: "lx-processes", items: ["ps, top, kill, signals, jobs"] },
            {
              title: "Shell scripting",
              chapter: "lx-shell-scripting",
              items: ["variables, conditions, loops, functions"],
            },
            { title: "Text processing", chapter: "lx-text-processing", items: ["awk, sed, cut, sort, uniq"] },
            { title: "SSH and remote work", chapter: "lx-ssh-and-remote-work", items: ["keys, scp, config"] },
            { title: "Package managers", chapter: "lx-package-managers", items: ["apt, dnf, brew"] },
            {
              title: "Environment and dotfiles",
              chapter: "lx-environment-and-dotfiles",
              items: ["PATH, aliases, profiles"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can run a Linux server.",
          blurb: "Services, networking, performance and troubleshooting on a real machine.",
          bullets: ["You manage servers", "Outages send you searching for commands", "You are heading into DevOps"],
          checkpoint: "you can run services with systemd, debug network and disk problems and harden a server.",
          syllabus: [
            {
              title: "systemd and services",
              chapter: "lx-systemd-and-services",
              items: ["units, logs with journalctl"],
            },
            { title: "Networking tools", chapter: "lx-networking-tools", items: ["ip, ss, curl, dig, firewalls"] },
            { title: "Disks and filesystems", chapter: "lx-disks-and-filesystems", items: ["mounts, df, du"] },
            {
              title: "Performance troubleshooting",
              chapter: "lx-performance-troubleshooting",
              items: ["CPU, memory, IO"],
            },
            { title: "Cron and scheduling", chapter: "lx-cron-and-scheduling", items: ["timers and cron jobs"] },
            { title: "Hardening a server", chapter: "lx-hardening-a-server", items: ["users, SSH, updates"] },
          ],
        },
      ],
    },
    {
      id: "aws",
      category: "devops",
      name: "AWS",
      mark: "AWS",
      accent: "orange",
      tagline: "The cloud most jobs ask for",
      status: "ready",
      notes: "aws.html",
      blurb:
        "Amazon Web Services for developers: IAM, EC2, S3, RDS, Lambda, VPC networking and the managed services behind real apps, plus cost control and infrastructure as code.",
      curriculumNotes: [
        "IAM comes first, because nearly every AWS mistake that costs money or data starts there.",
        "Costs are discussed in every chapter, not saved for the end.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can deploy on AWS.",
          blurb: "The core services you need to put an app online safely.",
          bullets: [
            "You have never used the AWS console seriously",
            "The service list overwhelms you",
            "You want one app running in the cloud",
          ],
          checkpoint: "you can host an app on EC2 with its files in S3 and a database in RDS, with sensible IAM.",
          syllabus: [
            {
              title: "The AWS mental model",
              chapter: "aws-the-aws-mental-model",
              items: ["regions, zones, accounts, the free tier"],
            },
            { title: "IAM", chapter: "aws-iam", items: ["users, roles, policies, least privilege"] },
            { title: "EC2", chapter: "aws-ec2", items: ["instances, AMIs, security groups"] },
            { title: "S3", chapter: "aws-s3", items: ["buckets, objects, permissions, static sites"] },
            { title: "RDS", chapter: "aws-rds", items: ["managed databases and backups"] },
            { title: "Billing and budgets", chapter: "aws-billing-and-budgets", items: ["avoiding surprise bills"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build cloud-native apps.",
          blurb: "Serverless, networking and managed services, wired together properly.",
          bullets: [
            "You have deployed on AWS",
            "Lambda and VPCs confuse you",
            "You want managed services instead of servers",
          ],
          checkpoint: "you can build a serverless API with Lambda, API Gateway and DynamoDB inside a sensible VPC.",
          syllabus: [
            { title: "VPC networking", chapter: "aws-vpc-networking", items: ["subnets, route tables, NAT"] },
            { title: "Lambda", chapter: "aws-lambda", items: ["functions, triggers, cold starts"] },
            { title: "API Gateway", chapter: "aws-api-gateway", items: ["routes, auth, throttling"] },
            { title: "DynamoDB", chapter: "aws-dynamodb", items: ["keys, access patterns"] },
            { title: "SQS, SNS and EventBridge", chapter: "aws-sqs-sns-and-eventbridge", items: ["messaging on AWS"] },
            { title: "CloudWatch", chapter: "aws-cloudwatch", items: ["logs, metrics, alarms"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can architect on AWS.",
          blurb: "Infrastructure as code, containers, scaling and the well-architected trade-offs.",
          bullets: [
            "You run production on AWS",
            "Click-ops no longer scales",
            "You are preparing for an AWS certification",
          ],
          checkpoint:
            "you can define infrastructure in code and design a scalable, resilient, cost-aware architecture.",
          syllabus: [
            {
              title: "Infrastructure as code",
              chapter: "aws-infrastructure-as-code",
              items: ["CloudFormation, CDK, Terraform"],
            },
            { title: "Containers on AWS", chapter: "aws-containers-on-aws", items: ["ECS, Fargate, EKS overview"] },
            { title: "Scaling", chapter: "aws-scaling", items: ["load balancers and auto scaling"] },
            { title: "Security in depth", chapter: "aws-security-in-depth", items: ["KMS, Secrets Manager, WAF"] },
            {
              title: "The well-architected framework",
              chapter: "aws-the-well-architected-framework",
              items: ["the six pillars"],
            },
            { title: "Certifications", chapter: "aws-certifications", items: ["what the associate exams test"] },
          ],
        },
      ],
    },
    {
      id: "ci-cd",
      category: "devops",
      name: "CI/CD & GitHub Actions",
      mark: "CI",
      accent: "green",
      tagline: "From push to production, automatically",
      status: "ready",
      notes: "ci-cd.html",
      blurb:
        "Automating build, test and deploy: continuous integration, GitHub Actions workflows, caching, secrets, environments and safe release strategies such as preview deploys and rollbacks.",
      curriculumNotes: [
        "GitHub Actions is the worked example, but each chapter names the same idea in GitLab CI and others.",
        "Release strategies come last, because they only matter once deploys are automatic.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can automate my checks.",
          blurb: "What CI is and a first GitHub Actions workflow that lints and tests every push.",
          bullets: [
            "You run tests by hand, or not at all",
            "YAML workflows look opaque",
            "You want checks on every pull request",
          ],
          checkpoint: "you can set up a workflow that installs, lints, tests and builds on every pull request.",
          syllabus: [
            {
              title: "What CI and CD mean",
              chapter: "ci-what-ci-and-cd-mean",
              items: ["integration, delivery, deployment"],
            },
            {
              title: "GitHub Actions basics",
              chapter: "ci-github-actions-basics",
              items: ["workflows, jobs, steps, runners"],
            },
            { title: "Triggers", chapter: "ci-triggers", items: ["push, pull_request, schedule, manual"] },
            { title: "Running tests in CI", chapter: "ci-running-tests-in-ci", items: ["services and databases"] },
            { title: "Caching dependencies", chapter: "ci-caching-dependencies", items: ["faster pipelines"] },
            {
              title: "Status checks and branch protection",
              chapter: "ci-status-checks-and-branch-protection",
              items: ["blocking bad merges"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can deploy automatically.",
          blurb: "Secrets, environments, artefacts and deploys, done safely.",
          bullets: [
            "You have CI running",
            "Deploys are still manual",
            "You need secrets and environments handled properly",
          ],
          checkpoint: "you can deploy automatically to staging and production with secrets, approvals and artefacts.",
          syllabus: [
            {
              title: "Secrets and variables",
              chapter: "ci-secrets-and-variables",
              items: ["storing and scoping them"],
            },
            {
              title: "Environments and approvals",
              chapter: "ci-environments-and-approvals",
              items: ["staging and production"],
            },
            {
              title: "Build artefacts and Docker images",
              chapter: "ci-build-artefacts-and-docker-images",
              items: ["build once, deploy many"],
            },
            { title: "Matrix builds", chapter: "ci-matrix-builds", items: ["many versions in parallel"] },
            {
              title: "Reusable workflows and actions",
              chapter: "ci-reusable-workflows-and-actions",
              items: ["sharing pipelines"],
            },
            {
              title: "Deploying to cloud platforms",
              chapter: "ci-deploying-to-cloud-platforms",
              items: ["Vercel, AWS, servers"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can ship safely at speed.",
          blurb: "Release strategies, security and pipelines that scale with a team.",
          bullets: ["You deploy often", "Bad deploys reach users", "Your pipeline is slow or fragile"],
          checkpoint: "you can roll out with previews, canaries and quick rollbacks, and keep the pipeline secure.",
          syllabus: [
            {
              title: "Release strategies",
              chapter: "ci-release-strategies",
              items: ["blue-green, canary, feature flags"],
            },
            { title: "Rollbacks", chapter: "ci-rollbacks", items: ["fast recovery"] },
            {
              title: "Pipeline security",
              chapter: "ci-pipeline-security",
              items: ["least privilege, OIDC, pinned actions"],
            },
            { title: "Monorepo pipelines", chapter: "ci-monorepo-pipelines", items: ["affected builds only"] },
            {
              title: "Speeding up pipelines",
              chapter: "ci-speeding-up-pipelines",
              items: ["parallelism, caching, test splitting"],
            },
            { title: "Measuring delivery", chapter: "ci-measuring-delivery", items: ["DORA metrics"] },
          ],
        },
      ],
    },
    {
      id: "clean-code",
      category: "engineering",
      name: "Clean Code & Code Review",
      mark: "Cc",
      accent: "mint",
      tagline: "Code your teammates thank you for",
      status: "ready",
      notes: "clean-code.html",
      blurb:
        "Writing code that is easy to read and change: naming, functions, error handling and refactoring, then giving and receiving code review well. The habits that separate a working coder from a senior engineer.",
      curriculumNotes: [
        "Refactoring is taught with small, safe steps, backed by tests, never as a rewrite.",
        "Code review covers both sides: writing a pull request people can review, and reviewing kindly and usefully.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I write readable code.",
          blurb: "Names, functions, comments and structure that make code easy to follow.",
          bullets: [
            "Your code works but is hard to read later",
            "Reviewers keep asking for the same changes",
            "You want the everyday habits",
          ],
          checkpoint: "you can take a messy function and make it clear without changing what it does.",
          syllabus: [
            {
              title: "Why readability matters",
              chapter: "cc-why-readability-matters",
              items: ["code is read far more than written"],
            },
            { title: "Naming", chapter: "cc-naming", items: ["variables, functions, booleans"] },
            { title: "Functions", chapter: "cc-functions", items: ["small, one job, few arguments"] },
            { title: "Comments", chapter: "cc-comments", items: ["when they help and when they lie"] },
            { title: "Formatting and linters", chapter: "cc-formatting-and-linters", items: ["automating style"] },
            { title: "Error handling", chapter: "cc-error-handling", items: ["failing clearly"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can improve existing code.",
          blurb: "Code smells, refactoring and tests, the way you change code safely.",
          bullets: [
            "You work in an existing codebase",
            "You fear changing old code",
            "You want to leave code better than you found it",
          ],
          checkpoint: "you can spot code smells and refactor in small, tested steps.",
          syllabus: [
            { title: "Code smells", chapter: "cc-code-smells", items: ["duplication, long methods, feature envy"] },
            { title: "Refactoring moves", chapter: "cc-refactoring-moves", items: ["extract, inline, rename, move"] },
            { title: "Tests as a safety net", chapter: "cc-tests-as-a-safety-net", items: ["refactoring under test"] },
            {
              title: "Dependencies and coupling",
              chapter: "cc-dependencies-and-coupling",
              items: ["keeping modules independent"],
            },
            {
              title: "Working with legacy code",
              chapter: "cc-working-with-legacy-code",
              items: ["seams and characterisation tests"],
            },
            { title: "Technical debt", chapter: "cc-technical-debt", items: ["naming it and paying it down"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I raise the bar for a team.",
          blurb: "Code review, conventions and design judgement at team level.",
          bullets: [
            "You review other people's code",
            "Reviews are slow or tense on your team",
            "You are moving towards senior roles",
          ],
          checkpoint:
            "you can run reviews that improve code and people, and write pull requests that are quick to approve.",
          syllabus: [
            {
              title: "Writing a good pull request",
              chapter: "cc-writing-a-good-pull-request",
              items: ["size, description, context"],
            },
            { title: "Reviewing code", chapter: "cc-reviewing-code", items: ["what to look for, in what order"] },
            { title: "Giving feedback", chapter: "cc-giving-feedback", items: ["specific, kind, actionable"] },
            { title: "Team conventions", chapter: "cc-team-conventions", items: ["style guides and decision records"] },
            { title: "Design judgement", chapter: "cc-design-judgement", items: ["simple over clever"] },
            { title: "Mentoring through review", chapter: "cc-mentoring-through-review", items: ["growing teammates"] },
          ],
        },
      ],
    },
    {
      id: "agile",
      category: "engineering",
      name: "Agile & Scrum",
      mark: "Ag",
      accent: "yellow",
      tagline: "How software teams actually plan and ship",
      status: "ready",
      notes: "agile.html",
      blurb:
        "How modern teams organise work: Agile values, Scrum and Kanban, user stories, estimation, sprints and retrospectives, and how to take part well as a developer. Common in managerial and fresher interviews alike.",
      curriculumNotes: [
        "Written for developers first: what each ceremony asks of you, not how to run a certification exam.",
        "Kanban sits beside Scrum, because many teams use a mix of both.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can work in an Agile team.",
          blurb: "The vocabulary and rhythm of an Agile team, from the developer's seat.",
          bullets: [
            "You are joining your first team",
            "Stand-ups and sprints are new to you",
            "Interviewers ask about Agile and you blank",
          ],
          checkpoint: "you can explain Scrum's roles, events and artefacts and take part in a sprint confidently.",
          syllabus: [
            { title: "Agile values", chapter: "ag-agile-values", items: ["the manifesto in plain words"] },
            { title: "Scrum roles", chapter: "ag-scrum-roles", items: ["product owner, Scrum Master, developers"] },
            { title: "Scrum events", chapter: "ag-scrum-events", items: ["planning, stand-up, review, retrospective"] },
            { title: "User stories", chapter: "ag-user-stories", items: ["who, what, why, and acceptance criteria"] },
            { title: "Kanban", chapter: "ag-kanban", items: ["boards, flow, work-in-progress limits"] },
            { title: "Tools", chapter: "ag-tools", items: ["Jira, Linear and GitHub Projects"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can plan and estimate.",
          blurb: "Breaking work down, estimating, and keeping a sprint on track.",
          bullets: ["You take part in sprints", "Estimates are always wrong", "Stories are too big to finish"],
          checkpoint: "you can split a feature into small stories, estimate them and track a sprint honestly.",
          syllabus: [
            { title: "Splitting work", chapter: "ag-splitting-work", items: ["vertical slices"] },
            { title: "Estimation", chapter: "ag-estimation", items: ["story points, t-shirt sizes, why it is hard"] },
            { title: "Backlog refinement", chapter: "ag-backlog-refinement", items: ["preparing the next sprint"] },
            { title: "Definition of done", chapter: "ag-definition-of-done", items: ["quality built in"] },
            {
              title: "Velocity and burndown",
              chapter: "ag-velocity-and-burndown",
              items: ["using metrics without gaming them"],
            },
            { title: "Handling interruptions", chapter: "ag-handling-interruptions", items: ["bugs and urgent work"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can lead delivery.",
          blurb: "Scaling Agile, improving a team's process and the project-management side.",
          bullets: [
            "You lead or coordinate work",
            "Your team's process feels like overhead",
            "You are moving towards lead or manager roles",
          ],
          checkpoint: "you can diagnose a struggling team's process and improve it with small experiments.",
          syllabus: [
            {
              title: "Running good retrospectives",
              chapter: "ag-running-good-retrospectives",
              items: ["formats that produce change"],
            },
            { title: "Scaling Agile", chapter: "ag-scaling-agile", items: ["SAFe, LeSS and their critics"] },
            { title: "Roadmaps and OKRs", chapter: "ag-roadmaps-and-okrs", items: ["planning beyond a sprint"] },
            { title: "Stakeholders", chapter: "ag-stakeholders", items: ["communicating progress and risk"] },
            {
              title: "Remote and async teams",
              chapter: "ag-remote-and-async-teams",
              items: ["working across time zones"],
            },
            {
              title: "Agile interview questions",
              chapter: "ag-agile-interview-questions",
              items: ["answers with examples"],
            },
          ],
        },
      ],
    },
    {
      id: "llm-apps",
      category: "ai",
      name: "Building LLM Apps",
      mark: "LLM",
      accent: "purple",
      tagline: "Products on top of language models",
      status: "ready",
      notes: "llm-apps.html",
      blurb:
        "Building software on large language model APIs: prompts, structured output, tool use, retrieval-augmented generation, agents, evaluation and cost, with Claude and other model APIs as the worked examples.",
      curriculumNotes: [
        "Evaluation gets its own chapter early, because an LLM feature without tests cannot be improved safely.",
        "Retrieval is taught before agents: most useful AI features are retrieval plus a good prompt.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can call a model well.",
          blurb: "Model APIs, prompts and structured output, in a small working feature.",
          bullets: [
            "You have used chatbots but not the APIs",
            "Prompts feel like guesswork",
            "You want one AI feature working end to end",
          ],
          checkpoint: "you can build a feature that calls a model API with a solid prompt and validated JSON output.",
          syllabus: [
            {
              title: "How LLMs work, briefly",
              chapter: "llm-how-llms-work-briefly",
              items: ["tokens, context windows, sampling"],
            },
            { title: "Model APIs", chapter: "llm-model-apis", items: ["messages, system prompts, parameters"] },
            {
              title: "Prompting that works",
              chapter: "llm-prompting-that-works",
              items: ["instructions, examples, format"],
            },
            { title: "Structured output", chapter: "llm-structured-output", items: ["JSON schemas and validation"] },
            { title: "Streaming responses", chapter: "llm-streaming-responses", items: ["better perceived speed"] },
            { title: "Costs and limits", chapter: "llm-costs-and-limits", items: ["tokens, rate limits, caching"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build real AI features.",
          blurb: "Retrieval, tools and evaluation, the parts that make AI features reliable.",
          bullets: [
            "You have a basic model call working",
            "Answers are wrong or made up",
            "You need the model to use your data and tools",
          ],
          checkpoint: "you can build a RAG feature over your own documents, with tool calls and an evaluation set.",
          syllabus: [
            {
              title: "Embeddings and vector search",
              chapter: "llm-embeddings-and-vector-search",
              items: ["similarity and indexes"],
            },
            {
              title: "Retrieval-augmented generation",
              chapter: "llm-retrieval-augmented-generation",
              items: ["chunking, retrieval, grounding"],
            },
            { title: "Tool use", chapter: "llm-tool-use", items: ["letting the model call functions"] },
            {
              title: "Evaluating LLM output",
              chapter: "llm-evaluating-llm-output",
              items: ["test sets, graders, regressions"],
            },
            { title: "Guardrails", chapter: "llm-guardrails", items: ["validation, refusals, prompt injection"] },
            { title: "Conversation memory", chapter: "llm-conversation-memory", items: ["state across turns"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can ship agents in production.",
          blurb: "Agents, orchestration, observability and safety for AI systems at scale.",
          bullets: [
            "You run AI features in production",
            "Agents loop or go off track",
            "You need reliability and control",
          ],
          checkpoint:
            "you can design an agent with tools, limits and monitoring, and know when a simpler design is better.",
          syllabus: [
            { title: "Agents", chapter: "llm-agents", items: ["plan, act, observe loops"] },
            { title: "Multi-step workflows", chapter: "llm-multi-step-workflows", items: ["chains vs agents"] },
            {
              title: "MCP and tool ecosystems",
              chapter: "llm-mcp-and-tool-ecosystems",
              items: ["connecting models to systems"],
            },
            { title: "Observability", chapter: "llm-observability", items: ["tracing prompts, tools and costs"] },
            {
              title: "Fine-tuning vs prompting vs RAG",
              chapter: "llm-fine-tuning-vs-prompting-vs",
              items: ["choosing"],
            },
            {
              title: "Security for AI apps",
              chapter: "llm-security-for-ai-apps",
              items: ["injection, data leaks, permissions"],
            },
          ],
        },
      ],
    },
    {
      id: "ml-basics",
      category: "ai",
      name: "Machine Learning Basics",
      mark: "ML",
      accent: "blue",
      tagline: "What models learn, and how",
      status: "ready",
      notes: "ml-basics.html",
      blurb:
        "The core ideas of machine learning without hype: supervised and unsupervised learning, training and evaluation, classic models, neural networks and how they lead to today's large models.",
      curriculumNotes: [
        "Evaluation and overfitting come before fancy models, because they decide whether any model is useful.",
        "Neural networks are built up from a single neuron, so transformers at the end have something to stand on.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I understand what ML does.",
          blurb: "The ideas and vocabulary of machine learning, with a first model trained in scikit-learn.",
          bullets: [
            "You know Python basics",
            "ML terms fly past you in interviews",
            "You want to train one model and understand it",
          ],
          checkpoint: "you can train and evaluate a simple model and explain what it learned and how well.",
          syllabus: [
            {
              title: "What machine learning is",
              chapter: "ml-what-machine-learning-is",
              items: ["learning from data vs rules"],
            },
            {
              title: "Types of learning",
              chapter: "ml-types-of-learning",
              items: ["supervised, unsupervised, reinforcement"],
            },
            { title: "Data and features", chapter: "ml-data-and-features", items: ["inputs, labels, splits"] },
            { title: "Linear regression", chapter: "ml-linear-regression", items: ["fitting a line, loss"] },
            {
              title: "Classification",
              chapter: "ml-classification",
              items: ["logistic regression, decision boundaries"],
            },
            { title: "Evaluating models", chapter: "ml-evaluating-models", items: ["accuracy, precision, recall"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build classic models.",
          blurb: "The models and practices used for most real tabular data.",
          bullets: [
            "You have trained a first model",
            "Overfitting and tuning confuse you",
            "You want models you can trust",
          ],
          checkpoint: "you can choose, tune and validate a classic model for a real data set.",
          syllabus: [
            {
              title: "Overfitting and regularisation",
              chapter: "ml-overfitting-and-regularisation",
              items: ["bias vs variance"],
            },
            { title: "Cross-validation", chapter: "ml-cross-validation", items: ["honest evaluation"] },
            {
              title: "Decision trees and random forests",
              chapter: "ml-decision-trees-and-random-forests",
              items: ["how they split"],
            },
            { title: "Gradient boosting", chapter: "ml-gradient-boosting", items: ["XGBoost and friends"] },
            { title: "Clustering", chapter: "ml-clustering", items: ["k-means and when it works"] },
            { title: "Feature engineering", chapter: "ml-feature-engineering", items: ["the work that matters most"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I understand deep learning.",
          blurb: "Neural networks, training and the path to transformers and LLMs.",
          bullets: ["You know classic ML", "Neural networks feel like magic", "You want to understand modern AI"],
          checkpoint: "you can explain how a neural network trains and how a transformer processes text.",
          syllabus: [
            { title: "Neural networks", chapter: "ml-neural-networks", items: ["neurons, layers, activations"] },
            { title: "Training", chapter: "ml-training", items: ["backpropagation and gradient descent"] },
            {
              title: "Deep learning in PyTorch",
              chapter: "ml-deep-learning-in-pytorch",
              items: ["tensors and a training loop"],
            },
            { title: "Convolutional networks", chapter: "ml-convolutional-networks", items: ["images"] },
            { title: "Transformers and attention", chapter: "ml-transformers-and-attention", items: ["how LLMs read"] },
            { title: "ML in production", chapter: "ml-ml-in-production", items: ["deployment, drift, monitoring"] },
          ],
        },
      ],
    },
    {
      id: "react-native",
      category: "mobile",
      name: "React Native",
      mark: "RN",
      accent: "blue",
      tagline: "Mobile apps with the React you know",
      status: "ready",
      notes: "react-native.html",
      blurb:
        "Building iOS and Android apps with React Native and Expo: core components, navigation, styling, native features, data and offline storage, then performance and shipping to the stores.",
      curriculumNotes: [
        "Expo is the starting point, because it removes most native setup while you learn.",
        "Performance gets a full chapter, since lists and animations are where React Native apps feel slow.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a mobile app.",
          blurb: "Expo, core components, styling and navigation for a first working app.",
          bullets: ["You know React", "Mobile development is new to you", "You want an app on your phone today"],
          checkpoint: "you can build a multi-screen app with Expo and run it on your own phone.",
          syllabus: [
            {
              title: "How React Native works",
              chapter: "rn-how-react-native-works",
              items: ["native views, not a web view"],
            },
            { title: "Expo setup", chapter: "rn-expo-setup", items: ["running on a device"] },
            { title: "Core components", chapter: "rn-core-components", items: ["View, Text, Image, ScrollView"] },
            { title: "Styling", chapter: "rn-styling", items: ["StyleSheet and flexbox on mobile"] },
            { title: "Lists", chapter: "rn-lists", items: ["FlatList and SectionList"] },
            { title: "Navigation", chapter: "rn-navigation", items: ["stacks and tabs with React Navigation"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build a real app.",
          blurb: "Data, storage, native features and forms for a production-shaped app.",
          bullets: [
            "You have a working Expo app",
            "You need data, login and device features",
            "You want it to work offline",
          ],
          checkpoint: "you can build an app with login, an API, offline storage and device features like the camera.",
          syllabus: [
            { title: "Fetching data", chapter: "rn-fetching-data", items: ["APIs and TanStack Query"] },
            { title: "Storage", chapter: "rn-storage", items: ["AsyncStorage, SQLite, secure storage"] },
            { title: "Forms and keyboards", chapter: "rn-forms-and-keyboards", items: ["inputs that behave"] },
            { title: "Device features", chapter: "rn-device-features", items: ["camera, location, notifications"] },
            { title: "Authentication", chapter: "rn-authentication", items: ["sessions and deep links"] },
            { title: "Theming and dark mode", chapter: "rn-theming-and-dark-mode", items: ["adapting to the device"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can ship and scale an app.",
          blurb: "Performance, native modules and releasing to the App Store and Play Store.",
          bullets: [
            "You have an app close to launch",
            "Performance or native code is a blocker",
            "You need to ship and update it",
          ],
          checkpoint: "you can profile and fix a slow screen, add a native module and ship store builds with updates.",
          syllabus: [
            { title: "The new architecture", chapter: "rn-the-new-architecture", items: ["JSI, Fabric, TurboModules"] },
            { title: "Performance", chapter: "rn-performance", items: ["lists, re-renders, images"] },
            { title: "Animations", chapter: "rn-animations", items: ["Reanimated and gestures"] },
            { title: "Native modules", chapter: "rn-native-modules", items: ["bridging to Swift and Kotlin"] },
            {
              title: "Building and releasing",
              chapter: "rn-building-and-releasing",
              items: ["EAS, signing, store review"],
            },
            {
              title: "Over-the-air updates and crash reporting",
              chapter: "rn-over-the-air-updates-and",
              items: ["after launch"],
            },
          ],
        },
      ],
    },
    {
      id: "flutter",
      category: "mobile",
      name: "Flutter",
      mark: "Fl",
      accent: "teal",
      tagline: "One codebase, every screen",
      status: "ready",
      notes: "flutter.html",
      blurb:
        "Building cross-platform apps with Flutter and Dart: widgets and layout, state management, navigation, data and storage, then performance, platform code and publishing.",
      curriculumNotes: [
        "Dart gets a short first chapter, so the rest of the topic never stops to explain syntax.",
        "State management is compared across Provider, Riverpod and Bloc, since teams pick different ones.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can build a Flutter app.",
          blurb: "Dart basics, widgets, layout and navigation for a first app.",
          bullets: [
            "You know another programming language",
            "Flutter and Dart are new to you",
            "You want an app on your phone quickly",
          ],
          checkpoint: "you can build a multi-screen Flutter app with clean layouts and run it on a device.",
          syllabus: [
            { title: "Dart in an hour", chapter: "fl-dart-in-an-hour", items: ["types, null safety, classes, async"] },
            { title: "Widgets", chapter: "fl-widgets", items: ["stateless vs stateful"] },
            { title: "Layout", chapter: "fl-layout", items: ["rows, columns, stacks, constraints"] },
            {
              title: "Material and Cupertino",
              chapter: "fl-material-and-cupertino",
              items: ["platform look and feel"],
            },
            { title: "Lists and grids", chapter: "fl-lists-and-grids", items: ["builders for long lists"] },
            { title: "Navigation", chapter: "fl-navigation", items: ["routes and go_router"] },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can build a real app.",
          blurb: "State, data, storage and forms for a production-shaped app.",
          bullets: ["You have a first Flutter app", "setState is no longer enough", "You need data and persistence"],
          checkpoint: "you can build an app with proper state management, an API, local storage and forms.",
          syllabus: [
            { title: "State management", chapter: "fl-state-management", items: ["Provider, Riverpod, Bloc compared"] },
            { title: "Networking", chapter: "fl-networking", items: ["HTTP, JSON and models"] },
            { title: "Local storage", chapter: "fl-local-storage", items: ["shared preferences, SQLite, Hive"] },
            { title: "Forms and validation", chapter: "fl-forms-and-validation", items: ["inputs that behave"] },
            { title: "Authentication", chapter: "fl-authentication", items: ["Firebase and custom back ends"] },
            { title: "Theming", chapter: "fl-theming", items: ["brand colours and dark mode"] },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can ship and scale an app.",
          blurb: "Performance, platform channels, testing and publishing.",
          bullets: [
            "You have an app close to launch",
            "Jank or native features block you",
            "You need tests and store builds",
          ],
          checkpoint: "you can find jank, call native code and publish tested builds to both stores.",
          syllabus: [
            {
              title: "How Flutter renders",
              chapter: "fl-how-flutter-renders",
              items: ["the widget, element and render trees"],
            },
            { title: "Performance", chapter: "fl-performance", items: ["rebuilds, const widgets, DevTools"] },
            { title: "Animations", chapter: "fl-animations", items: ["implicit and explicit"] },
            { title: "Platform channels", chapter: "fl-platform-channels", items: ["calling Swift and Kotlin"] },
            { title: "Testing", chapter: "fl-testing", items: ["unit, widget and integration tests"] },
            { title: "Publishing", chapter: "fl-publishing", items: ["signing, store listings, updates"] },
          ],
        },
      ],
    },
    {
      id: "aptitude",
      category: "career",
      name: "Aptitude & Reasoning",
      mark: "Apt",
      accent: "red",
      tagline: "The first round of every placement test",
      status: "ready",
      notes: "aptitude.html",
      blurb:
        "Quantitative aptitude, logical reasoning and verbal ability for campus placements and service-company tests such as TCS, Infosys, Wipro and Accenture. Methods and shortcuts first, then timed practice.",
      curriculumNotes: [
        "Each chapter teaches the method before the shortcut, so the shortcut still works on unfamiliar questions.",
        "Timed practice sets close every level, because speed is what these tests actually measure.",
      ],
      levels: [
        {
          id: "beginner",
          name: "Beginner",
          mark: "1",
          tagline: "I can solve the basics.",
          blurb: "The core quantitative and reasoning topics every test includes.",
          bullets: [
            "You have a placement test coming",
            "Maths from school has faded",
            "You want the methods, not just answers",
          ],
          checkpoint:
            "you can solve standard percentage, ratio, time-and-work and series questions without a calculator.",
          syllabus: [
            { title: "Numbers", chapter: "apt-numbers", items: ["divisibility, HCF, LCM, remainders"] },
            { title: "Percentages", chapter: "apt-percentages", items: ["change, successive change"] },
            { title: "Ratio and proportion", chapter: "apt-ratio-and-proportion", items: ["mixtures and shares"] },
            { title: "Profit and loss", chapter: "apt-profit-and-loss", items: ["cost, selling price, discounts"] },
            { title: "Time and work", chapter: "apt-time-and-work", items: ["rates and pipes"] },
            {
              title: "Number and letter series",
              chapter: "apt-number-and-letter-series",
              items: ["spotting the pattern"],
            },
            {
              title: "Reading comprehension",
              chapter: "apt-reading-comprehension",
              items: ["finding the answer fast"],
            },
          ],
        },
        {
          id: "intermediate",
          name: "Intermediate",
          mark: "2",
          tagline: "I can handle the full syllabus.",
          blurb: "Harder quantitative topics, logical puzzles and verbal ability.",
          bullets: [
            "You know the basics",
            "Puzzles and data questions slow you down",
            "You want to cover everything tests ask",
          ],
          checkpoint: "you can solve speed, interest, probability, arrangement and data questions at test pace.",
          syllabus: [
            {
              title: "Time, speed and distance",
              chapter: "apt-time-speed-and-distance",
              items: ["trains, boats, relative speed"],
            },
            {
              title: "Simple and compound interest",
              chapter: "apt-simple-and-compound-interest",
              items: ["formulas and tricks"],
            },
            {
              title: "Permutations and probability",
              chapter: "apt-permutations-and-probability",
              items: ["placement-level questions"],
            },
            {
              title: "Seating and arrangement puzzles",
              chapter: "apt-seating-and-arrangement-puzzles",
              items: ["linear and circular"],
            },
            {
              title: "Blood relations, directions and coding-decoding",
              chapter: "apt-blood-relations-directions-and-coding",
              items: ["logical reasoning"],
            },
            { title: "Data interpretation", chapter: "apt-data-interpretation", items: ["tables, bar and pie charts"] },
            {
              title: "Grammar and vocabulary",
              chapter: "apt-grammar-and-vocabulary",
              items: ["error spotting, synonyms"],
            },
          ],
        },
        {
          id: "advanced",
          name: "Advanced",
          mark: "3",
          tagline: "I can beat the clock.",
          blurb: "Strategy, speed and full mock tests for the actual exams.",
          bullets: ["You know the syllabus", "You run out of time in tests", "You want company-specific practice"],
          checkpoint: "you can finish a full-length mock test within time at a high accuracy.",
          syllabus: [
            { title: "Speed maths", chapter: "apt-speed-maths", items: ["mental calculation and approximation"] },
            { title: "Test strategy", chapter: "apt-test-strategy", items: ["which questions to skip"] },
            {
              title: "Syllogisms and critical reasoning",
              chapter: "apt-syllogisms-and-critical-reasoning",
              items: ["harder logic"],
            },
            { title: "TCS NQT pattern", chapter: "apt-tcs-nqt-pattern", items: ["sections and practice"] },
            {
              title: "Infosys, Wipro and Accenture patterns",
              chapter: "apt-infosys-wipro-and-accenture-patterns",
              items: ["sections and practice"],
            },
            { title: "Full mock tests", chapter: "apt-full-mock-tests", items: ["timed sets with explanations"] },
          ],
        },
      ],
    },
  ],
};

(function () {
  const js = topics.topics.find(function (t) {
    return t.id === "js";
  })!;
  js.levels = topics.levels;
  js.curriculumNotes = topics.curriculumNotes;
})();
