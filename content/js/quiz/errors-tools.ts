import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "errtools-which-value-was-undefined",
      chapter: "errors-tools",
      level: "beginner",
      skill: "diagnose",
      section: "reading-an-error-message",
      kind: "single",
      prompt:
        "<p>The line <code>const domain = user.profile.email.split(\"@\")[1];</code> throws <code>TypeError: Cannot read properties of undefined (reading 'email')</code>. Which value was <code>undefined</code>?</p>",
      choices: [
        {
          id: "a",
          text: "user",
          why: "If user were undefined, the failing read would be .profile, and the message would say (reading 'profile'). The message names the property that could not be read.",
        },
        {
          id: "b",
          text: "user.profile",
          why: "The message says the engine was reading 'email' from something undefined. The thing left of .email is user.profile, so that is the missing value.",
        },
        {
          id: "c",
          text: "user.profile.email",
          why: "An undefined email would make the next step fail instead: calling .split on undefined, reported as (reading 'split'). The failure here happened one dot earlier.",
        },
        {
          id: "d",
          text: "The array returned by split, because index 1 does not exist",
          why: "Reading a missing index gives undefined without throwing, and the line never got that far: it failed while reading 'email', before split was called.",
        },
      ],
      answer: "b",
    },
    {
      id: "errtools-bug-below-top-frame",
      chapter: "errors-tools",
      level: "beginner",
      skill: "diagnose",
      section: "reading-a-stack-trace",
      kind: "single",
      prompt:
        "<p>A table crashes with <code>TypeError: Cannot read properties of undefined (reading 'getTime')</code>, thrown <code>at formatDate (dates.js:4:15)</code>, which was called <code>at renderRow (table.js:12:20)</code>. Line 12 is <code>formatDate(row.createdAt)</code>, and the rows from the server have a <code>created_at</code> property. Where does the fix belong?</p>",
      choices: [
        {
          id: "a",
          text: "In formatDate, by returning an empty string whenever the date is missing",
          why: "That hides the symptom: every row would show a blank date and nobody would learn the data was read wrongly. formatDate did its job with the value it was given.",
        },
        {
          id: "b",
          text: "Around the whole table render, with a try/catch that skips rows that throw",
          why: "Catching here turns a bug into missing rows. Catch only where you can do something useful; this is a typo in your own code, which should be fixed, not caught.",
        },
        {
          id: "c",
          text: "In renderRow, which reads a property name the data does not have",
          why: "The throw site is where the bad value was used; the second frame is where it was made. row.createdAt is undefined because the server calls it created_at, so line 12 is the bug.",
        },
        {
          id: "d",
          text: "In dates.js line 4, because the top frame of a trace is always the bug",
          why: "The top frame is where the error was thrown, which is often not where the bad value came from. Reading one frame down is what finds the cause here.",
        },
      ],
      answer: "c",
    },
    {
      id: "errtools-finally-replaces",
      chapter: "errors-tools",
      level: "beginner",
      skill: "concept",
      section: "the-control-flow-rules-of-finally",
      kind: "single",
      prompt:
        '<p>What does <code>check()</code> return?</p><pre><code>function check() {\n  try {\n    throw new Error("bad input");\n  } catch (err) {\n    throw new Error("wrapped", { cause: err });\n  } finally {\n    return "done";\n  }\n}</code></pre>',
      choices: [
        {
          id: "a",
          text: 'It returns "done", and the wrapped error is silently lost',
          why: "The catch starts to throw, and that throw is held while finally runs. A return inside finally replaces any held ending, a throw included, so the error disappears.",
        },
        {
          id: "b",
          text: 'It throws the "wrapped" error, because a throw always beats a return',
          why: "There is no rule that a throw beats a return. A return or throw inside finally replaces the held ending, and here finally returns.",
        },
        {
          id: "c",
          text: 'It throws "bad input", because the catch block cannot throw again',
          why: "A catch block can throw, and often should, to add context. That throw would escape if finally did not return.",
        },
        {
          id: "d",
          text: "It returns undefined, because finally runs after the function has already ended",
          why: 'finally runs before the function ends, while the throw is held. Its return "done" is the value the caller receives.',
        },
      ],
      answer: "a",
    },
    {
      id: "errtools-why-error-objects",
      chapter: "errors-tools",
      level: "beginner",
      skill: "concept",
      section: "throw-raising-your-own-errors",
      kind: "single",
      prompt:
        '<p>A teammate writes <code>throw "price must be positive";</code> and says it works the same as <code>throw new Error("price must be positive")</code> because the catch still receives the text. What is actually lost?</p>',
      choices: [
        {
          id: "a",
          text: "Nothing important; only the console colour differs",
          why: "A thrown string has no stack, no name and no message property, so handlers that read err.message get undefined and nobody can see where it was thrown.",
        },
        {
          id: "b",
          text: "The catch block, which only runs for Error objects",
          why: "catch receives any thrown value, strings included. The problem is what that value carries, not whether it is caught.",
        },
        {
          id: "c",
          text: "The ability to use finally, which needs an Error object",
          why: "finally runs on every way out of try, whatever value was thrown. Strings do not affect it.",
        },
        {
          id: "d",
          text: "Its stack trace, name and message",
          why: "The stack is recorded when an Error object is created. A bare string records nothing, and err.message and instanceof checks stop working.",
        },
      ],
      answer: "d",
    },
    {
      id: "errtools-catch-or-let-fly",
      chapter: "errors-tools",
      level: "beginner",
      skill: "tradeoff",
      section: "when-to-catch-and-when-to-let-it-fly",
      kind: "single",
      prompt:
        "<p>A helper <code>loadOrders()</code> parses saved data and wraps its whole body in <code>try { ... } catch { return []; }</code>. Users report that their order list is sometimes empty, and nothing ever appears in the console. What is the best change?</p>",
      choices: [
        {
          id: "a",
          text: "Keep the catch but return null instead of an empty array, so callers can tell",
          why: "Callers still cannot tell a typo from corrupt data, and the error with its stack is still thrown away. The value changed; the swallowing did not.",
        },
        {
          id: "b",
          text: "Catch only the SyntaxError from parsing, and let other errors escape",
          why: "Corrupt saved data is a failure this code can handle with a fallback. A bug such as a TypeError is not, so it should reach the console or the page's top-level handler where it can be seen and fixed.",
        },
        {
          id: "c",
          text: 'Add console.log("error") inside the catch and keep returning []',
          why: "A log with no error details says that something failed but not what, and the program still carries on with empty data as if nothing happened.",
        },
        {
          id: "d",
          text: "Remove try/catch from the whole program so every error is visible",
          why: "Some failures are expected and recoverable, and the edges of the program should still catch to show the user a message. The fix is catching narrowly, not never.",
        },
      ],
      answer: "b",
    },
    {
      id: "errtools-conditional-breakpoint",
      chapter: "errors-tools",
      level: "beginner",
      skill: "tradeoff",
      section: "pausing-the-program-breakpoints-and-debugger",
      kind: "single",
      prompt:
        "<p>A loop over 5,000 orders gives one wrong total, for the order with id 4817. You want to see every variable at the moment that order is processed. What is the most direct way?</p>",
      choices: [
        {
          id: "a",
          text: "A plain breakpoint in the loop, then press Resume until order 4817 comes up",
          why: "That works in principle but means thousands of pauses before the interesting one. A breakpoint that only fires for that order skips them all.",
        },
        {
          id: "b",
          text: "console.log every variable on every pass, then search the output",
          why: "Thousands of lines to search, and only the values you thought to log. A paused program shows everything, including what you did not think to ask for.",
        },
        {
          id: "c",
          text: "A debugger statement at the top of the file",
          why: "It pauses once, before the loop has processed anything, and you would still have to step through every order to reach the bad one.",
        },
        {
          id: "d",
          text: "A conditional breakpoint in the loop with the condition order.id === 4817",
          why: "It pauses only when the condition is true, so you land on the bad pass with Scope, Call Stack and Watch showing the state at that exact moment.",
        },
      ],
      answer: "d",
    },
    {
      id: "errtools-debugging-steps",
      chapter: "errors-tools",
      level: "beginner",
      skill: "sequence",
      section: "a-repeatable-debugging-method",
      kind: "order",
      prompt:
        "<p>The cart total sometimes shows <code>NaN</code>. Put these debugging actions in the order the chapter's method uses them.</p>",
      items: [
        { id: "repro", text: "Find a small cart that shows NaN every single time" },
        { id: "narrow", text: "Log each line total to find the first item whose value goes wrong" },
        { id: "hypo", text: "State a guess: that item has no qty, so price times qty is NaN" },
        { id: "check", text: "Look at that item's qty to confirm or reject the guess, then fix and rerun" },
      ],
      why: "Reproduce first, or you cannot confirm any fix. Narrow next, to the first wrong value, so the guess is about the right place. Only then form a hypothesis one observation can disprove, and check it before changing code.",
    },
  ],
};
