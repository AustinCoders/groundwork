import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "fnadv-progress-bar",
      chapter: "scope-functions",
      level: "intermediate",
      skill: "tradeoff",
      section: "throttle-a-steady-rate-during-the-burst",
      kind: "single",
      prompt:
        "<p>A reading-progress bar updates from a <code>scroll</code> listener that fires about 60 times a second. Updating on every event is wasteful. The bar must move while the user scrolls and must end at the exact final position. Which wrapper fits?</p>",
      choices: [
        {
          id: "a",
          text: "A trailing debounce with a 200 ms wait.",
          why: "A debounce runs only after the events pause, so the bar would freeze for the whole scroll and jump when the user stops.",
        },
        {
          id: "b",
          text: "A leading debounce with a 200 ms wait.",
          why: "Leading runs once at the start of the burst and ignores the rest, so the bar moves once and then stops short of the final position.",
        },
        {
          id: "c",
          text: "A throttle with a trailing run, or one update per animation frame.",
          why: "Throttle keeps a steady rate during the burst, and the trailing run guarantees the last scroll position is applied, at most one interval late.",
        },
        {
          id: "d",
          text: "A throttle that runs only once the interval has passed and drops every call that comes too soon.",
          why: "Dropping calls inside the interval loses the last event of the burst, so the bar can stop at 96% instead of where the user stopped.",
        },
      ],
      answer: "c",
    },
    {
      id: "fnadv-curry-default",
      chapter: "scope-functions",
      level: "intermediate",
      skill: "diagnose",
      section: "currying-built-on-fn-length",
      kind: "single",
      prompt:
        '<p>A team curries <code>const fmt = (value, digits = 2) =&gt; value.toFixed(digits)</code> with a <code>curry</code> that reads <code>fn.length</code>. They expected <code>curried(3.14159)(3)</code> to give <code>"3.142"</code>, but it throws <code>TypeError: curried(...) is not a function</code>. Why?</p>',
      choices: [
        {
          id: "a",
          text: "fmt.length is 1, so the first call already runs fmt and returns a string.",
          why: 'length counts parameters before the first default, so it is 1. The curried function runs as soon as it has one argument and returns "3.14"; calling a string throws. Passing an arity of 2 fixes it.',
        },
        {
          id: "b",
          text: "Arrow functions cannot be curried, because they have no this of their own.",
          why: "fmt never reads this, and curry works on arrows. The failure comes from how many arguments the curried function waits for.",
        },
        {
          id: "c",
          text: "toFixed needs its digits argument in the very same call as the value.",
          why: "toFixed only runs once fmt runs; fmt would have received both arguments together if curry had waited for the second one.",
        },
        {
          id: "d",
          text: "fmt has length 0, so curry never runs it and keeps returning functions.",
          why: "Only a rest parameter or a default on the first parameter would give 0. The first parameter here has no default, so length is 1.",
        },
      ],
      answer: "a",
    },
    {
      id: "fnadv-memo-recursion",
      chapter: "scope-functions",
      level: "intermediate",
      skill: "diagnose",
      section: "memoization-beyond-one-map",
      kind: "single",
      prompt:
        "<p>A developer writes <code>const fastFib = memoize(slowFib)</code>, where <code>slowFib</code> is the naive recursive Fibonacci that calls <code>slowFib</code> twice. <code>fastFib(40)</code> still takes seconds the first time, although the second call is instant. What is wrong?</p>",
      choices: [
        {
          id: "a",
          text: "A Map lookup is too slow for numeric keys; a plain object would be faster.",
          why: "A Map lookup is an average O(1) operation either way. The problem is how many lookups never happen at all.",
        },
        {
          id: "b",
          text: "Its recursive calls skip the cache; only the outer call is cached.",
          why: "The cache only sees calls that go through the memoized function. Making the recursion call the memoized version computes each n once, turning exponential time into linear.",
        },
        {
          id: "c",
          text: "memoize builds its key with JSON.stringify, which is expensive for numbers.",
          why: "Even a free key would not help: the exponential cost comes from subproblems that are never looked up in the cache.",
        },
        {
          id: "d",
          text: "Fibonacci is not a pure function, so memoization cannot apply to it.",
          why: "Fibonacci of n always returns the same value and has no side effects, so it is pure and a good candidate for memoization.",
        },
      ],
      answer: "b",
    },
    {
      id: "fnadv-memo-calls",
      chapter: "scope-functions",
      level: "intermediate",
      skill: "estimate",
      section: "memoization-beyond-one-map",
      kind: "single",
      prompt:
        "<p>A correctly memoized recursive <code>fib</code>, whose recursive calls go through the cache, starts with an empty cache. Roughly how many times does the underlying function body run for <code>fib(1000)</code>, and how much cache memory does it use?</p>",
      choices: [
        {
          id: "a",
          text: "About 1.6 to the power 1000 runs, in constant memory.",
          why: "That is the naive version's growth. With the recursion going through the cache, no value of n is computed twice.",
        },
        {
          id: "b",
          text: "About 1,000 runs and 1,000 entries: O(n) time and memory.",
          why: "Each n from 0 to 1000 is computed once and stored once; every other request for it is a cache hit.",
        },
        {
          id: "c",
          text: "About 1,000,000 runs, since each value is recomputed per caller.",
          why: "A value is stored the first time it is computed, so later callers get it from the cache without running the body.",
        },
        {
          id: "d",
          text: "About 10 runs, since the cache halves the work at every level.",
          why: "The cache removes repeated work, not necessary work: each distinct n still has to be computed once.",
        },
      ],
      answer: "b",
    },
    {
      id: "fnadv-async-cache",
      chapter: "scope-functions",
      level: "intermediate",
      skill: "tradeoff",
      section: "memoization-beyond-one-map",
      kind: "multi",
      prompt:
        "<p>You memoize <code>loadUser(id)</code>, which returns a promise from a network request. Several components call it for the same id in the same tick, the network sometimes fails, and a user's data can change during a session. Which choices make the cache behave well? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "Store the promise in the cache as soon as the request starts.",
          why: "Concurrent callers then find the pending promise and share one request, instead of each starting its own before any has finished.",
        },
        {
          id: "b",
          text: "Store only the resolved value, after the await.",
          why: "Until the first request finishes the cache is empty, so every caller in the same tick sends its own duplicate request.",
        },
        {
          id: "c",
          text: "Delete the entry when the promise rejects.",
          why: "Without this, one network failure is cached and served to every later caller; deleting it lets the next call retry.",
        },
        {
          id: "d",
          text: "Give entries an expiry time if the user data can change.",
          why: "A memoized value is only right while the data behind it is unchanged, so an expiry bounds how stale an answer can be.",
        },
      ],
      answers: ["a", "c", "d"],
    },
    {
      id: "fnadv-wrapper-this",
      chapter: "scope-functions",
      level: "intermediate",
      skill: "concept",
      section: "writing-the-higher-order-function-yourself",
      kind: "single",
      prompt:
        "<p>A logging wrapper is written as <code>const logged = (fn) =&gt; (...args) =&gt; { console.log(args); return fn(...args); }</code>. It works for plain functions, but after <code>cart.total = logged(cart.total)</code>, the call <code>cart.total(8, 2)</code> breaks: inside <code>total</code>, <code>this</code> is no longer <code>cart</code>, so <code>this.tax</code> fails. What is the smallest correct fix?</p>",
      choices: [
        {
          id: "a",
          text: "Return a function expression that calls fn.apply(this, args).",
          why: "A function expression receives cart as its own this from the method call, and apply hands that this, with every argument, to the original.",
        },
        {
          id: "b",
          text: "Keep the inner arrow, but call fn.call(this, ...args) inside it.",
          why: "Inside an arrow, this is the this of the code around it, not cart, so passing it along still passes the wrong value.",
        },
        {
          id: "c",
          text: "Bind fn to the global object before wrapping it.",
          why: "The method needs cart as this, not the global object; binding would fix this to the wrong value for every call.",
        },
        {
          id: "d",
          text: "Copy fn.name and fn.length onto the wrapper with defineProperty.",
          why: "That restores what stack traces and curry read, but it does not change which this the original function receives.",
        },
      ],
      answer: "a",
    },
    {
      id: "fnadv-debounce-order",
      chapter: "scope-functions",
      level: "intermediate",
      skill: "sequence",
      section: "debounce-wait-until-the-burst-is-over",
      kind: "order",
      prompt:
        '<p>A trailing debounce with <code>wait = 100</code> is called with <code>"a"</code> at 0 ms and <code>"b"</code> at 40 ms, and then nothing else happens. Put the events in the order they occur.</p>',
      items: [
        { id: "start", text: 'The call with "a" saves its arguments and starts a timer due at 100 ms.' },
        { id: "clear", text: 'The call with "b" replaces the saved arguments and clears the timer due at 100 ms.' },
        { id: "restart", text: 'The call with "b" starts a new timer due at 140 ms.' },
        { id: "fire", text: "At 140 ms the timer fires." },
        { id: "run", text: 'fn runs once, with "b".' },
      ],
      why: 'Every call restarts the quiet window, so the timer from the first call is cleared before it can fire. Only the timer started by the last call survives, and the trailing run uses that last call\'s arguments; "a" never reaches fn.',
    },
    {
      id: "fnadv-block-function",
      chapter: "scope-functions",
      level: "intermediate",
      skill: "concept",
      section: "function-declarations-inside-blocks",
      kind: "single",
      prompt:
        "<p>A file contains <code>if (ready) { function start() { return 1; } }</code> and, after the <code>if</code>, a call <code>start()</code>. <code>ready</code> is <code>true</code>. Run as an ES module, the call fails. Run as a sloppy classic script, it returns 1. Why?</p>",
      choices: [
        {
          id: "a",
          text: "Strict code keeps start inside its block; sloppy code also copies it outside.",
          why: "In strict code a block's function declaration stays in the block, so the call outside throws a ReferenceError. Sloppy scripts keep a legacy rule that also creates a var-like start in the enclosing scope and copies the function there when the block runs.",
        },
        {
          id: "b",
          text: "Modules do not hoist function declarations at all.",
          why: "Function declarations hoist in modules too; inside the block, start can be called before its line. The difference is how far its name reaches.",
        },
        {
          id: "c",
          text: "In a module, start is created only after the whole file has finished running.",
          why: "The block runs before the call, and start is created when the block is entered. It exists, just not where the call looks for it.",
        },
        {
          id: "d",
          text: "A module runs the if block in a separate scope that is discarded before the call.",
          why: "Every block has its own scope in both modes. What differs is whether sloppy code's legacy rule also puts the name in the enclosing scope.",
        },
      ],
      answer: "a",
    },
  ],
};
