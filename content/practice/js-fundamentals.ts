import type { Exercise } from "../types";

export const jsFundamentals: Exercise[] = [
{
    id: "ex-typeof-guard",
    chapter: "types-values",
    level: "beginner",
    title: "Fix typeof's two lies",
    brief:
      '<p><code>typeof</code> reports <code>"object"</code> for both arrays and <code>null</code>. Write <code>kindOf(value)</code> that tells the truth:</p><ul><li>an array &rarr; <code>"array"</code></li><li><code>null</code> &rarr; <code>"null"</code></li><li>anything else &rarr; whatever <code>typeof</code> says</li></ul>',
    starter:
      'function kindOf(value) {\n  // TODO: handle arrays and null, then fall back to typeof\n}\n\nconsole.log(kindOf([1, 2, 3])); // "array"\nconsole.log(kindOf(null));      // "null"\nconsole.log(kindOf("hi"));      // "string"\n',
    hints: [
      "Array.isArray(value) is the only reliable array check.",
      "Test for null BEFORE you fall back to typeof — order matters here.",
    ],
    solution:
      'function kindOf(value) {\n  if (Array.isArray(value)) return "array";\n  if (value === null) return "null";\n  return typeof value;\n}\n',
    tests: [
      {
        name: 'arrays report "array"',
        body: 'assert.equal(kindOf([]), "array");\nassert.equal(kindOf([1, 2]), "array");',
      },
      {
        name: 'null reports "null"',
        body: 'assert.equal(kindOf(null), "null");',
      },
      {
        name: "primitives still use typeof",
        body: 'assert.equal(kindOf(42), "number");\nassert.equal(kindOf("a"), "string");\nassert.equal(kindOf(true), "boolean");\nassert.equal(kindOf(undefined), "undefined");',
      },
      {
        name: "functions and objects are unchanged",
        body: 'assert.equal(kindOf(function () {}), "function");\nassert.equal(kindOf({}), "object");',
      },
      { name: "nested and sparse arrays are still arrays", body: "assert.equal(kindOf([[]]), \"array\");\nassert.equal(kindOf(new Array(3)), \"array\");" },
      { name: "an object with no prototype is an object", body: "assert.equal(kindOf(Object.create(null)), \"object\");" },
      { name: "bigint and symbol keep their own names", body: "assert.equal(kindOf(10n), \"bigint\");\nassert.equal(kindOf(Symbol(\"s\")), \"symbol\");" },
      { name: "NaN and Infinity are numbers", body: "assert.equal(kindOf(NaN), \"number\");\nassert.equal(kindOf(Infinity), \"number\");" },
      { name: "empty string and zero are not null", body: "assert.equal(kindOf(\"\"), \"string\");\nassert.equal(kindOf(0), \"number\");\nassert.equal(kindOf(false), \"boolean\");" },
    ],
  },
{
    id: "ex-falsy-filter",
    chapter: "types-values",
    level: "beginner",
    title: "Keep only the truthy values",
    brief:
      "<p>Write <code>keepTruthy(list)</code> which returns a <b>new</b> array containing only the truthy values.</p><p>The original array must not change — that is half the exercise.</p>",
    starter:
      'function keepTruthy(list) {\n  // TODO: return a new array with the falsy values removed\n}\n\nconst messy = [0, 1, "", null, "a", NaN, false, 2];\nconsole.log(keepTruthy(messy)); // [1, "a", 2]\nconsole.log(messy.length);      // still 8\n',
    hints: [
      "filter() already returns a new array — nothing needs to be mutated.",
      "A value is truthy when Boolean(value) is true, so the callback can be as short as (v) => v.",
    ],
    solution:
      "function keepTruthy(list) {\n  return list.filter(function (value) {\n    return Boolean(value);\n  });\n}\n",
    tests: [
      {
        name: "removes all eight falsy values",
        body: 'assert.deepEqual(keepTruthy([0, 1, "", null, "a", NaN, false, 2, undefined]), [1, "a", 2]);',
      },
      {
        name: "keeps [] and {} — they are truthy",
        body: "assert.equal(keepTruthy([[], {}, 0]).length, 2);",
      },
      {
        name: "does not touch the original",
        body: "const src = [0, 1, 2];\nkeepTruthy(src);\nassert.deepEqual(src, [0, 1, 2]);",
      },
      {
        name: "returns a different array",
        body: "const src = [1, 2];\nassert.notEqual(keepTruthy(src), src);",
      },
      { name: "an empty list gives an empty list", body: "assert.deepEqual(keepTruthy([]), []);" },
      { name: "the strings \"false\", \"0\" and \" \" are truthy", body: "assert.deepEqual(keepTruthy([\"false\", \"0\", \" \", \"\"]), [\"false\", \"0\", \" \"]);" },
      { name: "negative zero and bigint zero are removed", body: "assert.deepEqual(keepTruthy([-0, 0n, 1n]), [1n]);" },
      { name: "the order of what is kept does not change", body: "assert.deepEqual(keepTruthy([3, 0, 1, \"\", 2]), [3, 1, 2]);" },
      { name: "functions and objects are kept by reference", body: "const f = () => 1;\nconst o = {};\nconst out = keepTruthy([f, 0, o]);\nassert.equal(out.length, 2);\nassert.equal(out[0], f);\nassert.equal(out[1], o);" },
      { name: "a long list", body: "const list = Array.from({ length: 20000 }, (_, i) => (i % 2 ? i : 0));\nassert.equal(keepTruthy(list).length, 10000);" },
    ],
  },
{
    id: "ex-copy-share",
    chapter: "types-values",
    level: "beginner",
    title: "Copy without sharing",
    brief:
      "<p><code>{ ...obj }</code> copies only the top level, so nested objects stay shared.</p><p>Write <code>copyProfile(profile)</code> that returns a copy where <b>nothing</b> is shared with the original — change the copy and the original must stay exactly as it was.</p>",
    starter:
      'const profile = {\n  name: "Akshat",\n  tags: ["js", "css"],\n  address: { city: "Indore" },\n};\n\nfunction copyProfile(input) {\n  // TODO: a copy that shares nothing with the original\n}\n\nconst copy = copyProfile(profile);\ncopy.address.city = "Pune";\nconsole.log(profile.address.city); // still "Indore"\n',
    hints: [
      "structuredClone(value) is the modern one-liner: deep, and it keeps Dates, Maps and Sets.",
      "The old hack JSON.parse(JSON.stringify(x)) also works here, but it silently destroys Dates, functions and undefined.",
    ],
    solution: "function copyProfile(input) {\n  return structuredClone(input);\n}\n",
    tests: [
      {
        name: "the copy has the same data",
        body: 'const src = { name: "A", tags: ["x"], address: { city: "Indore" } };\nassert.deepEqual(copyProfile(src), src);',
      },
      {
        name: "the top level is a new object",
        body: 'const src = { name: "A", address: { city: "Indore" } };\nassert.notEqual(copyProfile(src), src);',
      },
      {
        name: "nested objects are new too",
        body: 'const src = { address: { city: "Indore" } };\nassert.notEqual(copyProfile(src).address, src.address);',
      },
      {
        name: "changing the copy leaves the original alone",
        body: 'const src = { tags: ["js"], address: { city: "Indore" } };\nconst out = copyProfile(src);\nout.address.city = "Pune";\nout.tags.push("css");\nassert.equal(src.address.city, "Indore");\nassert.equal(src.tags.length, 1);',
      },
      { name: "dates survive the copy as dates", body: "const src = { when: new Date(5) };\nconst out = copyProfile(src);\nassert.notEqual(out.when, src.when);\nassert.equal(out.when.getTime(), 5);\nassert.equal(out.when instanceof Date, true);" },
      { name: "arrays of objects are copied deeply", body: "const src = { items: [{ id: 1 }, { id: 2 }] };\nconst out = copyProfile(src);\nout.items[0].id = 99;\nassert.equal(src.items[0].id, 1);" },
      { name: "nested arrays are copied deeply", body: "const src = { grid: [[1, 2], [3]] };\nconst out = copyProfile(src);\nout.grid[0].push(9);\nassert.equal(src.grid[0].length, 2);" },
      { name: "undefined and null values are kept", body: "const out = copyProfile({ a: undefined, b: null });\nassert.equal(\"a\" in out, true);\nassert.equal(out.b, null);" },
      { name: "an empty object", body: "const src = {};\nconst out = copyProfile(src);\nassert.deepEqual(out, {});\nassert.notEqual(out, src);" },
      { name: "five levels deep", body: "const src = { a: { b: { c: { d: { e: 1 } } } } };\nconst out = copyProfile(src);\nout.a.b.c.d.e = 2;\nassert.equal(src.a.b.c.d.e, 1);" },
    ],
  },
{
    id: "ex-defaults-nullish",
    chapter: "operators-flow",
    level: "beginner",
    title: "Defaults that respect 0",
    brief:
      '<p>Write <code>settingsFor(user)</code> that returns <code>{ theme, fontSize, city }</code>.</p><ul><li>defaults: <code>"paper"</code>, <code>16</code>, <code>"Unknown"</code></li><li>a <code>fontSize</code> of <code>0</code> is a real answer and must survive</li><li><code>settingsFor()</code> with no argument must not crash</li></ul>',
    starter:
      'function settingsFor(user) {\n  // TODO: use ?. and ?? — not ||\n}\n\nconsole.log(settingsFor({ fontSize: 0 }));                     // fontSize stays 0\nconsole.log(settingsFor({ address: { city: "Indore" } }));     // city: "Indore"\nconsole.log(settingsFor());                                    // all defaults\n',
    hints: [
      "|| falls back on every falsy value, including 0. ?? only falls back on null and undefined.",
      "user?.address?.city stops safely at the first null or undefined instead of throwing.",
    ],
    solution:
      'function settingsFor(user) {\n  return {\n    theme: user?.theme ?? "paper",\n    fontSize: user?.fontSize ?? 16,\n    city: user?.address?.city ?? "Unknown",\n  };\n}\n',
    tests: [
      {
        name: "fills in every default",
        body: 'assert.deepEqual(settingsFor({}), { theme: "paper", fontSize: 16, city: "Unknown" });',
      },
      {
        name: "keeps a fontSize of 0",
        body: "assert.equal(settingsFor({ fontSize: 0 }).fontSize, 0);",
      },
      {
        name: "keeps an empty-string theme",
        body: 'assert.equal(settingsFor({ theme: "" }).theme, "");',
      },
      {
        name: "reads the nested city",
        body: 'assert.equal(settingsFor({ address: { city: "Indore" } }).city, "Indore");',
      },
      {
        name: "survives no argument at all",
        body: 'assert.deepEqual(settingsFor(), { theme: "paper", fontSize: 16, city: "Unknown" });\nassert.equal(settingsFor(null).city, "Unknown");',
      },
      { name: "null values fall back to defaults, not just missing keys", body: "assert.deepEqual(settingsFor({ theme: null, fontSize: null }), { theme: \"paper\", fontSize: 16, city: \"Unknown\" });" },
      { name: "a negative fontSize is still a real value", body: "assert.equal(settingsFor({ fontSize: -5 }).fontSize, -5);" },
      { name: "address present but without a city falls back, and a null address does too", body: "assert.equal(settingsFor({ address: {} }).city, \"Unknown\");\nassert.equal(settingsFor({ address: null }).city, \"Unknown\");" },
    ],
  },
{
    id: "ex-loop-fix",
    chapter: "scope-functions",
    level: "beginner",
    title: "3 3 3 → 0 1 2",
    brief:
      "<p>The loop below schedules three timers and they all print <b>3</b>, because <code>var</code> gives the whole loop one shared <code>i</code>.</p><p>Fix <code>scheduleLogs(push)</code> so the three calls record <b>0, 1, 2</b> instead.</p>",
    starter:
      "function scheduleLogs(push) {\n  for (var i = 0; i < 3; i++) {\n    setTimeout(function () {\n      push(i);\n    }, 10);\n  }\n}\n\nconst seen = [];\nscheduleLogs(function (n) { seen.push(n); });\nsetTimeout(function () { console.log(seen); }, 60); // want [0, 1, 2]\n",
    hints: [
      "let creates a fresh binding for every turn of the loop; var creates one for the whole function.",
      "If you must keep var, wrap the body in an IIFE that captures the current value as a parameter.",
    ],
    solution:
      "function scheduleLogs(push) {\n  for (let i = 0; i < 3; i++) {\n    setTimeout(function () {\n      push(i);\n    }, 10);\n  }\n}\n",
    tests: [
      {
        name: "records 0, 1, 2 — not 3, 3, 3",
        body: "const seen = [];\nscheduleLogs(function (n) { seen.push(n); });\nawait new Promise(function (r) { setTimeout(r, 80); });\nassert.deepEqual(seen, [0, 1, 2]);",
      },
      {
        name: "still schedules exactly three calls",
        body: "let calls = 0;\nscheduleLogs(function () { calls++; });\nawait new Promise(function (r) { setTimeout(r, 80); });\nassert.equal(calls, 3);",
      },
      { name: "it never records 3", body: "const seen = [];\nscheduleLogs((n) => seen.push(n));\nawait new Promise((r) => setTimeout(r, 80));\nassert.equal(seen.includes(3), false);\nassert.equal(seen.length, 3);" },
      { name: "each call receives exactly one argument", body: "const argCounts = [];\nscheduleLogs(function () { argCounts.push(arguments.length); });\nawait new Promise((r) => setTimeout(r, 80));\nassert.deepEqual(argCounts, [1, 1, 1]);" },
      { name: "nothing is recorded synchronously", body: "const seen = [];\nscheduleLogs((n) => seen.push(n));\nassert.equal(seen.length, 0);\nawait new Promise((r) => setTimeout(r, 80));" },
      { name: "two separate calls do not interfere", body: "const a = [], b = [];\nscheduleLogs((n) => a.push(n));\nscheduleLogs((n) => b.push(n));\nawait new Promise((r) => setTimeout(r, 80));\nassert.deepEqual(a, [0, 1, 2]);\nassert.deepEqual(b, [0, 1, 2]);" },
      { name: "the values are numbers", body: "const seen = [];\nscheduleLogs((n) => seen.push(typeof n));\nawait new Promise((r) => setTimeout(r, 80));\nassert.deepEqual(seen, [\"number\", \"number\", \"number\"]);" },
      { name: "the three timers run together, not one after another", body: "let done = 0;\nconst t0 = Date.now();\nlet finished = 0;\nscheduleLogs(() => { done++; finished = Date.now() - t0; });\nawait new Promise((r) => setTimeout(r, 80));\nassert.equal(done, 3);\nassert.ok(finished < 60, \"took \" + finished + \"ms\");" },
    ],
  },
{
    id: "ex-closure-counter",
    chapter: "closures",
    level: "beginner",
    title: "A counter nobody can cheat",
    brief:
      "<p>Write <code>makeCounter()</code> returning <code>{ inc, dec, get }</code>.</p><ul><li><code>inc()</code> and <code>dec()</code> move the count and return the new value</li><li><code>get()</code> reads it</li><li>the count itself must be <b>unreachable</b> from outside — no <code>counter.count</code></li><li>two counters must not share anything</li></ul>",
    starter:
      "function makeCounter() {\n  // TODO: keep the count in the closure, not on the object\n}\n\nconst c = makeCounter();\nc.inc();\nc.inc();\nconsole.log(c.get());   // 2\nconsole.log(c.count);   // undefined — it is private\n",
    hints: [
      "Declare `let count = 0` inside makeCounter and return an object of small functions that touch it.",
      "Because the returned functions were written inside makeCounter, they keep a live link to that variable after it returns.",
    ],
    solution:
      "function makeCounter() {\n  let count = 0;\n  return {\n    inc: function () { return ++count; },\n    dec: function () { return --count; },\n    get: function () { return count; },\n  };\n}\n",
    tests: [
      {
        name: "counts up and down",
        body: "const c = makeCounter();\nc.inc();\nc.inc();\nc.inc();\nc.dec();\nassert.equal(c.get(), 2);",
      },
      {
        name: "inc returns the new value",
        body: "const c = makeCounter();\nassert.equal(c.inc(), 1);\nassert.equal(c.inc(), 2);",
      },
      {
        name: "starts at 0",
        body: "assert.equal(makeCounter().get(), 0);",
      },
      {
        name: "the count is private",
        body: "const c = makeCounter();\nc.inc();\nassert.equal(c.count, undefined);",
      },
      {
        name: "two counters are independent",
        body: "const a = makeCounter();\nconst b = makeCounter();\na.inc();\na.inc();\nb.inc();\nassert.equal(a.get(), 2);\nassert.equal(b.get(), 1);",
      },
      { name: "dec returns the new value, and count can go negative", body: "const c = makeCounter();\nassert.equal(c.dec(), -1);\nassert.equal(c.dec(), -2);" },
      { name: "get() does not change the count", body: "const c = makeCounter();\nc.inc();\nc.get();\nc.get();\nassert.equal(c.get(), 1);" },
      { name: "inc still works when pulled off the object (no this needed)", body: "const c = makeCounter();\nconst inc = c.inc;\ninc();\ninc();\nassert.equal(c.get(), 2);" },
    ],
  },
{
    id: "ex-once",
    chapter: "closures",
    level: "intermediate",
    title: "once() — run it a single time",
    brief:
      "<p>Write <code>once(fn)</code> which returns a new function that calls <code>fn</code> <b>at most once</b>.</p><p>Every later call returns the first result without calling <code>fn</code> again. Arguments and <code>this</code>-free usage are enough here.</p>",
    starter:
      'function once(fn) {\n  // TODO: remember whether it has run, and what it returned\n}\n\nlet setups = 0;\nconst setup = once(function (name) {\n  setups++;\n  return "ready:" + name;\n});\n\nconsole.log(setup("app")); // "ready:app"\nconsole.log(setup("app")); // "ready:app" — cached\nconsole.log(setups);       // 1\n',
    hints: [
      "You need two variables in the closure: a `called` flag and the saved `result`.",
      "Do not test the saved result for undefined — a function that legitimately returns undefined would then run twice. Use the flag.",
    ],
    solution:
      "function once(fn) {\n  let called = false;\n  let result;\n  return function () {\n    if (!called) {\n      called = true;\n      result = fn.apply(null, arguments);\n    }\n    return result;\n  };\n}\n",
    tests: [
      {
        name: "calls the original exactly once",
        body: "let n = 0;\nconst f = once(function () { n++; });\nf();\nf();\nf();\nassert.equal(n, 1);",
      },
      {
        name: "passes the arguments through",
        body: "const f = once(function (a, b) { return a + b; });\nassert.equal(f(2, 3), 5);",
      },
      {
        name: "returns the first result forever",
        body: "let n = 0;\nconst f = once(function () { return ++n; });\nassert.equal(f(), 1);\nassert.equal(f(), 1);",
      },
      {
        name: "works when the function returns undefined",
        body: "let n = 0;\nconst f = once(function () { n++; });\nf();\nf();\nassert.equal(n, 1);",
      },
      {
        name: "each wrapper is independent",
        body: "let n = 0;\nconst make = function () { return once(function () { return ++n; }); };\nconst a = make();\nconst b = make();\nassert.equal(a(), 1);\nassert.equal(b(), 2);",
      },
      { name: "if the wrapped function throws, later calls do not run it again", body: "let n = 0;\nconst f = once(function () { n++; throw new Error(\"boom\"); });\nlet threw = false;\ntry { f(); } catch (e) { threw = true; }\nassert.ok(threw);\nf();\nf();\nassert.equal(n, 1);" },
      { name: "returns the cached result even when called with different arguments", body: "const f = once(function (a, b) { return a + b; });\nassert.equal(f(2, 3), 5);\nassert.equal(f(100, 200), 5);" },
      { name: "the wrapped function receives no arguments if none are passed", body: "let received;\nconst f = once(function () { received = arguments.length; });\nf();\nassert.equal(received, 0);" },
    ],
  },
{
    id: "ex-curry-multiply",
    chapter: "scope-functions",
    level: "intermediate",
    title: "A function that returns a function",
    brief:
      "<p>Write <code>multiplyBy(n)</code> which returns a <b>new function</b> that multiplies whatever it is given by <code>n</code>.</p><p>Then use it to build <code>double</code> and <code>triple</code>. Each returned function keeps its own <code>n</code> — that is the closure doing the work.</p>",
    starter:
      "function multiplyBy(n) {\n  // TODO: return a function\n}\n\nconst double = multiplyBy(2);\nconst triple = multiplyBy(3);\n\nconsole.log(double(5)); // 10\nconsole.log(triple(5)); // 15\nconsole.log([1, 2, 3].map(double)); // [2, 4, 6]\n",
    hints: [
      "The outer function's job is only to remember n. The inner one does the maths.",
      "As an arrow it is one line: const multiplyBy = (n) => (x) => x * n;",
    ],
    solution:
      "function multiplyBy(n) {\n  return function (x) {\n    return x * n;\n  };\n}\n\nconst double = multiplyBy(2);\nconst triple = multiplyBy(3);\n",
    tests: [
      {
        name: "multiplyBy returns a function",
        body: 'assert.type(multiplyBy(2), "function");',
      },
      {
        name: "the returned function multiplies",
        body: "assert.equal(multiplyBy(2)(5), 10);\nassert.equal(multiplyBy(3)(5), 15);\nassert.equal(multiplyBy(0)(5), 0);",
      },
      {
        name: "double and triple exist and work",
        body: "assert.equal(double(4), 8);\nassert.equal(triple(4), 12);",
      },
      {
        name: "each closure keeps its own n",
        body: "const x10 = multiplyBy(10);\nconst x100 = multiplyBy(100);\nassert.equal(x10(2), 20);\nassert.equal(x100(2), 200);",
      },
      {
        name: "it drops straight into map()",
        body: "assert.deepEqual([1, 2, 3].map(double), [2, 4, 6]);",
      },
      { name: "works with negative and fractional factors", body: "assert.equal(multiplyBy(-2)(5), -10);\nassert.equal(multiplyBy(0.5)(10), 5);" },
      { name: "the returned function is stateless — repeated calls don't accumulate", body: "const triple = multiplyBy(3);\nassert.equal(triple(2), 6);\nassert.equal(triple(2), 6);\nassert.equal(triple(10), 30);" },
      { name: "negative times negative is positive", body: "assert.equal(multiplyBy(-3)(-4), 12);" },
    ],
  },
{
    id: "ex-group-by",
    chapter: "objects-deep",
    level: "intermediate",
    title: "groupBy with reduce",
    brief:
      "<p>Write <code>groupBy(list, key)</code> which returns an object whose keys are the values of <code>key</code>, each holding an array of the matching items.</p><p>An empty list gives an empty object.</p>",
    starter:
      'const people = [\n  { name: "Aman", role: "dev" },\n  { name: "Riya", role: "design" },\n  { name: "Sam",  role: "dev" },\n];\n\nfunction groupBy(list, key) {\n  // TODO: reduce the list into { dev: [...], design: [...] }\n}\n\nconsole.log(groupBy(people, "role"));\n',
    hints: [
      "reduce needs a starting value — pass {} as the second argument.",
      "For each item: read the bucket name with item[key], create the array if it is missing, then push.",
    ],
    solution:
      "function groupBy(list, key) {\n  return list.reduce(function (out, item) {\n    const bucket = item[key];\n    if (!out[bucket]) out[bucket] = [];\n    out[bucket].push(item);\n    return out;\n  }, {});\n}\n",
    tests: [
      {
        name: "groups by the given key",
        body: 'const list = [{ r: "a", n: 1 }, { r: "b", n: 2 }, { r: "a", n: 3 }];\nconst out = groupBy(list, "r");\nassert.equal(out.a.length, 2);\nassert.equal(out.b.length, 1);',
      },
      {
        name: "keeps the whole item, not just the name",
        body: 'const out = groupBy([{ r: "a", n: 7 }], "r");\nassert.equal(out.a[0].n, 7);',
      },
      {
        name: "keeps the original order inside a group",
        body: 'const out = groupBy([{ r: "a", n: 1 }, { r: "a", n: 2 }], "r");\nassert.deepEqual(out.a.map(function (i) { return i.n; }), [1, 2]);',
      },
      {
        name: "an empty list gives an empty object",
        body: 'assert.deepEqual(groupBy([], "r"), {});',
      },
      {
        name: "works with any key",
        body: 'const out = groupBy([{ city: "Indore" }, { city: "Pune" }], "city");\nassert.equal(Object.keys(out).length, 2);',
      },
      { name: "everything with the same key lands in one bucket", body: "const out = groupBy([{ r: \"a\", n: 1 }, { r: \"a\", n: 2 }, { r: \"a\", n: 3 }], \"r\");\nassert.equal(Object.keys(out).length, 1);\nassert.equal(out.a.length, 3);" },
      { name: "numeric key values become object keys too", body: "const out = groupBy([{ score: 1 }, { score: 2 }, { score: 1 }], \"score\");\nassert.equal(out[1].length, 2);\nassert.equal(out[2].length, 1);" },
      { name: "does not mutate the input list", body: "const list = [{ r: \"a\" }, { r: \"b\" }];\ngroupBy(list, \"r\");\nassert.deepEqual(list, [{ r: \"a\" }, { r: \"b\" }]);" },
    ],
  },
{
    id: "ex-no-mutation",
    chapter: "objects-deep",
    level: "intermediate",
    title: "sort() without wrecking the original",
    brief:
      "<p><code>sort()</code> changes the array in place <b>and</b> compares values as text, so <code>[10, 9, 100]</code> sorts to <code>[10, 100, 9]</code>.</p><p>Write <code>sortedByPrice(items)</code>: a <b>new</b> array, cheapest first, original untouched.</p>",
    starter:
      'const items = [\n  { name: "pen", price: 100 },\n  { name: "bag", price: 9 },\n  { name: "cup", price: 10 },\n];\n\nfunction sortedByPrice(list) {\n  // TODO: new array, numeric order, no mutation\n}\n\nconsole.log(sortedByPrice(items).map(function (i) { return i.price; })); // [9, 10, 100]\nconsole.log(items[0].name); // still "pen"\n',
    hints: [
      "Copy first: [...list] or list.slice() — then sorting the copy cannot touch the original.",
      "Always pass a comparator for numbers: (a, b) => a.price - b.price.",
    ],
    solution:
      "function sortedByPrice(list) {\n  return [...list].sort(function (a, b) {\n    return a.price - b.price;\n  });\n}\n",
    tests: [
      {
        name: "sorts numerically, not alphabetically",
        body: "const list = [{ price: 100 }, { price: 9 }, { price: 10 }];\nassert.deepEqual(sortedByPrice(list).map(function (i) { return i.price; }), [9, 10, 100]);",
      },
      {
        name: "leaves the original order alone",
        body: "const list = [{ price: 3 }, { price: 1 }, { price: 2 }];\nsortedByPrice(list);\nassert.deepEqual(list.map(function (i) { return i.price; }), [3, 1, 2]);",
      },
      {
        name: "returns a different array",
        body: "const list = [{ price: 1 }];\nassert.notEqual(sortedByPrice(list), list);",
      },
      {
        name: "handles an empty list",
        body: "assert.deepEqual(sortedByPrice([]), []);",
      },
      { name: "equal prices keep their original relative order", body: "const list = [{ id: 1, price: 5 }, { id: 2, price: 5 }, { id: 3, price: 1 }];\nassert.deepEqual(sortedByPrice(list).map((i) => i.id), [3, 1, 2]);" },
      { name: "negative and fractional prices", body: "const list = [{ price: 0.5 }, { price: -1 }, { price: 0 }];\nassert.deepEqual(sortedByPrice(list).map((i) => i.price), [-1, 0, 0.5]);" },
      { name: "the items themselves are not copied", body: "const cheap = { price: 1 };\nconst dear = { price: 9 };\nconst out = sortedByPrice([dear, cheap]);\nassert.equal(out[0], cheap);\nassert.equal(out[1], dear);" },
      { name: "a single item", body: "assert.deepEqual(sortedByPrice([{ price: 3 }]), [{ price: 3 }]);" },
      { name: "50,000 items come back sorted", body: "let x = 3;\nconst list = Array.from({ length: 50000 }, () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return { price: x % 1000 }; });\nconst out = sortedByPrice(list);\nfor (let i = 1; i < out.length; i++) assert.ok(out[i - 1].price <= out[i].price);\nassert.equal(out.length, 50000);" },
    ],
  },
{
    id: "ex-dedupe-map",
    chapter: "objects-deep",
    level: "intermediate",
    title: "Set to dedupe, Map to count",
    brief:
      "<p>Two small pieces:</p><ul><li><code>unique(list)</code> &rarr; an array with duplicates removed, order kept</li><li><code>wordCount(sentence)</code> &rarr; a <b>Map</b> of word &rarr; how many times it appears</li></ul><p>Words are separated by single spaces. Use a real <code>Map</code>, not a plain object.</p>",
    starter:
      'function unique(list) {\n  // TODO: one line with Set\n}\n\nfunction wordCount(sentence) {\n  // TODO: return a Map of word -> count\n}\n\nconsole.log(unique([1, 2, 2, 3, 1]));        // [1, 2, 3]\nconsole.log(wordCount("the cat the dog"));   // Map { "the" => 2, ... }\n',
    hints: [
      "A Set drops duplicates on its own; spread it back into an array: [...new Set(list)].",
      "map.get(word) is undefined the first time — (map.get(word) || 0) + 1 handles that.",
    ],
    solution:
      'function unique(list) {\n  return [...new Set(list)];\n}\n\nfunction wordCount(sentence) {\n  const counts = new Map();\n  sentence.split(" ").forEach(function (word) {\n    counts.set(word, (counts.get(word) || 0) + 1);\n  });\n  return counts;\n}\n',
    tests: [
      {
        name: "unique removes duplicates and keeps order",
        body: 'assert.deepEqual(unique([1, 2, 2, 3, 1]), [1, 2, 3]);\nassert.deepEqual(unique(["b", "a", "b"]), ["b", "a"]);',
      },
      {
        name: "unique returns a real array",
        body: "assert.ok(Array.isArray(unique([1, 1])));",
      },
      {
        name: "wordCount returns a Map",
        body: 'assert.ok(wordCount("a b") instanceof Map);',
      },
      {
        name: "wordCount counts repeats",
        body: 'const m = wordCount("the cat the dog the");\nassert.equal(m.get("the"), 3);\nassert.equal(m.get("cat"), 1);\nassert.equal(m.size, 3);',
      },
      { name: "unique of an empty list", body: "assert.deepEqual(unique([]), []);" },
      { name: "unique treats 1 and \"1\" as different", body: "assert.deepEqual(unique([1, \"1\", 1, \"1\"]), [1, \"1\"]);" },
      { name: "unique does not change its input", body: "const src = [1, 1, 2];\nunique(src);\nassert.deepEqual(src, [1, 1, 2]);" },
      { name: "wordCount keeps first-seen order", body: "assert.deepEqual([...wordCount(\"the cat the dog\").keys()], [\"the\", \"cat\", \"dog\"]);" },
      { name: "wordCount is case-sensitive", body: "const m = wordCount(\"A a A\");\nassert.equal(m.get(\"A\"), 2);\nassert.equal(m.get(\"a\"), 1);" },
      { name: "words that look like object internals are counted normally", body: "const m = wordCount(\"constructor toString constructor __proto__\");\nassert.equal(m.get(\"constructor\"), 2);\nassert.equal(m.get(\"toString\"), 1);\nassert.equal(m.get(\"__proto__\"), 1);" },
      { name: "a hundred thousand values", body: "const big = Array.from({ length: 100000 }, (_, i) => i % 1000);\nassert.equal(unique(big).length, 1000);" },
    ],
  },
{
    id: "ex-group-and-overlap",
    chapter: "objects-deep",
    level: "intermediate",
    title: "Group with Object.groupBy, compare with Set",
    brief:
      "<p>Two small pieces using the newer collection helpers from this chapter:</p><ul><li><code>groupByStatus(orders)</code> &rarr; groups an array of <code>{ id, status }</code> objects by <code>status</code>, using <code>Object.groupBy</code></li><li><code>commonIds(a, b)</code> &rarr; the ids present in <b>both</b> arrays, using <code>Set.prototype.intersection</code>, returned as a sorted array</li></ul>",
    starter:
      "function groupByStatus(orders) {\n  // TODO: use Object.groupBy\n}\n\nfunction commonIds(a, b) {\n  // TODO: use Set intersection, return a sorted array\n}\n",
    hints: [
      "Object.groupBy(orders, (o) => o.status) does the whole job in one call.",
      "new Set(a).intersection(new Set(b)) returns a Set — spread it into an array, then .sort().",
    ],
    solution:
      "function groupByStatus(orders) {\n  return Object.groupBy(orders, (o) => o.status);\n}\n\nfunction commonIds(a, b) {\n  return [...new Set(a).intersection(new Set(b))].sort((x, y) => x - y);\n}\n",
    tests: [
      {
        name: "groups orders by status",
        body: 'const orders = [{ id: 1, status: "shipped" }, { id: 2, status: "pending" }, { id: 3, status: "shipped" }];\nconst grouped = groupByStatus(orders);\nassert.equal(grouped.shipped.length, 2);\nassert.equal(grouped.pending.length, 1);\nassert.equal(grouped.shipped[0].id, 1);',
      },
      {
        name: "a status with no matching orders is simply absent",
        body: 'const grouped = groupByStatus([{ id: 1, status: "shipped" }]);\nassert.equal(grouped.pending, undefined);',
      },
      {
        name: "commonIds returns ids present in both, sorted",
        body: "assert.deepEqual(commonIds([3, 1, 2], [2, 3, 4]), [2, 3]);",
      },
      {
        name: "commonIds is empty when nothing overlaps",
        body: "assert.deepEqual(commonIds([1, 2], [3, 4]), []);",
      },
      { name: "groups keep input order inside each group", body: "const g = groupByStatus([{ id: 3, status: \"a\" }, { id: 1, status: \"a\" }, { id: 2, status: \"a\" }]);\nassert.deepEqual(g.a.map((o) => o.id), [3, 1, 2]);" },
      { name: "no orders gives no groups", body: "assert.equal(Object.keys(groupByStatus([])).length, 0);" },
      { name: "everything with the same status is one group", body: "const g = groupByStatus([{ id: 1, status: \"x\" }, { id: 2, status: \"x\" }]);\nassert.deepEqual(Object.keys(g), [\"x\"]);\nassert.equal(g.x.length, 2);" },
      { name: "the orders are grouped by reference, not copied", body: "const o = { id: 1, status: \"s\" };\nassert.equal(groupByStatus([o]).s[0], o);" },
      { name: "commonIds ignores duplicates in the inputs", body: "assert.deepEqual(commonIds([1, 1, 2], [1, 2, 2]), [1, 2]);" },
      { name: "commonIds sorts numerically, not as text", body: "assert.deepEqual(commonIds([10, 9, 1], [9, 10]), [9, 10]);" },
      { name: "commonIds with an empty side", body: "assert.deepEqual(commonIds([], [1, 2]), []);\nassert.deepEqual(commonIds([1, 2], []), []);" },
      { name: "commonIds on two large arrays", body: "const a = Array.from({ length: 10000 }, (_, i) => i);\nconst b = Array.from({ length: 10000 }, (_, i) => i * 2);\nassert.equal(commonIds(a, b).length, 5000);" },
    ],
  },
{
    id: "ex-class-extends",
    chapter: "prototypes-oop",
    level: "advanced",
    title: "extends, super, and the chain",
    brief:
      '<p>Build two classes:</p><ul><li><code>Animal</code> — takes a <code>name</code>, and <code>speak()</code> returns <code>"Rex makes a sound"</code></li><li><code>Dog extends Animal</code> — also takes a <code>breed</code>, and its <code>speak()</code> returns the parent\'s sentence plus <code>" — woof"</code></li></ul><p>Call <code>super()</code> before touching <code>this</code>, and reuse the parent method with <code>super.speak()</code> instead of retyping it.</p>',
    starter:
      'class Animal {\n  // TODO: constructor(name) and speak()\n}\n\nclass Dog /* TODO: extends */ {\n  // TODO: constructor(name, breed) and speak()\n}\n\nconst rex = new Dog("Rex", "lab");\nconsole.log(rex.speak());          // "Rex makes a sound — woof"\nconsole.log(rex instanceof Animal); // true\n',
    hints: [
      "In a subclass constructor, super(name) must run before any use of `this` — the object does not exist yet.",
      "super.speak() calls the parent version of the method you are currently overriding.",
    ],
    solution:
      'class Animal {\n  constructor(name) {\n    this.name = name;\n  }\n  speak() {\n    return this.name + " makes a sound";\n  }\n}\n\nclass Dog extends Animal {\n  constructor(name, breed) {\n    super(name);\n    this.breed = breed;\n  }\n  speak() {\n    return super.speak() + " — woof";\n  }\n}\n',
    tests: [
      {
        name: "Animal speaks",
        body: 'assert.equal(new Animal("Rex").speak(), "Rex makes a sound");',
      },
      {
        name: "Dog extends the sentence",
        body: 'assert.equal(new Dog("Rex", "lab").speak(), "Rex makes a sound — woof");',
      },
      {
        name: "the constructor stores both fields",
        body: 'const d = new Dog("Rex", "lab");\nassert.equal(d.name, "Rex");\nassert.equal(d.breed, "lab");',
      },
      {
        name: "the prototype chain is wired",
        body: 'const d = new Dog("Rex", "lab");\nassert.ok(d instanceof Dog);\nassert.ok(d instanceof Animal);\nassert.equal(Object.getPrototypeOf(Dog.prototype), Animal.prototype);',
      },
      {
        name: "speak lives on the prototype, not the instance",
        body: 'const d = new Dog("Rex", "lab");\nassert.ok(!Object.prototype.hasOwnProperty.call(d, "speak"));',
      },
      { name: "an Animal is not a Dog", body: "const a = new Animal(\"Rex\");\nassert.ok(!(a instanceof Dog));" },
      { name: "two Dog instances keep separate fields", body: "const a = new Dog(\"Rex\", \"lab\");\nconst b = new Dog(\"Fido\", \"pug\");\nassert.equal(a.name, \"Rex\");\nassert.equal(b.name, \"Fido\");\nassert.equal(a.breed, \"lab\");\nassert.equal(b.breed, \"pug\");" },
      { name: "Dog.prototype.speak is a different function from Animal.prototype.speak", body: "assert.notEqual(Dog.prototype.speak, Animal.prototype.speak);" },
    ],
  },
{
    id: "ex-order-predict",
    chapter: "async-properly",
    level: "intermediate",
    title: "Sync, microtask, macrotask",
    brief:
      '<p>Write <code>scheduleAll(record)</code> so that <code>record</code> is called three times, in this exact order:</p><p><code>"sync"</code> &rarr; <code>"micro"</code> &rarr; <code>"macro"</code></p><p>The catch: you must schedule the macrotask <b>first</b> in your code, then the microtask, then the sync call — and let the event loop sort it out.</p>',
    starter:
      'function scheduleAll(record) {\n  // 1. a setTimeout(..., 0)      -> should land LAST\n  // 2. a resolved promise .then  -> should land SECOND\n  // 3. a plain call              -> should land FIRST\n}\n\nconst seen = [];\nscheduleAll(function (label) { seen.push(label); });\nsetTimeout(function () { console.log(seen); }, 50); // ["sync", "micro", "macro"]\n',
    hints: [
      "Synchronous code always finishes first — the queues are not even looked at until the stack is empty.",
      "Then every microtask (promise callback) drains, and only after that does one macrotask (timer) run.",
    ],
    solution:
      'function scheduleAll(record) {\n  setTimeout(function () {\n    record("macro");\n  }, 0);\n\n  Promise.resolve().then(function () {\n    record("micro");\n  });\n\n  record("sync");\n}\n',
    tests: [
      {
        name: "the order is sync, micro, macro",
        body: 'const seen = [];\nscheduleAll(function (l) { seen.push(l); });\nawait new Promise(function (r) { setTimeout(r, 60); });\nassert.deepEqual(seen, ["sync", "micro", "macro"]);',
      },
      {
        name: '"sync" really is synchronous',
        body: 'const seen = [];\nscheduleAll(function (l) { seen.push(l); });\nassert.deepEqual(seen, ["sync"]);',
      },
      {
        name: "the promise runs before the timer",
        body: 'const seen = [];\nscheduleAll(function (l) { seen.push(l); });\nawait Promise.resolve();\nassert.deepEqual(seen, ["sync", "micro"]);',
      },
      { name: "record is called exactly three times", body: "let calls = 0;\nscheduleAll(() => { calls++; });\nawait new Promise((r) => setTimeout(r, 60));\nassert.equal(calls, 3);" },
      { name: "only the three expected labels are recorded", body: "const seen = [];\nscheduleAll((l) => seen.push(l));\nawait new Promise((r) => setTimeout(r, 60));\nassert.deepEqual([...seen].sort(), [\"macro\", \"micro\", \"sync\"]);" },
      { name: "two calls interleave by queue, not by call", body: "const seen = [];\nscheduleAll((l) => seen.push(l));\nscheduleAll((l) => seen.push(l));\nawait new Promise((r) => setTimeout(r, 60));\nassert.deepEqual(seen, [\"sync\", \"sync\", \"micro\", \"micro\", \"macro\", \"macro\"]);" },
      { name: "a timer set earlier by the caller still fires before the macrotask", body: "const seen = [];\nsetTimeout(() => seen.push(\"outer\"), 0);\nscheduleAll((l) => seen.push(l));\nawait new Promise((r) => setTimeout(r, 60));\nassert.deepEqual(seen, [\"sync\", \"micro\", \"outer\", \"macro\"]);" },
      { name: "record does not need to return anything", body: "let ok = true;\ntry { scheduleAll(() => undefined); } catch (e) { ok = false; }\nassert.equal(ok, true);\nawait new Promise((r) => setTimeout(r, 30));" },
      { name: "the microtask runs before an awaited macrotask boundary", body: "const seen = [];\nscheduleAll((l) => seen.push(l));\nawait new Promise((r) => setTimeout(r, 0));\nassert.deepEqual(seen, [\"sync\", \"micro\", \"macro\"]);" },
    ],
  },
{
    id: "ex-parallel-load",
    chapter: "async-properly",
    level: "advanced",
    title: "Three awaits in a row → one wait",
    brief:
      "<p>The three fetches below take about 120&nbsp;ms each. Awaited one after another that is ~360&nbsp;ms, even though none of them needs the others.</p><p>Write <code>loadAll()</code> so all three start together and the whole thing finishes in roughly one wait. It must resolve to <code>{ user, orders, stats }</code>.</p>",
    starter:
      'const wait = function (ms, value) {\n  return new Promise(function (r) { setTimeout(function () { r(value); }, ms); });\n};\n\nconst getUser   = function () { return wait(120, { name: "Akshat" }); };\nconst getOrders = function () { return wait(120, [1, 2, 3]); };\nconst getStats  = function () { return wait(120, { visits: 42 }); };\n\nasync function loadAll() {\n  // TODO: start all three, then wait once\n}\n\nconst started = Date.now();\nloadAll().then(function (out) {\n  console.log(out);\n  console.log("took", Date.now() - started, "ms");\n});\n',
    hints: [
      "await pauses until that one promise settles, so awaiting on three separate lines runs them one after another.",
      "Call all three first so they are already in flight, then hand the array to Promise.all and await that once.",
    ],
    solution:
      'const wait = function (ms, value) {\n  return new Promise(function (r) { setTimeout(function () { r(value); }, ms); });\n};\n\nconst getUser   = function () { return wait(120, { name: "Akshat" }); };\nconst getOrders = function () { return wait(120, [1, 2, 3]); };\nconst getStats  = function () { return wait(120, { visits: 42 }); };\n\nasync function loadAll() {\n  const [user, orders, stats] = await Promise.all([\n    getUser(),\n    getOrders(),\n    getStats(),\n  ]);\n  return { user, orders, stats };\n}\n',
    tests: [
      {
        name: "returns all three results",
        body: 'const out = await loadAll();\nassert.deepEqual(out.user, { name: "Akshat" });\nassert.deepEqual(out.orders, [1, 2, 3]);\nassert.deepEqual(out.stats, { visits: 42 });',
      },
      {
        name: "they run together, not in a queue",
        body: 'const started = Date.now();\nawait loadAll();\nconst took = Date.now() - started;\nassert.ok(took < 250, "took " + took + "ms — that looks sequential");',
      },
      {
        name: "loadAll returns a promise",
        body: 'const p = loadAll();\nassert.type(p.then, "function");\nawait p;',
      },
      { name: "the result has exactly the three keys", body: "const out = await loadAll();\nassert.deepEqual(Object.keys(out).sort(), [\"orders\", \"stats\", \"user\"]);" },
      { name: "orders stays an array and user stays an object", body: "const out = await loadAll();\nassert.equal(Array.isArray(out.orders), true);\nassert.equal(Array.isArray(out), false);\nassert.equal(out.user.name, \"Akshat\");" },
      { name: "two calls made together also finish in about one wait", body: "const t0 = Date.now();\nawait Promise.all([loadAll(), loadAll()]);\nconst took = Date.now() - t0;\nassert.ok(took < 250, \"took \" + took + \"ms\");" },
      { name: "each call returns a fresh object", body: "const a = await loadAll();\nconst b = await loadAll();\nassert.notEqual(a, b);\nassert.deepEqual(a, b);" },
      { name: "it does not resolve before the fetches finish", body: "const t0 = Date.now();\nawait loadAll();\nassert.ok(Date.now() - t0 >= 100, \"resolved too early\");" },
    ],
  },
{
    id: "ex-retry",
    chapter: "async-properly",
    level: "advanced",
    title: "retry() a flaky promise",
    brief:
      "<p>Write <code>retry(task, times)</code>:</p><ul><li>call <code>task()</code>, and if the promise rejects, try again</li><li>at most <code>times</code> attempts in total</li><li>resolve with the first success</li><li>if every attempt fails, reject with the <b>last</b> error</li></ul>",
    starter:
      'async function retry(task, times) {\n  // TODO: loop, catch, remember the last error\n}\n\nlet attempt = 0;\nconst flaky = function () {\n  attempt++;\n  return attempt < 3\n    ? Promise.reject(new Error("boom " + attempt))\n    : Promise.resolve("ok on attempt " + attempt);\n};\n\nretry(flaky, 5).then(console.log); // "ok on attempt 3"\n',
    hints: [
      "A plain for loop with try/catch inside an async function reads far better than a recursive chain.",
      "Store the error in a variable each time you catch, and throw it after the loop ends.",
    ],
    solution:
      "async function retry(task, times) {\n  let lastError;\n  for (let i = 0; i < times; i++) {\n    try {\n      return await task();\n    } catch (err) {\n      lastError = err;\n    }\n  }\n  throw lastError;\n}\n",
    tests: [
      {
        name: "succeeds once the task stops failing",
        body: 'let n = 0;\nconst flaky = function () {\n  n++;\n  return n < 3 ? Promise.reject(new Error("boom")) : Promise.resolve("ok");\n};\nassert.equal(await retry(flaky, 5), "ok");\nassert.equal(n, 3);',
      },
      {
        name: "does not retry a task that works first time",
        body: "let n = 0;\nconst good = function () { n++; return Promise.resolve(1); };\nawait retry(good, 4);\nassert.equal(n, 1);",
      },
      {
        name: "gives up after `times` attempts",
        body: 'let n = 0;\nconst bad = function () { n++; return Promise.reject(new Error("always")); };\nlet caught = null;\ntry { await retry(bad, 3); } catch (err) { caught = err; }\nassert.ok(caught, "it should reject when every attempt fails");\nassert.equal(n, 3);',
      },
      {
        name: "rejects with the last error",
        body: 'let n = 0;\nconst bad = function () { n++; return Promise.reject(new Error("fail " + n)); };\nlet message = "";\ntry { await retry(bad, 2); } catch (err) { message = err.message; }\nassert.equal(message, "fail 2");',
      },
      { name: "times = 1 means one attempt and no retry", body: "let n = 0;\nlet caught = false;\ntry { await retry(() => { n++; return Promise.reject(new Error(\"x\")); }, 1); } catch (e) { caught = true; }\nassert.equal(n, 1);\nassert.equal(caught, true);" },
      { name: "the resolved value is returned as it is", body: "const obj = { id: 1 };\nassert.equal(await retry(() => Promise.resolve(obj), 2), obj);" },
      { name: "an async function that throws counts as a failed attempt", body: "let n = 0;\nconst task = async () => { n++; if (n < 2) throw new Error(\"first\"); return \"fine\"; };\nassert.equal(await retry(task, 3), \"fine\");\nassert.equal(n, 2);" },
      { name: "it can succeed on the very last attempt", body: "let n = 0;\nconst task = () => { n++; return n < 4 ? Promise.reject(new Error(\"no\")) : Promise.resolve(\"yes\"); };\nassert.equal(await retry(task, 4), \"yes\");" },
      { name: "attempts run one at a time", body: "let active = 0, peak = 0, n = 0;\nconst task = async () => { active++; peak = Math.max(peak, active); await new Promise((r) => setTimeout(r, 5)); active--; n++; if (n < 3) throw new Error(\"again\"); return n; };\nawait retry(task, 5);\nassert.equal(peak, 1);" },
      { name: "the error object is the same one the task threw", body: "const err = new Error(\"specific\");\nlet got;\ntry { await retry(() => Promise.reject(err), 2); } catch (e) { got = e; }\nassert.equal(got, err);" },
    ],
  },
{
    id: "ex-sequential-save",
    chapter: "async-properly",
    level: "intermediate",
    title: "Fix the forEach that doesn't actually wait",
    brief:
      "<p><code>saveAll(items, save)</code> should resolve once every item has been saved, with an array of each result, in the same order as <code>items</code>. Right now it resolves almost immediately with the wrong value entirely — the async loop trap from this chapter.</p><ul><li>Every item's <code>save(item)</code> must actually run, and <code>saveAll</code> must not resolve until all of them have</li><li>Run the saves in parallel — don't wait for one before starting the next</li><li>Results come back in the same order as <code>items</code>, even if the saves themselves finish in a different order</li></ul>",
    starter:
      'async function saveAll(items, save) {\n  items.forEach(async (item) => {\n    await save(item);\n  });\n  return "done";\n}\n',
    hints: [
      "forEach never looks at what its callback returns — an async callback's promise is thrown away unread, so saveAll never actually waits for anything.",
      "Promise.all(items.map((item) => save(item))) starts every save immediately and resolves with all the results, in order, once every one has finished.",
    ],
    solution:
      "async function saveAll(items, save) {\n  return Promise.all(items.map((item) => save(item)));\n}\n",
    tests: [
      {
        name: "waits for every save before resolving",
        body: 'let finished = 0;\nconst save = (x) => new Promise((r) => setTimeout(() => { finished++; r(x * 2); }, 10));\nconst result = await saveAll([1, 2, 3], save);\nassert.equal(finished, 3);\nassert.deepEqual(result, [2, 4, 6]);',
      },
      {
        name: "keeps results in item order, even when saves finish out of order",
        body: 'const save = (x) => new Promise((r) => setTimeout(() => r(x), x === 1 ? 30 : 5));\nconst result = await saveAll([1, 2], save);\nassert.deepEqual(result, [1, 2]);',
      },
      {
        name: "runs the saves in parallel, not one after another",
        body: 'const log = [];\nconst save = (x) => { log.push("start " + x); return new Promise((r) => setTimeout(() => { log.push("end " + x); r(x); }, 10)); };\nawait saveAll([1, 2], save);\nassert.deepEqual(log, ["start 1", "start 2", "end 1", "end 2"]);',
      },
      {
        name: "propagates a rejection",
        body: 'const save = (x) => (x === 2 ? Promise.reject(new Error("bad")) : Promise.resolve(x));\nlet threw = false;\ntry { await saveAll([1, 2, 3], save); } catch (e) { threw = e.message === "bad"; }\nassert.ok(threw);',
      },
      { name: "an empty list resolves to an empty array", body: "assert.deepEqual(await saveAll([], (x) => Promise.resolve(x)), []);" },
      { name: "save is called exactly once per item", body: "const seen = [];\nawait saveAll([5, 6, 7], (x) => { seen.push(x); return Promise.resolve(x); });\nassert.deepEqual([...seen].sort(), [5, 6, 7]);" },
      { name: "the result is a new array, not the items array", body: "const items = [1, 2];\nconst out = await saveAll(items, (x) => Promise.resolve(x));\nassert.notEqual(out, items);" },
      { name: "100 items", body: "const items = Array.from({ length: 100 }, (_, i) => i);\nconst out = await saveAll(items, (x) => new Promise((r) => setTimeout(() => r(x * 2), 5)));\nassert.equal(out.length, 100);\nassert.equal(out[99], 198);" },
      { name: "a single item", body: "assert.deepEqual(await saveAll([4], (x) => Promise.resolve(x + 1)), [5]);" },
      { name: "the results are values, not promises", body: "const out = await saveAll([1, 2], (x) => Promise.resolve(x));\nassert.equal(typeof out[0], \"number\");" },
    ],
  },
{
    id: "ex-weakmap-cache",
    chapter: "engine-memory",
    level: "advanced",
    title: "Attach data without leaking",
    brief:
      "<p>Write <code>makeMetaStore()</code> returning <code>{ set, get, has }</code> that attaches data to <b>objects</b>.</p><ul><li>two different objects never collide, even with identical contents</li><li>the store must not keep its keys alive — use a <code>WeakMap</code></li></ul><p>This is exactly how you tag DOM nodes without leaking them once they leave the page.</p>",
    starter:
      "function makeMetaStore() {\n  // TODO: a WeakMap in the closure, three small methods on top\n}\n\nconst meta = makeMetaStore();\nconst a = { id: 1 };\nconst b = { id: 1 };\n\nmeta.set(a, { clicks: 2 });\nconsole.log(meta.get(a)); // { clicks: 2 }\nconsole.log(meta.get(b)); // undefined — a different object\n",
    hints: [
      'A plain object turns every key into the string "[object Object]", so all objects would collide.',
      "WeakMap keys are held weakly: once nothing else points at the key object, the entry is collected on its own.",
    ],
    solution:
      "function makeMetaStore() {\n  const store = new WeakMap();\n  return {\n    set: function (obj, data) { store.set(obj, data); return obj; },\n    get: function (obj) { return store.get(obj); },\n    has: function (obj) { return store.has(obj); },\n  };\n}\n",
    tests: [
      {
        name: "stores and reads data per object",
        body: "const m = makeMetaStore();\nconst node = {};\nm.set(node, { clicks: 2 });\nassert.deepEqual(m.get(node), { clicks: 2 });",
      },
      {
        name: "identical-looking objects do not collide",
        body: 'const m = makeMetaStore();\nconst a = { id: 1 };\nconst b = { id: 1 };\nm.set(a, "A");\nassert.equal(m.get(a), "A");\nassert.equal(m.get(b), undefined);',
      },
      {
        name: "has() reports membership",
        body: "const m = makeMetaStore();\nconst a = {};\nassert.equal(m.has(a), false);\nm.set(a, 1);\nassert.equal(m.has(a), true);",
      },
      {
        name: "two stores are independent",
        body: 'const m1 = makeMetaStore();\nconst m2 = makeMetaStore();\nconst a = {};\nm1.set(a, "one");\nassert.equal(m2.get(a), undefined);',
      },
      {
        name: "it really is a WeakMap (objects only)",
        body: 'const m = makeMetaStore();\nlet threw = false;\ntry { m.set("a string", 1); } catch (e) { threw = true; }\nassert.ok(threw, "a WeakMap refuses primitive keys — a plain object would have accepted this");',
      },
      { name: "set overwrites a previous value for the same object", body: "const m = makeMetaStore();\nconst o = {};\nm.set(o, \"first\");\nm.set(o, \"second\");\nassert.equal(m.get(o), \"second\");" },
      { name: "set returns the object it was given", body: "const m = makeMetaStore();\nconst o = {};\nassert.equal(m.set(o, 1), o);" },
      { name: "functions are valid keys too", body: "const m = makeMetaStore();\nconst fn = function () {};\nm.set(fn, \"meta\");\nassert.equal(m.get(fn), \"meta\");" },
    ],
  },
  {
    id: "ex-hoist-snapshot",
    chapter: "execution-context",
    level: "beginner",
    title: "Build the creation-phase snapshot",
    brief:
      '<p>Before any line runs, JS registers every declaration in the scope and gives it a starting state. Write <code>creationPhase(declarations)</code> that returns what memory looks like at that exact moment.</p><p>Each declaration is <code>{ kind, name }</code>, where <code>kind</code> is <code>"var"</code>, <code>"let"</code>, <code>"const"</code> or <code>"function"</code>. Return a plain object mapping each name to:</p><ul><li><code>"undefined"</code> for <code>var</code></li><li><code>"TDZ"</code> for <code>let</code> and <code>const</code></li><li><code>"function"</code> for a function declaration</li></ul>',
    starter:
      'function creationPhase(declarations) {\n  // TODO: walk the declarations and build the snapshot\n}\n\nconsole.log(creationPhase([{ kind: "var", name: "a" }, { kind: "let", name: "b" }]));\n// { a: "undefined", b: "TDZ" }\n',
    hints: [
      "Start with an empty object and add one key per declaration.",
      "let and const behave identically here — both are created but left uninitialised.",
      "A function declaration is the odd one out: its whole body is already stored.",
    ],
    solution:
      'function creationPhase(declarations) {\n  const memory = {};\n  for (const d of declarations) {\n    if (d.kind === "var") memory[d.name] = "undefined";\n    else if (d.kind === "function") memory[d.name] = "function";\n    else memory[d.name] = "TDZ";\n  }\n  return memory;\n}\n',
    tests: [
      {
        name: "var is pre-filled with undefined",
        body: 'assert.deepEqual(creationPhase([{ kind: "var", name: "a" }]), { a: "undefined" });',
      },
      {
        name: "let and const are both left in the TDZ",
        body: 'assert.deepEqual(creationPhase([{ kind: "let", name: "b" }, { kind: "const", name: "c" }]), { b: "TDZ", c: "TDZ" });',
      },
      {
        name: "a function declaration already holds its function",
        body: 'assert.deepEqual(creationPhase([{ kind: "function", name: "f" }]), { f: "function" });',
      },
      {
        name: "an empty scope has empty memory",
        body: "assert.deepEqual(creationPhase([]), {});",
      },
      {
        name: "a mixed scope, all four kinds at once",
        body: 'assert.deepEqual(\n  creationPhase([\n    { kind: "var", name: "a" },\n    { kind: "let", name: "b" },\n    { kind: "function", name: "f" },\n    { kind: "const", name: "c" },\n  ]),\n  { a: "undefined", b: "TDZ", f: "function", c: "TDZ" }\n);',
      },
      { name: "declarations that look like special property names still work", body: "assert.deepEqual(creationPhase([{ kind: \"var\", name: \"toString\" }, { kind: \"let\", name: \"constructor\" }]), { toString: \"undefined\", constructor: \"TDZ\" });" },
      { name: "multiple vars and multiple lets, still all present", body: "assert.deepEqual(\n  creationPhase([\n    { kind: \"var\", name: \"a\" },\n    { kind: \"var\", name: \"b\" },\n    { kind: \"let\", name: \"c\" },\n    { kind: \"let\", name: \"d\" },\n  ]),\n  { a: \"undefined\", b: \"undefined\", c: \"TDZ\", d: \"TDZ\" }\n);" },
      { name: "a scope with only function declarations", body: "assert.deepEqual(creationPhase([{ kind: \"function\", name: \"f\" }, { kind: \"function\", name: \"g\" }]), { f: \"function\", g: \"function\" });" },
    ],
  },
  {
    id: "ex-scope-lookup",
    chapter: "execution-context",
    level: "beginner",
    title: "Walk the scope chain",
    brief:
      '<p>When a name is not in the current scope, JS follows the outer reference and looks again, until it finds it or runs out. Write <code>lookup(chain, name)</code> that does exactly that.</p><ul><li><code>chain</code> is an array of scope objects, <b>innermost first</b></li><li>return the value from the nearest scope that <em>declares</em> the name</li><li>a scope that declares a name but holds <code>undefined</code> still counts — stop there</li><li>if no scope declares it, throw a <code>ReferenceError</code></li></ul>',
    starter:
      'function lookup(chain, name) {\n  // TODO: search innermost -> outermost, then give up loudly\n}\n\nconsole.log(lookup([{ tool: "hammer" }, { level: "global" }], "level")); // "global"\n',
    hints: [
      "A plain for...of over the chain is enough — the array is already in lookup order.",
      'Do not test with `scope[name] !== undefined`. A variable declared and holding undefined must still stop the search.',
      "Object.prototype.hasOwnProperty.call(scope, name) is the check that tells declared apart from absent.",
    ],
    solution:
      'function lookup(chain, name) {\n  for (const scope of chain) {\n    if (Object.prototype.hasOwnProperty.call(scope, name)) return scope[name];\n  }\n  throw new ReferenceError(name + " is not defined");\n}\n',
    tests: [
      {
        name: "finds a name in the innermost scope",
        body: 'assert.equal(lookup([{ tool: "hammer" }, { level: "global" }], "tool"), "hammer");',
      },
      {
        name: "falls through to an outer scope",
        body: 'assert.equal(lookup([{ tool: "hammer" }, { level: "global" }], "level"), "global");',
      },
      {
        name: "the innermost declaration shadows the outer one",
        body: 'assert.equal(lookup([{ name: "inner" }, { name: "outer" }], "name"), "inner");',
      },
      {
        name: "a declared name holding undefined stops the search",
        body: 'assert.equal(lookup([{ x: undefined }, { x: "outer" }], "x"), undefined);',
      },
      {
        name: "throws when no scope declares it",
        body: 'assert.throws(() => lookup([{ a: 1 }, { b: 2 }], "nope"));',
      },
      { name: "an empty chain always throws", body: "assert.throws(() => lookup([], \"x\"));" },
      { name: "found only in the outermost scope of a long chain", body: "assert.equal(lookup([{ a: 1 }, { b: 2 }, { c: 3 }, { d: 4 }], \"d\"), 4);" },
      { name: "the error thrown is a real ReferenceError with the name in its message", body: "let err;\ntry { lookup([{}], \"missing\"); } catch (e) { err = e; }\nassert.ok(err instanceof ReferenceError);\nassert.ok(err.message.includes(\"missing\"));" },
    ],
  },
  {
    id: "ex-redeclare-check",
    chapter: "var-let-const",
    level: "beginner",
    title: "Would this scope even parse?",
    brief:
      '<p>Redeclaring a name is found while the engine collects declarations, before any line runs. Write <code>firstRedeclaration(declarations)</code> that plays that part of the engine for <b>one</b> scope.</p><p>Each declaration is <code>{ kind, name }</code>, where <code>kind</code> is <code>"var"</code>, <code>"function"</code>, <code>"let"</code>, <code>"const"</code> or <code>"class"</code>. Walk them in order and return the <b>name</b> of the first declaration that would be a SyntaxError, or <code>null</code> if the scope is fine.</p><ul><li><code>var</code> and <code>function</code> may repeat each other freely</li><li><code>let</code>, <code>const</code> and <code>class</code> clash with <em>any</em> earlier declaration of the same name, and any later declaration clashes with them</li></ul>',
    starter:
      'function firstRedeclaration(declarations) {\n  // TODO: remember what each name was declared with so far\n}\n\nconsole.log(firstRedeclaration([{ kind: "var", name: "x" }, { kind: "var", name: "x" }]));  // null\nconsole.log(firstRedeclaration([{ kind: "let", name: "y" }, { kind: "var", name: "y" }]));  // "y"\n',
    hints: [
      "Keep a map from name to the kind it was first declared with.",
      "A clash needs two things: the name was seen before, and at least one of the two declarations is let, const or class.",
      "var followed by var, or var followed by function, is not a clash — that is the silent case.",
    ],
    solution:
      'function firstRedeclaration(declarations) {\n  const lexical = ["let", "const", "class"];\n  const seen = {};\n  for (const d of declarations) {\n    if (Object.prototype.hasOwnProperty.call(seen, d.name)) {\n      if (lexical.includes(seen[d.name]) || lexical.includes(d.kind)) return d.name;\n    } else {\n      seen[d.name] = d.kind;\n    }\n  }\n  return null;\n}\n',
    tests: [
      {
        name: "var twice is allowed",
        body: 'assert.equal(firstRedeclaration([{ kind: "var", name: "x" }, { kind: "var", name: "x" }]), null);',
      },
      {
        name: "var and function with one name are allowed",
        body: 'assert.equal(firstRedeclaration([{ kind: "var", name: "f" }, { kind: "function", name: "f" }]), null);\nassert.equal(firstRedeclaration([{ kind: "function", name: "f" }, { kind: "var", name: "f" }]), null);',
      },
      {
        name: "let twice is a clash",
        body: 'assert.equal(firstRedeclaration([{ kind: "let", name: "y" }, { kind: "let", name: "y" }]), "y");',
      },
      {
        name: "a clash works in both directions",
        body: 'assert.equal(firstRedeclaration([{ kind: "var", name: "a" }, { kind: "let", name: "a" }]), "a");\nassert.equal(firstRedeclaration([{ kind: "const", name: "b" }, { kind: "var", name: "b" }]), "b");',
      },
      {
        name: "class clashes like let",
        body: 'assert.equal(firstRedeclaration([{ kind: "class", name: "C" }, { kind: "function", name: "C" }]), "C");',
      },
      {
        name: "different names never clash",
        body: 'assert.equal(firstRedeclaration([{ kind: "let", name: "a" }, { kind: "const", name: "b" }, { kind: "var", name: "c" }]), null);',
      },
      {
        name: "reports the FIRST clash in order",
        body: 'assert.equal(\n  firstRedeclaration([\n    { kind: "var", name: "p" },\n    { kind: "let", name: "q" },\n    { kind: "var", name: "p" },\n    { kind: "const", name: "q" },\n    { kind: "let", name: "p" },\n  ]),\n  "q"\n);',
      },
      { name: "an empty scope has nothing to clash", body: "assert.equal(firstRedeclaration([]), null);" },
    ],
  },
  {
    id: "ex-deep-freeze",
    chapter: "var-let-const",
    level: "beginner",
    title: "Make const mean it",
    brief:
      "<p><code>const</code> locks the name, and <code>Object.freeze</code> locks only the top level. Write <code>deepFreeze(value)</code> that freezes an object and <b>every object and array inside it</b>, all the way down, and returns the same object.</p><ul><li>primitives passed in are returned unchanged</li><li>it must not loop forever if an object contains itself</li></ul>",
    starter:
      'function deepFreeze(value) {\n  // TODO: freeze this level, then every nested object\n}\n\nconst settings = deepFreeze({ theme: "dark", sizes: { base: 16 } });\nsettings.sizes.base = 20;\nconsole.log(settings.sizes.base);           // still 16\nconsole.log(Object.isFrozen(settings.sizes)); // true\n',
    hints: [
      "Anything that is not an object (or is null) has nothing to freeze — return it as it is.",
      "Object.values(obj) gives you the nested values to visit; arrays work the same way.",
      "Check Object.isFrozen before recursing. Freeze first, then visit the children, and a cycle stops by itself.",
    ],
    solution:
      'function deepFreeze(value) {\n  if (value === null || typeof value !== "object" || Object.isFrozen(value)) return value;\n  Object.freeze(value);\n  for (const child of Object.values(value)) deepFreeze(child);\n  return value;\n}\n',
    tests: [
      {
        name: "returns the same object, frozen",
        body: "const obj = { a: 1 };\nassert.equal(deepFreeze(obj), obj);\nassert.ok(Object.isFrozen(obj));",
      },
      {
        name: "freezes nested objects",
        body: 'const obj = deepFreeze({ sizes: { base: 16, more: { x: 1 } } });\nassert.ok(Object.isFrozen(obj.sizes), "second level is not frozen");\nassert.ok(Object.isFrozen(obj.sizes.more), "third level is not frozen");',
      },
      {
        name: "freezes arrays and the objects inside them",
        body: "const obj = deepFreeze({ list: [{ id: 1 }, { id: 2 }] });\nassert.ok(Object.isFrozen(obj.list));\nassert.ok(Object.isFrozen(obj.list[1]));",
      },
      {
        name: "nested writes no longer land",
        body: "const obj = deepFreeze({ sizes: { base: 16 } });\ntry { obj.sizes.base = 20; } catch (e) {}\nassert.equal(obj.sizes.base, 16);",
      },
      {
        name: "primitives come back unchanged",
        body: 'assert.equal(deepFreeze(5), 5);\nassert.equal(deepFreeze("hi"), "hi");\nassert.equal(deepFreeze(null), null);',
      },
      {
        name: "survives an object that contains itself",
        body: "const loop = { name: \"loop\" };\nloop.self = loop;\nassert.equal(deepFreeze(loop), loop);\nassert.ok(Object.isFrozen(loop));",
      },
      { name: "freezing twice is a no-op, not infinite recursion", body: "const obj = deepFreeze({ a: { b: 1 } });\nassert.equal(deepFreeze(obj), obj);\nassert.ok(Object.isFrozen(obj.a));" },
      { name: "an already-frozen nested object is not re-descended into incorrectly", body: "const inner = Object.freeze({ x: 1 });\nconst obj = deepFreeze({ inner, other: { y: 2 } });\nassert.ok(Object.isFrozen(obj.inner));\nassert.ok(Object.isFrozen(obj.other));" },
    ],
  },
  {
    id: "ex-where-declared",
    chapter: "scope",
    level: "beginner",
    title: "Which scope does this name mean?",
    brief:
      '<p>Scopes nest like boxes, and a name resolves to the <b>nearest enclosing</b> scope that declares it — never an inner one, never a sibling. Write <code>whereDeclared(tree, path, name)</code>.</p><ul><li><code>tree</code> is the outermost scope: <code>{ name, declares, children }</code>, where <code>declares</code> is an array of names and <code>children</code> is an array of scopes shaped the same way</li><li><code>path</code> lists scope names from the outermost down to the scope where the name is <em>used</em>, e.g. <code>["global", "outer", "inner"]</code></li><li>return the <code>name</code> of the scope the identifier resolves to, or <code>null</code> if none declares it</li></ul>',
    starter:
      'function whereDeclared(tree, path, name) {\n  // TODO: collect the scopes along the path, then search from the inside out\n}\n\nconst tree = {\n  name: "global", declares: ["city"],\n  children: [{ name: "outer", declares: ["user"], children: [{ name: "inner", declares: ["age"], children: [] }] }],\n};\nconsole.log(whereDeclared(tree, ["global", "outer", "inner"], "city")); // "global"\n',
    hints: [
      "Walk down from the root: at each step, find the child whose name matches the next entry in path.",
      "Once you have the list of scopes along the path, search it from the LAST one back to the first.",
      "Scopes that are not on the path — siblings, or children of the use site — must never be searched.",
    ],
    solution:
      "function whereDeclared(tree, path, name) {\n  const along = [tree];\n  for (const step of path.slice(1)) {\n    const current = along[along.length - 1];\n    along.push(current.children.find((child) => child.name === step));\n  }\n  for (let k = along.length - 1; k >= 0; k--) {\n    if (along[k].declares.includes(name)) return along[k].name;\n  }\n  return null;\n}\n",
    tests: [
      {
        name: "finds a name declared where it is used",
        body: 'const tree = { name: "global", declares: [], children: [{ name: "f", declares: ["x"], children: [] }] };\nassert.equal(whereDeclared(tree, ["global", "f"], "x"), "f");',
      },
      {
        name: "walks outward to find it",
        body: 'const tree = { name: "global", declares: ["city"], children: [{ name: "outer", declares: ["user"], children: [{ name: "inner", declares: ["age"], children: [] }] }] };\nassert.equal(whereDeclared(tree, ["global", "outer", "inner"], "user"), "outer");\nassert.equal(whereDeclared(tree, ["global", "outer", "inner"], "city"), "global");',
      },
      {
        name: "the nearest declaration wins (shadowing)",
        body: 'const tree = { name: "global", declares: ["x"], children: [{ name: "outer", declares: ["x"], children: [{ name: "inner", declares: [], children: [] }] }] };\nassert.equal(whereDeclared(tree, ["global", "outer", "inner"], "x"), "outer");',
      },
      {
        name: "never looks into a sibling scope",
        body: 'const tree = { name: "global", declares: [], children: [{ name: "a", declares: ["onlyA"], children: [] }, { name: "b", declares: [], children: [] }] };\nassert.equal(whereDeclared(tree, ["global", "b"], "onlyA"), null);',
      },
      {
        name: "never looks inward",
        body: 'const tree = { name: "global", declares: [], children: [{ name: "f", declares: ["local"], children: [] }] };\nassert.equal(whereDeclared(tree, ["global"], "local"), null);',
      },
      {
        name: "returns null when nothing declares it",
        body: 'const tree = { name: "global", declares: ["a"], children: [] };\nassert.equal(whereDeclared(tree, ["global"], "zip"), null);',
      },
      { name: "resolves at the root when nothing closer declares it", body: "const tree = { name: \"global\", declares: [\"root\"], children: [{ name: \"f\", declares: [], children: [] }] };\nassert.equal(whereDeclared(tree, [\"global\", \"f\"], \"root\"), \"global\");" },
      { name: "walks correctly through a four-level-deep path", body: "const tree = { name: \"global\", declares: [\"root\"], children: [{ name: \"a\", declares: [], children: [{ name: \"b\", declares: [], children: [{ name: \"c\", declares: [], children: [] }] }] }] };\nassert.equal(whereDeclared(tree, [\"global\", \"a\", \"b\", \"c\"], \"root\"), \"global\");" },
    ],
  },
  {
    id: "ex-assign-walk",
    chapter: "scope",
    level: "beginner",
    title: "Where does this assignment land?",
    brief:
      '<p>Writing to a name walks the scope chain exactly like reading does — and when it finds nothing, sloppy mode creates a global while strict mode throws. Write <code>assign(chain, name, value, strict)</code> that does that.</p><ul><li><code>chain</code> is an array of scope objects, <b>innermost first</b>; the last one is the global scope</li><li>write <code>value</code> into the nearest scope that <em>declares</em> <code>name</code> — a scope declares it when it has it as an own property, even holding <code>undefined</code></li><li>if no scope declares it: when <code>strict</code> is true, throw a <code>ReferenceError</code>; otherwise create it on the global scope</li></ul>',
    starter:
      'function assign(chain, name, value, strict) {\n  // TODO: find the nearest declaring scope; handle "not found" by mode\n}\n\nconst global = { count: 0 };\nconst local = { total: 0 };\nassign([local, global], "count", 5, false);\nconsole.log(global.count); // 5\n',
    hints: [
      "Object.prototype.hasOwnProperty.call(scope, name) tells declared apart from absent.",
      "Stop at the FIRST scope that declares the name — outer scopes with the same name must stay untouched.",
      "The global scope is chain[chain.length - 1].",
    ],
    solution:
      'function assign(chain, name, value, strict) {\n  for (const scope of chain) {\n    if (Object.prototype.hasOwnProperty.call(scope, name)) {\n      scope[name] = value;\n      return;\n    }\n  }\n  if (strict) throw new ReferenceError(name + " is not defined");\n  chain[chain.length - 1][name] = value;\n}\n',
    tests: [
      {
        name: "writes to the nearest declaring scope",
        body: 'const g = { count: 0 };\nconst f = { total: 0 };\nassign([f, g], "count", 5, false);\nassert.equal(g.count, 5);\nassert.equal("count" in f, false);',
      },
      {
        name: "a shadowed outer binding is left alone",
        body: 'const g = { x: "outer" };\nconst f = { x: "inner" };\nassign([f, g], "x", "changed", true);\nassert.equal(f.x, "changed");\nassert.equal(g.x, "outer");',
      },
      {
        name: "a declared name holding undefined still counts",
        body: 'const g = { x: 1 };\nconst f = { x: undefined };\nassign([f, g], "x", 2, false);\nassert.equal(f.x, 2);\nassert.equal(g.x, 1);',
      },
      {
        name: "sloppy mode: an undeclared name becomes a global",
        body: 'const g = {};\nconst f = { total: 0 };\nassign([f, g], "totl", 10, false);\nassert.equal(g.totl, 10);\nassert.equal("totl" in f, false);',
      },
      {
        name: "strict mode: an undeclared name throws ReferenceError",
        body: 'const g = {};\nconst f = {};\nassert.throws(() => assign([f, g], "totl", 10, true), ReferenceError);\nassert.equal("totl" in g, false);',
      },
      { name: "in a single-scope chain that scope is also the global", body: "const g = {};\nassign([g], \"x\", 5, false);\nassert.equal(g.x, 5);" },
      { name: "three levels deep: only the declaring scope, not global, is touched", body: "const g = { x: \"g\" };\nconst mid = { x: \"mid\" };\nconst inner = { y: 1 };\nassign([inner, mid, g], \"x\", \"new\", false);\nassert.equal(mid.x, \"new\");\nassert.equal(g.x, \"g\");\nassert.equal(\"x\" in inner, false);" },
      { name: "strict mode still writes normally when the name is declared", body: "const g = { count: 0 };\nassign([g], \"count\", 9, true);\nassert.equal(g.count, 9);" },
    ],
  },
  {
    id: "ex-call-stack-trace",
    chapter: "single-thread",
    level: "beginner",
    title: "Read a stack trace back into a stack",
    brief:
      '<p>A stack trace is the call stack, printed from the top down. Write <code>framesFrom(trace)</code> that turns one back into an array of function names, innermost first.</p><ul><li>the first line is the error message — skip it</li><li>every frame line is indented and starts with <code>at</code></li><li>return just the function names, in order</li></ul>',
    starter:
      'function framesFrom(trace) {\n  // TODO: split into lines, keep the frame lines, pull out the names\n}\n\nconsole.log(framesFrom("Error: boom\\n    at third (app.js:1:20)\\n    at second (app.js:2:9)"));\n// ["third", "second"]\n',
    hints: [
      'Split on "\\n" first, then trim each line so the indentation stops mattering.',
      'A frame line is one that starts with "at " once trimmed.',
      'After dropping the leading "at ", the function name is everything up to the first space.',
    ],
    solution:
      'function framesFrom(trace) {\n  return trace\n    .split("\\n")\n    .map((line) => line.trim())\n    .filter((line) => line.startsWith("at "))\n    .map((line) => line.slice(3).split(" ")[0]);\n}\n',
    tests: [
      {
        name: "reads a four-frame trace innermost first",
        body: 'assert.deepEqual(\n  framesFrom("Error: boom\\n    at third (app.js:1:20)\\n    at second (app.js:2:9)\\n    at first (app.js:3:9)\\n    at main (app.js:5:1)"),\n  ["third", "second", "first", "main"]\n);',
      },
      {
        name: "the message line is not mistaken for a frame",
        body: 'assert.equal(framesFrom("TypeError: x is not a function\\n    at handler (app.js:9:1)")[0], "handler");',
      },
      {
        name: "handles a single frame",
        body: 'assert.deepEqual(framesFrom("Error: e\\n    at only (a.js:1:1)"), ["only"]);',
      },
      {
        name: "a trace with no frames gives an empty array",
        body: 'assert.deepEqual(framesFrom("Error: nothing here"), []);',
      },
      {
        name: "indentation depth does not matter",
        body: 'assert.deepEqual(framesFrom("Error: e\\nat one (a.js:1:1)\\n        at two (a.js:2:1)"), ["one", "two"]);',
      },
      { name: "a constructor frame's name is read literally, including the word 'new'", body: "assert.deepEqual(framesFrom(\"Error: e\\n    at new Foo (file.js:1:1)\"), [\"new\"]);" },
      { name: "dotted names like Object.method come through whole", body: "assert.deepEqual(framesFrom(\"Error: e\\n    at Object.handler (app.js:9:1)\"), [\"Object.handler\"]);" },
      { name: "blank lines between frames are ignored", body: "assert.deepEqual(framesFrom(\"Error: e\\n\\n    at one (a.js:1:1)\\n\\n    at two (a.js:2:1)\"), [\"one\", \"two\"]);" },
    ],
  },
  {
    id: "ex-chunk-work",
    chapter: "single-thread",
    level: "beginner",
    title: "Chunk a long job so it stops blocking",
    brief:
      '<p>A loop over a million rows freezes the page, because rendering cannot happen while your function is on the stack. The fix is to do a slice of the work, hand the thread back, and continue on the next turn.</p><p>Write <code>sumInChunks(numbers, chunkSize)</code> that returns a <b>promise</b> of the total, adding at most <code>chunkSize</code> numbers per turn and yielding with <code>setTimeout</code> between chunks.</p>',
    starter:
      "function sumInChunks(numbers, chunkSize) {\n  // TODO: return a promise. Add one chunk, then setTimeout the next.\n}\n\nsumInChunks([1, 2, 3, 4], 2).then((total) => console.log(total)); // 10\n",
    hints: [
      "Wrap the whole thing in new Promise((resolve) => { ... }) and call resolve only when the last chunk is done.",
      "Keep an index outside the step function so each turn knows where it left off.",
      "If there is more work left, setTimeout(step, 0) — otherwise resolve(total).",
    ],
    solution:
      "function sumInChunks(numbers, chunkSize) {\n  return new Promise((resolve) => {\n    let i = 0;\n    let total = 0;\n    function step() {\n      const end = Math.min(i + chunkSize, numbers.length);\n      while (i < end) total += numbers[i++];\n      if (i < numbers.length) setTimeout(step, 0);\n      else resolve(total);\n    }\n    step();\n  });\n}\n",
    tests: [
      { name: "adds up a short list", body: "assert.equal(await sumInChunks([1, 2, 3, 4], 2), 10);" },
      { name: "handles a list that does not divide evenly", body: "assert.equal(await sumInChunks([1, 2, 3, 4, 5], 2), 15);" },
      { name: "a chunk bigger than the list is fine", body: "assert.equal(await sumInChunks([5], 100), 5);" },
      { name: "an empty list totals zero", body: "assert.equal(await sumInChunks([], 10), 0);" },
      {
        name: "it really yields between chunks instead of running straight through",
        body: 'const pending = sumInChunks([1, 2, 3, 4], 2);\nconst winner = await Promise.race([pending, Promise.resolve("yielded")]);\nassert.equal(winner, "yielded", "a synchronous loop would have won this race — yours must hand the thread back");\nassert.equal(await pending, 10);',
      },
      { name: "handles negative numbers", body: "assert.equal(await sumInChunks([-1, -2, 3, 10], 3), 10);" },
      { name: "chunkSize of 1 still works", body: "assert.equal(await sumInChunks([1, 2, 3], 1), 6);" },
      { name: "matches a reference sum for a longer list", body: "const nums = Array.from({ length: 37 }, (_, i) => i + 1);\nconst expected = nums.reduce((a, b) => a + b, 0);\nassert.equal(await sumInChunks(nums, 5), expected);" },
    ],
  },
  {
    id: "ex-script-order",
    chapter: "in-the-browser",
    level: "beginner",
    title: "Predict what runs when",
    brief:
      '<p>Three script tags, three different loading rules. Write <code>executionOrder(scripts)</code> that returns the <code>src</code> values in the order the browser would actually run them.</p><p>Each script is <code>{ src, mode, downloadMs }</code> with <code>mode</code> one of <code>"plain"</code>, <code>"defer"</code>, <code>"async"</code>. The rules, simplified:</p><ul><li><b>plain</b> blocks the parser, so these run first, in document order</li><li><b>async</b> runs the moment it arrives — order by <code>downloadMs</code>, smallest first; a tie keeps document order</li><li><b>defer</b> waits for the whole document, then runs in document order</li></ul>',
    starter:
      'function executionOrder(scripts) {\n  // TODO: plain in order, then async by arrival, then defer in order\n}\n\nconsole.log(executionOrder([{ src: "b.js", mode: "defer", downloadMs: 5 }, { src: "a.js", mode: "plain", downloadMs: 90 }]));\n// ["a.js", "b.js"]\n',
    hints: [
      "Three filters over the same array, then concatenate them in the right order.",
      "Only the async group gets sorted. The other two keep the order they were written in.",
      "For the tie-break, remember each script's original index before sorting — compare downloadMs first, then that index.",
    ],
    solution:
      'function executionOrder(scripts) {\n  const plain = scripts.filter((s) => s.mode === "plain");\n  const asyncOnes = scripts\n    .map((s, i) => ({ s, i }))\n    .filter((x) => x.s.mode === "async")\n    .sort((a, b) => a.s.downloadMs - b.s.downloadMs || a.i - b.i)\n    .map((x) => x.s);\n  const deferred = scripts.filter((s) => s.mode === "defer");\n  return plain.concat(asyncOnes, deferred).map((s) => s.src);\n}\n',
    tests: [
      {
        name: "plain scripts keep document order",
        body: 'assert.deepEqual(\n  executionOrder([\n    { src: "a.js", mode: "plain", downloadMs: 90 },\n    { src: "b.js", mode: "plain", downloadMs: 1 },\n  ]),\n  ["a.js", "b.js"]\n);',
      },
      {
        name: "defer runs after plain, however fast it downloaded",
        body: 'assert.deepEqual(\n  executionOrder([\n    { src: "slow.js", mode: "defer", downloadMs: 1 },\n    { src: "blocking.js", mode: "plain", downloadMs: 500 },\n  ]),\n  ["blocking.js", "slow.js"]\n);',
      },
      {
        name: "async is ordered by when it arrives, not where it was written",
        body: 'assert.deepEqual(\n  executionOrder([\n    { src: "late.js", mode: "async", downloadMs: 200 },\n    { src: "early.js", mode: "async", downloadMs: 20 },\n  ]),\n  ["early.js", "late.js"]\n);',
      },
      {
        name: "two async scripts arriving together keep document order",
        body: 'assert.deepEqual(\n  executionOrder([\n    { src: "first.js", mode: "async", downloadMs: 30 },\n    { src: "second.js", mode: "async", downloadMs: 30 },\n  ]),\n  ["first.js", "second.js"]\n);',
      },
      {
        name: "a realistic page with all three",
        body: 'assert.deepEqual(\n  executionOrder([\n    { src: "app.js", mode: "defer", downloadMs: 40 },\n    { src: "analytics.js", mode: "async", downloadMs: 80 },\n    { src: "polyfill.js", mode: "plain", downloadMs: 120 },\n    { src: "ads.js", mode: "async", downloadMs: 10 },\n  ]),\n  ["polyfill.js", "ads.js", "analytics.js", "app.js"]\n);',
      },
      { name: "only defer scripts keep document order", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"b.js\", mode: \"defer\", downloadMs: 5 },\n    { src: \"a.js\", mode: \"defer\", downloadMs: 500 },\n  ]),\n  [\"b.js\", \"a.js\"]\n);" },
      { name: "an empty script list gives an empty order", body: "assert.deepEqual(executionOrder([]), []);" },
      { name: "three async scripts sort purely by downloadMs", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"c.js\", mode: \"async\", downloadMs: 30 },\n    { src: \"a.js\", mode: \"async\", downloadMs: 5 },\n    { src: \"b.js\", mode: \"async\", downloadMs: 15 },\n  ]),\n  [\"a.js\", \"b.js\", \"c.js\"]\n);" },
    ],
  },
  {
    id: "ex-frame-budget",
    chapter: "in-the-browser",
    level: "beginner",
    title: "Count the frames you dropped",
    brief:
      '<p>A screen redraws roughly every 16ms, and rendering only happens when the stack is empty. So a task that runs for 100ms does not slow the page — it deletes frames.</p><p>Write <code>budgetReport(taskMs)</code>, taking an array of task durations in milliseconds, and return <code>{ longTasks, framesDropped }</code>:</p><ul><li><code>longTasks</code> — how many tasks ran for <b>more than</b> 50ms</li><li><code>framesDropped</code> — summed across all tasks, <code>Math.floor(ms / 16)</code> each</li></ul>',
    starter:
      "function budgetReport(taskMs) {\n  // TODO: one pass, two counters\n}\n\nconsole.log(budgetReport([4, 100])); // { longTasks: 1, framesDropped: 6 }\n",
    hints: [
      "One loop can build both numbers — there is no need to walk the array twice.",
      "Exactly 50ms is not over 50ms. Use > and not >=.",
      "Math.floor(ms / 16) — a task shorter than one frame drops nothing.",
    ],
    solution:
      "function budgetReport(taskMs) {\n  let longTasks = 0;\n  let framesDropped = 0;\n  for (const ms of taskMs) {\n    if (ms > 50) longTasks++;\n    framesDropped += Math.floor(ms / 16);\n  }\n  return { longTasks, framesDropped };\n}\n",
    tests: [
      {
        name: "short tasks drop nothing",
        body: "assert.deepEqual(budgetReport([4, 8, 12]), { longTasks: 0, framesDropped: 0 });",
      },
      {
        name: "one 100ms task costs six frames",
        body: "assert.deepEqual(budgetReport([100]), { longTasks: 1, framesDropped: 6 });",
      },
      {
        name: "exactly 50ms is not yet a long task",
        body: "assert.deepEqual(budgetReport([50]), { longTasks: 0, framesDropped: 3 });",
      },
      {
        name: "an idle page reports zeroes",
        body: "assert.deepEqual(budgetReport([]), { longTasks: 0, framesDropped: 0 });",
      },
      {
        name: "several tasks add up",
        body: "assert.deepEqual(budgetReport([20, 51, 200]), { longTasks: 2, framesDropped: 16 });",
      },
      { name: "a task under 16ms drops no frames, one at exactly 16ms drops one", body: "assert.deepEqual(budgetReport([15]), { longTasks: 0, framesDropped: 0 });\nassert.deepEqual(budgetReport([16]), { longTasks: 0, framesDropped: 1 });" },
      { name: "a zero-length task changes nothing", body: "assert.deepEqual(budgetReport([0]), { longTasks: 0, framesDropped: 0 });" },
      { name: "a very long task", body: "assert.deepEqual(budgetReport([1000]), { longTasks: 1, framesDropped: 62 });" },
    ],
  },
  {
    id: "ex-this-rule",
    chapter: "this-keyword",
    level: "beginner",
    title: "Borrow a method using only the dot",
    brief:
      '<p>Implicit binding is not magic: <code>this</code> becomes whatever object sits left of the dot. Prove it by building <code>call</code> yourself.</p><p>Write <code>callWith(fn, thisArg, ...args)</code> that runs <code>fn</code> with <code>this</code> set to <code>thisArg</code> — <b>without</b> using <code>call</code>, <code>apply</code> or <code>bind</code>.</p><ul><li>pass the arguments through</li><li>return whatever <code>fn</code> returns</li><li>leave <code>thisArg</code> exactly as you found it</li></ul>',
    starter:
      'function callWith(fn, thisArg, ...args) {\n  // TODO: give thisArg the function temporarily, call it through the dot, tidy up\n}\n\nfunction whoAmI() { return this.name; }\nconsole.log(callWith(whoAmI, { name: "ana" })); // "ana"\n',
    hints: [
      "If the only way to set this is a dot, then you need thisArg to temporarily own the function.",
      "Put it on as a property, call thisArg[key](...args), then delete the property again.",
      "Use a Symbol as the key so you can never collide with a real property the object already had.",
    ],
    solution:
      "function callWith(fn, thisArg, ...args) {\n  const key = Symbol(\"borrowed\");\n  thisArg[key] = fn;\n  try {\n    return thisArg[key](...args);\n  } finally {\n    delete thisArg[key];\n  }\n}\n",
    tests: [
      {
        name: "this becomes the object you passed",
        body: 'function whoAmI() { return this.name; }\nassert.equal(callWith(whoAmI, { name: "ana" }), "ana");',
      },
      {
        name: "arguments are passed through",
        body: 'function greet(greeting, mark) { return greeting + ", " + this.name + mark; }\nassert.equal(callWith(greet, { name: "ana" }, "Hi", "!"), "Hi, ana!");',
      },
      {
        name: "the return value comes back",
        body: "function sum(a, b) { return a + b + this.base; }\nassert.equal(callWith(sum, { base: 10 }, 1, 2), 13);",
      },
      {
        name: "the object is left exactly as it was",
        body: 'const target = { name: "ana" };\ncallWith(function () { return this.name; }, target);\nassert.deepEqual(Object.keys(target), ["name"], "you left a leftover property behind");\nassert.equal(Object.getOwnPropertySymbols(target).length, 0, "you left a leftover symbol key behind");',
      },
      {
        name: "works twice in a row on the same object",
        body: 'const target = { name: "ana" };\nfunction whoAmI() { return this.name; }\nassert.equal(callWith(whoAmI, target), "ana");\nassert.equal(callWith(whoAmI, target), "ana");',
      },
      { name: "works with no extra arguments", body: "function justThis() { return this.x; }\nassert.equal(callWith(justThis, { x: 42 }), 42);" },
      { name: "works on an object with no prototype", body: "const target = Object.create(null);\ntarget.name = \"ghost\";\nfunction whoAmI() { return this.name; }\nassert.equal(callWith(whoAmI, target), \"ghost\");" },
      { name: "an existing property on the object survives untouched", body: "const target = { name: \"ana\", role: \"admin\" };\nfunction whoAmI() { return this.name; }\ncallWith(whoAmI, target);\nassert.equal(target.role, \"admin\");\nassert.equal(target.name, \"ana\");" },
    ],
  },
  {
    id: "ex-keep-this",
    chapter: "this-keyword",
    level: "beginner",
    title: "A method that survives being detached",
    brief:
      '<p>The moment a method is pulled off its object — destructured, or passed as a callback — it loses the dot, and with it <code>this</code>.</p><p>Write <code>makeCounter()</code> returning an object with a <code>count</code> (starting at 0) and an <code>increment()</code> that adds one to it. The catch: <code>increment</code> must keep working even when it is called with no object in front of it.</p>',
    starter:
      "function makeCounter() {\n  // TODO: increment must still work after const { increment } = makeCounter();\n}\n\nconst c = makeCounter();\nconst detached = c.increment;\ndetached();\nconsole.log(c.count); // 1\n",
    hints: [
      "An arrow function has no this of its own, so nothing can take it away.",
      "Name the object before you return it, and have increment reach it by name rather than through this.",
      "Each call to makeCounter must build a fresh object — do not share one between counters.",
    ],
    solution:
      "function makeCounter() {\n  const counter = {\n    count: 0,\n    increment: () => {\n      counter.count += 1;\n      return counter.count;\n    },\n  };\n  return counter;\n}\n",
    tests: [
      {
        name: "counts up when called with the dot",
        body: "const c = makeCounter();\nc.increment();\nc.increment();\nassert.equal(c.count, 2);",
      },
      {
        name: "still counts up after being pulled off the object",
        body: "const c = makeCounter();\nconst detached = c.increment;\ndetached();\ndetached();\nassert.equal(c.count, 2);",
      },
      {
        name: "survives destructuring",
        body: "const c = makeCounter();\nconst { increment } = c;\nincrement();\nassert.equal(c.count, 1);",
      },
      {
        name: "works as a callback handed to something else",
        body: "const c = makeCounter();\n[1, 2, 3].forEach(c.increment);\nassert.equal(c.count, 3);",
      },
      {
        name: "two counters do not share a count",
        body: "const a = makeCounter();\nconst b = makeCounter();\na.increment();\nassert.equal(a.count, 1);\nassert.equal(b.count, 0, \"the two counters are sharing state\");",
      },
      { name: "increment returns the new count", body: "const c = makeCounter();\nassert.equal(c.increment(), 1);\nassert.equal(c.increment(), 2);" },
      { name: "calling it with .call and an unrelated this makes no difference", body: "const c = makeCounter();\nc.increment.call({ count: 999 });\nassert.equal(c.count, 1);" },
      { name: "storing the method elsewhere and calling it repeatedly still works", body: "const c = makeCounter();\nconst fns = [c.increment, c.increment, c.increment];\nfns.forEach((fn) => fn());\nassert.equal(c.count, 3);" },
    ],
  },
  {
    id: "ex-once-keeps-this",
    chapter: "this-keyword",
    level: "beginner",
    title: "A wrapper that does not lose this",
    brief: "<p>Wrappers such as <code>once</code>, <code>debounce</code> and logging decorators are a classic place to lose <code>this</code>: the wrapper is called as a method, but it calls the original function without the object.</p><p>Write <code>once(fn)</code> that returns a function which:</p><ul><li>calls <code>fn</code> the first time, with the same <code>this</code> and arguments it was given</li><li>returns <code>fn</code>'s result, and on every later call returns that first result without calling <code>fn</code> again</li><li>works when stored as a method, so <code>this</code> inside <code>fn</code> is the object it was called on</li></ul>",
    starter: "function once(fn) {\n  // TODO: call fn once, keeping the caller's this and arguments\n}\n\nconst app = {\n  ready: false,\n  start: once(function () { this.ready = true; return \"started\"; }),\n};\nconsole.log(app.start()); // \"started\"\nconsole.log(app.ready);   // true\n",
    hints: [
      "The function you return must be an ordinary function, not an arrow: an arrow would take this from once instead of from its caller.",
      "Inside it, call fn.apply(this, args) so the caller's this and arguments reach fn.",
      "Keep a flag and the first result in variables of the closure, and return the stored result on later calls.",
    ],
    solution: "function once(fn) {\n  let called = false;\n  let result;\n  return function (...args) {\n    if (!called) {\n      called = true;\n      result = fn.apply(this, args);\n    }\n    return result;\n  };\n}\n",
    tests: [
      { name: "calls fn only once", body: "let runs = 0;\nconst f = once(() => { runs += 1; });\nf();\nf();\nf();\nassert.equal(runs, 1);" },
      { name: "returns the first result every time", body: "let n = 0;\nconst f = once(() => { n += 1; return n * 10; });\nassert.equal(f(), 10);\nassert.equal(f(), 10);" },
      { name: "passes the arguments through", body: "const f = once((a, b) => a + b);\nassert.equal(f(2, 3), 5);" },
      { name: "keeps this when used as a method", body: "const app = { ready: false, start: once(function () { this.ready = true; return \"started\"; }) };\nassert.equal(app.start(), \"started\");\nassert.equal(app.ready, true);" },
      { name: "keeps this when called with call", body: "const f = once(function () { return this.name; });\nassert.equal(f.call({ name: \"ana\" }), \"ana\");" },
      { name: "two wrappers are independent", body: "let a = 0;\nlet b = 0;\nconst fa = once(() => { a += 1; });\nconst fb = once(() => { b += 1; });\nfa();\nfa();\nfb();\nassert.equal(a, 1);\nassert.equal(b, 1);" },
      { name: "remembers an undefined result instead of calling again", body: "let runs = 0;\nconst f = once(() => { runs += 1; });\nassert.equal(f(), undefined);\nassert.equal(f(), undefined);\nassert.equal(runs, 1, \"an undefined result must not make it run again\");" },
    ],
  },
  {
    id: "ex-bind-all",
    chapter: "this-keyword",
    level: "beginner",
    title: "Bind an object's methods so they survive detaching",
    brief: "<p>Handlers are often passed around as values, which loses <code>this</code>. Write <code>bindAll(obj, ...names)</code> that fixes that for the named methods.</p><ul><li>for each name, store on <code>obj</code> an own property holding the method bound to <code>obj</code></li><li>methods found on the prototype (a class instance) must work too</li><li>methods you did not name are left exactly as they were</li><li>if a name is not a function on <code>obj</code>, throw a <code>TypeError</code></li><li>return <code>obj</code></li></ul>",
    starter: "function bindAll(obj, ...names) {\n  // TODO: replace each named method with a bound copy on obj itself\n}\n\nclass Counter {\n  count = 0;\n  increment() { this.count += 1; }\n}\nconst c = bindAll(new Counter(), \"increment\");\nconst { increment } = c;\nincrement();\nconsole.log(c.count); // 1\n",
    hints: [
      "Look each method up with obj[name]: that finds it on the object or anywhere up its prototype chain.",
      "Check typeof obj[name] === \"function\" before binding, and throw new TypeError(...) when it is not.",
      "Assign obj[name] = obj[name].bind(obj). The assignment creates an own property, so the prototype is left alone and other instances are unaffected.",
    ],
    solution: "function bindAll(obj, ...names) {\n  for (const name of names) {\n    if (typeof obj[name] !== \"function\") {\n      throw new TypeError(name + \" is not a method of this object\");\n    }\n    obj[name] = obj[name].bind(obj);\n  }\n  return obj;\n}\n",
    tests: [
      { name: "a destructured method keeps its object", body: "const store = { items: [], add(x) { this.items.push(x); } };\nbindAll(store, \"add\");\nconst { add } = store;\nadd(1);\nassert.deepEqual(store.items, [1]);" },
      { name: "a method passed as a callback keeps its object", body: "const total = { sum: 0, plus(n) { this.sum += n; } };\nbindAll(total, \"plus\");\n[1, 2, 3].forEach(total.plus);\nassert.equal(total.sum, 6);" },
      { name: "works for methods on a class prototype", body: "class Counter { constructor() { this.count = 0; } increment() { this.count += 1; } }\nconst c = bindAll(new Counter(), \"increment\");\nconst inc = c.increment;\ninc();\ninc();\nassert.equal(c.count, 2);" },
      { name: "the prototype and other instances are untouched", body: "class Counter { constructor() { this.count = 0; } increment() { this.count += 1; } }\nconst a = bindAll(new Counter(), \"increment\");\nconst b = new Counter();\nassert.ok(Object.prototype.hasOwnProperty.call(a, \"increment\"), \"the bound copy should be an own property\");\nassert.ok(!Object.prototype.hasOwnProperty.call(b, \"increment\"), \"another instance should still use the prototype\");\nassert.equal(b.increment, Counter.prototype.increment);" },
      { name: "methods you did not name are left alone", body: "const o = { a() { return this; }, b() { return this; } };\nconst before = o.b;\nbindAll(o, \"a\");\nassert.equal(o.b, before);" },
      { name: "several names at once", body: "const o = { n: 1, x() { return this.n; }, y() { return this.n + 1; } };\nbindAll(o, \"x\", \"y\");\nconst { x, y } = o;\nassert.equal(x() + y(), 3);" },
      { name: "throws a TypeError for a name that is not a function", body: "const o = { n: 1 };\nlet caught = null;\ntry { bindAll(o, \"n\"); } catch (err) { caught = err; }\nassert.ok(caught instanceof TypeError, \"expected a TypeError\");\nlet missing = null;\ntry { bindAll(o, \"nope\"); } catch (err) { missing = err; }\nassert.ok(missing instanceof TypeError, \"a missing method should also throw a TypeError\");" },
      { name: "returns the same object", body: "const o = { f() { return 1; } };\nassert.equal(bindAll(o, \"f\"), o);" },
      { name: ".call with another object cannot redirect a bound method", body: "const o = { name: \"ana\", who() { return this.name; } };\nbindAll(o, \"who\");\nassert.equal(o.who.call({ name: \"raj\" }), \"ana\");" },
    ],
  },
{
    id: "ex-pad-time",
    chapter: "strings-numbers-math",
    level: "beginner",
    title: "Format seconds as MM:SS",
    brief:
      '<p>Write <code>formatTime(totalSeconds)</code> returning a <code>"MM:SS"</code> string, each part padded to 2 digits.</p><ul><li><code>formatTime(65)</code> &rarr; <code>"01:05"</code></li><li>Minutes can go past 59 if the input is large enough &mdash; don\'t convert to hours</li></ul>',
    starter:
      "function formatTime(totalSeconds) {\n  // TODO: split into minutes and seconds, pad each to 2 digits\n}\n",
    hints: [
      "Math.floor(totalSeconds / 60) gives the minutes; totalSeconds % 60 gives the leftover seconds.",
      "String(n).padStart(2, \"0\") turns 5 into \"05\" — do this to both parts.",
    ],
    solution:
      'function formatTime(totalSeconds) {\n  const minutes = Math.floor(totalSeconds / 60);\n  const seconds = totalSeconds % 60;\n  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");\n}\n',
    tests: [
      { name: "one minute five seconds", body: 'assert.equal(formatTime(65), "01:05");' },
      { name: "under a minute still gets the leading zero", body: 'assert.equal(formatTime(5), "00:05");' },
      { name: "an exact number of minutes", body: 'assert.equal(formatTime(600), "10:00");' },
      { name: "minutes past 59 are not converted to hours", body: 'assert.equal(formatTime(3661), "61:01");' },
      { name: "zero", body: "assert.equal(formatTime(0), \"00:00\");" },
      { name: "59 seconds", body: "assert.equal(formatTime(59), \"00:59\");" },
      { name: "exactly one minute", body: "assert.equal(formatTime(60), \"01:00\");" },
      { name: "the last second before an hour", body: "assert.equal(formatTime(3599), \"59:59\");" },
      { name: "a very large input", body: "assert.equal(formatTime(360000), \"6000:00\");" },
      { name: "always a MM:SS shape", body: "for (const s of [0, 1, 9, 10, 61, 599, 3600, 86399]) assert.ok(/^\\d{2,}:\\d{2}$/.test(formatTime(s)), String(s));" },
    ],
  },
{
    id: "ex-random-int",
    chapter: "strings-numbers-math",
    level: "beginner",
    title: "A random integer, inclusive on both ends",
    brief:
      '<p>Write <code>randomInt(min, max)</code> returning a random <b>integer</b> between <code>min</code> and <code>max</code>, with <b>both ends included</b>.</p><ul><li><code>randomInt(1, 6)</code> should be able to return <code>1</code> or <code>6</code>, never <code>0</code> or <code>7</code></li></ul>',
    starter: "function randomInt(min, max) {\n  // TODO\n}\n",
    hints: [
      "Math.random() alone gives a float from 0 up to (never including) 1 — multiply it by the size of the range first.",
      "Math.floor(Math.random() * (max - min + 1)) + min is the standard formula. Work out why the + 1 has to be there.",
    ],
    solution: "function randomInt(min, max) {\n  return Math.floor(Math.random() * (max - min + 1)) + min;\n}\n",
    tests: [
      {
        name: "always returns an integer inside the range",
        body: "for (let i = 0; i < 500; i++) {\n  const n = randomInt(1, 6);\n  assert.ok(Number.isInteger(n), \"expected an integer, got \" + n);\n  assert.ok(n >= 1 && n <= 6, n + \" is outside 1-6\");\n}",
      },
      {
        name: "min === max always returns that exact value",
        body: "for (let i = 0; i < 20; i++) assert.equal(randomInt(4, 4), 4);",
      },
      {
        name: "eventually hits both ends of a small range",
        body: "const seen = new Set();\nfor (let i = 0; i < 500; i++) seen.add(randomInt(1, 2));\nassert.equal(seen.size, 2, \"500 rolls of randomInt(1,2) never produced both values\");",
      },
      { name: "a range with negative numbers", body: "for (let i = 0; i < 500; i++) {\n  const n = randomInt(-3, 3);\n  assert.ok(Number.isInteger(n) && n >= -3 && n <= 3, String(n));\n}" },
      { name: "all four values of 0 to 3 appear", body: "const seen = new Set();\nfor (let i = 0; i < 2000; i++) seen.add(randomInt(0, 3));\nassert.equal(seen.size, 4);" },
      { name: "a die roll hits both ends", body: "const seen = new Set();\nfor (let i = 0; i < 3000; i++) seen.add(randomInt(1, 6));\nassert.ok(seen.has(1) && seen.has(6));\nassert.equal(seen.size, 6);" },
      { name: "the spread is roughly even", body: "const counts = [0, 0, 0, 0, 0];\nfor (let i = 0; i < 5000; i++) counts[randomInt(1, 4)]++;\nfor (let v = 1; v <= 4; v++) assert.ok(counts[v] > 800, \"value \" + v + \" appeared only \" + counts[v] + \" times\");" },
      { name: "the end values are not rarer than the middle", body: "let lo = 0, hi = 0, mid = 0;\nfor (let i = 0; i < 6000; i++) { const n = randomInt(1, 3); if (n === 1) lo++; else if (n === 3) hi++; else mid++; }\nassert.ok(lo > 1500 && hi > 1500 && mid > 1500, lo + \"/\" + mid + \"/\" + hi);" },
      { name: "a wide range stays inside its bounds", body: "for (let i = 0; i < 1000; i++) {\n  const n = randomInt(100, 1000000);\n  assert.ok(n >= 100 && n <= 1000000);\n}" },
    ],
  },
{
    id: "ex-format-price",
    chapter: "strings-numbers-math",
    level: "beginner",
    title: "Format a price for display",
    brief:
      '<p>Write <code>formatPrice(amount)</code> returning a <code>"$"</code>-prefixed string with exactly 2 decimal places.</p><ul><li><code>formatPrice(9)</code> &rarr; <code>"$9.00"</code></li><li><code>formatPrice(19.5)</code> &rarr; <code>"$19.50"</code></li></ul>',
    starter: "function formatPrice(amount) {\n  // TODO\n}\n",
    hints: ['amount.toFixed(2) already gives a fixed-2-decimal STRING — just prepend the "$".'],
    solution: 'function formatPrice(amount) {\n  return "$" + amount.toFixed(2);\n}\n',
    tests: [
      { name: "a whole number gets .00", body: 'assert.equal(formatPrice(9), "$9.00");' },
      { name: "one decimal place gets padded to two", body: 'assert.equal(formatPrice(19.5), "$19.50");' },
      { name: "zero", body: 'assert.equal(formatPrice(0), "$0.00");' },
      { name: "rounds rather than truncates", body: 'assert.equal(formatPrice(19.999), "$20.00");' },
      { name: "a floating-point sum is rounded for display", body: "assert.equal(formatPrice(0.1 + 0.2), \"$0.30\");" },
      { name: "a round hundred", body: "assert.equal(formatPrice(100), \"$100.00\");" },
      { name: "just under a whole number rounds up", body: "assert.equal(formatPrice(0.999), \"$1.00\");" },
      { name: "a million has no thousands separators", body: "assert.equal(formatPrice(1000000), \"$1000000.00\");" },
      { name: "always exactly two decimals", body: "for (const v of [0, 1, 1.5, 2.25, 10.1, 99.99, 1234.5]) assert.ok(/^\\$\\d+\\.\\d{2}$/.test(formatPrice(v)), String(v));" },
    ],
  },
];
