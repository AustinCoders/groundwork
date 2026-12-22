import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "this-call-site-decides",
      chapter: "this-keyword",
      level: "beginner",
      skill: "concept",
      section: "this-is-an-extra-parameter-you-never-declared",
      kind: "single",
      prompt:
        "<p>One function <code>report()</code> is written once and stored on two objects, <code>a</code> and <code>b</code>. Calling <code>a.report()</code> and then <code>b.report()</code> reads two different objects through <code>this</code>. What decides which object <code>this</code> is?</p>",
      choices: [
        {
          id: "a",
          text: "The object the function was first assigned to when the code was written.",
          why: "Where a function is written or first stored does not matter for an ordinary function. The same function gives a different this on every call that is shaped differently.",
        },
        {
          id: "b",
          text: "The shape of each call: the object left of the dot when report runs.",
          why: "this is an extra argument the call passes. a.report() passes a, b.report() passes b, which is why one shared function can serve both objects.",
        },
        {
          id: "c",
          text: "The scope that surrounds the function, the same way variables are found.",
          why: "That is how arrow functions get this. An ordinary function has its own this, set per call, so the surrounding scope plays no part.",
        },
        {
          id: "d",
          text: "Whichever object most recently had a property assigned through this.",
          why: "Nothing in JavaScript tracks the last object touched. this is fixed fresh at every call by how that call is written.",
        },
      ],
      answer: "b",
    },
    {
      id: "this-new-beats-bind",
      chapter: "this-keyword",
      level: "beginner",
      skill: "concept",
      section: "the-four-rules-ranked",
      kind: "single",
      prompt:
        '<p>Given <code>function Tag() { this.id = "fresh"; }</code>, <code>const a = { id: "a" }</code> and <code>const Bound = Tag.bind(a)</code>, what does <code>new Bound()</code> do?</p>',
      choices: [
        {
          id: "a",
          text: 'Sets a.id to "fresh" and returns a, because a bound this can never change.',
          why: "bind fixes this for ordinary calls only. new outranks it, because construction has to point this at a brand-new object.",
        },
        {
          id: "b",
          text: "Throws a TypeError, because a bound function cannot be used as a constructor.",
          why: "Bound functions can be constructed when the original function can. Only arrow functions and methods throw when used with new.",
        },
        {
          id: "c",
          text: 'Builds a new object with id "fresh" and leaves a exactly as it was.',
          why: "new wins over bind: the engine ignores the bound this, keeps any preset arguments, and runs Tag on a fresh object.",
        },
        {
          id: "d",
          text: "Returns a new object whose prototype is a, with id copied across from a.",
          why: "The new object's prototype comes from Tag.prototype, not from the bound value, and nothing is copied from a.",
        },
      ],
      answer: "c",
    },
    {
      id: "this-comma-operator",
      chapter: "this-keyword",
      level: "beginner",
      skill: "diagnose",
      section: "what-the-dot-really-does",
      kind: "single",
      prompt:
        "<p>Compiled output contains <code>(0, api.load)()</code> where the source said <code>api.load()</code>. Inside <code>load</code>, <code>this</code> is now <code>undefined</code> and <code>this.baseUrl</code> throws. Why did wrapping the property in <code>(0, ...)</code> change <code>this</code>?</p>",
      choices: [
        {
          id: "a",
          text: "The comma operator produces a plain value, so the reference to api is lost.",
          why: "api.load evaluates to a reference: api plus the key. The comma operator hands back only the function, so the call has no object left of a dot.",
        },
        {
          id: "b",
          text: "Any parentheses around a property access drop the object part of the call.",
          why: "Grouping parentheses keep the reference: (api.load)() still has api as this. It is the comma, an operator that computes a value, that drops it.",
        },
        {
          id: "c",
          text: "The number 0 becomes this, and reading baseUrl from a number gives undefined.",
          why: "The 0 is just the comma's discarded left side. It is never passed as this; the call gets undefined because no object is left of a dot.",
        },
        {
          id: "d",
          text: "Compiled code always runs in sloppy mode, which sets this to undefined there.",
          why: "Sloppy mode would give the global object, not undefined. undefined here comes from strict code combined with a call that has no receiver.",
        },
      ],
      answer: "a",
    },
    {
      id: "this-prototype-receiver",
      chapter: "this-keyword",
      level: "beginner",
      skill: "concept",
      section: "methods-found-on-a-prototype",
      kind: "single",
      prompt:
        '<p><code>const greeter = { hello() { return "hi " + this.name; } }</code>, then <code>const ana = Object.create(greeter); ana.name = "ana";</code>. The method lives on <code>greeter</code>, not on <code>ana</code>. What does <code>ana.hello()</code> return?</p>',
      choices: [
        {
          id: "a",
          text: '"hi undefined", because this is greeter, where the method was found.',
          why: "Where the method is found does not set this. The receiver, the object you called through, does.",
        },
        {
          id: "b",
          text: "A TypeError, because ana has no own hello property to call.",
          why: "Property lookup walks the prototype chain, so ana.hello finds greeter's method without any error.",
        },
        {
          id: "c",
          text: '"hi " followed by an empty string, because the prototype hides name.',
          why: "Nothing hides ana's own name. Own properties are found before anything on the prototype.",
        },
        {
          id: "d",
          text: '"hi ana", because this is ana, the object the call went through.',
          why: "this is the receiver. That is how one method on a class prototype serves every instance as if each owned it.",
        },
      ],
      answer: "d",
    },
    {
      id: "this-timer-wrong-object",
      chapter: "this-keyword",
      level: "beginner",
      skill: "diagnose",
      section: "how-this-gets-lost-and-the-three-fixes",
      kind: "single",
      prompt:
        "<p>In a browser, <code>setTimeout(counter.increment, 100)</code> runs, where <code>increment() { this.count++; }</code>. No error appears, but <code>counter.count</code> is still 0 afterwards. What happened?</p>",
      choices: [
        {
          id: "a",
          text: "The timer ran increment with window as this, so it incremented window.count.",
          why: "Passing counter.increment hands over the bare function. The browser timer calls it with the global object as this, so the count lands on window, as NaN, with no error.",
        },
        {
          id: "b",
          text: "The timer never called the function, because methods cannot be timer callbacks.",
          why: "Any function can be a callback; the timer did call it. It just called it without counter as this.",
        },
        {
          id: "c",
          text: "this was undefined, and the browser swallowed the TypeError inside the timer.",
          why: "Browsers report errors thrown in timers. The reason nothing was reported is that this was window, so there was no error to report.",
        },
        {
          id: "d",
          text: "count++ ran on a copy of counter that the timer made when it was scheduled.",
          why: "setTimeout does not copy objects. It only stores the function you gave it, without the object it came from.",
        },
      ],
      answer: "a",
    },
    {
      id: "this-arrow-method",
      chapter: "this-keyword",
      level: "beginner",
      skill: "diagnose",
      section: "arrow-functions-opt-out-entirely",
      kind: "multi",
      prompt:
        '<p>In an ES module, <code>const o = { name: "o", ... }</code> holds four methods. Which of these return <code>"o"</code> when called as <code>o.method()</code>? Choose every one that does.</p>',
      choices: [
        {
          id: "a",
          text: "<code>a() { return this.name; }</code>",
          why: "A shorthand method is an ordinary function, so the call o.a() passes o as this.",
        },
        {
          id: "b",
          text: "<code>b: () =&gt; this.name</code>",
          why: "The arrow takes this from the code around the object literal, which is the module's top level, where this is undefined. Reading name from it throws.",
        },
        {
          id: "c",
          text: "<code>c() { return [1].map(() =&gt; this.name)[0]; }</code>",
          why: "The arrow callback borrows this from c, and c was called as o.c(), so it reads o.name.",
        },
        {
          id: "d",
          text: "<code>d() { return [1].map(function () { return this; })[0]; }</code>",
          why: 'map calls the plain callback without a dot or thisArg, so it gets undefined and returns undefined, not "o".',
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "this-arrow-field-cost",
      chapter: "this-keyword",
      level: "beginner",
      skill: "tradeoff",
      section: "this-in-a-class",
      kind: "single",
      prompt:
        "<p>A spreadsheet grid creates 50,000 <code>Cell</code> objects. Each needs an <code>onEdit</code> handler, and a subclass <code>FormulaCell</code> overrides it and calls the parent version with <code>super.onEdit()</code>. Which design fits best?</p>",
      choices: [
        {
          id: "a",
          text: "An arrow class field onEdit = () => {}, so it is safe to pass anywhere.",
          why: "That makes 50,000 handler functions, one per cell, and fields live on instances, so super.onEdit() in the subclass has nothing on the prototype to call.",
        },
        {
          id: "b",
          text: "this.onEdit = this.onEdit.bind(this) in every constructor, for every cell.",
          why: "It keeps the prototype method for super, but still allocates a bound function per cell: 50,000 of them, most never used.",
        },
        {
          id: "c",
          text: "A prototype method, wrapped in an arrow at the call site that registers it.",
          why: "One shared function on the prototype, super works, and the wrapper keeps the dot where the handler is passed. The cost is paid only where a handler is actually registered.",
        },
        {
          id: "d",
          text: "A plain function stored in a module variable and given each cell with call.",
          why: "This throws away the class's method lookup: FormulaCell can no longer override it, which is the behaviour the grid relies on.",
        },
      ],
      answer: "c",
    },
    {
      id: "this-question-order",
      chapter: "this-keyword",
      level: "beginner",
      skill: "sequence",
      section: "the-four-rules-ranked",
      kind: "order",
      prompt:
        "<p>To work out <code>this</code> for any call, you ask a fixed series of questions and stop at the first yes. Put the questions in the order that gives the right answer every time.</p>",
      items: [
        { id: "arrow", text: "Is the function an arrow function?" },
        { id: "new", text: "Is it called with new?" },
        { id: "explicit", text: "Is it a bound function, or called with call or apply?" },
        { id: "method", text: "Is it called as obj.method()?" },
        { id: "strict", text: "Is the function strict code?" },
      ],
      why: "Arrows come first because no rule can change their this. Then the ranking: new beats an explicit this, an explicit this beats the dot, and only a plain call falls through to the strict-or-sloppy default.",
    },
  ],
};
