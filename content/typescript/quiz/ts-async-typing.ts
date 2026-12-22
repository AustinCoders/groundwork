import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsasync-async-return-type",
      chapter: "ts-async-typing",
      level: "intermediate",
      skill: "concept",
      section: "what-a-promise-t-type-promises",
      kind: "single",
      prompt:
        '<p>A helper is written as <code>async function getName() { return Promise.resolve("ana"); }</code> with no annotation. What return type does the compiler infer, and why?</p>',
      choices: [
        {
          id: "a",
          text: "Promise&lt;Promise&lt;string&gt;&gt;, because async wraps whatever the body returns.",
          why: "Async does wrap the result, but a promise never fulfils with another promise at run time: the outer one adopts the inner one's value. The type follows the run time and flattens.",
        },
        {
          id: "b",
          text: "string, because the compiler awaits the returned promise for you.",
          why: "An async function always returns a promise, so its return type is always a Promise type. Only an await at the call site gives you the string.",
        },
        {
          id: "c",
          text: "Promise&lt;string&gt;, because returning a promise from an async function is flattened.",
          why: "The returned promise is adopted, not nested, so the function fulfils with the string. The inferred type is a promise of the awaited return value: Promise&lt;string&gt;.",
        },
        {
          id: "d",
          text: "Promise&lt;unknown&gt;, because Promise.resolve gives the compiler no information about the value it holds.",
          why: 'Promise.resolve("ana") is typed Promise&lt;string&gt; from its argument. Promise&lt;unknown&gt; is what new Promise gives when no type argument is written.',
        },
      ],
      answer: "c",
    },
    {
      id: "tsasync-all-tuple-lost",
      chapter: "ts-async-typing",
      level: "intermediate",
      skill: "diagnose",
      section: "promise-all-and-friends-tuples-in-tuples-out",
      kind: "single",
      prompt:
        "<p>A refactor moves the promises into a variable: <code>const jobs = [getUser(id), getPosts(id)];</code> then <code>const [user, posts] = await Promise.all(jobs);</code>. Before the change <code>user</code> was a <code>User</code>; now <code>user.name</code> fails with an error saying it does not exist on <code>Post[]</code>. What happened?</p>",
      choices: [
        {
          id: "a",
          text: "jobs was inferred as an array of a union, so Promise.all returns an array of User | Post[] and the positions are lost.",
          why: "Only an array literal passed straight to Promise.all is inferred as a tuple. The variable got an ordinary array type, and every element became the union. Add as const or pass the literal directly.",
        },
        {
          id: "b",
          text: "Promise.all runs the promises in a different order when they come from a variable.",
          why: "Promise.all keeps input order in its result whatever the source. The change is in the types only; the values at run time are the same as before.",
        },
        {
          id: "c",
          text: "The destructuring needs an explicit type argument on the call to keep the positions, as in Promise.all&lt;[User, Post[]]&gt;(jobs).",
          why: "That would be rejected: jobs is already an array of a union, which does not fit a two-position tuple. The fix belongs where jobs is declared.",
        },
        {
          id: "d",
          text: "Awaited stops unwrapping when the promises are stored in a variable first.",
          why: "Awaited unwraps each element type wherever it comes from. The problem is earlier: the element type is already a union before Awaited is applied.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsasync-catch-callback-any",
      chapter: "ts-async-typing",
      level: "intermediate",
      skill: "diagnose",
      section: "errors-arrive-as-unknown",
      kind: "single",
      prompt:
        "<p>A project has <code>strict</code> on. In a <code>try</code>/<code>catch</code>, <code>err.message</code> is a compile error. Yet <code>save().catch((err) =&gt; log(err.message))</code> compiles, and crashes in production when a library rejects with a string. Why does one compile and not the other?</p>",
      choices: [
        {
          id: "a",
          text: "strict only covers code inside async functions, and the .catch callback is a plain arrow function.",
          why: "Strict options apply to the whole program. The difference is in how each place gets its type, not in what kind of function it is.",
        },
        {
          id: "b",
          text: "The .catch callback is contextually typed by the library, which declares reason as any; the flag only changes catch clauses.",
          why: "useUnknownInCatchVariables types catch clause variables as unknown. Promise handlers take their parameter type from the lib declaration, reason: any. Annotate (err: unknown) or enable the lint rule that requires it.",
        },
        {
          id: "c",
          text: "Rejections are always Error objects under strict, so err.message is safe in that callback, and the crash must come from elsewhere.",
          why: "A promise can be rejected with any value, including a string. The crash is exactly the case the any type hides.",
        },
        {
          id: "d",
          text: "TypeScript infers the reason type from what save() throws, and save() throws an Error.",
          why: "TypeScript has no way to record what a function throws, and Promise&lt;T&gt; has no error type parameter. Nothing about the reason is inferred.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsasync-result-or-throw",
      chapter: "ts-async-typing",
      level: "intermediate",
      skill: "tradeoff",
      section: "result-types-instead-of-throwing",
      kind: "multi",
      prompt:
        "<p>A team's rule: return a <code>Result</code> for failures the caller is expected to handle, throw for the rest. A <code>loadInvoice(id)</code> function can fail in the ways below. Which should it <b>return</b> as Result values?</p>",
      choices: [
        {
          id: "a",
          text: "No invoice exists with that id.",
          why: "A missing record is a normal outcome. The page shows a not-found message instead of an error screen, so the caller needs it as a value.",
        },
        {
          id: "b",
          text: "The user is not allowed to see this invoice.",
          why: "Permission denied is expected and handled differently, by sending the user to sign in or showing a notice. Putting it in the error union makes every caller decide.",
        },
        {
          id: "c",
          text: "A TypeError because the code reads a field of undefined.",
          why: "That is a bug. No caller can handle it sensibly, so it should throw and reach the top-level handler, where it is logged and then fixed.",
        },
        {
          id: "d",
          text: "The network is offline, with a suggested time to retry.",
          why: "Offline is part of normal operation for a client, and carrying retryInMs in a typed error lets the caller schedule the retry.",
        },
        {
          id: "e",
          text: "The database driver reports that its connection pool was configured with a negative size.",
          why: "A broken configuration is an invariant failure nobody near the call can repair. Throw it, so it fails loudly at startup or in the top-level handler.",
        },
      ],
      answers: ["a", "b", "d"],
    },
    {
      id: "tsasync-then-chain-steps",
      chapter: "ts-async-typing",
      level: "intermediate",
      skill: "sequence",
      section: "await-awaited-and-promises-inside-promises",
      kind: "order",
      prompt:
        "<p>Given <code>fetchUser(id): Promise&lt;User&gt;</code> and <code>fetchScore(name): Promise&lt;number&gt;</code>, the compiler types <code>fetchUser(1).then((u) =&gt; fetchScore(u.name)).catch(() =&gt; null)</code>. Put its steps in order, first to last.</p>",
      items: [
        { id: "receiver", text: "Read Promise&lt;User&gt; from fetchUser's declared return type" },
        { id: "param", text: "Give the callback parameter u the type User, from the receiver's T" },
        {
          id: "flatten",
          text: "Match the callback's Promise&lt;number&gt; against R1 | PromiseLike&lt;R1&gt;, so R1 = number",
        },
        { id: "then", text: "Type the then call as Promise&lt;number&gt;" },
        { id: "catch", text: "Add the catch handler's null to T, giving Promise&lt;number | null&gt;" },
      ],
      why: "Types flow left to right: the receiver's T types the callback's parameter, the callback's return type fixes R1 (matching PromiseLike is what flattens the inner promise), and only then can catch combine the chain's T with its own handler's result.",
    },
    {
      id: "tsasync-foreach-async",
      chapter: "ts-async-typing",
      level: "intermediate",
      skill: "diagnose",
      section: "floating-promises-and-the-lint-rules-that-catch-them",
      kind: "single",
      prompt:
        '<p>This compiles with no errors: <code>ids.forEach(async (id) =&gt; { await saveUser(id); }); toast("All saved");</code>. Users see the toast, then some saves fail silently. What is the cause, and what catches it before review?</p>',
      choices: [
        {
          id: "a",
          text: "forEach runs async callbacks one after another, so the toast must be moved into the last callback.",
          why: "forEach does not wait for anything: it calls each callback and ignores the returned promise. Moving the toast would still show it before the saves finish.",
        },
        {
          id: "b",
          text: "saveUser should be annotated Promise&lt;void&gt;, and then the compiler would report the missing await.",
          why: "The compiler does not report unawaited promises, whatever their annotation. Only a promise used as a condition gets a compile error.",
        },
        {
          id: "c",
          text: "The promises float: the void callback type accepts a promise and drops it. no-misused-promises reports it; use for...of with await.",
          why: "A void return in a callback type means the result is ignored, and a promise is just a result. The type-aware lint rule flags async functions passed where void is expected.",
        },
        {
          id: "d",
          text: "The failures are swallowed because useUnknownInCatchVariables is off in this project.",
          why: "That flag changes the type of catch clause variables. Here no code catches anything: nobody holds the promises, so their rejections are unhandled.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsasync-timeout-shape",
      chapter: "ts-async-typing",
      level: "intermediate",
      skill: "tradeoff",
      section: "generic-retry-and-timeout-helpers",
      kind: "single",
      prompt:
        "<p>Two signatures for a timeout helper are proposed: <code>withTimeout&lt;T&gt;(promise: Promise&lt;T&gt;, ms: number): Promise&lt;T&gt;</code> and <code>withTimeout&lt;T&gt;(work: (signal: AbortSignal) =&gt; Promise&lt;T&gt;, ms: number): Promise&lt;T&gt;</code>. What does the second one gain?</p>",
      choices: [
        {
          id: "a",
          text: "A better result type: the first one loses T when it races the timer, so it can only return Promise&lt;unknown&gt;.",
          why: "Both carry T through. Racing Promise&lt;T&gt; against a Promise&lt;never&gt; timeout still gives Promise&lt;T&gt;, since T | never is T.",
        },
        {
          id: "b",
          text: "It can stop the work: on timeout it aborts the signal, while the first can only stop waiting.",
          why: "A finished promise cannot be cancelled. Handing the work a signal lets the fetch or loop inside it end, which frees sockets and stops wasted effort.",
        },
        {
          id: "c",
          text: "Nothing at run time; it only reads better at the call site.",
          why: "The difference is behavioural. With a promise, the losing work keeps running after the timeout fires; with a signal, it can be told to stop.",
        },
        {
          id: "d",
          text: "It lets the helper catch synchronous throws, which is its main purpose.",
          why: "Taking a function does move the call inside the helper, which is a bonus. The reason to pass a signal is cancellation, which the other shape cannot offer at all.",
        },
      ],
      answer: "b",
    },
  ],
};
