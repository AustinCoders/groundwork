import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "exctx-read-before-run",
      chapter: "execution-context",
      level: "beginner",
      skill: "concept",
      section: "your-code-is-read-twice",
      kind: "single",
      prompt:
        '<p>A 200-line script starts with <code>console.log("booting")</code>. On line 180 someone pastes a second <code>const API_URL = ...</code> into the same scope by mistake. What happens when the script loads?</p>',
      choices: [
        {
          id: "a",
          text: '"booting" prints, then the script throws when execution reaches line 180.',
          why: "That is what a line-by-line engine would do. JavaScript parses the whole script first and finds the duplicate there, so no line runs at all.",
        },
        {
          id: "b",
          text: "Nothing prints: the script is rejected with a SyntaxError before line 1 runs.",
          why: "The duplicate const breaks a rule the engine checks while it parses the script. A SyntaxError found there stops the whole script before any line runs.",
        },
        {
          id: "c",
          text: "The second const quietly replaces the first, and the script runs normally.",
          why: "Only var tolerates being declared twice. A const may not share its name with any other declaration in the same scope.",
        },
        {
          id: "d",
          text: '"booting" prints, and the engine skips the second declaration with a warning.',
          why: "There is no skip-and-warn behaviour for this. The duplicate is an error found before execution, so even the first line never runs.",
        },
      ],
      answer: "b",
    },
    {
      id: "exctx-not-a-function",
      chapter: "execution-context",
      level: "beginner",
      skill: "diagnose",
      section: "hoisting-is-not-code-moving-upwards",
      kind: "single",
      prompt:
        "<p>A page throws <code>TypeError: formatPrice is not a function</code> on line 3. Further down the same file, line 20 reads <code>var formatPrice = function (n) { ... };</code>. What is the real state of <code>formatPrice</code> when line 3 runs?</p>",
      choices: [
        {
          id: "a",
          text: "It does not exist yet, which is why the call fails.",
          why: "A name that does not exist gives a ReferenceError. A TypeError means the name was found; it is the value inside that is wrong.",
        },
        {
          id: "b",
          text: "It holds the function, but the function has not been compiled yet.",
          why: "Compilation is never visible to your code like this. If the name held the function, the call would simply work.",
        },
        {
          id: "c",
          text: "It is in the Temporal Dead Zone, the same as a let would be.",
          why: "A var is never in a TDZ. A const or let read too early gives a ReferenceError, not a TypeError.",
        },
        {
          id: "d",
          text: "It exists and holds undefined until line 20 runs.",
          why: "The creation phase created formatPrice and filled it with undefined. The function is assigned on line 20 during execution, so line 3 tries to call undefined.",
        },
      ],
      answer: "d",
    },
    {
      id: "exctx-safe-early",
      chapter: "execution-context",
      level: "beginner",
      skill: "concept",
      section: "hoisting-is-not-code-moving-upwards",
      kind: "multi",
      prompt:
        "<p>Each line below sits at the very top of a function body, above the declaration it uses, which appears further down in the same body. Which of them run without throwing? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "<code>console.log(total);</code> with <code>var total = 5;</code> below",
          why: "A var is created as undefined in the creation phase, so the line prints undefined without throwing.",
        },
        {
          id: "b",
          text: "<code>run();</code> with <code>function run() {}</code> below",
          why: "A function declaration is stored whole during the creation phase, so it can be called from line 1.",
        },
        {
          id: "c",
          text: "<code>new Cart();</code> with <code>class Cart {}</code> below",
          why: "A class name is created uninitialised, like a let. Using it before its line is a ReferenceError.",
        },
        {
          id: "d",
          text: "<code>typeof limit;</code> with <code>let limit = 3;</code> below",
          why: "typeof is only safe for names that were never declared. limit is declared, so it is in its TDZ and typeof throws.",
        },
        {
          id: "e",
          text: "<code>save();</code> with <code>var save = function () {};</code> below",
          why: "save exists but holds undefined until its line runs, so calling it is a TypeError.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "exctx-shadow-tdz",
      chapter: "execution-context",
      level: "beginner",
      skill: "diagnose",
      section: "the-temporal-dead-zone-precisely",
      kind: "single",
      prompt:
        '<p>A module has <code>let theme = "light";</code> at the top. A function in it starts with <code>console.log(theme);</code> and, ten lines later, declares its own <code>let theme = pickTheme();</code>. Calling the function throws <code>ReferenceError: Cannot access \'theme\' before initialization</code>. Why does the log not simply print <code>"light"</code>?</p>',
      choices: [
        {
          id: "a",
          text: "A module's top-level variables cannot be read from inside its functions.",
          why: "Functions read top-level module variables all the time, through their outer reference. The problem is a binding that is closer than that.",
        },
        {
          id: "b",
          text: "let is not hoisted, so the engine throws at any name declared later in the scope.",
          why: "If the inner theme did not exist yet, the lookup would continue outward, find the module's theme and print light. The throw proves the inner binding already existed.",
        },
        {
          id: "c",
          text: "The function's own theme already exists, uninitialised, and is found first.",
          why: "The creation phase of the call created the inner theme in its TDZ. A lookup stops at the first binding it finds, and reading an uninitialised one throws.",
        },
        {
          id: "d",
          text: "console.log cannot read a let variable until every let in the file has run.",
          why: "console.log reads a value like any other expression. Only the function's own theme, which has not reached its line, is the problem.",
        },
      ],
      answer: "c",
    },
    {
      id: "exctx-call-order",
      chapter: "execution-context",
      level: "beginner",
      skill: "sequence",
      section: "a-fresh-context-per-call",
      kind: "order",
      prompt:
        "<p>An ordinary function <code>f(a)</code> is called as <code>f(1)</code>. Its body contains a <code>var</code>, a <code>let</code> and a function declaration. Put these steps in the order the engine performs them, up to and including the first line of the body.</p>",
      items: [
        { id: "push", text: "A new context is pushed, with a fresh environment linked to where f was written" },
        { id: "params", text: "The parameter a is created and set to 1" },
        { id: "vars", text: "Each var name that does not exist yet is set to undefined" },
        { id: "lexical", text: "The let name is created but left uninitialised" },
        { id: "funcs", text: "The function declaration is created and stored" },
        { id: "run", text: "The first line of the body runs" },
      ],
      why: "The call first needs a context and an environment to hold names. Parameters come before vars, which is why a var with a parameter's name keeps the argument. Lexical names are created next, and function declarations are stored last, which is why a function overwrites a parameter or var with the same name. Only then does line 1 run.",
    },
    {
      id: "exctx-recursion",
      chapter: "execution-context",
      level: "beginner",
      skill: "concept",
      section: "a-fresh-context-per-call",
      kind: "single",
      prompt:
        "<p>A function <code>walk(node)</code> sets <code>let depth = node.level;</code>, calls <code>walk(child)</code> for each child, and afterwards logs <code>depth</code>. After the recursive calls return, the parent still logs its own level, not a child's. What makes that work?</p>",
      choices: [
        {
          id: "a",
          text: "Each call has its own environment, so each depth is a separate binding.",
          why: "A call never shares memory with another call of the same function. The parent's depth sits untouched in the parent's environment while the children run.",
        },
        {
          id: "b",
          text: "The children run before the parent's let line, so the parent writes depth last.",
          why: "The parent's let line runs first, and only then does it call the children. If they all shared one depth, the children would overwrite it; they cannot, because each call has its own.",
        },
        {
          id: "c",
          text: "The engine saves depth before each recursive call and restores it afterwards.",
          why: "Nothing is saved or restored. The child's depth is a different binding in a different environment, so the parent's was never overwritten.",
        },
        {
          id: "d",
          text: "It works only because depth uses let; with var the children would overwrite it.",
          why: "A var is scoped to the function run, and every call is its own run, so a var would also get one binding per call.",
        },
      ],
      answer: "a",
    },
    {
      id: "exctx-lexical-not-caller",
      chapter: "execution-context",
      level: "beginner",
      skill: "concept",
      section: "the-outer-reference-a-first-look-at-the-scope-chain",
      kind: "single",
      prompt:
        '<p>A top-level function <code>log()</code> reads a variable <code>prefix</code>. The top level has <code>const prefix = "[app]"</code>. Another function, <code>handler()</code>, declares its own <code>const prefix = "[handler]"</code> and then calls <code>log()</code>. Which <code>prefix</code> does <code>log</code> read?</p>',
      choices: [
        {
          id: "a",
          text: '"[handler]", because log was called from inside handler.',
          why: "That would be dynamic scope. JavaScript follows the outer reference fixed where log was written, and the call stack plays no part in finding names.",
        },
        {
          id: "b",
          text: "Neither: two variables called prefix make the lookup throw a ReferenceError.",
          why: "Bindings with the same name in different environments are normal. The lookup stops at the first one on log's own chain.",
        },
        {
          id: "c",
          text: '"[app]", because log\'s outer reference is the top level, where it was written.',
          why: "log was created at the top level, so every call of it looks outward from there. handler's prefix is not on that chain.",
        },
        {
          id: "d",
          text: "Whichever prefix was declared most recently when log runs.",
          why: "Nothing tracks the most recent declaration. Which binding a name means is fixed by where the code sits in the source.",
        },
      ],
      answer: "c",
    },
    {
      id: "exctx-declaration-style",
      chapter: "execution-context",
      level: "beginner",
      skill: "tradeoff",
      section: "the-traps-collected",
      kind: "single",
      prompt:
        "<p>A team wants each file to read top-down: the top-level code that runs first, then the helper functions it calls below it. They are choosing between <code>function formatDate(d) { ... }</code> declarations and <code>const formatDate = (d) =&gt; { ... }</code> arrows for the helpers. Which statement about the trade-off is correct?</p>",
      choices: [
        {
          id: "a",
          text: "Both styles allow it, because every function is hoisted the same way.",
          why: "Only declarations are stored whole in the creation phase. A const arrow stays uninitialised until its own line runs.",
        },
        {
          id: "b",
          text: "Arrows suit it better, because a const skips the creation phase and is ready sooner.",
          why: "A const name is created in the creation phase too, just uninitialised. That is exactly why calling it above its line throws.",
        },
        {
          id: "c",
          text: "Declarations allow it; a const arrow called above its line throws a ReferenceError.",
          why: "Declarations are usable from line 1, so the file can read top-down. Arrows need the helpers above the code that calls them at load time, or calls that only happen later, from inside other functions.",
        },
        {
          id: "d",
          text: "Neither works inside an ES module, because modules are strict.",
          why: "Strict mode does not change when names are created. A function declaration at the top of a module is usable from its first line.",
        },
      ],
      answer: "c",
    },
  ],
};
