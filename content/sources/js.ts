import type { TopicSources } from "./types";

export const jsSources: TopicSources = {
  "setup-mental-model": [
    {
      label: "ECMAScript 2027 draft, section 4: Overview",
      url: "https://tc39.es/ecma262/multipage/overview.html",
      kind: "spec",
      backs:
        "States that ECMAScript is not computationally self-sufficient and has no provisions for input or output, which the host environment supplies; the basis of the engine and runtime split.",
    },
    {
      label: "MDN: JavaScript execution model",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model",
      kind: "docs",
      backs:
        "Describes the engine and host environment, agents that run one statement at a time, run-to-completion jobs, the microtask queue drained before tasks, and workers as separate agents.",
    },
    {
      label: "V8 blog: Maglev, V8's fastest optimizing JIT",
      url: "https://v8.dev/blog/maglev",
      kind: "article",
      backs:
        "Names V8's tiers (Ignition bytecode interpreter, Sparkplug, Maglev, TurboFan), their use of type feedback gathered while running, and deoptimization when a speculation fails.",
    },
    {
      label: "MDN: Strict mode",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode",
      kind: "docs",
      backs:
        "Lists what 'use strict' changes: undeclared assignments and read-only writes throw, this is undefined in plain calls, with and legacy octals are banned, more words reserved; modules and classes are strict automatically.",
    },
    {
      label: "MDN: Using modules on the web",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web",
      kind: "docs",
      backs:
        "Explains that module pages fail from file:// because module requests use CORS, that module scripts are deferred automatically, and that a module runs only once however often it is included.",
    },
    {
      label: "Node.js docs: Determining module system",
      url: "https://nodejs.org/api/packages.html#determining-module-system",
      kind: "docs",
      backs:
        "Defines when Node treats a file as an ES module or CommonJS (.mjs, .cjs, the package.json type field) and the syntax detection for ambiguous .js files, with its startup cost.",
    },
  ],
  "execution-context": [
    {
      label: "ECMAScript Language Specification: Execution Contexts",
      url: "https://tc39.es/ecma262/multipage/executable-code-and-execution-contexts.html#sec-execution-contexts",
      kind: "spec",
      backs:
        "Defines an execution context, the execution context stack and the running context, and states that a context is purely a specification mechanism that code cannot observe.",
    },
    {
      label: "ECMAScript Language Specification: FunctionDeclarationInstantiation",
      url: "https://tc39.es/ecma262/multipage/ordinary-and-exotic-objects-behaviours.html#sec-functiondeclarationinstantiation",
      kind: "spec",
      backs:
        "The order a call sets up its bindings: parameters and the arguments object, then var names as undefined, then uninitialised lexical names, then function declarations, with the last declaration of a name winning.",
    },
    {
      label: "ECMAScript Language Specification: GlobalDeclarationInstantiation",
      url: "https://tc39.es/ecma262/multipage/ecmascript-language-scripts-and-modules.html#sec-globaldeclarationinstantiation",
      kind: "spec",
      backs:
        "How a script's declarations are created before it runs, why a var never overwrites a function of the same name, and why a lexical name clashing with another declaration is a SyntaxError.",
    },
    {
      label: "MDN Glossary: Hoisting",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Hoisting",
      kind: "docs",
      backs:
        "Notes that hoisting is not a term the specification defines, and separates how functions, var, lexical declarations and imports behave before their line.",
    },
    {
      label: "MDN: let, Temporal dead zone (TDZ)",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz",
      kind: "docs",
      backs:
        "States that a let binding is in the TDZ from the start of its block until its declaration runs, that typeof throws there, and that the zone depends on execution order rather than position.",
    },
    {
      label: "MDN: JavaScript execution model",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model",
      kind: "docs",
      backs:
        "Describes the stack of execution contexts, how a generator's context is suspended and resumed, and how a function's bindings can outlive its execution context.",
    },
  ],
  "var-let-const": [
    {
      label:
        "ECMAScript 2027 draft: Statements and Declarations (14.3.1 Let, Const, Using and Await Using; 14.7.4.3 ForBodyEvaluation)",
      url: "https://tc39.es/ecma262/#sec-forbodyevaluation",
      kind: "spec",
      backs:
        "Shows a for loop copying its let bindings into a fresh environment before the first test and after each body, before the increment; const names are not copied.",
    },
    {
      label: "MDN: let declaration",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let",
      kind: "docs",
      backs:
        "Documents the temporal dead zone as depending on execution order, typeof throwing inside it, the single block of a switch, a let clashing with a parameter, and let not creating a global object property.",
    },
    {
      label: "MDN: var declaration",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var",
      kind: "docs",
      backs:
        "Lists where var binds (function body, static block, module, script), the non-configurable global property a script-level var creates, and that modules keep top-level vars off the global object.",
    },
    {
      label: "MDN: for, Lexical declarations in the initialization block",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for",
      kind: "docs",
      backs:
        "Describes the per-iteration copy made before the afterthought runs, and shows that a closure created in the initialization keeps reading the first binding (0, 0, 0).",
    },
    {
      label: "MDN: using",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using",
      kind: "docs",
      backs:
        "States that using declarations are block-scoped, subject to the temporal dead zone, must be initialised and cannot be reassigned, cannot appear at the top level of a script, and are Baseline as of December 2026.",
    },
    {
      label: "TC39: Finished Proposals",
      url: "https://github.com/tc39/proposals/blob/main/finished-proposals.md",
      kind: "spec",
      backs:
        "Lists Explicit Resource Management, the proposal that adds using declarations, as finished (stage 4) with an expected publication year of 2027.",
    },
  ],
  scope: [
    {
      label: "MDN Glossary: Scope",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Scope",
      kind: "docs",
      backs: "Lists global, module, function and block scope, and shows that a block scopes let and const but not var.",
    },
    {
      label: "ECMAScript Language Specification: Environment Records",
      url: "https://tc39.es/ecma262/multipage/executable-code-and-execution-contexts.html#sec-environment-records",
      kind: "spec",
      backs:
        "Defines the [[OuterEnv]] link, the outward walk of GetIdentifierReference, function scopes taking their outer from [[Environment]], and the global record checking its declarative half first.",
    },
    {
      label: "MDN: var declaration",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var",
      kind: "docs",
      backs:
        "Where var binds (function body, static block, module or global scope), that blocks do not stop it, and that a script-level var becomes a non-configurable global property.",
    },
    {
      label: "MDN: Strict mode",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode",
      kind: "docs",
      backs:
        "Assigning to an undeclared name throws instead of creating a global, with is a SyntaxError, eval keeps its variables to itself, and modules and class bodies are strict automatically.",
    },
    {
      label: "MDN: eval(), Direct and indirect eval",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval#direct_and_indirect_eval",
      kind: "docs",
      backs:
        "Direct eval reads and, in sloppy code, adds to the local scope; indirect eval and the Function constructor run in the global scope; direct eval forces slow name lookups and switches off inlining.",
    },
  ],
  "single-thread": [
    {
      label: "MDN: JavaScript execution model",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model",
      kind: "docs",
      backs:
        "Describes one thread with a last-in-first-out stack of contexts, run-to-completion of each job, why a long job blocks input, and that only Safari's JavaScriptCore has proper tail calls.",
    },
    {
      label: "MDN: setTimeout(), reasons for delays longer than specified",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout",
      kind: "docs",
      backs:
        "The 4 ms minimum once nested timers reach five levels, background-tab throttling in Firefox and Chrome (once a second, and once a minute under intensive throttling), and the 2,147,483,647 ms limit on the delay.",
    },
    {
      label: "web.dev: Optimize long tasks",
      url: "https://web.dev/articles/optimize-long-tasks",
      kind: "article",
      backs:
        "Defines a long task as one over 50 ms, explains yielding to the main thread, gives the scheduler.yield helper with a setTimeout fallback, and lists scheduler.yield support: Chrome and Edge 129, Firefox 142, not Safari.",
    },
    {
      label: "web.dev: Measure performance with the RAIL model",
      url: "https://web.dev/articles/rail",
      kind: "article",
      backs:
        "Sets a 50 ms budget for handling input so the response stays within 100 ms, and a 10 ms frame target because browsers need about 6 ms of each 16 ms frame.",
    },
    {
      label: "web.dev: Interaction to Next Paint (INP)",
      url: "https://web.dev/articles/inp",
      kind: "article",
      backs:
        "INP is the Core Web Vital for responsiveness, made of input delay, processing duration and presentation delay; 200 ms or less is good and over 500 ms is poor.",
    },
    {
      label: "MDN: Using Web Workers",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers",
      kind: "docs",
      backs:
        "Workers run on a background thread, cannot touch the DOM, receive copied messages, can take a transferred ArrayBuffer that leaves the sender's copy unusable, and report runtime errors as an error event on the Worker.",
    },
  ],
  "in-the-browser": [
    {
      label: "HTML Standard: The script element",
      url: "https://html.spec.whatwg.org/multipage/scripting.html",
      kind: "spec",
      backs:
        "Async, defer and module modes; defer has no effect on modules or inline classic scripts; scripts inserted by script are async unless async is set to false.",
    },
    {
      label: "HTML Standard: Parsing HTML documents",
      url: "https://html.spec.whatwg.org/multipage/parsing.html",
      kind: "spec",
      backs:
        "A blocking script spins the event loop until no stylesheet blocks scripts; deferred scripts wait the same way; then DOMContentLoaded and load; speculative fetching is optional.",
    },
    {
      label: "MDN: DOMContentLoaded event",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event",
      kind: "docs",
      backs:
        "DOMContentLoaded waits for deferred and module scripts but not async scripts or images; deferred scripts and plain scripts wait for stylesheets.",
    },
    {
      label: "web.dev: Rendering performance",
      url: "https://web.dev/articles/rendering-performance",
      kind: "article",
      backs:
        "The pixel pipeline of JavaScript, style, layout, paint and composite, and the three paths a change can take through it.",
    },
    {
      label: "web.dev: Avoid large, complex layouts and layout thrashing",
      url: "https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing",
      kind: "article",
      backs:
        "Forced synchronous layout when geometry is read after a style change, layout thrashing in a read-write loop and the read-then-write fix, and layout being scoped to the whole document.",
    },
    {
      label: "Chrome for Developers: Inside look at modern web browser (part 3)",
      url: "https://developer.chrome.com/blog/inside-browser-part3",
      kind: "article",
      backs:
        "Error-tolerant HTML parsing, the preload scanner, why document.write makes the parser stop for scripts, the layout tree versus the DOM, and raster and compositing on threads other than the main thread.",
    },
  ],
  "types-values": [
    {
      label: "ECMAScript Language Specification: ECMAScript Data Types and Values",
      url: "https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-ecmascript-language-types",
      kind: "spec",
      backs:
        "The eight language types, with every non-object value a primitive; Undefined and Null with one value each; Number as binary64 with one NaN; unique Symbols; functions as objects with [[Call]].",
    },
    {
      label: "MDN: typeof",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof",
      kind: "docs",
      backs:
        'The typeof result table, the type-tag history of typeof null and its rejected fix, classes answering "function", TDZ names throwing, and document.all reporting "undefined".',
    },
    {
      label: "MDN: JavaScript data types and data structures",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures",
      kind: "docs",
      backs:
        "Primitives are immutable and wrapped on property access; the safe integer range, -0 and NaN; BigInt refusing to mix with Number; the ToPrimitive order of methods.",
    },
    {
      label: "MDN: Equality comparisons and sameness",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness",
      kind: "docs",
      backs:
        "=== compares objects by identity and treats NaN as unequal and +0 and -0 as equal; Object.is implements SameValue; includes, Map and Set use SameValueZero while indexOf uses ===.",
    },
    {
      label: "MDN: The structured clone algorithm",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm",
      kind: "docs",
      backs:
        "Which types structuredClone copies, that functions throw a DataCloneError, that the prototype chain, getters and setters are not duplicated, and that it keeps track of visited objects so cycles survive.",
    },
    {
      label: "MDN: BigInt",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt",
      kind: "docs",
      backs:
        "Division truncating toward zero, no unary plus or Math, JSON.stringify throwing, comparisons with numbers, 0n as the falsy bigint, and the warning that operations are not constant-time.",
    },
  ],
  "strings-numbers-math": [
    {
      label: "ECMAScript Language Specification: The Number Type",
      url: "https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-ecmascript-language-types-number-type",
      kind: "spec",
      backs:
        "Defines Number as the IEEE 754-2019 binary64 values, with one NaN, +0 and -0, and +Infinity and -Infinity.",
    },
    {
      label: "ECMAScript Language Specification: Number.prototype.toFixed",
      url: "https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.prototype.tofixed",
      kind: "spec",
      backs:
        "toFixed returns a String and rounds the exact value of the double; on an exact tie the larger magnitude wins (it works on the absolute value).",
    },
    {
      label: "MDN: String",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String",
      kind: "docs",
      backs:
        "Strings as UTF-16 code units, surrogate pairs and lone surrogates, code points versus grapheme clusters, and the instance methods used here.",
    },
    {
      label: "MDN: String.prototype.normalize()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize",
      kind: "docs",
      backs: "Canonical and compatibility equivalence, and the NFC (default), NFD, NFKC and NFKD forms.",
    },
    {
      label: "MDN: Math.random()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random",
      kind: "docs",
      backs:
        "Math.random returns a value in [0, 1), the random-integer formulas, and the warning to use Crypto.getRandomValues for anything security-related.",
    },
    {
      label: "MDN: Intl.NumberFormat",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat",
      kind: "docs",
      backs:
        "Locale-aware number formatting with currency, percent and compact notation options, the roundingMode option (including halfEven), and the format method.",
    },
  ],
  "operators-flow": [
    {
      label: "ECMAScript Language Specification: IsLooselyEqual",
      url: "https://tc39.es/ecma262/multipage/abstract-operations.html#sec-islooselyequal",
      kind: "spec",
      backs:
        "The exact steps of ==: same type uses strict equality, null equals undefined, strings and booleans become numbers, objects go through ToPrimitive, otherwise false.",
    },
    {
      label: "MDN: Equality (==)",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality",
      kind: "docs",
      backs:
        "Describes the loose equality conversions, including that null and undefined are only loosely equal to each other, and how objects and booleans are converted.",
    },
    {
      label: "MDN: Operator precedence",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence",
      kind: "docs",
      backs:
        "The full precedence and associativity table, right-associative ** and assignment, and that operands are evaluated left to right whatever the grouping.",
    },
    {
      label: "MDN: Nullish coalescing operator (??)",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing",
      kind: "docs",
      backs:
        "?? falls back only for null and undefined, short-circuits, and cannot be combined with && or || without parentheses.",
    },
    {
      label: "MDN: switch statement",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch",
      kind: "docs",
      backs:
        "switch compares with strict equality, runs from the matching case until break, can place default anywhere, and shares one block scope across cases.",
    },
    {
      label: "MDN: for...in statement",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in",
      kind: "docs",
      backs:
        "for...in iterates enumerable string keys including inherited ones, in a defined order, and is not recommended for arrays where index order matters.",
    },
  ],
  "functions-basics": [
    {
      label: "MDN: Functions guide",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions",
      kind: "docs",
      backs:
        "Covers declarations and expressions, function hoisting, calling, recursion, the arguments object, and default and rest parameters.",
    },
    {
      label: "MDN: Arrow function expressions",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions",
      kind: "docs",
      backs:
        "Arrows have no own this, arguments or super, cannot be used as constructors, and need parentheses to return an object literal.",
    },
    {
      label: "MDN: Default parameters",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters",
      kind: "docs",
      backs:
        "A default applies only when the argument is undefined, is evaluated at call time on each call, and can use earlier parameters.",
    },
    {
      label: "MDN: The arguments object",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/arguments",
      kind: "docs",
      backs:
        "arguments is array-like but not an array, is not available in arrow functions, and only tracks parameters in sloppy functions with simple parameters.",
    },
    {
      label: "MDN: Function: name",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/name",
      kind: "docs",
      backs:
        "How a function's name is set: declared names, and names inferred from the variable or property an anonymous function is first assigned to.",
    },
    {
      label: "ECMAScript Language Specification: Rules of Automatic Semicolon Insertion",
      url: "https://tc39.es/ecma262/#sec-rules-of-automatic-semicolon-insertion",
      kind: "spec",
      backs:
        "The rule that inserts a semicolon after return when a line break follows, so the value on the next line is lost.",
    },
  ],
  "objects-arrays-basics": [
    {
      label: "MDN: Working with objects",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects",
      kind: "docs",
      backs:
        "Covers object literals, dot and bracket access, keys converted to strings, deleting properties, and comparing objects by reference.",
    },
    {
      label: "MDN: Array",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array",
      kind: "docs",
      backs:
        "Explains length and indices, sparse arrays and how methods treat empty slots, and which methods mutate versus copy.",
    },
    {
      label: "MDN: Array.prototype.sort()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort",
      kind: "docs",
      backs:
        "Default sort converts elements to strings and compares UTF-16 code units; comparator return values; sort is stable and in place.",
    },
    {
      label: "MDN: Object.hasOwn()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn",
      kind: "docs",
      backs:
        "Object.hasOwn checks own properties only, and is recommended over hasOwnProperty, which fails on null-prototype objects or when shadowed.",
    },
    {
      label: "MDN: Destructuring",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring",
      kind: "docs",
      backs:
        "Object and array patterns, renaming, defaults that apply only to undefined, nested patterns and rest properties.",
    },
    {
      label: "ECMAScript Language Specification: OrdinaryOwnPropertyKeys",
      url: "https://tc39.es/ecma262/#sec-ordinaryownpropertykeys",
      kind: "spec",
      backs:
        "The own-key order: array indices in ascending numeric order, then string keys in creation order, then symbols in creation order.",
    },
  ],
  "this-keyword": [
    {
      label: "MDN: this",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this",
      kind: "docs",
      backs: "States that the value of this is set by how a function is called, not where it is defined.",
    },
    {
      label: "ECMAScript Language Specification: OrdinaryCallBindThis",
      url: "https://tc39.es/ecma262/#sec-ordinarycallbindthis",
      kind: "spec",
      backs:
        "The step that sets this for a call: lexical for arrows, untouched in strict mode, boxed or replaced by the global object otherwise.",
    },
    {
      label: "MDN: Arrow function expressions",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions",
      kind: "docs",
      backs: "States that arrow functions have no this of their own and that call, apply and bind cannot set it.",
    },
    {
      label: "MDN: EventTarget.addEventListener(), The value of this within the handler",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#the_value_of_this_within_the_handler",
      kind: "docs",
      backs: "States that inside a non-arrow listener, this is the element the listener was attached to.",
    },
    {
      label: "MDN: Window.setTimeout(), The this problem",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout",
      kind: "docs",
      backs: "States that a non-arrow timer callback runs with this set to globalThis, which is window in browsers.",
    },
    {
      label: "ECMAScript Language Specification: EvaluateCall",
      url: "https://tc39.es/ecma262/#sec-evaluatecall",
      kind: "spec",
      backs:
        "The step that takes this from the base of a property reference, which a value produced by an operator no longer has.",
    },
  ],
  closures: [
    {
      label: "ECMAScript Language Specification: OrdinaryFunctionCreate",
      url: "https://tc39.es/ecma262/#sec-ordinaryfunctioncreate",
      kind: "spec",
      backs:
        "Every ordinary function object is created with an [[Environment]] slot set to the environment it was created in, which is the link a closure is made of.",
    },
    {
      label: "ECMAScript Language Specification: Environment Records",
      url: "https://tc39.es/ecma262/#sec-environment-records",
      kind: "spec",
      backs:
        "Defines the environment records that hold bindings, each with an outer reference, which a function's [[Environment]] points at and which calls create.",
    },
    {
      label: "MDN: Closures",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures",
      kind: "docs",
      backs:
        "Covers lexical scoping, function factories, emulating private methods with closures, closures created in loops and the performance cost of creating functions inside functions.",
    },
    {
      label: "MDN: Memory management",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management",
      kind: "docs",
      backs:
        "Explains garbage collection by reachability (mark-and-sweep), the reason an environment stays alive while a closure that refers to it is reachable.",
    },
    {
      label: "MDN: EventTarget.addEventListener()",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener",
      kind: "docs",
      backs:
        "Documents the signal option: a listener added with an AbortSignal is removed when the controller's abort() is called, one way to release a listener's closure.",
    },
    {
      label: "V8 blog: Blazingly fast parsing, part 2: lazy parsing",
      url: "https://v8.dev/blog/preparser",
      kind: "article",
      backs:
        "Explains that V8 must know which variables inner functions reference so it can allocate those in a heap context and keep the rest on the stack.",
    },
  ],
  "dom-events": [
    {
      label: "DOM Standard: Dispatching events",
      url: "https://dom.spec.whatwg.org/#dispatching-events",
      kind: "spec",
      backs:
        "The event path is built before listeners run; capture, at-target and bubble phases; stopPropagation and stopImmediatePropagation flags; dispatchEvent's return value.",
    },
    {
      label: "DOM Standard: Interface EventTarget",
      url: "https://dom.spec.whatwg.org/#interface-eventtarget",
      kind: "spec",
      backs:
        "addEventListener and removeEventListener, the capture, once, passive and signal options, duplicate listeners being ignored, and passive defaults for touch and wheel.",
    },
    {
      label: "MDN: EventTarget.addEventListener()",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener",
      kind: "docs",
      backs:
        "The options object, passive listeners and scrolling, passive defaults on window, document and body, and removal matching on the same function and capture flag.",
    },
    {
      label: "MDN: Element.innerHTML",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML",
      kind: "docs",
      backs:
        "innerHTML parses its value as HTML; inserted script elements do not run but event-handler attributes such as onerror do, so it is an XSS risk; textContent for plain text.",
    },
    {
      label: "MDN: NodeList",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/NodeList",
      kind: "docs",
      backs: "querySelectorAll returns a static NodeList while childNodes returns a live one.",
    },
    {
      label: "WAI-ARIA Authoring Practices: Button pattern",
      url: "https://www.w3.org/WAI/ARIA/apg/patterns/button/",
      kind: "docs",
      backs:
        "A button is activated with Enter and Space, and a custom one needs role=button, keyboard focus and key handling that a native button element provides.",
    },
  ],
  "basic-async": [
    {
      label: "HTML Standard: Event loop processing model",
      url: "https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model",
      kind: "spec",
      backs:
        "Each turn takes one task from a chosen task queue, performs a microtask checkpoint that runs microtasks until the queue is empty, then updates the rendering when there is a rendering opportunity.",
    },
    {
      label: "HTML Standard: Timers",
      url: "https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers",
      kind: "spec",
      backs:
        "setTimeout queues a task after at least the given delay, timers with equal or shorter delays set earlier run first, and nested timers past level five are raised to 4 ms.",
    },
    {
      label: "ECMAScript Language Specification: Promise Objects",
      url: "https://tc39.es/ecma262/#sec-promise-objects",
      kind: "spec",
      backs:
        "Defines the pending, fulfilled and rejected states, that a settled promise never changes again, and that reactions run as jobs rather than synchronously.",
    },
    {
      label: "MDN: Using promises",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises",
      kind: "docs",
      backs:
        "Covers chaining, returning promises from then callbacks, error propagation to catch, recovering after a catch, and the callback nesting that promises replaced.",
    },
    {
      label: "MDN: Promise.all()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all",
      kind: "docs",
      backs:
        "Promise.all fulfils with results in input order and rejects as soon as any input rejects, with that first reason; Promise.allSettled reports every outcome instead.",
    },
    {
      label: "MDN: Using the Fetch API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
      kind: "docs",
      backs:
        "fetch does not reject on HTTP error statuses such as 404, so code checks response.ok, and the body is read separately with methods such as response.json().",
    },
  ],
  "errors-tools": [
    {
      label: "MDN: try...catch",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch",
      kind: "docs",
      backs:
        "Documents try, catch and finally, the optional catch binding, and that a return or throw inside finally replaces the completion of the try and catch blocks.",
    },
    {
      label: "MDN: Error",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error",
      kind: "docs",
      backs:
        "Lists the built-in error types, the cause option of the Error constructor, and how to write custom error classes that extend Error.",
    },
    {
      label: "MDN: debugger statement",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/debugger",
      kind: "docs",
      backs: "States that debugger acts as a breakpoint when a debugger is available and has no effect otherwise.",
    },
    {
      label: "Chrome DevTools: Console API reference",
      url: "https://developer.chrome.com/docs/devtools/console/api",
      kind: "docs",
      backs:
        "Reference for the console methods beyond log: table, group, time, count, assert, trace, dir, warn and error.",
    },
    {
      label: "Chrome DevTools: Pause your code with breakpoints",
      url: "https://developer.chrome.com/docs/devtools/javascript/breakpoints",
      kind: "docs",
      backs:
        "Covers line-of-code, conditional and logpoint breakpoints, the debugger statement, and pausing on caught and uncaught exceptions.",
    },
    {
      label: "Chrome DevTools: Network features reference",
      url: "https://developer.chrome.com/docs/devtools/network/reference",
      kind: "docs",
      backs:
        "Documents the Network panel: filtering by request type, the Headers, Payload, Preview and Response tabs, Preserve log, Disable cache and throttling.",
    },
  ],
  "guided-project-todo": [
    {
      label: "MDN: Event bubbling and delegation",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling",
      kind: "docs",
      backs:
        "Explains bubbling and event delegation, the one listener on the list that handles every row's checkbox and buttons.",
    },
    {
      label: "MDN: Window localStorage property",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage",
      kind: "docs",
      backs:
        "Documents localStorage as per-origin storage of string keys and values that persists across sessions, and the SecurityError thrown when access is denied.",
    },
    {
      label: "MDN: Storage setItem() method",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Storage/setItem",
      kind: "docs",
      backs:
        "States that setItem can throw a QuotaExceededError when the storage is full, the failure the app's save function catches and reports.",
    },
    {
      label: "MDN: Storage quotas and eviction criteria",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria",
      kind: "docs",
      backs: "Gives the Web Storage limit of about 5 MiB per origin that a saved to-do list counts against.",
    },
    {
      label: "MDN: ARIA live regions",
      url: "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions",
      kind: "docs",
      backs:
        "Explains polite live regions and role=status, used to announce results such as a deleted task and the new count to screen readers.",
    },
    {
      label: "WAI-ARIA Authoring Practices: Button pattern",
      url: "https://www.w3.org/WAI/ARIA/apg/patterns/button/",
      kind: "docs",
      backs:
        "Describes toggle buttons with aria-pressed, used for the filter buttons, and the Enter and Space keys a native button handles.",
    },
  ],
  "scope-functions": [
    {
      label: "MDN: Function: length",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length",
      kind: "docs",
      backs:
        "States that length counts the parameters before the first one with a default value, and excludes the rest parameter, which is why curry needs an arity argument.",
    },
    {
      label: "MDN: Function: name",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/name",
      kind: "docs",
      backs:
        "Documents that name is read-only but configurable, so a wrapper restores it with Object.defineProperty, and how anonymous functions get inferred names.",
    },
    {
      label: "MDN: Map (global object)",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map",
      kind: "docs",
      backs:
        "States that a Map remembers the original insertion order of its keys and iterates in that order, the property the LRU memoize relies on.",
    },
    {
      label: "MDN: WeakMap",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap",
      kind: "docs",
      backs:
        "Explains that a WeakMap does not keep its object keys alive and cannot be enumerated, the trade-off of keying a cache by object identity.",
    },
    {
      label: "lodash documentation: debounce",
      url: "https://lodash.com/docs/4.17.15#debounce",
      kind: "docs",
      backs:
        "Documents the leading, trailing and maxWait options and the cancel and flush methods that this chapter's debounce and its exercise reproduce.",
    },
    {
      label: "ECMAScript Language Specification: Tail Position Calls",
      url: "https://tc39.es/ecma262/#sec-tail-position-calls",
      kind: "spec",
      backs:
        "Defines which calls are in tail position in strict code, the calls the specification lets an engine run without growing the stack.",
    },
  ],
  "objects-deep": [
    {
      label: "MDN: Object.defineProperty()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty",
      kind: "docs",
      backs:
        "Data and accessor descriptors, the writable, enumerable and configurable flags, and that flags left out of defineProperty default to false.",
    },
    {
      label: "MDN: Object.freeze()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze",
      kind: "docs",
      backs:
        "Freeze prevents extensions and makes existing properties non-writable and non-configurable, throws on change in strict mode, and is shallow.",
    },
    {
      label: "MDN: Map (JavaScript)",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map",
      kind: "docs",
      backs:
        "Compares Map with Object: any value as a key, SameValueZero key equality, insertion order, size, and no accidental prototype keys.",
    },
    {
      label: "MDN: WeakMap",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap",
      kind: "docs",
      backs: "States that WeakMap keys are held weakly, do not prevent garbage collection and cannot be enumerated.",
    },
    {
      label: "MDN: Iteration protocols",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols",
      kind: "docs",
      backs:
        "Defines iterables ([Symbol.iterator]) and iterators (next returning value and done), and the optional return() called on early exit.",
    },
    {
      label: "V8 blog: Fast properties in V8",
      url: "https://v8.dev/blog/fast-properties",
      kind: "article",
      backs:
        "Explains hidden classes (maps), transition trees shared by objects with the same keys, and the slower dictionary mode for objects.",
    },
  ],
  "prototypes-oop": [
    {
      label: "MDN: Inheritance and the prototype chain",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain",
      kind: "docs",
      backs:
        "Explains property lookup walking [[Prototype]] links until null, shadowing, constructor functions and their prototype property, and Object.create.",
    },
    {
      label: "ECMAScript Language Specification: OrdinaryGet",
      url: "https://tc39.es/ecma262/#sec-ordinaryget",
      kind: "spec",
      backs:
        "The lookup algorithm: use an own property if there is one, otherwise get the parent with [[GetPrototypeOf]] and repeat, returning undefined at null.",
    },
    {
      label: "MDN: new operator",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new",
      kind: "docs",
      backs:
        "Lists the steps new performs: create an object linked to the constructor's prototype, run the constructor with this, return the object unless an object was returned.",
    },
    {
      label: "MDN: extends",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends",
      kind: "docs",
      backs:
        "Documents that extends sets the prototype of both the child class and the child's prototype object, and covers subclassing built-in objects such as Array and Error.",
    },
    {
      label: "MDN: Private elements",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements",
      kind: "docs",
      backs:
        "Documents #private fields, methods and accessors, the TypeError when reading a private field the object lacks, and the #field in obj check.",
    },
    {
      label: "MDN: Symbol.hasInstance",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/hasInstance",
      kind: "docs",
      backs:
        "Shows that instanceof calls a Symbol.hasInstance method on its right-hand side, so a class can customise its result.",
    },
  ],
  "async-properly": [
    {
      label: "MDN: AbortController",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/AbortController",
      kind: "docs",
      backs:
        "A controller's abort() aborts its signal, and APIs such as fetch that were given the signal stop and reject with the signal's reason.",
    },
    {
      label: "MDN: AbortSignal",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal",
      kind: "docs",
      backs:
        "Documents aborted, reason, throwIfAborted(), the abort event, and the static timeout() and any() methods for self-aborting and combined signals.",
    },
    {
      label: "MDN: Promise concurrency",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise#promise_concurrency",
      kind: "docs",
      backs:
        "Compares Promise.all, allSettled, any and race, including that any rejects with an AggregateError when every input rejects.",
    },
    {
      label: "MDN: for await...of",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of",
      kind: "docs",
      backs:
        "Loops over async iterables and sync iterables of promises, and exiting the loop early calls the iterator's return() so a generator's finally runs.",
    },
    {
      label: "MDN: Error cause",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause",
      kind: "docs",
      backs:
        "The cause option of the Error constructor records the underlying error, so a wrapping error can add context without losing the original.",
    },
    {
      label: "Node.js docs: util.promisify",
      url: "https://nodejs.org/api/util.html#utilpromisifyoriginal",
      kind: "docs",
      backs:
        "Turns an error-first callback function into one that returns a promise, and supports a custom promisified version through util.promisify.custom.",
    },
  ],
  "modules-tooling": [
    {
      label: "MDN: JavaScript modules",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules",
      kind: "docs",
      backs: "Covers import and export syntax, module scripts in HTML and loading modules on demand with import().",
    },
    {
      label: "Node.js docs: Modules: ECMAScript modules",
      url: "https://nodejs.org/api/esm.html",
      kind: "docs",
      backs: "Documents how Node runs ESM, how it interoperates with CommonJS, and import.meta properties.",
    },
    {
      label: "Node.js docs: Modules: Packages",
      url: "https://nodejs.org/api/packages.html#exports",
      kind: "docs",
      backs:
        "Documents the package.json exports field, which defines entry points and blocks access to other internal paths.",
    },
    {
      label: "Semantic Versioning 2.0.0",
      url: "https://semver.org/",
      kind: "spec",
      backs: "Defines the major, minor and patch meaning that npm version ranges rely on.",
    },
    {
      label: "MDN: import attributes",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with",
      kind: "docs",
      backs: 'Documents the with { type: "json" } syntax for importing JSON and other non-JavaScript modules.',
    },
    {
      label: "MDN: Import map script type",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap",
      kind: "docs",
      backs: "Documents import maps, which let the browser resolve bare module specifiers without a bundler.",
    },
  ],
  "regex-dates-apis": [
    {
      label: "MDN: Regular expressions guide",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions",
      kind: "docs",
      backs: "Covers pattern syntax, flags, groups and the methods that accept a regular expression.",
    },
    {
      label: "MDN: Lookbehind assertion",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookbehind_assertion",
      kind: "docs",
      backs: "Documents (?<=...) and (?<!...), which match based on what comes before without consuming it.",
    },
    {
      label: "OWASP: Regular expression Denial of Service (ReDoS)",
      url: "https://community.owasp.org/attacks/Regular_expression_Denial_of_Service_-_ReDoS",
      kind: "article",
      backs: "Explains catastrophic backtracking: nested quantifiers that take exponential time on a crafted input.",
    },
    {
      label: "MDN: RegExp.prototype.sticky",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/sticky",
      kind: "docs",
      backs: "Documents the y flag, which matches only at lastIndex, in contrast with g, which searches forward.",
    },
    {
      label: "MDN: Date",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date",
      kind: "docs",
      backs: "States that a Date is a count of milliseconds since the epoch and that months are zero-based.",
    },
    {
      label: "MDN: Temporal",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal",
      kind: "docs",
      backs: "Documents the Temporal API that replaces Date and lists the browser versions that ship it.",
    },
  ],
  "browser-apis-deep": [
    {
      label: "MDN: Web Storage API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API",
      kind: "docs",
      backs:
        "States that sessionStorage lasts for the tab's session while localStorage persists, and that both store string key and value pairs per origin.",
    },
    {
      label: "MDN: URLSearchParams",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams",
      kind: "docs",
      backs: "Reference for reading and building query strings without manual encoding.",
    },
    {
      label: "MDN: Intersection Observer API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API",
      kind: "docs",
      backs: "Explains observing element visibility asynchronously instead of running scroll handlers.",
    },
    {
      label: "MDN: Event bubbling",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling",
      kind: "docs",
      backs: "Explains capture and bubble phases, stopPropagation and event delegation.",
    },
    {
      label: "MDN: Clipboard API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API",
      kind: "docs",
      backs: "States that clipboard access needs a secure context and, for reading, user permission or activation.",
    },
    {
      label: "MDN: Broadcast Channel API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API",
      kind: "docs",
      backs: "Documents messaging between tabs, windows and workers of the same origin.",
    },
  ],
  "modern-js": [
    {
      label: "TC39: Finished Proposals",
      url: "https://github.com/tc39/proposals/blob/main/finished-proposals.md",
      kind: "spec",
      backs: "The committee's list of finished proposals with the edition year each one lands in.",
    },
    {
      label: "MDN: Iterator",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator",
      kind: "docs",
      backs: "Documents the iterator helper methods (map, filter, take, drop) that evaluate lazily.",
    },
    {
      label: "MDN: Promise.try()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/try",
      kind: "docs",
      backs: "States that Promise.try runs a function and turns a synchronous throw into a rejected promise.",
    },
    {
      label: "MDN: RegExp.escape()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape",
      kind: "docs",
      backs: "Documents escaping user text so it can be placed inside a regular expression literally.",
    },
    {
      label: "MDN: Error.isError()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/isError",
      kind: "docs",
      backs: "Explains why instanceof Error fails across realms and how Error.isError checks reliably.",
    },
    {
      label: "MDN: Temporal",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal",
      kind: "docs",
      backs:
        "Documents the Temporal date and time API and its compatibility table, which lists Chrome 144 and Firefox 139.",
    },
  ],
  "error-handling-debugging": [
    {
      label: "MDN: Error: cause",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause",
      kind: "docs",
      backs: "Documents passing { cause } when rethrowing so the original error is kept.",
    },
    {
      label: "MDN: Window: unhandledrejection event",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event",
      kind: "docs",
      backs: "Documents the global event fired when a promise rejects with no rejection handler.",
    },
    {
      label: "MDN: Window: error event",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event",
      kind: "docs",
      backs: "Documents window.onerror's five arguments and that it catches uncaught script errors.",
    },
    {
      label: "MDN: AggregateError",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError",
      kind: "docs",
      backs: "States that AggregateError wraps several errors and is what Promise.any rejects with.",
    },
    {
      label: "Chrome DevTools: Pause your code with breakpoints",
      url: "https://developer.chrome.com/docs/devtools/javascript/breakpoints",
      kind: "docs",
      backs: "Covers conditional and logging breakpoints, plus DOM, XHR and exception breakpoints.",
    },
  ],
  "realtime-connections": [
    {
      label: "RFC 6455: The WebSocket Protocol",
      url: "https://www.rfc-editor.org/rfc/rfc6455.html",
      kind: "spec",
      backs: "Defines the HTTP Upgrade handshake and the two-way framed connection that WebSocket uses.",
    },
    {
      label: "HTML Standard: Server-sent events",
      url: "https://html.spec.whatwg.org/multipage/server-sent-events.html",
      kind: "spec",
      backs: "Specifies EventSource, the text/event-stream format, automatic reconnection and Last-Event-ID.",
    },
    {
      label:
        "RFC 6202: Known Issues and Best Practices for the Use of Long Polling and Streaming in Bidirectional HTTP",
      url: "https://www.rfc-editor.org/rfc/rfc6202.html",
      kind: "spec",
      backs:
        "Describes HTTP long polling: the server holds a request open until it has data, then the client re-requests.",
    },
    {
      label: "AWS Architecture Blog: Exponential Backoff And Jitter",
      url: "https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/",
      kind: "article",
      backs:
        "Shows why reconnect delays need both exponential growth and random jitter to avoid clients retrying in step.",
    },
    {
      label: "MDN: WebSocket",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/WebSocket",
      kind: "docs",
      backs: "Reference for the browser WebSocket object: its events, readyState values and send and close methods.",
    },
  ],
  "offline-storage": [
    {
      label: "MDN: Storage quotas and eviction criteria",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria",
      kind: "docs",
      backs: "Gives the Web Storage limit of about 5 MiB per origin and the disk-based quotas for IndexedDB and Cache.",
    },
    {
      label: "MDN: IndexedDB API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API",
      kind: "docs",
      backs:
        "Describes IndexedDB as an asynchronous, transactional store for structured data, including files and blobs.",
    },
    {
      label: "W3C: Service Workers (Editor's Draft)",
      url: "https://w3c.github.io/ServiceWorker/",
      kind: "spec",
      backs: "Specifies the install, waiting and activate lifecycle, skipWaiting, and the Cache interface.",
    },
    {
      label: "web.dev: The service worker lifecycle",
      url: "https://web.dev/articles/service-worker-lifecycle",
      kind: "docs",
      backs:
        "Explains why an updated worker waits until old tabs close, and what skipWaiting and clients.claim change.",
    },
    {
      label: "MDN: Making PWAs installable",
      url: "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable",
      kind: "docs",
      backs: "Lists what a browser needs before offering install: a web app manifest and a secure context.",
    },
    {
      label: "MDN: Navigator: onLine property",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine",
      kind: "docs",
      backs:
        "Warns that navigator.onLine is inherently unreliable: a LAN connection counts as online even without internet access.",
    },
  ],
  "engine-memory": [
    {
      label: "MDN: Memory management",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management",
      kind: "docs",
      backs: "Explains why reference counting leaks cycles and how mark-and-sweep reachability replaced it.",
    },
    {
      label: "V8 blog: Trash talk: the Orinoco garbage collector",
      url: "https://v8.dev/blog/trash-talk",
      kind: "article",
      backs:
        "Describes V8's generational heap, the Scavenger for the young generation and mark-compact for the old one.",
    },
    {
      label: "V8 blog: Fast properties in V8",
      url: "https://v8.dev/blog/fast-properties",
      kind: "article",
      backs: "Explains hidden classes (maps), transitions between them and what dictionary mode costs.",
    },
    {
      label: "JavaScript engine fundamentals: Shapes and Inline Caches",
      url: "https://mathiasbynens.be/notes/shapes-ics",
      kind: "article",
      backs:
        "Explains shapes and inline caches, and why objects that share a shape make repeated property access fast.",
    },
    {
      label: "V8 blog: Maglev, V8's fastest optimizing JIT",
      url: "https://v8.dev/blog/maglev",
      kind: "article",
      backs:
        "Lays out V8's tiers from interpreter to optimizing compilers and how failed assumptions trigger deoptimization.",
    },
    {
      label: "Chrome DevTools: Record heap snapshots",
      url: "https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots",
      kind: "docs",
      backs: "Documents taking and comparing heap snapshots, retainers, and shallow versus retained size.",
    },
  ],
  "advanced-async": [
    {
      label: "Node.js docs: The Node.js Event Loop",
      url: "https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick",
      kind: "docs",
      backs:
        "Describes the phases of Node's event loop (timers, poll, check and the rest) and where process.nextTick fits.",
    },
    {
      label: "HTML Standard: Perform a microtask checkpoint",
      url: "https://html.spec.whatwg.org/multipage/webappapis.html#perform-a-microtask-checkpoint",
      kind: "spec",
      backs: "The loop that runs until the microtask queue is empty, which is how endless microtasks starve rendering.",
    },
    {
      label: "MDN: Iterators and generators",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators",
      kind: "docs",
      backs: "Covers generator functions, yield, and passing values back in with next, return and throw.",
    },
    {
      label: "Streams Standard",
      url: "https://streams.spec.whatwg.org/",
      kind: "spec",
      backs:
        "Defines readable, writable and transform streams, and backpressure signalled through the queue's high water mark.",
    },
    {
      label: "MDN: SharedArrayBuffer",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer",
      kind: "docs",
      backs: "States that shared memory needs cross-origin isolation and that Atomics is used to coordinate access.",
    },
    {
      label: "MDN: Array.fromAsync()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fromAsync",
      kind: "docs",
      backs: "Documents building an array from an async iterable, awaiting each value in turn.",
    },
  ],
  metaprogramming: [
    {
      label: "MDN: Symbol",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol",
      kind: "docs",
      backs:
        "States that every Symbol() is unique, and lists the well-known symbols that hook into language behaviour.",
    },
    {
      label: "MDN: Iteration protocols",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols",
      kind: "docs",
      backs:
        "Defines the iterable protocol (Symbol.iterator) and the iterator protocol (next returning done and value).",
    },
    {
      label: "ECMAScript Language Specification: Proxy Object Internal Methods and Internal Slots",
      url: "https://tc39.es/ecma262/#sec-proxy-object-internal-methods-and-internal-slots",
      kind: "spec",
      backs: "Lists each proxy trap and the invariants a handler's result must still satisfy.",
    },
    {
      label: "Vue docs: Reactivity in Depth",
      url: "https://vuejs.org/guide/extras/reactivity-in-depth.html",
      kind: "docs",
      backs: "States that Vue 2 used getters and setters and Vue 3 uses Proxies for reactive objects.",
    },
    {
      label: "MDN: FinalizationRegistry",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry",
      kind: "docs",
      backs: "Warns that cleanup callbacks may run late or never, so program logic must not depend on them.",
    },
    {
      label: "TC39: ECMAScript Explicit Resource Management proposal",
      url: "https://github.com/tc39/proposal-explicit-resource-management",
      kind: "spec",
      backs: "The proposal for using declarations and Symbol.dispose, which run cleanup when a block exits.",
    },
  ],
  "types-data": [
    {
      label: "MDN: BigInt",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt",
      kind: "docs",
      backs:
        "Documents arbitrary-size integers, the n suffix, and that BigInt and Number cannot be mixed in arithmetic.",
    },
    {
      label: "MDN: JavaScript typed arrays",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays",
      kind: "docs",
      backs: "Explains the split between an ArrayBuffer of raw bytes and the typed array or DataView that reads it.",
    },
    {
      label: "MDN: TextEncoder",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder",
      kind: "docs",
      backs: "States that TextEncoder turns a string into UTF-8 bytes in a Uint8Array.",
    },
    {
      label: "MDN: Uint8Array.prototype.toBase64()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toBase64",
      kind: "docs",
      backs: "Documents the built-in base64 encoding of bytes, replacing the btoa string workaround.",
    },
    {
      label: "MDN: String, UTF-16 characters, Unicode code points, and grapheme clusters",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#utf-16_characters_unicode_code_points_and_grapheme_clusters",
      kind: "docs",
      backs:
        "Explains that strings are sequences of UTF-16 code units, so length and indexing can split a surrogate pair.",
    },
    {
      label: "MDN: Intl.Segmenter",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter",
      kind: "docs",
      backs: "Documents locale-aware splitting of text into graphemes, words or sentences.",
    },
  ],
  "patterns-architecture": [
    {
      label: "Express docs: Using middleware",
      url: "https://expressjs.com/en/guide/using-middleware/",
      kind: "docs",
      backs: "Documents middleware as functions that receive next and must call it to pass control down the chain.",
    },
    {
      label: "Redux docs: Middleware",
      url: "https://redux.js.org/understanding/history-and-design/middleware",
      kind: "docs",
      backs: "Shows Redux middleware as functions wrapping dispatch, each given a next to call.",
    },
    {
      label: "TC39: JavaScript Signals standard proposal",
      url: "https://github.com/tc39/proposal-signals",
      kind: "spec",
      backs:
        "Describes signals as values that track their dependents and names the frameworks whose designs it draws on.",
    },
    {
      label: "React docs: Component, Catching rendering errors with an error boundary",
      url: "https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary",
      kind: "docs",
      backs: "Documents error boundaries that catch a rendering error in a subtree and show fallback UI.",
    },
    {
      label: "XState docs: State machines",
      url: "https://stately.ai/docs/state-machines-and-statecharts",
      kind: "docs",
      backs: "Introduces finite state machines: a fixed set of states, with events that move between them.",
    },
    {
      label: "Node.js docs: Modules: CommonJS modules, Caching",
      url: "https://nodejs.org/api/modules.html#caching",
      kind: "docs",
      backs: "States that a module is cached after first load, so every require returns the same object.",
    },
  ],
  performance: [
    {
      label: "web.dev: Web Vitals",
      url: "https://web.dev/articles/vitals",
      kind: "docs",
      backs: "Gives the Core Web Vitals thresholds: LCP within 2.5 s, INP of 200 ms or less, CLS of 0.1 or less.",
    },
    {
      label: "web.dev: Optimize long tasks",
      url: "https://web.dev/articles/optimize-long-tasks",
      kind: "docs",
      backs: "Defines a long task as over 50 ms and shows breaking work up by yielding to the main thread.",
    },
    {
      label: "MDN: Scheduler: yield() method",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield",
      kind: "docs",
      backs:
        "Documents scheduler.yield, which pauses a task so the browser can handle input, then resumes it with priority.",
    },
    {
      label: "Chrome for Developers: Long Animation Frames API",
      url: "https://developer.chrome.com/docs/web-platform/long-animation-frames",
      kind: "docs",
      backs: "Explains long animation frames and the script attribution that the Long Tasks API lacks.",
    },
    {
      label: "web.dev: Understand the critical path",
      url: "https://web.dev/learn/performance/understanding-the-critical-path",
      kind: "docs",
      backs: "Explains the critical rendering path and which resources block rendering or parsing.",
    },
    {
      label: "webpack docs: Tree Shaking",
      url: "https://webpack.js.org/guides/tree-shaking/",
      kind: "docs",
      backs: "States that tree shaking relies on static ES module syntax and on the sideEffects flag.",
    },
  ],
  security: [
    {
      label: "OWASP Cheat Sheet Series: Cross Site Scripting Prevention",
      url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html",
      kind: "docs",
      backs: "Backs the XSS section: encode output for its context and avoid unsafe sinks such as innerHTML.",
    },
    {
      label: "MDN: Cross-Origin Resource Sharing (CORS)",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS",
      kind: "docs",
      backs:
        "Documents which requests trigger a preflight OPTIONS request and the headers the server must answer with.",
    },
    {
      label: "MDN: Set-Cookie header",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie",
      kind: "docs",
      backs: "Defines SameSite Strict, Lax and None, plus HttpOnly, which hides a cookie from JavaScript.",
    },
    {
      label: "RFC 7519: JSON Web Token (JWT)",
      url: "https://www.rfc-editor.org/rfc/rfc7519.html",
      kind: "spec",
      backs:
        "Defines a JWT as base64url-encoded claims that are signed or MACed, which protects integrity, not secrecy, unless encrypted.",
    },
    {
      label: "RFC 7636: Proof Key for Code Exchange by OAuth Public Clients",
      url: "https://www.rfc-editor.org/rfc/rfc7636.html",
      kind: "spec",
      backs:
        "Defines PKCE: the code_verifier and code_challenge that stop an intercepted authorization code being redeemed.",
    },
    {
      label: "MDN: Subresource Integrity",
      url: "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity",
      kind: "docs",
      backs: "Documents the integrity attribute: the browser refuses a script whose hash does not match.",
    },
  ],
  "ecosystem-professional": [
    {
      label: "The TC39 Process",
      url: "https://tc39.es/process-document/",
      kind: "spec",
      backs: "Defines the proposal stages 0, 1, 2, 2.7, 3 and 4 and the entrance criteria for each.",
    },
    {
      label: "TypeScript Handbook: Type Compatibility",
      url: "https://www.typescriptlang.org/docs/handbook/type-compatibility.html",
      kind: "docs",
      backs:
        "States that TypeScript's type system is structural: compatibility depends on members, not declared names.",
    },
    {
      label: "Deno docs: Security and permissions",
      url: "https://docs.deno.com/runtime/fundamentals/security/",
      kind: "docs",
      backs: "States that Deno code has no file, network or environment access unless a permission flag grants it.",
    },
    {
      label: "Bun docs: What is Bun?",
      url: "https://bun.sh/docs",
      kind: "docs",
      backs:
        "States that Bun is powered by JavaScriptCore and ships a test runner, script runner and package manager in one executable.",
    },
    {
      label: "Babel docs: Plugins",
      url: "https://babeljs.io/docs/plugins",
      kind: "docs",
      backs: "Documents that Babel's code transformations are done by plugins applied to the parsed program.",
    },
    {
      label: "ESTree Spec",
      url: "https://github.com/estree/estree",
      kind: "spec",
      backs: "The community AST format that Babel, ESLint and other JavaScript tools build on.",
    },
  ],
  "testing-in-js": [
    {
      label: "Vitest docs: Mocking",
      url: "https://vitest.dev/guide/mocking",
      kind: "docs",
      backs: "Covers vi.fn, vi.spyOn, module mocks and fake timers, the tools the chapter's examples use.",
    },
    {
      label: "Vitest docs: Vi utility, vi.advanceTimersByTime",
      url: "https://vitest.dev/api/vi.html#vi-advancetimersbytime",
      kind: "docs",
      backs: "Documents advancing fake timers by a number of milliseconds without waiting in real time.",
    },
    {
      label: "Testing Library docs: About Queries, Priority",
      url: "https://testing-library.com/docs/queries/about/#priority",
      kind: "docs",
      backs: "Ranks queries with getByRole first and test ids last, so tests find elements the way users do.",
    },
    {
      label: "Mock Service Worker docs: Introduction",
      url: "https://mswjs.io/docs/",
      kind: "docs",
      backs: "Describes intercepting requests at the network level with a service worker instead of patching fetch.",
    },
    {
      label: "fast-check docs: What is property-based testing?",
      url: "https://fast-check.dev/docs/introduction/what-is-property-based-testing/",
      kind: "docs",
      backs: "Explains property-based testing: state a rule, generate many inputs, and shrink a failing case.",
    },
    {
      label: "Playwright docs: Auto-waiting",
      url: "https://playwright.dev/docs/actionability",
      kind: "docs",
      backs: "Documents that Playwright waits for an element to be actionable before acting, removing manual sleeps.",
    },
  ],
  cheat: [
    {
      label: "MDN: Equality comparisons and sameness",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness",
      kind: "docs",
      backs: "The full comparison table for ==, === and Object.is, including NaN and signed zeros.",
    },
    {
      label: "MDN: Array, Copying methods and mutating methods",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array#copying_methods_and_mutating_methods",
      kind: "docs",
      backs: "The table of which array methods mutate and which non-mutating method replaces each one.",
    },
    {
      label: "MDN: Using microtasks in JavaScript with queueMicrotask()",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide",
      kind: "docs",
      backs: "States the ordering rule: the microtask queue is emptied after each task, before the next task starts.",
    },
    {
      label: "MDN: typeof operator",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof",
      kind: "docs",
      backs: "The typeof result table behind the type-check grid, including typeof null.",
    },
  ],
  "browser-observability": [
    {
      label: "ECMA-426: Source map format specification",
      url: "https://tc39.es/ecma426/",
      kind: "spec",
      backs: "Defines the source map format that maps positions in generated code back to original sources.",
    },
    {
      label: "web.dev: Why lab and field data can be different",
      url: "https://web.dev/articles/lab-and-field-data-differences",
      kind: "docs",
      backs: "Explains why real-user field data differs from lab runs and which one reflects actual experience.",
    },
    {
      label: "web.dev: Web Vitals",
      url: "https://web.dev/articles/vitals",
      kind: "docs",
      backs: "Gives the thresholds the chapter quotes: LCP 2.5 s, INP 200 ms, CLS 0.1.",
    },
    {
      label: "MDN: Navigator.sendBeacon()",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon",
      kind: "docs",
      backs: "Documents sending a small report asynchronously in a way that survives page unload.",
    },
    {
      label: "Chrome for Developers: Long Animation Frames API",
      url: "https://developer.chrome.com/docs/web-platform/long-animation-frames",
      kind: "docs",
      backs: "Documents the frame and script attribution used to find what blocked the main thread for real users.",
    },
    {
      label: "MDN: Window: unhandledrejection event",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event",
      kind: "docs",
      backs: "Documents the global hook, alongside the error event, for catching failures that escaped every handler.",
    },
  ],
  "interview-bank": [
    {
      label: "MDN: Closures",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures",
      kind: "docs",
      backs: "Backs the closure and loop questions, including the classic var-in-a-loop output.",
    },
    {
      label: "MDN: this",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this",
      kind: "docs",
      backs:
        "Backs the this questions: the value depends on the call site, and arrows take it from the enclosing scope.",
    },
    {
      label: "HTML Standard: Event loop processing model",
      url: "https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model",
      kind: "spec",
      backs: "Backs the output-prediction drills: one task, then every microtask, before the next task.",
    },
    {
      label: "MDN: Inheritance and the prototype chain",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain",
      kind: "docs",
      backs: "Backs the prototype and class questions: classes are syntax over prototype links.",
    },
    {
      label: "ECMAScript Language Specification: IsLooselyEqual",
      url: "https://tc39.es/ecma262/#sec-islooselyequal",
      kind: "spec",
      backs: "Backs the coercion questions with the exact steps == follows.",
    },
  ],
  "build-it-yourself": [
    {
      label: "Promises/A+ specification",
      url: "https://promisesaplus.com/",
      kind: "spec",
      backs:
        "The specification a hand-written promise must meet: three states, then chaining and asynchronous callbacks.",
    },
    {
      label: "MDN: Function.prototype.bind()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind",
      kind: "docs",
      backs: "Defines what a hand-written bind must copy: a fixed this, leading arguments, and behaviour under new.",
    },
    {
      label: "MDN Glossary: Debounce",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Debounce",
      kind: "docs",
      backs: "Defines debouncing as waiting until calls stop for a set time before running once.",
    },
    {
      label: "MDN Glossary: Throttle",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Throttle",
      kind: "docs",
      backs: "Defines throttling as running at most once per interval, in contrast with debounce.",
    },
    {
      label: "MDN: The structured clone algorithm",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm",
      kind: "docs",
      backs:
        "Lists what a complete deep clone handles (cycles, Map, Set, Date) and what it cannot copy, such as functions.",
    },
    {
      label: "MDN: Map (JavaScript)",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map",
      kind: "docs",
      backs: "States that a Map iterates in insertion order, the property the O(1) LRU cache relies on.",
    },
  ],
};
