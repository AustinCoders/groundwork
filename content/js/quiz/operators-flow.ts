import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "ops-null-zero",
      chapter: "operators-flow",
      level: "beginner",
      skill: "concept",
      section: "equality-first-then-the-algorithm",
      kind: "single",
      prompt:
        "<p>A check reads <code>if (stock &gt;= 0)</code> and lets <code>null</code> through, yet <code>null == 0</code> is <code>false</code> in the same program. Why do the two operators disagree about <code>null</code>?</p>",
      choices: [
        {
          id: "a",
          text: "Because >= compares by identity, while == compares by value.",
          why: "Neither operator compares by identity here: both are working with primitives. The difference is in which conversions each one performs.",
        },
        {
          id: "b",
          text: "Because >= turns null into 0, while == never converts null.",
          why: "The relational operators convert both sides to numbers, so null >= 0 is 0 >= 0. Loose equality has no rule that converts null: it only equals undefined.",
        },
        {
          id: "c",
          text: "Because null is falsy, and >= tests truthiness before comparing.",
          why: "No comparison operator tests truthiness. Only conditions, !, && and || do that.",
        },
        {
          id: "d",
          text: "Because the engine treats null >= 0 as a typo and returns true.",
          why: "Nothing is treated as a typo. The result follows the relational comparison steps exactly: null becomes 0 and 0 >= 0 is true.",
        },
      ],
      answer: "b",
    },
    {
      id: "ops-volume-default",
      chapter: "operators-flow",
      level: "beginner",
      skill: "tradeoff",
      section: "and-the-nullish-operators",
      kind: "single",
      prompt:
        "<p>A media player reads <code>settings.volume</code>, which may be missing, <code>null</code>, or a number from 0 to 100. Users who set the volume to 0 report that it jumps back to 50 on reload. Which expression gives the right default?</p>",
      choices: [
        {
          id: "a",
          text: "<code>settings.volume || 50</code>",
          why: "This is the bug being reported. || replaces every falsy value, and 0 is falsy, so a muted player comes back at 50.",
        },
        {
          id: "b",
          text: "<code>settings.volume === undefined ? 50 : settings.volume</code>",
          why: "It keeps 0, but a stored null slips through as the volume. The prompt says null is one of the missing states.",
        },
        {
          id: "c",
          text: "<code>settings.volume ?? 50</code>",
          why: "?? falls back only for null and undefined, so a deliberate 0 survives and both missing states get 50.",
        },
        {
          id: "d",
          text: "<code>Number(settings.volume) || 50</code>",
          why: "Converting first changes nothing for 0, which is still falsy, and Number(null) is also 0, so both cases end up at 50.",
        },
      ],
      answer: "c",
    },
    {
      id: "ops-and-returns-zero",
      chapter: "operators-flow",
      level: "beginner",
      skill: "diagnose",
      section: "and-they-return-an-operand",
      kind: "single",
      prompt:
        '<p>A page builds a label with <code>const label = count &amp;&amp; count + " new messages"</code> and shows it. With no messages, the page shows a lone <code>0</code> instead of nothing. What is going on?</p>',
      choices: [
        {
          id: "a",
          text: "&& returned its left operand: 0 is falsy, so the label is 0.",
          why: "&& returns the first falsy operand, unchanged. It does not turn 0 into false, so 0 is what gets displayed. count > 0 && ... or a ternary avoids it.",
        },
        {
          id: "b",
          text: '&& evaluated both sides and joined them, giving "0 new messages" cut short.',
          why: "Short-circuit evaluation means the right side never runs when the left is falsy, so no string is built.",
        },
        {
          id: "c",
          text: "&& returned false, and the page converts false to the text 0.",
          why: "&& never manufactures a boolean. It returns one of its operands, and here that operand is the number 0 itself.",
        },
        {
          id: "d",
          text: 'count is the string "0", which is truthy, so the right side ran.',
          why: 'If that were so, the label would be "0 new messages". A lone 0 means the right side never ran.',
        },
      ],
      answer: "a",
    },
    {
      id: "ops-switch-form-value",
      chapter: "operators-flow",
      level: "beginner",
      skill: "diagnose",
      section: "branching-with-if-and-switch",
      kind: "single",
      prompt:
        "<p>A handler runs <code>switch (select.value)</code> with <code>case 1:</code>, <code>case 2:</code> and <code>case 3:</code>. Whatever the user picks, the <code>default</code> branch runs. The options' values are 1, 2 and 3. What is wrong?</p>",
      choices: [
        {
          id: "a",
          text: "switch needs a break after default, or default always runs.",
          why: "default runs only when no case matches, or when an earlier case falls into it. Adding a break does not make the cases match.",
        },
        {
          id: "b",
          text: "The cases need to be listed in descending order for switch to find them.",
          why: "switch compares case by case from the top in any order; the order only matters for which body runs first and for fall-through.",
        },
        {
          id: "c",
          text: "switch uses ==, and the value has stray spaces that stop it matching.",
          why: "switch uses ===, not ==. Even without spaces, a string never strictly equals a number.",
        },
        {
          id: "d",
          text: "select.value is a string, and switch matches with ===.",
          why: "Form values are always strings. Converting once, switch (Number(select.value)), keeps the strict match but on the right type.",
        },
      ],
      answer: "d",
    },
    {
      id: "ops-trace-loose-equality",
      chapter: "operators-flow",
      level: "beginner",
      skill: "sequence",
      section: "equality-first-then-the-algorithm",
      kind: "order",
      prompt:
        "<p>The engine evaluates <code>[] == false</code> with the loose equality algorithm. Put the conversions in the order they happen.</p>",
      items: [
        { id: "bool", text: "The boolean false becomes the number 0." },
        { id: "prim", text: 'The array becomes a primitive: valueOf gives the array back, so toString gives "".' },
        { id: "str", text: "The empty string becomes the number 0." },
        { id: "same", text: "Both sides are numbers, so 0 === 0 gives true." },
      ],
      why: 'The boolean rule comes before the object rule, so false turns into 0 first. Then the array, being an object compared with a primitive, goes through ToPrimitive and becomes "". A string against a number converts to a number, and with equal types the strict comparison finishes it.',
    },
    {
      id: "ops-for-in-array",
      chapter: "operators-flow",
      level: "beginner",
      skill: "diagnose",
      section: "loops",
      kind: "single",
      prompt:
        '<p>This loop numbers a list: <code>for (const i in items) out.push((i + 1) + ". " + items[i])</code>. For <code>["tea", "milk"]</code> it produces <code>"01. tea"</code> and <code>"11. milk"</code>, and on one page it also prints a line for a key called <code>"last"</code>. What is the cause?</p>',
      choices: [
        {
          id: "a",
          text: "The array has holes, which for...in fills with string placeholders.",
          why: "for...in skips holes rather than filling them, and this array has none. The odd numbering comes from the type of the keys.",
        },
        {
          id: "b",
          text: "for...in visits enumerable keys, as strings, so i + 1 joins text.",
          why: 'Keys are always strings, so "0" + 1 is "01", and any enumerable property on the array or its prototype, such as "last", is visited too. A counting for loop, or for...of with its own counter, fixes both.',
        },
        {
          id: "c",
          text: "The + operator always joins when one side is a number and the other an array element.",
          why: "+ joins only when one side is a string. Here that string is the key i itself, which for...in hands out as text.",
        },
        {
          id: "d",
          text: "for...in visits indexes in a random order, so the counter drifts.",
          why: "The order of for...in is defined: integer-like keys come first in ascending order. The output is in order; only the numbering is wrong.",
        },
      ],
      answer: "b",
    },
    {
      id: "ops-logical-assignment",
      chapter: "operators-flow",
      level: "beginner",
      skill: "concept",
      section: "logical-assignment-and",
      kind: "multi",
      prompt:
        "<p>A module caches a result with <code>cache.data ||= load()</code>, where <code>cache</code> is declared with <code>const</code>. Which statements are true? Choose every one that is.</p>",
      choices: [
        {
          id: "a",
          text: "When cache.data is already truthy, load() is not called.",
          why: "||= short-circuits like ||: if the left side decides the answer, the right side is never evaluated.",
        },
        {
          id: "b",
          text: "It behaves exactly like cache.data = cache.data || load() in every case.",
          why: "Not quite. The long form always writes, even the same value back; ||= skips the write when data is truthy. On a frozen cache the long form throws a TypeError and ||= does not.",
        },
        {
          id: "c",
          text: "If load() returns 0, the next run calls load() again.",
          why: "0 is falsy, so the cached 0 does not count as present and ||= runs load() again. ??= would keep it.",
        },
        {
          id: "d",
          text: "It throws a TypeError, because cache was declared with const.",
          why: "const stops cache from being rebound to another object. Writing a property of the object it holds is allowed.",
        },
      ],
      answers: ["a", "c"],
    },
  ],
};
