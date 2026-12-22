import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "fnbasic-var-expression-early",
      chapter: "functions-basics",
      level: "beginner",
      skill: "diagnose",
      section: "what-actually-differs-between-them",
      kind: "single",
      prompt:
        "<p>A script's first line is <code>render(data);</code>, and near the bottom it defines <code>var render = function (d) { ... };</code>. Running it throws <code>TypeError: render is not a function</code>. Why that error, and not a <code>ReferenceError</code>?</p>",
      choices: [
        {
          id: "a",
          text: "render exists early but holds undefined, and calling undefined is a TypeError.",
          why: "A var name exists from the start of its scope and holds undefined until its line runs. The function value only arrives at that line, so line 1 calls undefined.",
        },
        {
          id: "b",
          text: "Function expressions are hoisted whole, but their parameters are not, so d is missing.",
          why: "Only declarations are hoisted whole. A missing argument would just leave d undefined; it would never make render itself uncallable.",
        },
        {
          id: "c",
          text: "render is in its temporal dead zone until its line runs.",
          why: "The temporal dead zone applies to let, const and class. Reading one there throws a ReferenceError, which is not what happened.",
        },
        {
          id: "d",
          text: "The engine skips function expressions during setup, so render does not exist at all yet.",
          why: "If no binding existed, reading render would throw a ReferenceError. The TypeError shows the name exists and holds a value that is not callable.",
        },
      ],
      answer: "a",
    },
    {
      id: "fnbasic-default-skips-null",
      chapter: "functions-basics",
      level: "beginner",
      skill: "diagnose",
      section: "default-parameters",
      kind: "single",
      prompt:
        '<p><code>function pad(text, width = 10) { return text.padStart(width); }</code> is called as <code>pad("x", config.width)</code>. When the config file has <code>"width": null</code>, the result is just <code>"x"</code> with no padding. What happened?</p>',
      choices: [
        {
          id: "a",
          text: "The default ran, but padStart ignores widths of 10 or less.",
          why: "padStart(10) on a one-character string pads it to ten characters. The default did not run here, so 10 was never used.",
        },
        {
          id: "b",
          text: "Defaults only apply when the call has fewer arguments than parameters.",
          why: "Passing undefined explicitly also triggers a default. The count of arguments is not the test; the value undefined is.",
        },
        {
          id: "c",
          text: "Only undefined triggers a default, so width stayed null, and padStart treats null as 0.",
          why: "null is a real value and is kept. To treat both null and undefined as missing, write width ?? 10 inside the body.",
        },
        {
          id: "d",
          text: "Default parameters are evaluated once, when pad was defined, and config was not loaded yet.",
          why: "A default is evaluated at each call that needs it, never once at definition time. That is the Python rule, not the JavaScript one.",
        },
      ],
      answer: "c",
    },
    {
      id: "fnbasic-arrow-arguments",
      chapter: "functions-basics",
      level: "beginner",
      skill: "concept",
      section: "rest-parameters-and-the-arguments-object",
      kind: "single",
      prompt:
        '<p><code>function outer() { const inner = () =&gt; arguments.length; return inner(1, 2, 3); }</code> is called as <code>outer("a")</code>. What does it return?</p>',
      choices: [
        {
          id: "a",
          text: "3, because inner was called with three arguments.",
          why: "That would be true of an ordinary function. An arrow has no arguments object of its own, so the name is looked up outside it.",
        },
        {
          id: "b",
          text: "1, the count of arguments passed to outer.",
          why: "The arrow borrows arguments from the surrounding function, exactly as it would read an outer variable. outer received one argument.",
        },
        {
          id: "c",
          text: "A ReferenceError, because arguments does not exist inside an arrow function.",
          why: "Inside a non-arrow function the name does resolve: to the enclosing function's arguments. Only outside every ordinary function, such as at the top level of a module, would it be missing.",
        },
        {
          id: "d",
          text: "0, because an arrow's arguments object is always empty.",
          why: "An arrow has no arguments object at all, empty or not. To see its own arguments, give it a rest parameter: (...rest) => rest.length.",
        },
      ],
      answer: "b",
    },
    {
      id: "fnbasic-which-are-pure",
      chapter: "functions-basics",
      level: "beginner",
      skill: "concept",
      section: "pure-functions-and-side-effects",
      kind: "multi",
      prompt:
        "<p>Which of these functions are pure, meaning the same arguments always give the same result and calling them changes nothing outside? Choose every one that is.</p>",
      choices: [
        {
          id: "a",
          text: "<code>(price, qty) =&gt; price * qty</code>",
          why: "Pure: it reads only its arguments and changes nothing. The same price and quantity always give the same total.",
        },
        {
          id: "b",
          text: "<code>(list) =&gt; { list.sort(); return list; }</code>",
          why: "Not pure: sort reorders the array in place, and that array is shared with the caller, so the caller's list changes.",
        },
        {
          id: "c",
          text: '<code>(name) =&gt; "Hi, " + name.trim()</code>',
          why: "Pure: trim returns a new string and strings cannot be changed, so the caller's value is untouched and the result depends only on name.",
        },
        {
          id: "d",
          text: '<code>(id) =&gt; id + "-" + Date.now()</code>',
          why: "Not pure: it reads the clock, so two calls with the same id return different results.",
        },
        {
          id: "e",
          text: "<code>(a, b) =&gt; Math.max(a, b)</code>",
          why: "Pure: Math.max depends only on its arguments and has no effects, so wrapping it keeps the function pure.",
        },
      ],
      answers: ["a", "c", "e"],
    },
    {
      id: "fnbasic-recursion-depth",
      chapter: "functions-basics",
      level: "beginner",
      skill: "estimate",
      section: "recursion-a-function-that-calls-itself",
      kind: "single",
      prompt:
        "<p><code>function sumTo(n) { return n === 0 ? 0 : n + sumTo(n - 1); }</code> runs in an engine where a small function can nest about 10,000 frames deep. Roughly how many frames does <code>sumTo(50000)</code> need at its deepest point, and what happens?</p>",
      choices: [
        {
          id: "a",
          text: "About 16 frames, because the engine reuses frames once the stack is deep.",
          why: "Engines do not recycle frames that are still waiting. Every call here is still waiting to add n to the inner result, so each needs its own frame.",
        },
        {
          id: "b",
          text: "One frame, because each call returns before the next one starts.",
          why: "Each call is still waiting to add n to the inner result, so it cannot return until the inner call does. The frames pile up.",
        },
        {
          id: "c",
          text: "About 50,000 frames, which fits because the stack grows as needed.",
          why: "The count of frames is right, but the stack is a fixed block of memory reserved when the thread starts. It does not grow on demand.",
        },
        {
          id: "d",
          text: "About 50,001 frames, so it throws a RangeError.",
          why: "Every call from 50,000 down to 0 is alive at once, each waiting on the next. That is five times the limit, so the engine throws Maximum call stack size exceeded.",
        },
      ],
      answer: "d",
    },
    {
      id: "fnbasic-callback-radix",
      chapter: "functions-basics",
      level: "beginner",
      skill: "diagnose",
      section: "functions-as-values",
      kind: "single",
      prompt:
        '<p>A teammate converts strings with <code>["10", "10", "10"].map(parseInt)</code> and gets <code>[10, NaN, 2]</code>. Where does the 2 at the end come from?</p>',
      choices: [
        {
          id: "a",
          text: 'map passes the index 2 as parseInt\'s radix, and "10" in base 2 is 2.',
          why: 'map calls the callback with the item, the index and the array. parseInt takes the index as its radix, so the third call is parseInt("10", 2), which is binary 10.',
        },
        {
          id: "b",
          text: "parseInt keeps a running count between calls, and this is the third successful call.",
          why: "parseInt keeps no state between calls. The difference between the three results comes entirely from the extra argument map passes.",
        },
        {
          id: "c",
          text: "map passes the array's length minus one as the second argument of every call.",
          why: "The second argument is each item's own index, 0, 1 and 2, not a fixed value. The middle call got radix 1, which is why it is NaN.",
        },
        {
          id: "d",
          text: "parseInt stops early on the third call because of a floating-point rounding bug.",
          why: 'There is no rounding involved. Reading "10" as a binary number gives exactly 2, which is the correct answer to the call that was actually made.',
        },
      ],
      answer: "a",
    },
    {
      id: "fnbasic-helpers-below",
      chapter: "functions-basics",
      level: "beginner",
      skill: "tradeoff",
      section: "what-actually-differs-between-them",
      kind: "single",
      prompt:
        "<p>You want a module to read top-down: the main logic first, calling helpers such as <code>formatRow</code> and <code>totalOf</code> that are written lower in the file. Which way of writing the helpers makes that work?</p>",
      choices: [
        {
          id: "a",
          text: "const arrow functions, because arrows are hoisted along with their scope.",
          why: "A const is in its temporal dead zone until its line runs, so calling an arrow helper from code above it throws a ReferenceError.",
        },
        {
          id: "b",
          text: "Function expressions stored in var, because var names exist from the start of the scope.",
          why: "The name exists early, but it holds undefined until the assignment runs, so the call throws a TypeError instead.",
        },
        {
          id: "c",
          text: "Function declarations, which exist whole before any line runs.",
          why: "Declarations are created with their bodies during the setup pass, so a call above the definition works, and the file can read top-down.",
        },
        {
          id: "d",
          text: "Any form works, because a module is read twice and every function is ready by the second pass.",
          why: "The setup pass creates names, but only declarations receive their function then. Expressions are assigned when their line runs, whatever the file type.",
        },
      ],
      answer: "c",
    },
    {
      id: "fnbasic-recursion-order",
      chapter: "functions-basics",
      level: "beginner",
      skill: "sequence",
      section: "recursion-a-function-that-calls-itself",
      kind: "order",
      prompt:
        "<p>With <code>function sumTo(n) { if (n === 0) return 0; return n + sumTo(n - 1); }</code>, the program calls <code>sumTo(2)</code>. Put these events in the order they happen.</p>",
      items: [
        { id: "push2", text: "A frame for sumTo(2) is pushed, with n = 2" },
        { id: "push1", text: "sumTo(2) waits on 2 + ?, and a frame for sumTo(1) is pushed" },
        { id: "push0", text: "sumTo(1) waits on 1 + ?, and a frame for sumTo(0) is pushed" },
        { id: "ret0", text: "sumTo(0) hits the base case, returns 0 and is popped" },
        { id: "ret1", text: "sumTo(1) finishes 1 + 0, returns 1 and is popped" },
        { id: "ret2", text: "sumTo(2) finishes 2 + 1 and returns 3" },
      ],
      why: "Every call pushes a frame before the one below can finish, so the stack grows until the base case. Only then does it unwind, each frame completing its own addition with the value returned from the frame above it.",
    },
  ],
};
