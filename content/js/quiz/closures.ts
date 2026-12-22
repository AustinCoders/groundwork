import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "closure-why-it-survives",
      chapter: "closures",
      level: "beginner",
      skill: "concept",
      section: "why-the-variable-survives",
      kind: "single",
      prompt:
        "<p><code>makeCounter()</code> declares <code>let count = 0</code> and returns <code>() =&gt; ++count</code>. The result is stored in <code>next</code>, and <code>makeCounter</code> has returned. Why can <code>next()</code> still increment <code>count</code>?</p>",
      choices: [
        {
          id: "a",
          text: "The arrow copied count into itself when it was created, and increments its copy.",
          why: "Nothing is copied. Two functions born in the same call see each other's writes, which a private copy could never allow.",
        },
        {
          id: "b",
          text: "makeCounter's stack frame is kept on the stack until next is garbage collected.",
          why: "The frame pops on return like any other. What survives is the environment, a separate object the frame no longer owns.",
        },
        {
          id: "c",
          text: "Its [[Environment]] link keeps the call's environment reachable, so it is not freed.",
          why: "Right. next reaches the function, the function reaches the environment, and the garbage collector only frees what nothing can reach.",
        },
        {
          id: "d",
          text: "count is moved to the global scope when makeCounter returns, because a function still uses it.",
          why: "count never becomes global: no other code can name it, and a second makeCounter() call gets its own separate count.",
        },
      ],
      answer: "c",
    },
    {
      id: "closure-binding-not-value",
      chapter: "closures",
      level: "beginner",
      skill: "concept",
      section: "what-is-captured-bindings-not-values",
      kind: "single",
      prompt:
        "<p><code>function make() { let n = 0; return { inc: () =&gt; ++n, get: () =&gt; n }; }</code>. The code runs <code>const p = make(); const q = make(); p.inc(); q.inc(); q.inc(); q.inc(); const g = p.get;</code>. What do <code>g()</code> and <code>q.get()</code> return?</p>",
      choices: [
        {
          id: "a",
          text: "1 and 3",
          why: "Right. p's two methods were born in one call and share its n, which reached 1. q's methods have their own n at 3. g still reads p's n because its data comes through its environment, not through this.",
        },
        {
          id: "b",
          text: "4 and 4",
          why: "That would need one n shared by every call. Each call to make builds a new environment with its own n.",
        },
        {
          id: "c",
          text: "0 and 0",
          why: "That is the snapshot model, where get remembers the value n had when get was created. Closures read the binding when they run.",
        },
        {
          id: "d",
          text: "g() throws, because it was pulled off its object",
          why: "get never uses this, so detaching it changes nothing. A closure's data travels with the function itself.",
        },
      ],
      answer: "a",
    },
    {
      id: "closure-private-leak",
      chapter: "closures",
      level: "beginner",
      skill: "diagnose",
      section: "private-state-and-the-module-pattern",
      kind: "single",
      prompt:
        "<p>A playlist module keeps <code>const songs = []</code> in a closure and exposes <code>add(song)</code> and <code>list()</code>, where <code>list</code> returns <code>songs</code>. A component calls <code>list().sort()</code> to show the songs alphabetically, and from then on the playlist plays in alphabetical order. What went wrong?</p>",
      choices: [
        {
          id: "a",
          text: "sort() reached into the closure through the function's [[Environment]] link.",
          why: "Outside code cannot follow a function's environment link. The component reached the array because list handed it over.",
        },
        {
          id: "b",
          text: "list() handed out the private array itself, and sort() sorted it in place.",
          why: "Right. Privacy protects the binding, not the object it holds. Returning songs.slice() gives the caller a copy to sort.",
        },
        {
          id: "c",
          text: "songs should have been declared with let, so that each call to list() gets a fresh array.",
          why: "let or const only decides whether the binding can be reassigned. Either way there is one array, and it was handed out.",
        },
        {
          id: "d",
          text: "The module ran twice, and the second copy of songs replaced the first.",
          why: "A module's top level runs once and every importer shares it. The array was changed in place, not replaced.",
        },
      ],
      answer: "b",
    },
    {
      id: "closure-factory-vs-class",
      chapter: "closures",
      level: "beginner",
      skill: "tradeoff",
      section: "factories-functions-that-build-functions",
      kind: "single",
      prompt:
        "<p>A particle simulation creates 200,000 particle objects per run, each with the same 6 methods. One version uses a factory that returns an object literal of arrow functions closing over the particle's state; the other uses a class. Which statement about the trade-off is right?</p>",
      choices: [
        {
          id: "a",
          text: "About 1,200,000 function objects against 6, so the class saves memory and GC work.",
          why: "Right: the factory makes 6 per particle, the class 6 in all. Each factory call evaluates its 6 function expressions again, while class methods live once on the prototype and every instance shares them.",
        },
        {
          id: "b",
          text: "Both create 6 function objects, because the engine shares compiled code between closures.",
          why: "The compiled code is shared, but each evaluation still creates a separate function object with its own environment link.",
        },
        {
          id: "c",
          text: "The factory is lighter, because closures avoid storing state on this.",
          why: "The state has to live somewhere either way. The factory pays for it in contexts plus one function object per method per particle.",
        },
        {
          id: "d",
          text: "The class version cannot keep any state private, so the factory is the only safe choice.",
          why: "Classes have #private fields, which are as private as a closure variable. Privacy does not force the factory here.",
        },
      ],
      answer: "a",
    },
    {
      id: "closure-stale-interval",
      chapter: "closures",
      level: "beginner",
      skill: "diagnose",
      section: "stale-closures",
      kind: "multi",
      prompt:
        "<p>A UI library calls <code>render()</code> on every state change. Each render does <code>const count = store.get()</code>. On the first render only, the code starts <code>setInterval(() =&gt; store.set(count + 1), 1000)</code>, and the count gets stuck at 1. Which changes fix it? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "Inside the interval, read the live value: <code>store.set(store.get() + 1)</code>",
          why: "This works. The callback now asks the store for the current value each time, instead of reading the first render's frozen const.",
        },
        {
          id: "b",
          text: "Pass an updater: <code>store.set((c) =&gt; c + 1)</code>, with the store calling it with the current value",
          why: "This works. The store supplies the current value as an argument, so the callback never needs to capture it.",
        },
        {
          id: "c",
          text: "Clear the interval and start a new one on every render, so the running callback is always the newest one",
          why: "This works. A callback born in the latest render links to the latest count. It is what dependency lists automate.",
        },
        {
          id: "d",
          text: "Declare it as <code>let count</code> instead of <code>const count</code>",
          why: "This does not help. It is still one fresh binding per render, and the interval still links to the first render's, which nothing writes again.",
        },
        {
          id: "e",
          text: "Wrap the callback in another arrow: <code>setInterval(() =&gt; (() =&gt; store.set(count + 1))(), 1000)</code>",
          why: "This does not help. Both arrows are born in the first render, so both read its count of 0.",
        },
      ],
      answers: ["a", "b", "c"],
    },
    {
      id: "closure-shared-context",
      chapter: "closures",
      level: "beginner",
      skill: "diagnose",
      section: "memory-what-a-closure-keeps-alive",
      kind: "single",
      prompt:
        "<p>Inside <code>setup()</code>, a local <code>big</code> holds a 50 MB array and is used by an arrow called <code>report</code>, which is called once and dropped. <code>setup</code> returns a second arrow that only reads a local number, <code>small</code>. A heap snapshot in Chrome shows <code>big</code> still retained by the returned arrow. Why?</p>",
      choices: [
        {
          id: "a",
          text: "The snapshot is wrong: V8 keeps only the variables a closure itself mentions.",
          why: "V8 keeps the variables that any inner function of the scope mentions, in one context. The snapshot is telling the truth.",
        },
        {
          id: "b",
          text: "report is still running in the background, so its variables cannot be freed.",
          why: "report ran once and returned. It is not running, and nothing references it any more.",
        },
        {
          id: "c",
          text: "Closures from one call of setup share one context, and report put big in it.",
          why: "Right. The returned arrow keeps that whole context alive. The fix is to set big = null when done, or move the code that uses big into its own function so it gets its own scope.",
        },
        {
          id: "d",
          text: "Every closure keeps every variable of every enclosing scope, so all of setup's locals are always kept.",
          why: "That is the literal specification model, but engines such as V8 keep only variables some inner function mentions. A local no closure uses is freed on return.",
        },
      ],
      answer: "c",
    },
    {
      id: "closure-memo-runs",
      chapter: "closures",
      level: "beginner",
      skill: "estimate",
      section: "memoization-and-once",
      kind: "single",
      prompt:
        "<p>The chapter's <code>memoize</code> (a <code>Map</code> keyed by <code>JSON.stringify(args)</code>) wraps a pure function. Over a page's lifetime it is called 1,000,000 times with 50 distinct numbers, and the memoized function is kept in a module variable the whole time. Roughly how many times does the original function run, and how many cache entries exist at the end?</p>",
      choices: [
        {
          id: "a",
          text: "1,000,000 runs and 50 entries",
          why: "The cache is checked before calling the original, so a repeated input never reaches it. Only the first call per distinct key runs it.",
        },
        {
          id: "b",
          text: "50 runs and 50 entries, kept until the memoized function itself becomes unreachable",
          why: "Right. One run and one entry per distinct key. The cache is a closure variable, so it lives exactly as long as the function that holds it.",
        },
        {
          id: "c",
          text: "50 runs and 1,000,000 entries",
          why: "An entry is only added on a miss. Hits return the cached result without touching the Map.",
        },
        {
          id: "d",
          text: "50 runs and 0 entries, because the garbage collector clears an unused Map between calls",
          why: "The Map is reachable through the memoized function's environment, so it is never collected while that function is.",
        },
      ],
      answer: "b",
    },
    {
      id: "closure-debounce-order",
      chapter: "closures",
      level: "beginner",
      skill: "sequence",
      section: "interview-questions",
      kind: "order",
      prompt:
        '<p>With the chapter\'s <code>debounce(fn, 100)</code>, the code calls <code>save("a")</code> at 0 ms and <code>save("b")</code> at 30 ms, then nothing more. Put what happens in order.</p>',
      items: [
        { id: "first-timer", text: 'A timer for fn("a") is started and its ID stored in the closure\'s timer' },
        { id: "clear", text: 'The second call clears that timer, so fn("a") will never run' },
        { id: "second-timer", text: 'A new timer for fn("b") is started and stored in the same timer binding' },
        { id: "quiet", text: "100 ms pass with no further calls" },
        { id: "run", text: 'fn runs once, with "b"' },
      ],
      why: "Both calls share one timer binding because they run the same closure. Each call cancels whatever timer is pending and starts its own, so only the last call of a burst survives, and it runs once the calls have been quiet for the full wait, at about 130 ms.",
    },
  ],
};
