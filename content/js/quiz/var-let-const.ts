import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "decl-self-init",
      chapter: "var-let-const",
      level: "beginner",
      skill: "diagnose",
      section: "question-2-when-can-you-touch-it",
      kind: "single",
      prompt:
        "<p>A function declares <code>let count = 5;</code>. A block inside it wants to start from that value and writes <code>let count = count + 1;</code>. What happens when that line runs?</p>",
      choices: [
        {
          id: "a",
          text: "The inner count becomes 6: the right-hand side reads the outer count.",
          why: "The inner count already exists when the right-hand side runs, so it shadows the outer one there too. The outer count is never reached.",
        },
        {
          id: "b",
          text: "A ReferenceError: the right-hand count is the inner one, still in its TDZ.",
          why: "The inner binding exists from the block's opening brace and is initialised only when this line finishes, so reading it on the right-hand side throws.",
        },
        {
          id: "c",
          text: "The inner count becomes NaN: it starts as undefined, and undefined + 1 is NaN.",
          why: "Only a var starts out holding undefined. A let holds nothing readable until its line finishes, so the read throws instead.",
        },
        {
          id: "d",
          text: "A SyntaxError before anything runs: count is declared twice.",
          why: "The two declarations sit in different scopes, so this is shadowing, which is allowed. The error comes when the line runs.",
        },
      ],
      answer: "b",
    },
    {
      id: "decl-why-tdz",
      chapter: "var-let-const",
      level: "beginner",
      skill: "concept",
      section: "question-2-when-can-you-touch-it",
      kind: "single",
      prompt:
        "<p>Suppose <code>const</code> bindings started out holding <code>undefined</code> at the top of their block, the way <code>var</code> bindings do, instead of sitting in a temporal dead zone. Which promise of the language would that break?</p>",
      choices: [
        {
          id: "a",
          text: "Block scope: the const would become visible outside its block.",
          why: "Where a binding is visible depends on where it is declared, not on its starting value. It would still be scoped to its block.",
        },
        {
          id: "b",
          text: "Hoisting: the const would stop existing before its own line.",
          why: "It exists from the top of the block either way. The only question is what it holds there, and undefined would be a value it could be read as.",
        },
        {
          id: "c",
          text: "Redeclaration: two consts of one name would become legal.",
          why: "Redeclaration is checked from the names alone, before anything runs. The starting value plays no part in it.",
        },
        {
          id: "d",
          text: "Constancy: the const could show two different values.",
          why: "Code above its line would read undefined and code below the real value. A binding that exists before its line must either hold something readable or throw, and a constant cannot be allowed to change.",
        },
      ],
      answer: "d",
    },
    {
      id: "decl-freeze-writes",
      chapter: "var-let-const",
      level: "beginner",
      skill: "concept",
      section: "question-3-can-it-change",
      kind: "multi",
      prompt:
        '<p>In an ES module, <code>const s = Object.freeze({ theme: "dark", sizes: { base: 16 }, tags: ["a"] })</code>. Which of these lines throw a <code>TypeError</code>? Choose every one that does.</p>',
      choices: [
        {
          id: "a",
          text: '<code>s.theme = "light"</code>',
          why: "theme is a slot of the frozen object itself, and a module is strict code, so the blocked write throws.",
        },
        {
          id: "b",
          text: "<code>s.sizes.base = 20</code>",
          why: "freeze is shallow. sizes points at a separate object that was never frozen, so this write succeeds.",
        },
        {
          id: "c",
          text: "<code>s = {}</code>",
          why: "This reassigns the const binding itself: TypeError, Assignment to constant variable, whatever the object's state.",
        },
        {
          id: "d",
          text: '<code>s.tags.push("b")</code>',
          why: "The array is a separate object, still open, so push adds an element without complaint.",
        },
        {
          id: "e",
          text: "<code>delete s.theme</code>",
          why: "A frozen object's properties cannot be deleted, and in strict code a failed delete throws instead of returning false.",
        },
      ],
      answers: ["a", "c", "e"],
    },
    {
      id: "decl-loop-order",
      chapter: "var-let-const",
      level: "beginner",
      skill: "sequence",
      section: "loops-one-box-or-a-fresh-box-per-iteration",
      kind: "order",
      prompt:
        "<p>Put these steps of <code>for (let i = 0; i &lt; 3; i++) { ... }</code> in the order the engine performs them, from the start of the loop to the beginning of the second pass.</p>",
      items: [
        { id: "init", text: "Run let i = 0 in the loop header's own environment" },
        { id: "first-copy", text: "Copy i into a new environment before the first test" },
        { id: "test", text: "Test i &lt; 3" },
        { id: "body", text: "Run the body" },
        { id: "copy", text: "Copy i into another new environment" },
        { id: "update", text: "Run i++ in that new environment" },
      ],
      why: "The header's binding is copied once before the first test, which is why a closure made in the header keeps the start value. After each body the value is copied first and incremented second, so a finished pass's box is never changed and its callbacks keep their own value. Then the loop goes back to the test.",
    },
    {
      id: "decl-body-write",
      chapter: "var-let-const",
      level: "beginner",
      skill: "diagnose",
      section: "loops-one-box-or-a-fresh-box-per-iteration",
      kind: "single",
      prompt:
        '<p>A reviewer says <code>let</code> in a <code>for</code> header "captures the value of i each time round". You run <code>for (let i = 0; i &lt; 6; i++) { fns.push(() =&gt; i); i++; }</code> and call every function in <code>fns</code>. What do they return, and what does that show?</p>',
      choices: [
        {
          id: "a",
          text: "0, 2, 4: each callback captured the value of i when it was made.",
          why: "That is the claim under test, and it fails: the callbacks read a box, and the body changed that box after they were made.",
        },
        {
          id: "b",
          text: "6, 6, 6: once the body writes to i, every pass shares one binding.",
          why: "A write in the body does not merge the bindings. Each pass still gets its own, which is why the three answers differ.",
        },
        {
          id: "c",
          text: "1, 3, 5: the body's write lands in that pass's own binding.",
          why: "Pass one's box goes from 0 to 1 in the body and keeps that 1. The 1 is copied into pass two's box before i++ makes it 2, and so on.",
        },
        {
          id: "d",
          text: "It throws, because a let loop counter cannot be changed inside the body.",
          why: "Only a const counter is locked. A let counter can be written anywhere in the loop, and the write carries forward to the next pass.",
        },
      ],
      answer: "c",
    },
    {
      id: "decl-window-name",
      chapter: "var-let-const",
      level: "beginner",
      skill: "diagnose",
      section: "at-the-top-of-a-file",
      kind: "single",
      prompt:
        "<p>The top level of a classic script in a browser runs <code>var name = 42;</code> and then logs <code>typeof name</code>. The same two lines run at the top level of an ES module. What does each log?</p>",
      choices: [
        {
          id: "a",
          text: '"number" in both, because var name = 42 stores a number.',
          why: "True for the module. In the classic script, var name reuses window's existing name property, the tab's name, which turns every value it is given into a string.",
        },
        {
          id: "b",
          text: '"string" in the classic script, "number" in the module.',
          why: "At a classic script's top level, var lands on the global object, where name already exists and stores only strings. A module's top level is its own scope, so name is an ordinary variable.",
        },
        {
          id: "c",
          text: '"string" in both, because name is a reserved word in browsers.',
          why: "name is not reserved. In the module there is no clash at all, because a module's top-level var never touches the global object.",
        },
        {
          id: "d",
          text: "A SyntaxError in the classic script, because window already has a name.",
          why: "A var may reuse a global property that already exists, so nothing is rejected. The value is quietly stored through window's own name property instead.",
        },
      ],
      answer: "b",
    },
    {
      id: "decl-immutable-config",
      chapter: "var-let-const",
      level: "beginner",
      skill: "tradeoff",
      section: "question-3-can-it-change",
      kind: "single",
      prompt:
        "<p>An app loads a settings tree of about 3,000 nested objects once at startup, and some code elsewhere has been quietly editing a value deep inside it. You want any such write to fail loudly from now on, in strict-mode modules. Which approach fits best?</p>",
      choices: [
        {
          id: "a",
          text: "Declare the tree with const, so no code can change it.",
          why: "const only stops the name being pointed somewhere else. Every value inside the tree stays writable.",
        },
        {
          id: "b",
          text: "Call Object.freeze on the root object.",
          why: "freeze is shallow. The value being edited lives in an inner object, which stays open.",
        },
        {
          id: "c",
          text: "Deep-freeze the tree once at startup.",
          why: "One walk over about 3,000 objects at startup is cheap, O(n) once, and afterwards every blocked write in strict code throws a TypeError with a stack trace pointing at the culprit.",
        },
        {
          id: "d",
          text: "Hand every caller a fresh deep copy of the tree, so edits only change copies.",
          why: "This hides the bug instead of catching it, and pays for copying 3,000 objects on every read for the life of the app.",
        },
      ],
      answer: "c",
    },
    {
      id: "decl-kept-bindings",
      chapter: "var-let-const",
      level: "beginner",
      skill: "estimate",
      section: "loops-one-box-or-a-fresh-box-per-iteration",
      kind: "single",
      prompt:
        "<p><code>for (let i = 0; i &lt; 1000; i++) handlers.push(() =&gt; i);</code> runs once, and <code>handlers</code> is kept for the life of the app. About how many separate bindings of <code>i</code> stay alive because of it?</p>",
      choices: [
        {
          id: "a",
          text: "1, because there is only one variable called i.",
          why: "One name, but a let loop makes a new binding per pass, and each handler keeps the one from its own pass.",
        },
        {
          id: "b",
          text: "1,000: one per pass, each kept by its handler.",
          why: "Each handler keeps its pass's environment alive. The header's first binding and the copy made after the last pass are held by nothing, so they can be collected.",
        },
        {
          id: "c",
          text: "2,000: each pass's binding plus the copy made for its i++.",
          why: "The copy made for i++ is the next pass's binding, not an extra one. Only the final copy, made after the last pass, is spare, and nothing holds it.",
        },
        {
          id: "d",
          text: "0, because closures keep values, not bindings.",
          why: "Closures keep environments. That is why a write in the loop body shows up in the handler made in the same pass.",
        },
      ],
      answer: "b",
    },
  ],
};
