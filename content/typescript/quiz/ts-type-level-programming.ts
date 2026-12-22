import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tslevel-add-wide-number",
      chapter: "ts-type-level-programming",
      level: "advanced",
      skill: "diagnose",
      section: "numbers-from-tuple-lengths",
      kind: "single",
      prompt:
        '<p>A helper uses <code>type Add&lt;A extends number, B extends number&gt; = [...BuildTuple&lt;A&gt;, ...BuildTuple&lt;B&gt;]["length"]</code>, where <code>BuildTuple</code> grows an accumulator until <code>Acc["length"] extends N</code>. A caller passes a plain <code>number</code>, and <code>Add&lt;number, 1&gt;</code> comes out as <code>1</code>, with no error. Why?</p>',
      choices: [
        {
          id: "a",
          text: "The compiler gave up on an infinite recursion in <code>BuildTuple&lt;number&gt;</code> and quietly fell back to the last length it had reached.",
          why: "Giving up produces error TS2589 and an any, not a quiet literal. Here the recursion never starts.",
        },
        {
          id: "b",
          text: "The first check, <code>0 extends number</code>, is already true, so <code>BuildTuple&lt;number&gt;</code> returns an empty tuple.",
          why: "Every literal fits number, so the base case fires at once. The fix is to test number extends N first and return number.",
        },
        {
          id: "c",
          text: "number is treated as 0 whenever it appears in a tuple length position.",
          why: "There is no such conversion. The 0 comes from the empty accumulator's length, checked against number.",
        },
        {
          id: "d",
          text: "Spreading a tuple of unknown length drops it from the result.",
          why: "Spreading a non-tuple array gives a variadic tuple, not nothing. The tuple here really is empty, because BuildTuple stopped at once.",
        },
      ],
      answer: "b",
    },
    {
      id: "tslevel-widened-path",
      chapter: "ts-type-level-programming",
      level: "advanced",
      skill: "diagnose",
      section: "parsing-a-route-at-the-type-level",
      kind: "single",
      prompt:
        '<p><code>href&lt;Path extends string&gt;(path: Path, params: Params&lt;Path&gt;)</code> rejects <code>href("/users/:id", {})</code>. A teammate writes <code>let path = "/users/:id"; href(path, {});</code> and it compiles, then fails at run time. What happened?</p>',
      choices: [
        {
          id: "a",
          text: "<code>let</code> widens the type to <code>string</code>, <code>ParamNames&lt;string&gt;</code> is <code>never</code>, and <code>Params</code> becomes <code>{}</code>, which any object fits.",
          why: "Patterns only match literal types. A string matches neither branch, so the parser reports no parameters. A <code>string extends Path</code> guard should return <code>Record&lt;string, string&gt;</code> instead.",
        },
        {
          id: "b",
          text: "Type checking is skipped for variables declared with let, because they may change later.",
          why: "let variables are checked like any other. What changes is their type: the literal widens to string.",
        },
        {
          id: "c",
          text: "The parser ran on the variable's name, path, which contains no colon.",
          why: "Types never see variable names. They see the variable's type, which here is string.",
        },
        {
          id: "d",
          text: "The excess property check failed because the object literal was empty.",
          why: "An empty object has no excess properties. The real problem is that the required keys disappeared from the parameter type.",
        },
      ],
      answer: "a",
    },
    {
      id: "tslevel-custom-error",
      chapter: "ts-type-level-programming",
      level: "advanced",
      skill: "concept",
      section: "typed-queries",
      kind: "single",
      prompt:
        "<p>The chapter's <code>sql&lt;Q extends string&gt;(query: Check&lt;Q&gt;)</code> reports <code>Argument of type '\"select id, emial from users\"' is not assignable to parameter of type '\"unknown column: emial\"'</code>. What makes the readable message appear?</p>",
      choices: [
        {
          id: "a",
          text: "A compiler plugin that lets a type throw an error with a message.",
          why: "There is no such feature in the type language. The message is an ordinary string literal type.",
        },
        {
          id: "b",
          text: "Check returns never for bad input, and the compiler then explains in the error message why the parameter type became never.",
          why: "Returning never gives \"not assignable to parameter of type 'never'\", with no explanation. That is what the technique avoids.",
        },
        {
          id: "c",
          text: "Check returns the query itself when it is valid, and a string literal describing the problem when it is not.",
          why: "No argument can fit the message literal, so the parameter type, the message, is printed in the assignability error. It is the type-level stand-in for throw.",
        },
        {
          id: "d",
          text: "Template literal types always print their source text in error messages.",
          why: "The printed type is the result of Check, a literal the type computed, not the source of a template.",
        },
      ],
      answer: "c",
    },
    {
      id: "tslevel-equal-any",
      chapter: "ts-type-level-programming",
      level: "advanced",
      skill: "concept",
      section: "testing-type-level-code",
      kind: "multi",
      prompt:
        "<p>A test file uses <code>type NaiveEqual&lt;A, B&gt; = [A] extends [B] ? ([B] extends [A] ? true : false) : false</code>. Which of these pairs does it wrongly call equal, where the chapter's generic-function <code>Equal</code> says <code>false</code>? Choose every one.</p>",
      choices: [
        {
          id: "a",
          text: "<code>any</code> and <code>string</code>",
          why: "any is assignable both ways to everything, so mutual extends says true. A test would pass after the type collapsed to any.",
        },
        {
          id: "b",
          text: "<code>{ readonly a: 1 }</code> and <code>{ a: 1 }</code>",
          why: "readonly does not affect assignability, so mutual extends says true. The identity rule Equal relies on tells them apart.",
        },
        {
          id: "c",
          text: "<code>1 | 2</code> and <code>2 | 1</code>",
          why: "These really are the same type; both checks say true, and both are right.",
        },
        {
          id: "d",
          text: "<code>string</code> and <code>number</code>",
          why: "Neither is assignable to the other, so both checks say false, and both are right.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "tslevel-debug-order",
      chapter: "ts-type-level-programming",
      level: "advanced",
      skill: "sequence",
      section: "debugging-types",
      kind: "order",
      prompt:
        "<p>A recursive parser type gives <code>never</code> for an input you expected to work, and the hover only shows the alias name. Put the debugging steps in a sensible order.</p>",
      items: [
        {
          id: "expand",
          text: "Wrap the result in Prettify, or probe it with a deliberate wrong assignment, to see what it is.",
        },
        {
          id: "step",
          text: 'Copy the first pattern into a named alias with a "no match" marker in the false branch, and evaluate it on the input.',
        },
        { id: "fix", text: "Fix the pattern or branch that failed to match." },
        {
          id: "test",
          text: "Add the input as an <code>Expect&lt;Equal&lt;...&gt;&gt;</code> case so the bug cannot come back.",
        },
      ],
      why: "First see the actual result, since a hover can hide it behind an alias. Then evaluate one step at a time to find the pattern that failed, fix it, and lock the case in with a type test.",
    },
    {
      id: "tslevel-choose-tool",
      chapter: "ts-type-level-programming",
      level: "advanced",
      skill: "tradeoff",
      section: "when-type-level-code-is-worth-it",
      kind: "single",
      prompt:
        "<p>An app has about 400 routes, each defined by a file on disk such as <code>app/users/[id]/page.tsx</code>. The team wants <code>link()</code> calls to be checked: only real routes, with the right parameters. Which approach fits best?</p>",
      choices: [
        {
          id: "a",
          text: "The chapter's type-level parser, applied to a hand-written union of all 400 route patterns kept in one shared file.",
          why: "It works, but the truth lives in the file system, so the hand-written union drifts, and 400 parsed patterns cost compile time at every call.",
        },
        {
          id: "b",
          text: "A run-time check inside link() that throws for unknown routes.",
          why: "Useful as a safety net, but it reports mistakes only when that code runs, not when it is written.",
        },
        {
          id: "c",
          text: "A generator that reads the route files and writes a union of routes with their parameter types.",
          why: "The source of truth is outside TypeScript, so code generation keeps the types in step with it and gives the checker simple types to compare. Run it in CI so it cannot go stale.",
        },
        {
          id: "d",
          text: "Branded route strings created by an asRoute() function that every caller must use.",
          why: "A brand proves a value passed through asRoute, not that it names a real route with the right parameters.",
        },
      ],
      answer: "c",
    },
    {
      id: "tslevel-brand-runtime",
      chapter: "ts-type-level-programming",
      level: "advanced",
      skill: "concept",
      section: "branded-types-as-far-as-this-chapter-needs",
      kind: "single",
      prompt:
        '<p>With <code>type UserId = string &amp; { readonly [brand]: "UserId" }</code> and a validating <code>asUserId(raw)</code> that ends in <code>return raw as UserId</code>, what does a <code>UserId</code> look like when the program runs?</p>',
      choices: [
        {
          id: "a",
          text: "A String wrapper object carrying a hidden brand property.",
          why: "Nothing creates a wrapper. The cast is erased, so the value is the same primitive string that was passed in.",
        },
        {
          id: "b",
          text: "A plain string, identical to the input; the brand exists only for the checker.",
          why: "Brands cost nothing at run time, which is their appeal, and also why the only real check is the code inside asUserId.",
        },
        {
          id: "c",
          text: "A string whose prototype has been swapped so that instanceof UserId works.",
          why: "UserId is a type, not a class; there is nothing to use with instanceof, and primitives have no own prototype to swap.",
        },
        {
          id: "d",
          text: "A frozen object { value, brand } that JSON.stringify turns back into the string.",
          why: "No object is made. JSON.stringify({ id }) prints the string as is because it is just a string.",
        },
      ],
      answer: "b",
    },
  ],
};
