import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "scope-where-written",
      chapter: "scope",
      level: "beginner",
      skill: "concept",
      section: "two-possible-rules-where-it-was-written-or-who-called-it",
      kind: "single",
      prompt:
        '<p>At the top of a module, <code>const level = "info"</code> and <code>function log() { return level; }</code>. Another function, <code>handle()</code>, declares <code>const level = "debug"</code> and then calls <code>log()</code>. What does that call return?</p>',
      choices: [
        {
          id: "a",
          text: '"debug", because the caller\'s variables are visible while the call runs.',
          why: "That is dynamic scope. JavaScript never lends a function its caller's variables; handle's level is not on log's chain at all.",
        },
        {
          id: "b",
          text: "It throws a ReferenceError, because log declares no level of its own.",
          why: "A name a function does not declare is looked up outward. log was written at the module's top level, which declares level, so the lookup succeeds.",
        },
        {
          id: "c",
          text: '"info": log looks outward from where it was written.',
          why: "A function stores the scope it was created in, and every call's scope points outward to that stored one, so log finds the module's level wherever it is called from.",
        },
        {
          id: "d",
          text: "Whichever of the two level bindings was assigned most recently.",
          why: "Lookup is not about time. It follows the chain fixed by where log was written and stops at the first declaration it meets.",
        },
      ],
      answer: "c",
    },
    {
      id: "scope-let-left-the-block",
      chapter: "scope",
      level: "beginner",
      skill: "diagnose",
      section: "block-function-module-walls-of-different-strength",
      kind: "single",
      prompt:
        "<p>A refactor changed one keyword. Inside <code>function price(order)</code>, the line <code>var total = order.base;</code> sat inside an <code>if (order.ok) { ... }</code> block and became <code>let total = order.base;</code>. Now <code>return total;</code>, written after the <code>if</code>, throws <code>ReferenceError: total is not defined</code>. Why?</p>",
      choices: [
        {
          id: "a",
          text: "The let binds in the if block, and that block has ended.",
          why: "var walked out of the block and bound in price; let stops at the nearest braces. After the closing brace no scope on the return's chain declares total.",
        },
        {
          id: "b",
          text: "total is still in its temporal dead zone when the return line runs.",
          why: "The TDZ is for a binding the lookup can find but that is not initialised yet. Here the return's lookup finds no binding at all, which is why the message says not defined.",
        },
        {
          id: "c",
          text: "let cannot be declared inside an if statement unless the code is a module.",
          why: "let works in any block in any kind of code. The problem is where the binding lives, not whether it is allowed there.",
        },
        {
          id: "d",
          text: "Strict mode forbids a function from reading a let declared in a nested block.",
          why: "Strict mode has no such rule. Code outside a block can never see the block's let, in strict or sloppy code, because lookup only moves outward.",
        },
      ],
      answer: "a",
    },
    {
      id: "scope-undeclared-writes",
      chapter: "scope",
      level: "beginner",
      skill: "diagnose",
      section: "writing-walks-the-chain-too",
      kind: "multi",
      prompt:
        "<p>Each line below runs inside a function in an ES module, and the module declares <code>let count = 0</code> at its top level. No other declarations exist. Which lines throw a <code>ReferenceError</code>? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "<code>count = 1;</code>",
          why: "The write walks outward and finds the module's count, so it assigns there. A declaration anywhere on the chain is enough.",
        },
        {
          id: "b",
          text: "<code>totl = 1;</code>",
          why: "No scope declares totl. A module is strict code, so a write that finds nothing throws instead of creating a global.",
        },
        {
          id: "c",
          text: "<code>var a = b = 1;</code>",
          why: "It parses as var a = (b = 1). b is declared nowhere, so in strict code that inner assignment throws before a is set.",
        },
        {
          id: "d",
          text: "<code>typeof missing;</code>",
          why: 'typeof is the one operator allowed to ask about a name no scope declares. It answers "undefined" and does not throw.',
        },
      ],
      answers: ["b", "c"],
    },
    {
      id: "scope-window-let",
      chapter: "scope",
      level: "beginner",
      skill: "concept",
      section: "the-global-scope-has-two-halves",
      kind: "single",
      prompt:
        '<p>A classic script (no modules, no <code>"use strict"</code>) declares <code>var a = 1;</code> and <code>let b = 2;</code> at its top level. A second classic script on the same page, loaded later, runs <code>console.log(a, b, window.a, window.b)</code>. What does it print?</p>',
      choices: [
        {
          id: "a",
          text: "<code>1 2 1 2</code>",
          why: "Top-level let does not become a property of the global object. It lives in the declarative half of the global environment, so window.b is undefined.",
        },
        {
          id: "b",
          text: "A ReferenceError for <code>b</code>, because a let is private to its own script.",
          why: "Classic scripts share one global environment, including its declarative half, so the second script can read b by name.",
        },
        {
          id: "c",
          text: "<code>1 undefined 1 undefined</code>",
          why: "The bare name b is found: lookup checks the declarative half first, and b is there. Only the property access window.b misses.",
        },
        {
          id: "d",
          text: "<code>1 2 1 undefined</code>",
          why: "var a lands on the global object, so both a and window.a work. let b lands in the shared declarative half: the name works, the property does not exist.",
        },
      ],
      answer: "d",
    },
    {
      id: "scope-script-collision",
      chapter: "scope",
      level: "beginner",
      skill: "tradeoff",
      section: "scope-as-a-wall-keeping-names-private",
      kind: "single",
      prompt:
        "<p>A page loads six classic scripts written by three teams. Two of them declare <code>let config</code> at the top level, and the second one now fails with a SyntaxError and does not run. Which fix keeps each file's names private and stops the next collision too?</p>",
      choices: [
        {
          id: "a",
          text: "Change both declarations to var so the second one no longer throws.",
          why: "Two vars of one name do not throw, but they are one shared property on window: the second script silently overwrites the first one's config.",
        },
        {
          id: "b",
          text: "Load the files as modules and export only what other files need.",
          why: "Each module gets its own top-level scope, so names cannot collide. The cost: modules are strict and deferred, so sloppy code or code that expects to run in order may need fixes first.",
        },
        {
          id: "c",
          text: "Rename one of them to configB and add a comment warning the other teams.",
          why: "It fixes today's clash, but every top-level name is still shared by all six scripts, so the next team to pick a common name breaks the page again.",
        },
        {
          id: "d",
          text: "Assign both as window.config so they share a single object.",
          why: "That moves the collision onto the global object without an error: whichever script runs last wins, and the other team reads the wrong settings.",
        },
      ],
      answer: "b",
    },
    {
      id: "scope-lookup-cost",
      chapter: "scope",
      level: "beginner",
      skill: "estimate",
      section: "what-a-name-lookup-costs",
      kind: "single",
      prompt:
        "<p>A function nested five levels deep reads a <code>const</code> declared in the outermost function, ten million times in a hot loop, in V8. Roughly what does each read cost once the code is compiled to bytecode?</p>",
      choices: [
        {
          id: "a",
          text: "Five failed name comparisons and one hit, so about sixty million comparisons in all.",
          why: "That is how the language behaves on paper. Because scope is lexical, the engine resolved the name before running and does no comparisons at runtime.",
        },
        {
          id: "b",
          text: "A property lookup on the global object, sped up by a cache.",
          why: "Only globals are looked up as properties. A const in an enclosing function lives in a context slot, not on any object you can name.",
        },
        {
          id: "c",
          text: "A load from a fixed context slot a known number of hops up, plus a TDZ check.",
          why: "The depth and slot are baked into the instruction at compile time, so the cost is a few pointer hops whatever the nesting, the same on every iteration.",
        },
        {
          id: "d",
          text: "A search through every scope created since the program started.",
          why: "Lookup never visits scopes off the chain, and in compiled code it does not search at all: the slot's address is known in advance.",
        },
      ],
      answer: "c",
    },
    {
      id: "scope-lookup-order",
      chapter: "scope",
      level: "beginner",
      skill: "sequence",
      section: "the-lookup-step-by-step",
      kind: "order",
      prompt:
        "<p>A line inside an <code>if</code> block, inside a function, inside an ES module, reads a name. Put the places the engine checks in the order it checks them, until it finds a declaration.</p>",
      items: [
        { id: "block", text: "The if block the line is written in" },
        { id: "function", text: "The enclosing function's scope" },
        { id: "module", text: "The module's top-level scope" },
        {
          id: "declarative",
          text: "The global environment's declarative half: classic scripts' top-level let and const",
        },
        { id: "object", text: "The global object: built-ins and var globals" },
      ],
      why: "Lookup starts in the innermost scope and follows each outer reference in turn: block, function, module. A module's outer scope is the global environment, which checks its declarative half before the global object. If all of these miss, the read throws a ReferenceError.",
    },
  ],
};
