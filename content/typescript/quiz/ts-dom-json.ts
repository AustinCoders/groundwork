import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsdom-queryselector-types",
      chapter: "ts-dom-json",
      level: "beginner",
      skill: "concept",
      section: "what-queryselector-can-know-from-a-string",
      kind: "single",
      prompt:
        "<p>With the DOM library loaded and <code>strict</code> on, which of these lookups does the compiler type as <code>HTMLInputElement | null</code> without any help from you?</p>",
      choices: [
        {
          id: "a",
          text: 'document.querySelector("input.email")',
          why: "The checker does not parse CSS. Only a selector that is exactly a tag name hits the tag-name overload; anything longer falls back to Element | null.",
        },
        {
          id: "b",
          text: 'document.getElementById("email")',
          why: "getElementById is declared to return HTMLElement | null whatever the id, because an id says nothing about the tag.",
        },
        {
          id: "c",
          text: 'document.querySelector("input")',
          why: 'A bare tag name is looked up in HTMLElementTagNameMap, which maps "input" to HTMLInputElement. null stays in because nothing may match.',
        },
        {
          id: "d",
          text: 'document.querySelector("#email")',
          why: "An id selector is just a string to the checker, so the fallback overload gives Element | null.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsdom-type-argument-vs-instanceof",
      chapter: "ts-dom-json",
      level: "beginner",
      skill: "tradeoff",
      section: "three-ways-to-say-which-element-you-mean",
      kind: "single",
      prompt:
        '<p>A teammate prefers <code>document.querySelector&lt;HTMLInputElement&gt;("#email")</code> to <code>if (el instanceof HTMLInputElement)</code>, saying the type argument is "the type-safe way". Which statement about the two is true?</p>',
      choices: [
        {
          id: "a",
          text: "Both check the element when the code runs; the type argument is just shorter.",
          why: "Types are erased, so the type argument cannot check anything at run time. Only instanceof is a real check.",
        },
        {
          id: "b",
          text: "The type argument is a claim nothing checks, though it keeps null in the type; instanceof checks at run time and rules out null and the wrong kind of element.",
          why: "Exactly. If #email turns out to be a div, the type argument version is silently wrong, while the instanceof branch is simply skipped.",
        },
        {
          id: "c",
          text: "The type argument removes null from the type, so it is safer than instanceof.",
          why: "It does the opposite: the result is HTMLInputElement | null. Removing null is what an as assertion does, and that is a weakness, not safety.",
        },
        {
          id: "d",
          text: "instanceof cannot narrow DOM types, because HTMLInputElement is only an interface.",
          why: "In a browser HTMLInputElement is also a global constructor, so instanceof runs and the compiler narrows on it.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsdom-assertion-hides-null",
      chapter: "ts-dom-json",
      level: "beginner",
      skill: "diagnose",
      section: "three-ways-to-say-which-element-you-mean",
      kind: "single",
      prompt:
        '<p>After a redesign renamed an id in the HTML, the page throws <code>Cannot read properties of null (reading \'addEventListener\')</code> on the second line of <code>const box = document.querySelector("#search") as HTMLInputElement; box.addEventListener("input", onSearch);</code>. Why did the compiler not warn?</p>',
      choices: [
        {
          id: "a",
          text: "The as assertion replaced Element | null with HTMLInputElement, so the missing case was no longer in the type.",
          why: "An assertion changes only what the compiler believes, and the asserted type has no null in it. Writing as HTMLInputElement | null, or using instanceof, would have kept the check.",
        },
        {
          id: "b",
          text: "querySelector never returns null under strict mode, so the crash must come from a bug in the browser's own DOM code.",
          why: "querySelector returns null whenever nothing matches, strict or not; strictNullChecks is what makes the type say so.",
        },
        {
          id: "c",
          text: "The compiler reads the HTML, but only when the build runs, not in the editor.",
          why: "The compiler never reads HTML files at all. That is why every lookup includes null in the first place.",
        },
        {
          id: "d",
          text: "addEventListener is declared on EventTarget, which accepts null.",
          why: "Where a method is declared does not matter here. Calling any method on null throws, and the type had stopped mentioning null.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsdom-event-target-fix",
      chapter: "ts-dom-json",
      level: "beginner",
      skill: "diagnose",
      section: "event-handlers-what-addeventlistener-knows",
      kind: "single",
      prompt:
        "<p><code>email</code> is typed <code>HTMLInputElement</code>. Inside <code>email.addEventListener(\"input\", (e) =&gt; console.log(e.target.value))</code> the compiler reports <code>Property 'value' does not exist on type 'EventTarget'</code>. What is the simplest correct fix?</p>",
      choices: [
        {
          id: "a",
          text: "Annotate the parameter as (e: InputEvent&lt;HTMLInputElement&gt;).",
          why: "The DOM's event types take no element type argument, so there is no InputEvent&lt;HTMLInputElement&gt;; that style belongs to React's wrappers.",
        },
        {
          id: "b",
          text: "Write (e.target as any).value, since the event is known to come from an input element anyway.",
          why: "That switches checking off for the line and would still compile if the listener moved to an element that is not an input.",
        },
        {
          id: "c",
          text: "Turn off strictNullChecks, which is what makes target an EventTarget.",
          why: "strictNullChecks only adds the | null. Without it target is still EventTarget, which has no value, and you lose null checks everywhere.",
        },
        {
          id: "d",
          text: "Read email.value: the handler is a closure, and email already has the input's type.",
          why: "The listener belongs to email, so the element you want is the variable you attached to. No check or assertion is needed.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsdom-json-annotation",
      chapter: "ts-dom-json",
      level: "beginner",
      skill: "concept",
      section: "json-parse-returns-any-and-any-spreads",
      kind: "single",
      prompt:
        "<p>Given <code>type User = { id: number; name: string }</code>, what does the annotation in <code>const user: User = JSON.parse(text)</code> check?</p>",
      choices: [
        {
          id: "a",
          text: "That the parsed value has a numeric id and a string name, at run time.",
          why: "Types are erased, so no annotation runs. The compiled line is just const user = JSON.parse(text).",
        },
        {
          id: "b",
          text: "That text is valid JSON, which is why a bad string is a compile error.",
          why: "text is only known to be a string; its contents are not checked by the compiler. Invalid JSON throws a SyntaxError at run time.",
        },
        {
          id: "c",
          text: "Nothing: JSON.parse returns any, which is assignable to User, so the line acts like an assertion.",
          why: "any is accepted wherever a User is expected, so the annotation makes a claim without checking it, the same as JSON.parse(text) as User.",
        },
        {
          id: "d",
          text: "Only that the parsed value is an object, because any narrows to object when it is assigned to an annotated variable.",
          why: "any does not narrow at all; it is assignable to every type and is accepted as a User outright.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsdom-build-new-object",
      chapter: "ts-dom-json",
      level: "beginner",
      skill: "tradeoff",
      section: "validating-unknown-data-by-hand",
      kind: "multi",
      prompt:
        "<p>A hand-written validator has checked <code>input.id</code> and <code>input.name</code> on an <code>unknown</code> value. Which reasons favour returning a new object <code>{ id: input.id, name: input.name }</code> over returning <code>input</code> itself? Choose every one that applies.</p>",
      choices: [
        {
          id: "a",
          text: "Keys the server sent that you did not check, such as isStaff, do not ride along into the app.",
          why: "Only the copied fields exist on the new object, so unchecked data stops at the boundary.",
        },
        {
          id: "b",
          text: "If a required field is later added to User, the line that builds the object stops compiling until it is checked.",
          why: "The annotation on the new object is a real check, so a missing required field is a compile error that points at the validator.",
        },
        {
          id: "c",
          text: "The compiler will not accept input as a User anyway, because narrowing input.id does not change the type of input.",
          why: 'Checking a property narrows that property only; input is still object &amp; Record&lt;"id", unknown&gt; &amp; ..., which is not assignable to User.',
        },
        {
          id: "d",
          text: "Copying makes the validator run faster than returning the same object.",
          why: "Copying is a little more work, not less. The reasons are safety and accurate types, not speed.",
        },
      ],
      answers: ["a", "b", "c"],
    },
    {
      id: "tsdom-lib-not-polyfill",
      chapter: "ts-dom-json",
      level: "beginner",
      skill: "diagnose",
      section: "lib-and-target-which-world-the-checker-believes-in",
      kind: "single",
      prompt:
        '<p>A project targets <code>es2017</code>. To clear an error on <code>orders.findLast(...)</code>, someone sets <code>"lib": ["es2023", "dom"]</code>. The build passes, then an older browser reports <code>orders.findLast is not a function</code>. What happened?</p>',
      choices: [
        {
          id: "a",
          text: "target es2017 should have rewritten findLast into a loop, so the compiler has a bug.",
          why: "target only rewrites syntax. A method call is not syntax, so it is emitted unchanged.",
        },
        {
          id: "b",
          text: "lib es2023 told the checker findLast exists, but lib changes only type checking; nothing added the method for browsers that lack it.",
          why: "lib describes the runtime you promise to run on. Raising it past your oldest browser without a polyfill makes the types lie.",
        },
        {
          id: "c",
          text: "Adding dom to lib replaced the ES library, so array methods went missing.",
          why: "lib is a list and all of it is loaded; dom adds browser APIs alongside es2023, it replaces nothing.",
        },
        {
          id: "d",
          text: "lib must always equal target, and the mismatch makes tsc emit broken code.",
          why: "They may differ, and tsc emitted correct code for what it was told. The mismatch only matters when lib claims APIs the real runtime lacks.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsdom-fetch-order",
      chapter: "ts-dom-json",
      level: "beginner",
      skill: "sequence",
      section: "typing-a-fetch-call-honestly",
      kind: "order",
      prompt: "<p>Put the steps of an honest typed fetch helper in the order they happen, first to last.</p>",
      items: [
        { id: "fetch", text: "await fetch(url), which rejects only if no response arrived" },
        { id: "ok", text: "check response.ok and throw on an error status" },
        { id: "json", text: "await response.json(), kept as unknown" },
        { id: "validate", text: "validate the unknown value and build the typed result" },
      ],
      why: "fetch fulfils for any response, so the status check comes next, before reading the body as data. The parsed body is any, so it goes straight into unknown, and only the validator turns it into a typed value.",
    },
  ],
};
