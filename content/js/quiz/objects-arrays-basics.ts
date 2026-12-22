import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "objarr-object-as-key",
      chapter: "objects-arrays-basics",
      level: "beginner",
      skill: "diagnose",
      section: "dot-brackets-and-computed-keys",
      kind: "single",
      prompt:
        "<p>A cache stores results per request object: <code>cache[req] = result</code>, where <code>cache</code> is a plain <code>{}</code> and each <code>req</code> is a different object. Every lookup returns the result of the most recent request, whichever request you pass. Why?</p>",
      choices: [
        {
          id: "a",
          text: "A plain object can hold only one property at a time when the keys used are objects.",
          why: "A plain object holds any number of properties. The problem is that all these writes go to the same property.",
        },
        {
          id: "b",
          text: 'Every request object becomes the string "[object Object]", so all share one key.',
          why: "Property keys are strings or symbols. An object key is converted with toString, and every plain object gives the same string, so each write overwrites the last.",
        },
        {
          id: "c",
          text: "The cache compares request objects by contents, and all the requests look alike.",
          why: "Nothing compares contents here. The key is turned into a string before any lookup, and that string is the same for every plain object.",
        },
        {
          id: "d",
          text: 'Bracket access reads the variable name req, so every write uses the key "req".',
          why: 'That is what dot access does: cache.req would use the key "req". Brackets evaluate req and convert its value to a key.',
        },
      ],
      answer: "b",
    },
    {
      id: "objarr-key-order",
      chapter: "objects-arrays-basics",
      level: "beginner",
      skill: "concept",
      section: "the-order-keys-come-back-in",
      kind: "single",
      prompt:
        '<p>An object is built by adding keys in this order: <code>"zeta"</code>, <code>"20"</code>, <code>"alpha"</code>, <code>"3"</code>, <code>"-5"</code>. In what order does <code>Object.keys</code> list them?</p>',
      choices: [
        {
          id: "a",
          text: "zeta, 20, alpha, 3, -5: exactly the insertion order.",
          why: 'Insertion order applies only to the non-index string keys. Array-index keys such as "3" and "20" are pulled to the front.',
        },
        {
          id: "b",
          text: "-5, 3, 20, alpha, zeta: everything sorted.",
          why: 'Only array-index keys are sorted. "-5" is not an array index, and text keys keep insertion order rather than being sorted.',
        },
        {
          id: "c",
          text: "20, 3, zeta, alpha, -5: index keys first, compared as strings like other keys.",
          why: "Index keys come first, but in ascending numeric order, so 3 comes before 20.",
        },
        {
          id: "d",
          text: "3, 20, zeta, alpha, -5: indices ascending, then insertion order.",
          why: 'Array-index keys come first in numeric order, then the other string keys as they were added. "-5" is not an index, so it stays in its insertion place.',
        },
      ],
      answer: "d",
    },
    {
      id: "objarr-tally-constructor",
      chapter: "objects-arrays-basics",
      level: "beginner",
      skill: "diagnose",
      section: "does-it-have-the-key-in-hasown-and",
      kind: "single",
      prompt:
        '<p>A word counter does <code>counts[word] = (counts[word] ?? 0) + 1</code> with <code>counts = {}</code>. It works on most text, but after the word "constructor" appears, that count is a long string ending in <code>1</code> instead of a number. What is the smallest correct fix?</p>',
      choices: [
        {
          id: "a",
          text: "Replace ?? with ||, so any existing value is treated as a starting count.",
          why: "counts.constructor is the inherited Object function, which is truthy, so || keeps it just as ?? does. The bug stays.",
        },
        {
          id: "b",
          text: "Use word in counts to decide whether to start from 0.",
          why: 'in also finds inherited keys, so "constructor" in counts is true even on an empty object and the bug stays.',
        },
        {
          id: "c",
          text: "Start from 0 unless Object.hasOwn(counts, word) is true.",
          why: "Only own keys count as already seen, so the inherited constructor is ignored and the count starts at 0. A Map would also work.",
        },
        {
          id: "d",
          text: "Convert each word with String(word) before using it as a key.",
          why: "The words are already strings. The problem is that one of them names a key every plain object inherits.",
        },
      ],
      answer: "c",
    },
    {
      id: "objarr-sort-numbers",
      chapter: "objects-arrays-basics",
      level: "beginner",
      skill: "diagnose",
      section: "sort-compares-strings-unless-you-say-otherwise",
      kind: "multi",
      prompt:
        "<p>A dashboard must show <code>scores</code> (an array of numbers) from lowest to highest, and another panel reads the same <code>scores</code> array in its original order. Which of these lines produce the sorted list correctly <em>and</em> leave <code>scores</code> unchanged? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "<code>scores.toSorted((a, b) =&gt; a - b)</code>",
          why: "toSorted returns a new array, and a - b is negative when a should come first, so this sorts numerically without touching scores.",
        },
        {
          id: "b",
          text: "<code>scores.sort((a, b) =&gt; a - b)</code>",
          why: "The order is right, but sort mutates scores in place and returns that same array, so the other panel sees it reordered.",
        },
        {
          id: "c",
          text: "<code>[...scores].sort((a, b) =&gt; a - b)</code>",
          why: "Spread makes a new array first, so sort reorders only the copy. This was the usual idiom before toSorted.",
        },
        {
          id: "d",
          text: "<code>scores.toSorted()</code>",
          why: "It leaves scores alone, but with no comparator it compares the numbers as strings, so 100 comes before 9.",
        },
        {
          id: "e",
          text: "<code>scores.toSorted((a, b) =&gt; a &gt; b)</code>",
          why: "A boolean becomes 1 or 0 and is never negative, so the sort is never told that a comes first. The result can be unsorted.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "objarr-reduce-trace",
      chapter: "objects-arrays-basics",
      level: "beginner",
      skill: "concept",
      section: "map-filter-find-and-reduce-are-one-for-loop",
      kind: "single",
      prompt:
        "<p>What does <code>[4, 1, 3].reduce((acc, n) =&gt; acc * 10 + n)</code> return, with no initial value?</p>",
      choices: [
        {
          id: "a",
          text: "413: acc starts as 4 and the calls run for 1 and then 3.",
          why: "With no initial value, the first element is the starting accumulator. Then 4 * 10 + 1 = 41, and 41 * 10 + 3 = 413.",
        },
        {
          id: "b",
          text: "4130: acc starts as 0 and every element is visited.",
          why: "Starting from 0 and visiting all three would give 0, 4, 41, 413, which is still 413. Nothing multiplies a fourth time.",
        },
        {
          id: "c",
          text: "It throws a TypeError, because reduce needs an initial value.",
          why: "reduce throws only when there is no initial value and the array is empty. Here it uses the first element.",
        },
        {
          id: "d",
          text: "undefined, because the callback does not use a return statement.",
          why: "An arrow with an expression body returns that expression, so every call returns acc * 10 + n.",
        },
      ],
      answer: "a",
    },
    {
      id: "objarr-default-null",
      chapter: "objects-arrays-basics",
      level: "beginner",
      skill: "diagnose",
      section: "destructuring-rest-and-spread",
      kind: "single",
      prompt:
        '<p>A function is declared <code>function render({ title = "Untitled", tags = [] } = {})</code>. An API response passes <code>{ title: null, tags: null }</code>, and the page shows <code>null</code> as the title and then crashes on <code>tags.length</code>. Why did the defaults not apply?</p>',
      choices: [
        {
          id: "a",
          text: "Defaults in a parameter pattern only work when the whole argument is missing.",
          why: "Defaults inside the pattern apply per property. The = {} at the end is the one that applies to the whole argument.",
        },
        {
          id: "b",
          text: "Defaults apply only to undefined values; null is a real value.",
          why: "Defaults fire for missing or undefined values only. null passes straight through, so title is null and tags is null.",
        },
        {
          id: "c",
          text: "The defaults were evaluated once, when the function was declared, and then reused.",
          why: "Defaults are evaluated on each call that needs them. The issue is that null does not trigger them at all.",
        },
        {
          id: "d",
          text: "Object patterns match by position, so title and tags read the wrong properties.",
          why: "Object patterns match by key. Array patterns are the ones that match by position.",
        },
      ],
      answer: "b",
    },
    {
      id: "objarr-dedupe-cost",
      chapter: "objects-arrays-basics",
      level: "beginner",
      skill: "tradeoff",
      section: "what-it-costs",
      kind: "single",
      prompt:
        "<p>A page receives 100,000 tag strings and must keep one copy of each, in first-seen order. The current code is <code>tags.filter((t, i) =&gt; tags.indexOf(t) === i)</code>, and it freezes the page for seconds. Which replacement fits best?</p>",
      choices: [
        {
          id: "a",
          text: "Keep the filter, but use includes instead of indexOf, which is faster.",
          why: "includes is still a linear scan, so the whole thing stays quadratic: up to 100,000 scans of up to 100,000 elements.",
        },
        {
          id: "b",
          text: "Sort the tags first, then drop each tag equal to the one before it.",
          why: "That is O(n log n) and works, but it loses the first-seen order the page needs.",
        },
        {
          id: "c",
          text: "[...new Set(tags)]: one pass, and first-seen order is kept.",
          why: "Building a Set is about O(n) on average, each has or add is close to constant time, and a Set remembers insertion order.",
        },
        {
          id: "d",
          text: "Build an object with a key per tag, then read Object.keys of it.",
          why: 'It is linear, but keys like "10" or "2" would be listed first in numeric order, breaking first-seen order.',
        },
      ],
      answer: "c",
    },
    {
      id: "objarr-reduce-steps",
      chapter: "objects-arrays-basics",
      level: "beginner",
      skill: "sequence",
      section: "map-filter-find-and-reduce-are-one-for-loop",
      kind: "order",
      prompt:
        "<p>You call <code>arr.reduce(fn)</code> with <strong>no</strong> initial value. Put the steps the method takes in the order it takes them.</p>",
      items: [
        { id: "empty", text: "If the array is empty, throw a TypeError." },
        { id: "seed", text: "Take the element at index 0 as the accumulator." },
        { id: "call", text: "Call fn(accumulator, arr[1], 1, arr)." },
        { id: "store", text: "Make the value fn returned the new accumulator." },
        { id: "finish", text: "After the last index, return the accumulator." },
      ],
      why: "With no initial value there must be a first element to seed the accumulator, so the empty check comes first. The loop then starts at index 1, and each returned value is handed to the next call; the last one returned is the result.",
    },
  ],
};
