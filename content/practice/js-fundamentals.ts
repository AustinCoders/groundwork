import type { Exercise } from "../types";

export const jsFundamentals: Exercise[] = [
{
    id: "ex-typeof-guard",
    chapter: "types-values",
    level: "beginner",
    title: "Fix typeof's two lies",
    brief: "<p><code>typeof</code> has eight answers for eight types, but they do not line up: <code>null</code> answers <code>\"object\"</code>, and a function answers <code>\"function\"</code> although a function is an object.</p><p>Write <code>typeOf(value)</code> that returns the value's real type as one of exactly eight strings: <code>\"undefined\"</code>, <code>\"null\"</code>, <code>\"boolean\"</code>, <code>\"number\"</code>, <code>\"bigint\"</code>, <code>\"string\"</code>, <code>\"symbol\"</code> or <code>\"object\"</code>.</p><p>Then write <code>isPrimitive(value)</code>: <code>true</code> for a value of any of the seven primitive types, <code>false</code> for every object, arrays and functions included.</p>",
    starter: "function typeOf(value) {\n  // TODO: fix null, then fold \"function\" into \"object\"\n}\n\nfunction isPrimitive(value) {\n  // TODO: true for the seven primitive types\n}\n\nconsole.log(typeOf(null));       // \"null\"\nconsole.log(typeOf(() => {}));   // \"object\"\nconsole.log(typeOf([1, 2]));     // \"object\"\nconsole.log(isPrimitive(\"hi\"));  // true\nconsole.log(isPrimitive([]));    // false\n",
    hints: [
      "Only two answers from typeof are wrong. Check value === null first, because typeof cannot tell null from an object.",
      "Every other primitive already gets its correct name from typeof. The one remaining wrong answer is \"function\": a function is an object that can be called, so report it as \"object\".",
      "Once typeOf is right, isPrimitive is a single comparison: a value is primitive when typeOf(value) is anything other than \"object\". Object(value) !== value is another way to write the same test.",
    ],
    solution: "function typeOf(value) {\n  if (value === null) return \"null\";\n  const kind = typeof value;\n  return kind === \"function\" ? \"object\" : kind;\n}\n\nfunction isPrimitive(value) {\n  return typeOf(value) !== \"object\";\n}\n",
    tests: [
      { name: "null reports \"null\"", body: "assert.equal(typeOf(null), \"null\");" },
      { name: "functions and classes are objects", body: "assert.equal(typeOf(function () {}), \"object\");\nassert.equal(typeOf(() => 1), \"object\");\nassert.equal(typeOf(class {}), \"object\");" },
      { name: "arrays, dates and plain objects are objects", body: "assert.equal(typeOf([]), \"object\");\nassert.equal(typeOf(new Date(0)), \"object\");\nassert.equal(typeOf({}), \"object\");\nassert.equal(typeOf(Object.create(null)), \"object\");" },
      { name: "the other six primitive types keep typeof's answer", body: "assert.equal(typeOf(undefined), \"undefined\");\nassert.equal(typeOf(false), \"boolean\");\nassert.equal(typeOf(NaN), \"number\");\nassert.equal(typeOf(10n), \"bigint\");\nassert.equal(typeOf(\"\"), \"string\");\nassert.equal(typeOf(Symbol(\"s\")), \"symbol\");" },
      { name: "wrapper objects are objects, not primitives", body: "assert.equal(typeOf(new String(\"a\")), \"object\");\nassert.equal(isPrimitive(new Number(1)), false);\nassert.equal(isPrimitive(new Boolean(false)), false);" },
      { name: "isPrimitive is true for all seven primitive types", body: "for (const value of [undefined, null, false, 0, 0n, \"\", Symbol()]) {\n  assert.equal(isPrimitive(value), true, \"expected a primitive: \" + String(value));\n}" },
      { name: "isPrimitive is false for objects of every kind", body: "for (const value of [{}, [], () => 1, new Date(0), new Map(), /x/]) {\n  assert.equal(isPrimitive(value), false);\n}" },
      { name: "every answer is one of the eight type names", body: "const names = [\"undefined\", \"null\", \"boolean\", \"number\", \"bigint\", \"string\", \"symbol\", \"object\"];\nfor (const value of [undefined, null, true, 1, 1n, \"s\", Symbol(), {}, [], () => 1, class {}]) {\n  assert.ok(names.includes(typeOf(value)), \"unexpected answer \" + typeOf(value));\n}" },
    ],
  },
{
    id: "ex-falsy-filter",
    chapter: "types-values",
    level: "beginner",
    title: "Name the falsy value",
    brief: "<p>Exactly eight primitive values are falsy. Write <code>whyFalsy(value)</code> that says which one it was given, using these names:</p><ul><li><code>false</code> &rarr; <code>\"false\"</code></li><li><code>0</code> &rarr; <code>\"zero\"</code>, and <code>-0</code> &rarr; <code>\"negative zero\"</code></li><li><code>NaN</code> &rarr; <code>\"NaN\"</code></li><li><code>0n</code> &rarr; <code>\"bigint zero\"</code></li><li><code>\"\"</code> &rarr; <code>\"empty string\"</code></li><li><code>null</code> &rarr; <code>\"null\"</code>, and <code>undefined</code> &rarr; <code>\"undefined\"</code></li></ul><p>For any truthy value, return <code>null</code>. Remember that <code>0 === -0</code> is true and <code>NaN === NaN</code> is false, so <code>===</code> alone cannot sort them all.</p>",
    starter: "function whyFalsy(value) {\n  // TODO: the name of the falsy value, or null if value is truthy\n}\n\nconsole.log(whyFalsy(-0));    // \"negative zero\"\nconsole.log(whyFalsy(NaN));   // \"NaN\"\nconsole.log(whyFalsy(\"0\"));   // null: a non-empty string is truthy\n",
    hints: [
      "Rule out truthy values first: if (value) return null. Every value that gets past that line is one of the eight.",
      "false, \"\", null, undefined and 0n can each be matched with ===. They are different types, so none of those checks can match another one by accident.",
      "NaN is the one value not equal to itself, so Number.isNaN(value) finds it. Whatever is left is a number zero, and Object.is(value, -0) tells you which of the two it is.",
    ],
    solution: "function whyFalsy(value) {\n  if (value) return null;\n  if (value === false) return \"false\";\n  if (value === \"\") return \"empty string\";\n  if (value === null) return \"null\";\n  if (value === undefined) return \"undefined\";\n  if (value === 0n) return \"bigint zero\";\n  if (Number.isNaN(value)) return \"NaN\";\n  return Object.is(value, -0) ? \"negative zero\" : \"zero\";\n}\n",
    tests: [
      { name: "false, null and undefined", body: "assert.equal(whyFalsy(false), \"false\");\nassert.equal(whyFalsy(null), \"null\");\nassert.equal(whyFalsy(undefined), \"undefined\");" },
      { name: "the empty string", body: "assert.equal(whyFalsy(\"\"), \"empty string\");\nassert.equal(whyFalsy(''), \"empty string\");" },
      { name: "zero and negative zero are told apart", body: "assert.equal(whyFalsy(0), \"zero\");\nassert.equal(whyFalsy(-0), \"negative zero\");\nassert.equal(whyFalsy(0 * -1), \"negative zero\");" },
      { name: "NaN is found although NaN !== NaN", body: "assert.equal(whyFalsy(NaN), \"NaN\");\nassert.equal(whyFalsy(0 / 0), \"NaN\");\nassert.equal(whyFalsy(Number(\"abc\")), \"NaN\");" },
      { name: "bigint zero has no negative version", body: "assert.equal(whyFalsy(0n), \"bigint zero\");\nassert.equal(whyFalsy(-0n), \"bigint zero\");" },
      { name: "strings that look falsy are truthy", body: "for (const value of [\"0\", \"false\", \" \", \"null\", \"undefined\"]) {\n  assert.equal(whyFalsy(value), null, JSON.stringify(value) + \" is truthy\");\n}" },
      { name: "objects are truthy, even empty ones and wrappers around false", body: "for (const value of [[], {}, new Boolean(false), new String(\"\"), new Number(0)]) {\n  assert.equal(whyFalsy(value), null);\n}" },
      { name: "other truthy values", body: "for (const value of [1, -1, 1n, Infinity, -Infinity, Symbol(), () => 0]) {\n  assert.equal(whyFalsy(value), null);\n}" },
      { name: "each of the eight gets its own name", body: "const names = [false, 0, -0, NaN, 0n, \"\", null, undefined].map(whyFalsy);\nassert.equal(new Set(names).size, 8);\nassert.ok(names.every((name) => typeof name === \"string\"));" },
    ],
  },
{
    id: "ex-copy-share",
    chapter: "types-values",
    level: "beginner",
    title: "Copy without sharing",
    brief: "<p><code>{ ...obj }</code> copies one level, so nested objects stay shared, and <code>structuredClone</code> throws as soon as it meets a function. Write your own <code>deepCopy(value)</code>:</p><ul><li>a primitive comes back as it is: it cannot change, so there is nothing to copy</li><li>an array becomes a new array of deep copies</li><li>a <code>Date</code> becomes a new <code>Date</code> with the same time</li><li>a plain object becomes a new object with a deep copy of each own property</li><li>a function comes back as it is, shared: code is not data to copy</li></ul><p>No change made through the copy may reach the original.</p>",
    starter: "function deepCopy(value) {\n  // TODO: primitives and functions as they are; new arrays, dates and objects\n}\n\nconst team = { name: \"core\", members: [{ name: \"ana\" }], since: new Date(0) };\nconst copy = deepCopy(team);\ncopy.members[0].name = \"raj\";\nconsole.log(team.members[0].name);   // still \"ana\"\n",
    hints: [
      "Handle the values that end the recursion first: if value is null or typeof value is not \"object\", return it. That covers every primitive, and functions too.",
      "A Date is an object as well, so test value instanceof Date before the general object case and return new Date(value.getTime()).",
      "For an array, return value.map(deepCopy). For a plain object, start from {} and set copy[key] = deepCopy(value[key]) for each key in Object.keys(value). Each call copies one level and hands the next level to itself.",
    ],
    solution: "function deepCopy(value) {\n  if (value === null || typeof value !== \"object\") return value;\n  if (value instanceof Date) return new Date(value.getTime());\n  if (Array.isArray(value)) return value.map(deepCopy);\n  const copy = {};\n  for (const key of Object.keys(value)) {\n    copy[key] = deepCopy(value[key]);\n  }\n  return copy;\n}\n",
    tests: [
      { name: "primitives come back unchanged", body: "assert.equal(deepCopy(5), 5);\nassert.equal(deepCopy(\"a\"), \"a\");\nassert.equal(deepCopy(null), null);\nassert.equal(deepCopy(undefined), undefined);\nassert.equal(deepCopy(10n), 10n);\nassert.ok(Number.isNaN(deepCopy(NaN)));" },
      { name: "the copy holds the same data", body: "const src = { name: \"A\", tags: [\"x\"], address: { city: \"Indore\" } };\nassert.deepEqual(deepCopy(src), src);" },
      { name: "every object in the copy is new", body: "const src = { tags: [\"x\"], address: { city: \"Indore\" } };\nconst out = deepCopy(src);\nassert.notEqual(out, src);\nassert.notEqual(out.tags, src.tags);\nassert.notEqual(out.address, src.address);" },
      { name: "changing the copy leaves the original alone", body: "const src = { tags: [\"js\"], address: { city: \"Indore\" } };\nconst out = deepCopy(src);\nout.address.city = \"Pune\";\nout.tags.push(\"css\");\nassert.equal(src.address.city, \"Indore\");\nassert.equal(src.tags.length, 1);" },
      { name: "arrays of objects are copied deeply", body: "const src = { items: [{ id: 1 }, { id: 2 }] };\nconst out = deepCopy(src);\nout.items[0].id = 99;\nassert.equal(src.items[0].id, 1);" },
      { name: "dates become new dates with the same time", body: "const src = { when: new Date(5) };\nconst out = deepCopy(src);\nassert.notEqual(out.when, src.when);\nassert.equal(out.when instanceof Date, true);\nassert.equal(out.when.getTime(), 5);\nout.when.setTime(9);\nassert.equal(src.when.getTime(), 5);" },
      { name: "functions are kept, not copied", body: "const save = () => 1;\nconst out = deepCopy({ save, nested: { save } });\nassert.equal(out.save, save);\nassert.equal(out.nested.save, save);" },
      { name: "the top-level value can be an array", body: "const src = [[1], [2]];\nconst out = deepCopy(src);\nout[0].push(9);\nassert.equal(Array.isArray(out), true);\nassert.equal(src[0].length, 1);" },
      { name: "empty objects and arrays", body: "const obj = {};\nconst arr = [];\nassert.deepEqual(deepCopy(obj), {});\nassert.notEqual(deepCopy(obj), obj);\nassert.deepEqual(deepCopy(arr), []);\nassert.notEqual(deepCopy(arr), arr);" },
      { name: "five levels deep", body: "const src = { a: { b: { c: { d: { e: 1 } } } } };\nconst out = deepCopy(src);\nout.a.b.c.d.e = 2;\nassert.equal(src.a.b.c.d.e, 1);" },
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
    brief: "<p>A stack trace is the call stack, printed from the top frame down. Write <code>framesFrom(trace)</code> that turns a V8 trace (the format Chrome, Edge and Node print) back into an array of frame names, innermost first.</p><ul><li>Only lines that start with <code>at </code> (after trimming) are frames. Everything else is the message, which can run over several lines.</li><li>A frame shaped <code>at NAME (LOCATION)</code> gives <code>NAME</code>, read literally: <code>at new Foo (a.js:1:1)</code> gives <code>\"new Foo\"</code>, <code>at async load (a.js:3:9)</code> gives <code>\"async load\"</code>.</li><li>A frame that is only a location, not ending in <code>)</code>, such as <code>at a.js:5:1</code>, is anonymous code: give <code>\"&lt;anonymous&gt;\"</code>.</li></ul>",
    starter: "function framesFrom(trace) {\n  // TODO: keep the frame lines, then read a name out of each one\n}\n\nconsole.log(framesFrom(\"Error: boom\\n    at third (app.js:1:20)\\n    at new Foo (app.js:2:9)\\n    at app.js:5:1\"));\n// [\"third\", \"new Foo\", \"<anonymous>\"]\n",
    hints: [
      "Split on \"\\n\", trim every line, and keep only the lines that start with \"at \". That drops the message however many lines it has.",
      "Drop the leading \"at \". If what is left ends with \")\", the name is everything before the first \" (\", spaces included, so \"new Foo\" and \"async load\" survive whole.",
      "If what is left does not end with \")\", the frame is only a location, so push \"<anonymous>\" for it.",
    ],
    solution: "function framesFrom(trace) {\n  return trace\n    .split(\"\\n\")\n    .map((line) => line.trim())\n    .filter((line) => line.startsWith(\"at \"))\n    .map((line) => {\n      const rest = line.slice(3);\n      if (!rest.endsWith(\")\")) return \"<anonymous>\";\n      return rest.slice(0, rest.indexOf(\" (\"));\n    });\n}\n",
    tests: [
      { name: "reads a four-frame trace innermost first", body: "assert.deepEqual(\n  framesFrom(\"Error: boom\\n    at third (app.js:1:20)\\n    at second (app.js:2:9)\\n    at first (app.js:3:9)\\n    at main (app.js:5:1)\"),\n  [\"third\", \"second\", \"first\", \"main\"]\n);" },
      { name: "a trace with no frames gives an empty array", body: "assert.deepEqual(framesFrom(\"Error: nothing here\"), []);" },
      { name: "a message over several lines is not mistaken for frames", body: "assert.deepEqual(framesFrom(\"Error: line one\\nline two of the message\\n    at handler (app.js:9:1)\"), [\"handler\"]);" },
      { name: "a constructor frame keeps the word new and the class name", body: "assert.deepEqual(framesFrom(\"Error: e\\n    at new Foo (file.js:1:1)\\n    at make (file.js:4:3)\"), [\"new Foo\", \"make\"]);" },
      { name: "an awaiting caller is read as async plus its name", body: "assert.deepEqual(framesFrom(\"Error: boom\\n    at load (a.js:1:43)\\n    at async page (a.js:2:25)\"), [\"load\", \"async page\"]);" },
      { name: "a frame with only a location is anonymous", body: "assert.deepEqual(framesFrom(\"Error: m\\n    at file:///app.js:6:29\\n    at Array.map (<anonymous>)\\n    at file:///app.js:6:11\"), [\"<anonymous>\", \"Array.map\", \"<anonymous>\"]);" },
      { name: "dotted method names come through whole", body: "assert.deepEqual(framesFrom(\"Error: e\\n    at Object.handler (app.js:9:1)\"), [\"Object.handler\"]);" },
      { name: "indentation depth and blank lines do not matter", body: "assert.deepEqual(framesFrom(\"Error: e\\n\\nat one (a.js:1:1)\\n\\n        at two (a.js:2:1)\"), [\"one\", \"two\"]);" },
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
    title: "Run a page's scripts in the browser's order",
    brief: "<p>Write <code>executionOrder(scripts)</code>, which returns the <code>src</code> of every script in the order a browser runs them, with <code>\"DOMContentLoaded\"</code> placed where that event fires.</p><p>Each script is <code>{ src, mode, downloadMs }</code>, and <code>mode</code> is <code>\"plain\"</code>, <code>\"defer\"</code>, <code>\"async\"</code> or <code>\"module\"</code>. Use the chapter's model:</p><ul><li>Every download starts at 0 ms (the preload scanner) and finishes at <code>downloadMs</code>. Running a script and parsing HTML take no time.</li><li>The parser walks the scripts in document order. At a <b>plain</b> script it stops until that script has downloaded, runs it, and carries on. Parsing ends once it has passed the last script.</li><li>An <b>async</b> script runs at its <code>downloadMs</code>, whatever the parser is doing.</li><li><b>defer</b> and <b>module</b> scripts run after parsing ends, in document order, each once it has downloaded.</li><li><code>\"DOMContentLoaded\"</code> fires straight after the last deferred or module script runs, or when parsing ends if there are none.</li><li>Ties: an async script that lands at the same millisecond as anything else goes first, and async scripts that land together run in document order.</li></ul>",
    starter: "function executionOrder(scripts) {\n  // TODO: give everything a run time, then sort\n}\n\nconsole.log(executionOrder([\n  { src: \"polyfill.js\", mode: \"plain\", downloadMs: 60 },\n  { src: \"app.js\", mode: \"defer\", downloadMs: 10 },\n  { src: \"ads.js\", mode: \"async\", downloadMs: 30 },\n]));\n// [\"ads.js\", \"polyfill.js\", \"app.js\", \"DOMContentLoaded\"]\n",
    hints: [
      "Walk the plain scripts with a clock that only moves forward: clock = Math.max(clock, downloadMs) is the moment each one runs. When the walk is over, the clock says when parsing ended.",
      "Deferred and module scripts continue the same clock, in document order, with the same Math.max rule, and DOMContentLoaded happens at the final clock. Nothing can reorder this list, so push it in exactly that order.",
      "Async scripts run at their own downloadMs. Push them with rank 0 and everything else with rank 1, then sort by time and then rank. Array sort is stable, so equal items keep the order you pushed them in.",
    ],
    solution: "function executionOrder(scripts) {\n  const events = [];\n  let clock = 0;\n  for (const s of scripts) {\n    if (s.mode === \"plain\") {\n      clock = Math.max(clock, s.downloadMs);\n      events.push({ name: s.src, time: clock, rank: 1 });\n    }\n  }\n  for (const s of scripts) {\n    if (s.mode === \"defer\" || s.mode === \"module\") {\n      clock = Math.max(clock, s.downloadMs);\n      events.push({ name: s.src, time: clock, rank: 1 });\n    }\n  }\n  events.push({ name: \"DOMContentLoaded\", time: clock, rank: 1 });\n  for (const s of scripts) {\n    if (s.mode === \"async\") events.push({ name: s.src, time: s.downloadMs, rank: 0 });\n  }\n  events.sort((a, b) => a.time - b.time || a.rank - b.rank);\n  return events.map((e) => e.name);\n}\n",
    tests: [
      { name: "plain scripts keep document order, however fast each downloads", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"a.js\", mode: \"plain\", downloadMs: 90 },\n    { src: \"b.js\", mode: \"plain\", downloadMs: 1 },\n  ]),\n  [\"a.js\", \"b.js\", \"DOMContentLoaded\"]\n);" },
      { name: "a deferred script waits for parsing even if it arrived first", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"app.js\", mode: \"defer\", downloadMs: 1 },\n    { src: \"blocking.js\", mode: \"plain\", downloadMs: 500 },\n  ]),\n  [\"blocking.js\", \"app.js\", \"DOMContentLoaded\"]\n);" },
      { name: "an async script that lands while the parser is stopped runs before the plain script", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"polyfill.js\", mode: \"plain\", downloadMs: 120 },\n    { src: \"ads.js\", mode: \"async\", downloadMs: 10 },\n  ]),\n  [\"ads.js\", \"polyfill.js\", \"DOMContentLoaded\"]\n);" },
      { name: "a slow async script can run after DOMContentLoaded", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"app.js\", mode: \"defer\", downloadMs: 20 },\n    { src: \"analytics.js\", mode: \"async\", downloadMs: 200 },\n  ]),\n  [\"app.js\", \"DOMContentLoaded\", \"analytics.js\"]\n);" },
      { name: "module scripts queue up with deferred ones in document order", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"main.js\", mode: \"module\", downloadMs: 5 },\n    { src: \"setup.js\", mode: \"plain\", downloadMs: 50 },\n    { src: \"extra.js\", mode: \"defer\", downloadMs: 1 },\n  ]),\n  [\"setup.js\", \"main.js\", \"extra.js\", \"DOMContentLoaded\"]\n);" },
      { name: "a deferred script waits for its own download, and an async one slips in before it", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"vendor.js\", mode: \"defer\", downloadMs: 300 },\n    { src: \"app.js\", mode: \"defer\", downloadMs: 10 },\n    { src: \"theme.js\", mode: \"plain\", downloadMs: 50 },\n    { src: \"chat.js\", mode: \"async\", downloadMs: 100 },\n  ]),\n  [\"theme.js\", \"chat.js\", \"vendor.js\", \"app.js\", \"DOMContentLoaded\"]\n);" },
      { name: "with only async scripts, DOMContentLoaded comes first and ties keep document order", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"first.js\", mode: \"async\", downloadMs: 30 },\n    { src: \"second.js\", mode: \"async\", downloadMs: 30 },\n  ]),\n  [\"DOMContentLoaded\", \"first.js\", \"second.js\"]\n);" },
      { name: "an async script landing at the same millisecond as a deferred one goes first", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"late.js\", mode: \"async\", downloadMs: 40 },\n    { src: \"app.js\", mode: \"defer\", downloadMs: 40 },\n  ]),\n  [\"late.js\", \"app.js\", \"DOMContentLoaded\"]\n);" },
      { name: "a page with no scripts still fires DOMContentLoaded", body: "assert.deepEqual(executionOrder([]), [\"DOMContentLoaded\"]);" },
      { name: "a realistic head with all four kinds", body: "assert.deepEqual(\n  executionOrder([\n    { src: \"polyfill.js\", mode: \"plain\", downloadMs: 120 },\n    { src: \"app.js\", mode: \"module\", downloadMs: 40 },\n    { src: \"analytics.js\", mode: \"async\", downloadMs: 80 },\n    { src: \"ads.js\", mode: \"async\", downloadMs: 10 },\n  ]),\n  [\"ads.js\", \"analytics.js\", \"polyfill.js\", \"app.js\", \"DOMContentLoaded\"]\n);" },
    ],
  },
  {
    id: "ex-frame-budget",
    chapter: "in-the-browser",
    level: "beginner",
    title: "Plan the frame a style change costs",
    brief: "<p>A change enters the rendering pipeline at the first stage it affects and runs every stage after it. Write <code>planFrame(changes, costs, hz = 60)</code> that works out which stages a frame runs and whether they fit in the frame.</p><ul><li><code>changes</code> is an array of CSS property names changed since the last frame. Use the chapter's table: <code>width</code>, <code>height</code>, <code>top</code>, <code>left</code>, <code>margin</code> and <code>font-size</code> enter at <b>layout</b>; <code>color</code>, <code>background-color</code> and <code>box-shadow</code> at <b>paint</b>; <code>transform</code> and <code>opacity</code> at <b>composite</b>. Treat any other property as a layout change, the safe guess.</li><li>Every change runs <b>style</b> first. Then the frame runs every stage from the earliest entry point among all changes to composite, in the order <code>style</code>, <code>layout</code>, <code>paint</code>, <code>composite</code>. No changes means no stages.</li><li><code>costs</code> gives milliseconds per stage, such as <code>{ style: 1, layout: 6, paint: 4, composite: 1 }</code>. The budget is <code>1000 / hz</code> ms.</li></ul><p>Return <code>{ stages, ms, fits }</code>: the stage names in order, their total cost, and whether the total is at most the budget.</p>",
    starter: "function planFrame(changes, costs, hz = 60) {\n  // TODO: find the earliest entry stage, list the stages, add up their costs\n}\n\nconsole.log(planFrame([\"transform\"], { style: 1, layout: 6, paint: 4, composite: 1 }));\n// { stages: [\"style\", \"composite\"], ms: 2, fits: true }\n",
    hints: [
      "Number the stages: style 0, layout 1, paint 2, composite 3. Map each property to its entry number, with 1 for anything not in the table, and take the smallest over all changes.",
      "With an entry number e, the stages are \"style\" followed by every stage from index Math.max(e, 1) to the end. An empty changes array returns no stages, 0 ms, and fits.",
      "Add up costs[stage] for the stages that run, and compare with 1000 / hz using <=.",
    ],
    solution: "function planFrame(changes, costs, hz = 60) {\n  const ORDER = [\"style\", \"layout\", \"paint\", \"composite\"];\n  const ENTRY = {\n    width: 1, height: 1, top: 1, left: 1, margin: 1, \"font-size\": 1,\n    color: 2, \"background-color\": 2, \"box-shadow\": 2,\n    transform: 3, opacity: 3,\n  };\n  if (changes.length === 0) return { stages: [], ms: 0, fits: true };\n  let entry = 3;\n  for (const prop of changes) {\n    const at = prop in ENTRY ? ENTRY[prop] : 1;\n    entry = Math.min(entry, at);\n  }\n  const stages = [\"style\", ...ORDER.slice(Math.max(entry, 1))];\n  const ms = stages.reduce((sum, stage) => sum + costs[stage], 0);\n  return { stages, ms, fits: ms <= 1000 / hz };\n}\n",
    tests: [
      { name: "no changes, no work", body: "assert.deepEqual(planFrame([], { style: 1, layout: 6, paint: 4, composite: 1 }), { stages: [], ms: 0, fits: true });" },
      { name: "transform skips layout and paint", body: "assert.deepEqual(planFrame([\"transform\"], { style: 1, layout: 6, paint: 4, composite: 1 }), {\n  stages: [\"style\", \"composite\"],\n  ms: 2,\n  fits: true,\n});" },
      { name: "color skips layout but paints", body: "assert.deepEqual(planFrame([\"color\"], { style: 1, layout: 6, paint: 4, composite: 1 }), {\n  stages: [\"style\", \"paint\", \"composite\"],\n  ms: 6,\n  fits: true,\n});" },
      { name: "width runs the whole pipeline", body: "assert.deepEqual(planFrame([\"width\"], { style: 1, layout: 6, paint: 4, composite: 1 }), {\n  stages: [\"style\", \"layout\", \"paint\", \"composite\"],\n  ms: 12,\n  fits: true,\n});" },
      { name: "the earliest entry point wins, and each stage appears once", body: "assert.deepEqual(planFrame([\"opacity\", \"height\", \"color\", \"transform\"], { style: 1, layout: 6, paint: 4, composite: 1 }), {\n  stages: [\"style\", \"layout\", \"paint\", \"composite\"],\n  ms: 12,\n  fits: true,\n});" },
      { name: "opacity and color together take the paint path", body: "assert.deepEqual(planFrame([\"opacity\", \"background-color\"], { style: 2, layout: 9, paint: 3, composite: 1 }).stages, [\"style\", \"paint\", \"composite\"]);" },
      { name: "the same frame that fits at 60 Hz misses at 120 Hz", body: "const costs = { style: 1, layout: 6, paint: 4, composite: 1 };\nassert.equal(planFrame([\"width\"], costs, 60).fits, true);\nassert.equal(planFrame([\"width\"], costs, 120).fits, false);\nassert.equal(planFrame([\"transform\"], costs, 120).fits, true);" },
      { name: "an unknown property is treated as a layout change", body: "assert.deepEqual(planFrame([\"grid-template-columns\"], { style: 1, layout: 6, paint: 4, composite: 1 }).stages, [\"style\", \"layout\", \"paint\", \"composite\"]);" },
      { name: "exactly on budget still fits", body: "assert.deepEqual(planFrame([\"width\"], { style: 2, layout: 3, paint: 2, composite: 1 }, 125), {\n  stages: [\"style\", \"layout\", \"paint\", \"composite\"],\n  ms: 8,\n  fits: true,\n});" },
      { name: "hz defaults to 60", body: "assert.equal(planFrame([\"top\"], { style: 2, layout: 8, paint: 5, composite: 2 }).fits, false);\nassert.equal(planFrame([\"top\"], { style: 2, layout: 7, paint: 5, composite: 2 }).fits, true);" },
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
  {
    id: "ex-detect-runtime",
    chapter: "setup-mental-model",
    level: "beginner",
    title: "Tell which runtime your code is in",
    brief: "<p>The same engine can sit inside very different runtimes, and each runtime adds its own global names. Write <code>whichRuntime(g)</code>, which receives a global object (in real code you would pass <code>globalThis</code>; the tests pass small fake objects) and returns one of four strings.</p><ul><li><code>\"browser page\"</code> if <code>g.document</code> exists</li><li><code>\"worker\"</code> if <code>g.importScripts</code> is a function</li><li><code>\"node\"</code> if <code>g.process.versions.node</code> is a string</li><li><code>\"unknown\"</code> otherwise</li></ul><p>Check in that order and return at the first match. It must never throw, even when <code>g.process</code> is missing or <code>null</code>.</p>",
    starter: "function whichRuntime(g) {\n  return \"unknown\";\n}\n",
    hints: [
      "Each runtime is recognised by a name only it provides: a page has document, a worker has importScripts, Node has process.versions.node. Names from the language itself, like Math or JSON, exist everywhere, so they tell you nothing.",
      "Reading a missing property gives undefined, but reading a property of undefined or null throws a TypeError. Check g.process first, then g.process.versions, and only then g.process.versions.node.",
      "Write one if per rule, in the brief's order, each with its own return, and end with return \"unknown\". For Node, join the three checks with && so the test stops at the first missing piece, and use typeof to check for a function and for a string.",
    ],
    solution: "function whichRuntime(g) {\n  if (g.document) {\n    return \"browser page\";\n  }\n  if (typeof g.importScripts === \"function\") {\n    return \"worker\";\n  }\n  if (g.process && g.process.versions && typeof g.process.versions.node === \"string\") {\n    return \"node\";\n  }\n  return \"unknown\";\n}\n",
    tests: [
      { name: "a page with a document is a browser page", body: "assert.equal(whichRuntime({ document: {}, window: {} }), \"browser page\");" },
      { name: "a global with importScripts is a worker", body: "assert.equal(whichRuntime({ importScripts: function () {} }), \"worker\");" },
      { name: "process.versions.node means Node", body: "assert.equal(whichRuntime({ process: { versions: { node: \"26.0.0\" } } }), \"node\");" },
      { name: "an empty global is unknown", body: "assert.equal(whichRuntime({}), \"unknown\");" },
      { name: "a process with no versions is unknown, not a crash", body: "assert.equal(whichRuntime({ process: {} }), \"unknown\");" },
      { name: "a null process does not throw", body: "assert.equal(whichRuntime({ process: null }), \"unknown\");" },
      { name: "importScripts that is not a function does not count", body: "assert.equal(whichRuntime({ importScripts: \"yes\" }), \"unknown\");" },
      { name: "a page wins over Node when both are present", body: "assert.equal(whichRuntime({ document: {}, process: { versions: { node: \"26.0.0\" } } }), \"browser page\");" },
      { name: "a worker wins over Node when both are present", body: "assert.equal(whichRuntime({ importScripts: function () {}, process: { versions: { node: \"26.0.0\" } } }), \"worker\");" },
      { name: "the real global gives one of the four answers", body: "assert.ok([\"browser page\", \"worker\", \"node\", \"unknown\"].includes(whichRuntime(globalThis)));" },
    ],
  },
  {
    id: "ex-sum-input-strings",
    chapter: "setup-mental-model",
    level: "beginner",
    title: "Add two form fields without gluing them together",
    brief: "<p>Whatever a user types into a form field reaches your code as a string, even if it is all digits. <code>addFields(a, b)</code> receives two such strings and should return their sum as a number, but right now <code>addFields(\"5\", \"7\")</code> returns <code>\"57\"</code>.</p><ul><li>Convert each input with <code>Number()</code>. An empty field counts as 0, which <code>Number(\"\")</code> already gives you.</li><li>If either input is not a number after converting, return <code>null</code>.</li><li>Otherwise return the sum, as a number.</li></ul>",
    starter: "function addFields(a, b) {\n  return a + b;\n}\n",
    hints: [
      "+ does two jobs in JavaScript: it adds numbers and it joins strings. If either side is a string, it joins. Both of your inputs are strings, so you get \"57\".",
      "Convert first: const x = Number(a). Number(\" 4 \") is 4, Number(\"\") is 0, and Number(\"abc\") is NaN, the special value that means 'not a number'.",
      "NaN is not equal to anything, not even itself, so test for it with Number.isNaN(x). Do not use !x as the test: 0 is falsy, so that would turn a real 0 into null.",
    ],
    solution: "function addFields(a, b) {\n  const x = Number(a);\n  const y = Number(b);\n  if (Number.isNaN(x) || Number.isNaN(y)) {\n    return null;\n  }\n  return x + y;\n}\n",
    tests: [
      { name: "\"5\" and \"7\" add up to 12", body: "assert.equal(addFields(\"5\", \"7\"), 12);" },
      { name: "the result is a number, not a string", body: "assert.equal(typeof addFields(\"1\", \"2\"), \"number\");" },
      { name: "decimals add correctly", body: "assert.equal(addFields(\"1.5\", \"2.25\"), 3.75);" },
      { name: "a negative value", body: "assert.equal(addFields(\"10\", \"-3\"), 7);" },
      { name: "spaces around the digits are fine", body: "assert.equal(addFields(\" 4 \", \"1\"), 5);" },
      { name: "an empty field counts as 0", body: "assert.equal(addFields(\"\", \"8\"), 8);" },
      { name: "two zeros give 0, not null", body: "assert.equal(addFields(\"0\", \"0\"), 0);" },
      { name: "text that is not a number gives null", body: "assert.equal(addFields(\"abc\", \"1\"), null);" },
      { name: "a bad second field gives null too", body: "assert.equal(addFields(\"3\", \"3 apples\"), null);" },
      { name: "exponent notation is a number", body: "assert.equal(addFields(\"1e3\", \"2\"), 1002);" },
    ],
  },
  {
    id: "ex-strict-undeclared",
    chapter: "setup-mental-model",
    level: "beginner",
    title: "Declare what strict mode refuses to guess",
    brief: "<p><code>averageScore(scores)</code> should return the average of an array of numbers, or <code>0</code> for an empty array. It came from an old script without strict mode, where it seemed to work. In strict code, which includes every module and every code box on this site, it throws a <code>ReferenceError</code> the first time it runs.</p><ul><li>Find every variable that is assigned without being declared, and declare it with <code>const</code> or <code>let</code>.</li><li>Do not change the arithmetic.</li></ul>",
    starter: "function averageScore(scores) {\n  total = 0;\n  for (i = 0; i < scores.length; i++) {\n    total = total + scores[i];\n  }\n  if (scores.length === 0) {\n    return 0;\n  }\n  average = total / scores.length;\n  return average;\n}\n",
    hints: [
      "Run the tests and read the first error: total is not defined. In sloppy mode that line would have quietly created a global variable called total; strict mode refuses.",
      "There are three undeclared names: total, the loop counter i, and average. Each needs a declaration the first time it appears.",
      "total and i are reassigned, so they need let (for (let i = 0; ...) declares the counter inside the loop). average is assigned once, so const fits.",
    ],
    solution: "function averageScore(scores) {\n  let total = 0;\n  for (let i = 0; i < scores.length; i++) {\n    total = total + scores[i];\n  }\n  if (scores.length === 0) {\n    return 0;\n  }\n  const average = total / scores.length;\n  return average;\n}\n",
    tests: [
      { name: "the average of 2, 4 and 6 is 4", body: "assert.equal(averageScore([2, 4, 6]), 4);" },
      { name: "an empty array gives 0", body: "assert.equal(averageScore([]), 0);" },
      { name: "a single score is its own average", body: "assert.equal(averageScore([7]), 7);" },
      { name: "the average can be a decimal", body: "assert.equal(averageScore([1, 2]), 1.5);" },
      { name: "negative scores are handled", body: "assert.equal(averageScore([-2, 2, 3]), 1);" },
      { name: "calling it twice gives the same answer", body: "assert.equal(averageScore([10, 20]), 15);\nassert.equal(averageScore([10, 20]), 15);" },
      { name: "a long array", body: "const scores = Array.from({ length: 100 }, (_, k) => k + 1);\nassert.equal(averageScore(scores), 50.5);" },
      { name: "no stray globals are left behind", body: "averageScore([1, 2, 3]);\nassert.equal(\"total\" in globalThis, false);\nassert.equal(\"average\" in globalThis, false);\nassert.equal(\"i\" in globalThis, false);" },
    ],
  },
  {
    id: "ex-two-phase-run",
    chapter: "execution-context",
    level: "beginner",
    title: "Run a scope in two phases",
    brief: "<p>Play the engine for one scope. Write <code>runScope(statements)</code>: first a creation phase over <em>every</em> statement, then an execution phase from top to bottom. Return the lines <code>console.log</code> would print, as strings.</p><p>Each statement is one of:</p><ul><li><code>{ op: \"var\", name, value }</code> stands for <code>var name = value;</code>. With no <code>value</code> key it stands for a bare <code>var name;</code>, which assigns nothing.</li><li><code>{ op: \"let\", name, value }</code> stands for <code>let name = value;</code>. With no <code>value</code> key the name becomes <code>undefined</code> when its line runs.</li><li><code>{ op: \"function\", name, value }</code> stands for <code>function name() {}</code>; <code>value</code> is a label for the function object, such as <code>\"fn A\"</code>.</li><li><code>{ op: \"log\", name }</code> stands for <code>console.log(name);</code>. It prints <code>String(value)</code>.</li></ul><p>Creation phase: a <code>var</code> name starts as <code>undefined</code> unless it already exists; a <code>let</code> name exists but is uninitialised; a function name holds its function, and a later function of the same name replaces an earlier one. A function always beats a <code>var</code> here, whatever the order. Execution phase: <code>var</code> and <code>let</code> lines assign, function lines do nothing, and a <code>log</code> of a name that does not exist or is still uninitialised prints <code>\"ReferenceError\"</code> and stops the scope: nothing after it runs. You may assume no <code>let</code> shares a name with another declaration.</p>",
    starter: "function runScope(statements) {\n  // TODO: phase 1 builds memory from every declaration, phase 2 runs the lines in order\n}\n\nconsole.log(runScope([\n  { op: \"log\", name: \"a\" },\n  { op: \"var\", name: \"a\", value: 1 },\n  { op: \"log\", name: \"a\" },\n]));\n// [\"undefined\", \"1\"]\n",
    hints: [
      "Use two separate loops over the same array. The first only builds memory; the second is the only one that assigns values or prints anything.",
      "Keep uninitialised apart from undefined: store a unique marker such as a Symbol for a let name, and check for it when a log reads the name.",
      "Set up the functions after the vars, so a function overwrites the undefined a var left, while a var never touches a name that already exists. In the execution phase, a var with no value key must leave the name alone.",
    ],
    solution: "function runScope(statements) {\n  const TDZ = Symbol(\"tdz\");\n  const memory = new Map();\n  for (const s of statements) {\n    if (s.op === \"var\" && !memory.has(s.name)) memory.set(s.name, undefined);\n    if (s.op === \"let\") memory.set(s.name, TDZ);\n  }\n  for (const s of statements) {\n    if (s.op === \"function\") memory.set(s.name, s.value);\n  }\n  const output = [];\n  for (const s of statements) {\n    if (s.op === \"let\") memory.set(s.name, s.value);\n    else if (s.op === \"var\" && \"value\" in s) memory.set(s.name, s.value);\n    else if (s.op === \"log\") {\n      if (!memory.has(s.name) || memory.get(s.name) === TDZ) {\n        output.push(\"ReferenceError\");\n        return output;\n      }\n      output.push(String(memory.get(s.name)));\n    }\n  }\n  return output;\n}\n",
    tests: [
      { name: "a var reads as undefined before its line and as its value after", body: "assert.deepEqual(runScope([{ op: \"log\", name: \"a\" }, { op: \"var\", name: \"a\", value: 1 }, { op: \"log\", name: \"a\" }]), [\"undefined\", \"1\"]);" },
      { name: "a let read before its line throws and stops the scope", body: "assert.deepEqual(runScope([{ op: \"log\", name: \"b\" }, { op: \"let\", name: \"b\", value: 2 }, { op: \"log\", name: \"b\" }]), [\"ReferenceError\"]);" },
      { name: "a let reads as its value once its line has run", body: "assert.deepEqual(runScope([{ op: \"let\", name: \"b\", value: 2 }, { op: \"log\", name: \"b\" }]), [\"2\"]);" },
      { name: "a bare var keeps a value assigned earlier", body: "assert.deepEqual(runScope([{ op: \"var\", name: \"x\", value: 1 }, { op: \"var\", name: \"x\" }, { op: \"log\", name: \"x\" }]), [\"1\"]);" },
      { name: "a function declaration is usable above its line", body: "assert.deepEqual(runScope([{ op: \"log\", name: \"f\" }, { op: \"function\", name: \"f\", value: \"fn f\" }]), [\"fn f\"]);" },
      { name: "a name nobody declared is a ReferenceError, after earlier output", body: "assert.deepEqual(runScope([{ op: \"var\", name: \"x\", value: 1 }, { op: \"log\", name: \"x\" }, { op: \"log\", name: \"nope\" }, { op: \"log\", name: \"x\" }]), [\"1\", \"ReferenceError\"]);" },
      { name: "the function wins the creation phase, the assignment wins the execution phase", body: "assert.deepEqual(runScope([{ op: \"log\", name: \"f\" }, { op: \"var\", name: \"f\", value: 1 }, { op: \"function\", name: \"f\", value: \"fn f\" }, { op: \"log\", name: \"f\" }]), [\"fn f\", \"1\"]);" },
      { name: "the order of var and function in the source does not matter", body: "assert.deepEqual(runScope([{ op: \"log\", name: \"f\" }, { op: \"function\", name: \"f\", value: \"fn f\" }, { op: \"var\", name: \"f\", value: 1 }, { op: \"log\", name: \"f\" }]), [\"fn f\", \"1\"]);" },
      { name: "a bare var does not reset a function", body: "assert.deepEqual(runScope([{ op: \"function\", name: \"f\", value: \"fn f\" }, { op: \"var\", name: \"f\" }, { op: \"log\", name: \"f\" }]), [\"fn f\"]);" },
      { name: "the last of two functions with one name wins", body: "assert.deepEqual(runScope([{ op: \"log\", name: \"g\" }, { op: \"function\", name: \"g\", value: \"fn A\" }, { op: \"function\", name: \"g\", value: \"fn B\" }]), [\"fn B\"]);" },
      { name: "a let with no value is undefined once its line has run", body: "assert.deepEqual(runScope([{ op: \"let\", name: \"c\" }, { op: \"log\", name: \"c\" }]), [\"undefined\"]);" },
      { name: "an empty scope prints nothing", body: "assert.deepEqual(runScope([]), []);" },
    ],
  },
  {
    id: "ex-call-setup",
    chapter: "execution-context",
    level: "beginner",
    title: "Set up a call before its body runs",
    brief: "<p>Every call builds fresh memory before line 1 of the body runs. Write <code>startOfCall(params, args, body)</code> that returns that memory as a plain object.</p><ul><li><code>params</code> is the list of parameter names and <code>args</code> the values the caller passed.</li><li><code>body</code> lists the declarations in the body in source order: <code>{ kind, name }</code>, where <code>kind</code> is <code>\"var\"</code>, <code>\"let\"</code>, <code>\"const\"</code>, <code>\"class\"</code> or <code>\"function\"</code>. A function also has <code>value</code>, a label for its function object.</li></ul><p>Follow the order the engine uses:</p><ol><li>Each parameter gets the argument in its position, or <code>undefined</code> if none was passed.</li><li>Each <code>var</code> name that does not exist yet becomes <code>undefined</code>. A <code>var</code> with a parameter's name changes nothing.</li><li>Each <code>let</code>, <code>const</code> or <code>class</code> name becomes <code>\"TDZ\"</code>. If that name is also a parameter, a <code>var</code>, a function or another lexical declaration, throw a <code>SyntaxError</code>: the engine refuses the whole function.</li><li>Last, each function declaration stores its <code>value</code>, overwriting a parameter or <code>var</code> of the same name. If two share a name, the later one wins.</li></ol>",
    starter: "function startOfCall(params, args, body) {\n  // TODO: parameters, then vars, then lexical names, then functions\n}\n\nconsole.log(startOfCall([\"a\", \"b\"], [1], [{ kind: \"var\", name: \"a\" }, { kind: \"let\", name: \"c\" }]));\n// { a: 1, b: undefined, c: \"TDZ\" }\n",
    hints: [
      "Do four passes in the order listed. Most of the rules fall out of the order alone: a var that finds its name already there skips it, and functions come last so they overwrite.",
      "args[index] is already undefined when the caller passed fewer arguments, so a missing argument needs no special case. Extra arguments have no parameter and are ignored here.",
      "For the SyntaxError, collect every non-lexical name (parameters, vars, functions) first, then check each lexical name against that set and against the lexical names seen so far.",
    ],
    solution: "function startOfCall(params, args, body) {\n  const memory = {};\n  const lexical = [\"let\", \"const\", \"class\"];\n  params.forEach((name, index) => {\n    memory[name] = args[index];\n  });\n  for (const d of body) {\n    if (d.kind === \"var\" && !Object.prototype.hasOwnProperty.call(memory, d.name)) memory[d.name] = undefined;\n  }\n  const taken = new Set(params);\n  for (const d of body) if (!lexical.includes(d.kind)) taken.add(d.name);\n  for (const d of body) {\n    if (!lexical.includes(d.kind)) continue;\n    if (taken.has(d.name)) throw new SyntaxError(\"Identifier '\" + d.name + \"' has already been declared\");\n    taken.add(d.name);\n    memory[d.name] = \"TDZ\";\n  }\n  for (const d of body) {\n    if (d.kind === \"function\") memory[d.name] = d.value;\n  }\n  return memory;\n}\n",
    tests: [
      { name: "parameters take the arguments in order", body: "assert.deepEqual(startOfCall([\"a\", \"b\"], [1, 2], []), { a: 1, b: 2 });" },
      { name: "a missing argument still creates its parameter, as undefined", body: "const m = startOfCall([\"a\", \"b\"], [1], []);\nassert.ok(\"b\" in m, \"b must exist even though nobody passed it\");\nassert.deepEqual(m, { a: 1, b: undefined });" },
      { name: "a var with a parameter's name keeps the argument", body: "assert.deepEqual(startOfCall([\"x\"], [5], [{ kind: \"var\", name: \"x\" }]), { x: 5 });" },
      { name: "vars start as undefined and lexical names start in the TDZ", body: "assert.deepEqual(startOfCall([], [], [{ kind: \"var\", name: \"v\" }, { kind: \"let\", name: \"l\" }, { kind: \"const\", name: \"c\" }, { kind: \"class\", name: \"K\" }]), { v: undefined, l: \"TDZ\", c: \"TDZ\", K: \"TDZ\" });" },
      { name: "a function declaration overwrites a parameter", body: "assert.deepEqual(startOfCall([\"a\"], [1], [{ kind: \"function\", name: \"a\", value: \"fn a\" }]), { a: \"fn a\" });" },
      { name: "a function beats a var whichever comes first", body: "assert.deepEqual(startOfCall([], [], [{ kind: \"function\", name: \"f\", value: \"fn f\" }, { kind: \"var\", name: \"f\" }]), { f: \"fn f\" });\nassert.deepEqual(startOfCall([], [], [{ kind: \"var\", name: \"f\" }, { kind: \"function\", name: \"f\", value: \"fn f\" }]), { f: \"fn f\" });" },
      { name: "the later of two functions with one name wins", body: "assert.deepEqual(startOfCall([], [], [{ kind: \"function\", name: \"g\", value: \"first\" }, { kind: \"function\", name: \"g\", value: \"second\" }]), { g: \"second\" });" },
      { name: "extra arguments do not create names", body: "assert.deepEqual(startOfCall([\"a\"], [1, 2, 3], []), { a: 1 });" },
      { name: "a let that clashes with a parameter is a SyntaxError", body: "let err;\ntry { startOfCall([\"a\"], [1], [{ kind: \"let\", name: \"a\" }]); } catch (e) { err = e; }\nassert.ok(err instanceof SyntaxError, \"expected a SyntaxError\");" },
      { name: "a const that clashes with a function, or two lets with one name, are SyntaxErrors", body: "assert.throws(() => startOfCall([], [], [{ kind: \"function\", name: \"f\", value: \"fn\" }, { kind: \"const\", name: \"f\" }]));\nassert.throws(() => startOfCall([], [], [{ kind: \"let\", name: \"x\" }, { kind: \"let\", name: \"x\" }]));" },
      { name: "no parameters and an empty body give empty memory", body: "assert.deepEqual(startOfCall([], [], []), {});" },
    ],
  },
  {
    id: "ex-binding-lifecycle",
    chapter: "var-let-const",
    level: "beginner",
    title: "Created, initialised, assigned",
    brief: "<p>Every binding goes through three moments: created, initialised, assigned. Write <code>createScope(declarations)</code> that plays the engine's part for <b>one</b> scope.</p><p><code>declarations</code> is the list the creation phase finds, each <code>{ kind, name }</code> where <code>kind</code> is <code>\"var\"</code>, <code>\"let\"</code> or <code>\"const\"</code>. Create every binding straight away, then return an object with three methods:</p><ul><li><code>init(name, value)</code>: the declaration line runs. A <code>let</code> or <code>const</code> leaves its TDZ holding <code>value</code>; for a <code>var</code> it is an ordinary assignment</li><li><code>get(name)</code>: read the binding</li><li><code>set(name, value)</code>: assign to it</li></ul><p>Throw what the engine throws: a <code>ReferenceError</code> for a name this scope never declared or one still in its TDZ, and a <code>TypeError</code> for assigning to an initialised <code>const</code>. A <code>var</code> reads as <code>undefined</code> before its line runs.</p>",
    starter: "function createScope(declarations) {\n  // TODO: create every binding now; a var starts ready, holding undefined\n  return {\n    init(name, value) {},\n    get(name) {},\n    set(name, value) {},\n  };\n}\n\nconst scope = createScope([{ kind: \"var\", name: \"a\" }, { kind: \"let\", name: \"b\" }]);\nconsole.log(scope.get(\"a\")); // undefined\nscope.init(\"b\", 2);\nconsole.log(scope.get(\"b\")); // 2\n",
    hints: [
      "Keep a Map from each name to a record such as { kind, ready, value }. A var starts with ready true and value undefined; let and const start with ready false.",
      "get and set make the same two checks, in the same order: is the name declared here at all, and is it ready? Either failure is a ReferenceError.",
      "Only after both checks pass does the kind matter: set on a const throws a TypeError. init is the one method allowed to turn ready on.",
    ],
    solution: "function createScope(declarations) {\n  const bindings = new Map();\n  for (const { kind, name } of declarations) {\n    if (!bindings.has(name)) bindings.set(name, { kind, ready: kind === \"var\", value: undefined });\n  }\n  function find(name) {\n    const binding = bindings.get(name);\n    if (!binding) throw new ReferenceError(name + \" is not defined\");\n    return binding;\n  }\n  function ready(name) {\n    const binding = find(name);\n    if (!binding.ready) throw new ReferenceError(\"Cannot access '\" + name + \"' before initialization\");\n    return binding;\n  }\n  return {\n    init(name, value) {\n      const binding = find(name);\n      binding.value = value;\n      binding.ready = true;\n    },\n    get(name) {\n      return ready(name).value;\n    },\n    set(name, value) {\n      const binding = ready(name);\n      if (binding.kind === \"const\") throw new TypeError(\"Assignment to constant variable.\");\n      binding.value = value;\n    },\n  };\n}\n",
    tests: [
      { name: "a var reads as undefined before its line runs", body: "const s = createScope([{ kind: \"var\", name: \"a\" }]);\nassert.equal(s.get(\"a\"), undefined);\ns.init(\"a\", 1);\nassert.equal(s.get(\"a\"), 1);" },
      { name: "reading a let in its TDZ throws a ReferenceError", body: "const s = createScope([{ kind: \"let\", name: \"b\" }]);\nlet err;\ntry { s.get(\"b\"); } catch (e) { err = e; }\nassert.ok(err instanceof ReferenceError, \"expected a ReferenceError\");" },
      { name: "writing a let in its TDZ throws too, and does not initialise it", body: "const s = createScope([{ kind: \"let\", name: \"b\" }]);\nlet err;\ntry { s.set(\"b\", 1); } catch (e) { err = e; }\nassert.ok(err instanceof ReferenceError, \"expected a ReferenceError\");\nassert.throws(() => s.get(\"b\"), \"a failed write must leave the binding in its TDZ\");" },
      { name: "a let can be reassigned once its line has run", body: "const s = createScope([{ kind: \"let\", name: \"b\" }]);\ns.init(\"b\", 1);\ns.set(\"b\", 5);\nassert.equal(s.get(\"b\"), 5);" },
      { name: "let b; leaves the TDZ holding undefined", body: "const s = createScope([{ kind: \"let\", name: \"b\" }]);\ns.init(\"b\", undefined);\nassert.equal(s.get(\"b\"), undefined);\ns.set(\"b\", 3);\nassert.equal(s.get(\"b\"), 3);" },
      { name: "assigning an initialised const throws a TypeError and keeps the value", body: "const s = createScope([{ kind: \"const\", name: \"c\" }]);\ns.init(\"c\", 1);\nlet err;\ntry { s.set(\"c\", 2); } catch (e) { err = e; }\nassert.ok(err instanceof TypeError, \"expected a TypeError\");\nassert.equal(s.get(\"c\"), 1);" },
      { name: "assigning a const still in its TDZ is a ReferenceError, not a TypeError", body: "const s = createScope([{ kind: \"const\", name: \"c\" }]);\nlet err;\ntry { s.set(\"c\", 2); } catch (e) { err = e; }\nassert.ok(err instanceof ReferenceError, \"the TDZ check comes before the const check\");" },
      { name: "a name the scope never declared throws a ReferenceError on read and on write", body: "const s = createScope([{ kind: \"let\", name: \"b\" }]);\nlet readErr;\nlet writeErr;\ntry { s.get(\"nope\"); } catch (e) { readErr = e; }\ntry { s.set(\"nope\", 1); } catch (e) { writeErr = e; }\nassert.ok(readErr instanceof ReferenceError, \"read should throw a ReferenceError\");\nassert.ok(writeErr instanceof ReferenceError, \"write should throw a ReferenceError\");" },
      { name: "two scopes keep separate bindings", body: "const one = createScope([{ kind: \"var\", name: \"a\" }]);\nconst two = createScope([{ kind: \"var\", name: \"a\" }]);\none.init(\"a\", 1);\nassert.equal(one.get(\"a\"), 1);\nassert.equal(two.get(\"a\"), undefined);" },
    ],
  },
  {
    id: "ex-per-iteration-loop",
    chapter: "var-let-const",
    level: "beginner",
    title: "One box or a box per pass",
    brief: "<p>Model what <code>for (kind i = start; test(i); i = update(i)) { body }</code> does with its bindings. A binding is a box, <code>{ value }</code>. Write <code>simulateFor(kind, start, test, update, body)</code>:</p><ul><li><code>kind</code> is <code>\"var\"</code> or <code>\"let\"</code>; <code>test</code> and <code>update</code> take and return plain values</li><li>call <code>body(box)</code> once per pass with the box that pass uses; the body may read and write <code>box.value</code>, and may keep the box</li><li><code>\"var\"</code>: one box for the whole loop</li><li><code>\"let\"</code>: follow the specification. The initialiser makes a box; it is copied into a new box before the first test; after each body the current box is copied into a new one and <code>update</code> runs on the copy</li><li>return <code>{ iterations, first }</code>, where <code>first</code> is the box the initialiser made</li></ul>",
    starter: "function simulateFor(kind, start, test, update, body) {\n  // TODO: one box for var; for let, copy before the first test and after every body\n}\n\nconst reads = [];\nsimulateFor(\"let\", 0, (i) => i < 3, (i) => i + 1, (box) => reads.push(() => box.value));\nconsole.log(reads.map((read) => read())); // [0, 1, 2]\n",
    hints: [
      "For var, make one box and use it for the test, the body and the update. That one shared box is the whole bug.",
      "For let, write a copy step that returns { value: box.value }. Run it once right after making the first box, before the first test.",
      "After each body: copy first, then set the copy's value to update(copy.value). The finished box is never touched again, which is why a callback that kept it still sees its own value.",
    ],
    solution: "function simulateFor(kind, start, test, update, body) {\n  const first = { value: start };\n  let box = kind === \"let\" ? { value: first.value } : first;\n  let iterations = 0;\n  while (test(box.value)) {\n    body(box);\n    iterations++;\n    if (kind === \"let\") box = { value: box.value };\n    box.value = update(box.value);\n  }\n  return { iterations, first };\n}\n",
    tests: [
      { name: "let: every callback reads its own pass", body: "const reads = [];\nsimulateFor(\"let\", 0, (i) => i < 3, (i) => i + 1, (box) => reads.push(() => box.value));\nassert.deepEqual(reads.map((read) => read()), [0, 1, 2]);" },
      { name: "var: every callback reads the one shared box", body: "const reads = [];\nsimulateFor(\"var\", 0, (i) => i < 3, (i) => i + 1, (box) => reads.push(() => box.value));\nassert.deepEqual(reads.map((read) => read()), [3, 3, 3]);" },
      { name: "let: a write in the body is copied forward", body: "const reads = [];\nconst result = simulateFor(\"let\", 0, (i) => i < 6, (i) => i + 1, (box) => {\n  reads.push(() => box.value);\n  box.value++;\n});\nassert.deepEqual(reads.map((read) => read()), [1, 3, 5]);\nassert.equal(result.iterations, 3);" },
      { name: "var: the same body leaves every callback on the final value", body: "const reads = [];\nsimulateFor(\"var\", 0, (i) => i < 6, (i) => i + 1, (box) => {\n  reads.push(() => box.value);\n  box.value++;\n});\nassert.deepEqual(reads.map((read) => read()), [6, 6, 6]);" },
      { name: "let hands each pass a new box; var reuses one", body: "const letBoxes = [];\nconst varBoxes = [];\nsimulateFor(\"let\", 0, (i) => i < 3, (i) => i + 1, (box) => letBoxes.push(box));\nsimulateFor(\"var\", 0, (i) => i < 3, (i) => i + 1, (box) => varBoxes.push(box));\nassert.equal(new Set(letBoxes).size, 3);\nassert.equal(new Set(varBoxes).size, 1);" },
      { name: "a test that fails at once never runs the body", body: "let calls = 0;\nconst a = simulateFor(\"let\", 5, (i) => i < 3, (i) => i + 1, () => calls++);\nconst b = simulateFor(\"var\", 5, (i) => i < 3, (i) => i + 1, () => calls++);\nassert.equal(calls, 0);\nassert.equal(a.iterations, 0);\nassert.equal(b.iterations, 0);" },
      { name: "let: the initialiser's box keeps the start value; var's is the shared box", body: "const withLet = simulateFor(\"let\", 0, (i) => i < 3, (i) => i + 1, () => {});\nconst withVar = simulateFor(\"var\", 0, (i) => i < 3, (i) => i + 1, () => {});\nassert.equal(withLet.first.value, 0);\nassert.equal(withVar.first.value, 3);" },
      { name: "let: the first pass gets a copy, not the initialiser's own box", body: "const boxes = [];\nconst result = simulateFor(\"let\", 0, (i) => i < 2, (i) => i + 1, (box) => {\n  boxes.push(box);\n  box.value += 10;\n});\nassert.notEqual(boxes[0], result.first, \"copy the first box before the first test\");\nassert.equal(result.first.value, 0);\nassert.equal(result.iterations, 1);" },
      { name: "let: update runs on the new box, never on a finished one", body: "const boxes = [];\nsimulateFor(\"let\", 0, (i) => i < 3, (i) => i + 1, (box) => boxes.push(box));\nassert.deepEqual(boxes.map((box) => box.value), [0, 1, 2]);" },
      { name: "counts the passes for any test and update", body: "const result = simulateFor(\"let\", 10, (i) => i > 0, (i) => i - 3, () => {});\nassert.equal(result.iterations, 4);" },
    ],
  },
  {
    id: "ex-deep-freeze-safe",
    chapter: "var-let-const",
    level: "beginner",
    title: "Freeze it all the way down",
    brief: "<p><code>const</code> locks the name, and <code>Object.freeze</code> locks one object's own properties. Write <code>deepFreeze(value)</code> that freezes an object and <b>every object and array reachable through its property values</b>, all the way down, and returns the same object. Functions can be left as they are.</p><ul><li>primitives and <code>null</code> come back unchanged</li><li>an object may contain itself, directly or through others, so it must not loop forever</li><li>freeze is shallow, so an object that is already frozen may still hold an open one: descend into it anyway</li></ul>",
    starter: "function deepFreeze(value) {\n  // TODO: freeze this level, then every object it points at\n}\n\nconst shell = Object.freeze({ sizes: { base: 16 } });\ndeepFreeze(shell);\nconsole.log(Object.isFrozen(shell.sizes)); // true\n",
    hints: [
      "Anything that is not an object, or is null, has nothing to freeze, so return it as it is.",
      "Object.isFrozen is not a safe 'already done' check: a frozen shell can hold an open object. Keep your own record of visited objects, such as a WeakSet passed down the recursion.",
      "Add the object to the visited set before you recurse into Object.values(value). Then a cycle stops by itself the second time round.",
    ],
    solution: "function deepFreeze(value, seen = new WeakSet()) {\n  if (value === null || typeof value !== \"object\" || seen.has(value)) return value;\n  seen.add(value);\n  Object.freeze(value);\n  for (const child of Object.values(value)) deepFreeze(child, seen);\n  return value;\n}\n",
    tests: [
      { name: "returns the same object, frozen", body: "const obj = { a: 1 };\nassert.equal(deepFreeze(obj), obj);\nassert.ok(Object.isFrozen(obj));" },
      { name: "freezes nested objects", body: "const obj = deepFreeze({ sizes: { base: 16, more: { x: 1 } } });\nassert.ok(Object.isFrozen(obj.sizes), \"second level is not frozen\");\nassert.ok(Object.isFrozen(obj.sizes.more), \"third level is not frozen\");" },
      { name: "freezes arrays and the objects inside them", body: "const obj = deepFreeze({ list: [{ id: 1 }, { id: 2 }] });\nassert.ok(Object.isFrozen(obj.list));\nassert.ok(Object.isFrozen(obj.list[1]));" },
      { name: "nested writes no longer land", body: "const obj = deepFreeze({ sizes: { base: 16 }, tags: [\"a\"] });\ntry { obj.sizes.base = 20; } catch (e) {}\ntry { obj.tags.push(\"b\"); } catch (e) {}\nassert.equal(obj.sizes.base, 16);\nassert.equal(obj.tags.length, 1);" },
      { name: "primitives and null come back unchanged", body: "assert.equal(deepFreeze(5), 5);\nassert.equal(deepFreeze(\"hi\"), \"hi\");\nassert.equal(deepFreeze(null), null);\nassert.equal(deepFreeze(undefined), undefined);" },
      { name: "survives an object that contains itself", body: "const loop = { name: \"loop\" };\nloop.self = loop;\nassert.equal(deepFreeze(loop), loop);\nassert.ok(Object.isFrozen(loop));" },
      { name: "survives a cycle through two objects", body: "const a = { name: \"a\" };\nconst b = { a };\na.b = b;\ndeepFreeze(a);\nassert.ok(Object.isFrozen(a));\nassert.ok(Object.isFrozen(b));" },
      { name: "descends into a shell that was already frozen", body: "const shell = Object.freeze({ inner: { x: 1 } });\ndeepFreeze(shell);\nassert.ok(Object.isFrozen(shell.inner), \"a frozen shell can still hold an open object\");" },
      { name: "descends past a frozen object deeper down", body: "const obj = { a: Object.freeze({ b: { c: 1 } }) };\ndeepFreeze(obj);\nassert.ok(Object.isFrozen(obj.a.b));" },
      { name: "an object reached twice is frozen once, without trouble", body: "const shared = { x: 1 };\nconst obj = deepFreeze({ p: shared, q: [shared] });\nassert.ok(Object.isFrozen(shared));\nassert.equal(obj.q[0], obj.p);" },
    ],
  },
  {
    id: "ex-var-lands-where",
    chapter: "scope",
    level: "beginner",
    title: "Where does each declaration land?",
    brief: "<p>Each keyword binds its name in the nearest scope of a particular kind: <code>var</code> walks out of blocks until it reaches a function, a module or the global scope, while <code>let</code> and <code>const</code> stay in the scope where they are written. Write <code>bindingsByScope(tree)</code>.</p><ul><li>every scope is <code>{ name, kind, declares, children }</code>; <code>kind</code> is <code>\"global\"</code>, <code>\"module\"</code>, <code>\"function\"</code> or <code>\"block\"</code>, and scope names are unique</li><li><code>declares</code> lists what is written directly in that scope, as <code>{ name, keyword }</code> with <code>keyword</code> one of <code>\"var\"</code>, <code>\"let\"</code> or <code>\"const\"</code></li><li>return an object that maps every scope name to a sorted array of the names bound there, each name once</li><li>if a <code>var</code> would pass through, or land in, a scope that binds the same name with <code>let</code> or <code>const</code>, throw a <code>SyntaxError</code>, as the engine does</li></ul>",
    starter: "function bindingsByScope(tree) {\n  // TODO: walk the tree, sending each var outward to the nearest scope that is not a block\n}\n\nconst tree = {\n  name: \"global\", kind: \"global\", declares: [],\n  children: [{\n    name: \"check\", kind: \"function\", declares: [],\n    children: [{ name: \"if\", kind: \"block\", declares: [{ name: \"note\", keyword: \"var\" }, { name: \"stamp\", keyword: \"let\" }], children: [] }],\n  }],\n};\nconsole.log(bindingsByScope(tree)); // { global: [], check: [\"note\"], if: [\"stamp\"] }\n",
    hints: [
      "Recurse with the path of scopes from the root down to the one you are visiting; a var looks backwards along that path.",
      "Walk the path from its end: note the var as having passed through each scope, and stop at the first one whose kind is not \"block\". That is where it binds.",
      "Check collisions once at the end, scope by scope: if a let or const name also appears among the vars that passed through or landed there, throw a SyntaxError. Then remove duplicates with a Set and sort.",
    ],
    solution: "function bindingsByScope(tree) {\n  const bound = {};\n  const lexical = {};\n  const crossed = {};\n  const visit = (scope, path) => {\n    bound[scope.name] = [];\n    lexical[scope.name] = [];\n    crossed[scope.name] = [];\n    const here = [...path, scope];\n    for (const { name, keyword } of scope.declares) {\n      if (keyword !== \"var\") {\n        lexical[scope.name].push(name);\n        bound[scope.name].push(name);\n        continue;\n      }\n      for (let k = here.length - 1; k >= 0; k--) {\n        crossed[here[k].name].push(name);\n        if (here[k].kind !== \"block\") {\n          bound[here[k].name].push(name);\n          break;\n        }\n      }\n    }\n    for (const child of scope.children) visit(child, here);\n  };\n  visit(tree, []);\n  for (const name of Object.keys(bound)) {\n    const clash = lexical[name].find((id) => crossed[name].includes(id));\n    if (clash) throw new SyntaxError(\"Identifier '\" + clash + \"' has already been declared\");\n    bound[name] = [...new Set(bound[name])].sort();\n  }\n  return bound;\n}\n",
    tests: [
      { name: "let and const stay where they are written", body: "const tree = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"f\", kind: \"function\", declares: [{ name: \"a\", keyword: \"let\" }], children: [{ name: \"b\", kind: \"block\", declares: [{ name: \"c\", keyword: \"const\" }], children: [] }] }] };\nassert.deepEqual(bindingsByScope(tree), { global: [], f: [\"a\"], b: [\"c\"] });" },
      { name: "a var in a block binds in the enclosing function", body: "const tree = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"check\", kind: \"function\", declares: [], children: [{ name: \"if\", kind: \"block\", declares: [{ name: \"note\", keyword: \"var\" }, { name: \"stamp\", keyword: \"let\" }], children: [] }] }] };\nassert.deepEqual(bindingsByScope(tree), { global: [], check: [\"note\"], if: [\"stamp\"] });" },
      { name: "a var walks out through several nested blocks", body: "const tree = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"f\", kind: \"function\", declares: [], children: [{ name: \"for\", kind: \"block\", declares: [], children: [{ name: \"if\", kind: \"block\", declares: [], children: [{ name: \"try\", kind: \"block\", declares: [{ name: \"deep\", keyword: \"var\" }], children: [] }] }] }] }] };\nconst result = bindingsByScope(tree);\nassert.deepEqual(result.f, [\"deep\"]);\nassert.deepEqual(result.try, []);\nassert.deepEqual(result.global, []);" },
      { name: "a var stops at the nearest function, not an outer one", body: "const tree = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"outer\", kind: \"function\", declares: [], children: [{ name: \"inner\", kind: \"function\", declares: [], children: [{ name: \"loop\", kind: \"block\", declares: [{ name: \"i\", keyword: \"var\" }], children: [] }] }] }] };\nconst result = bindingsByScope(tree);\nassert.deepEqual(result.inner, [\"i\"]);\nassert.deepEqual(result.outer, []);" },
      { name: "a module catches a var from a top-level block", body: "const tree = { name: \"app.js\", kind: \"module\", declares: [{ name: \"count\", keyword: \"var\" }], children: [{ name: \"setup\", kind: \"block\", declares: [{ name: \"temp\", keyword: \"var\" }, { name: \"keep\", keyword: \"const\" }], children: [] }] };\nassert.deepEqual(bindingsByScope(tree), { \"app.js\": [\"count\", \"temp\"], setup: [\"keep\"] });" },
      { name: "the same var in two blocks is bound once, and names come back sorted", body: "const tree = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"f\", kind: \"function\", declares: [{ name: \"zed\", keyword: \"let\" }], children: [{ name: \"b1\", kind: \"block\", declares: [{ name: \"x\", keyword: \"var\" }], children: [] }, { name: \"b2\", kind: \"block\", declares: [{ name: \"x\", keyword: \"var\" }, { name: \"alpha\", keyword: \"var\" }], children: [] }] }] };\nassert.deepEqual(bindingsByScope(tree).f, [\"alpha\", \"x\", \"zed\"]);" },
      { name: "a var crossing a block that has a let of the same name is a SyntaxError", body: "const tree = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"f\", kind: \"function\", declares: [], children: [{ name: \"outerBlock\", kind: \"block\", declares: [{ name: \"x\", keyword: \"let\" }], children: [{ name: \"innerBlock\", kind: \"block\", declares: [{ name: \"x\", keyword: \"var\" }], children: [] }] }] }] };\nlet caught = null;\ntry { bindingsByScope(tree); } catch (err) { caught = err; }\nassert.ok(caught instanceof SyntaxError, \"expected a SyntaxError\");" },
      { name: "a var landing on a let in its function, or beside a const in its own block, is a SyntaxError", body: "const varFirst = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"f\", kind: \"function\", declares: [{ name: \"x\", keyword: \"let\" }], children: [{ name: \"b\", kind: \"block\", declares: [{ name: \"x\", keyword: \"var\" }], children: [] }] }] };\nconst sameScope = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"g\", kind: \"block\", declares: [{ name: \"y\", keyword: \"var\" }, { name: \"y\", keyword: \"const\" }], children: [] }] };\nfor (const tree of [varFirst, sameScope]) {\n  let caught = null;\n  try { bindingsByScope(tree); } catch (err) { caught = err; }\n  assert.ok(caught instanceof SyntaxError, \"expected a SyntaxError\");\n}" },
      { name: "a let in one block and a var in a sibling block do not collide", body: "const tree = { name: \"global\", kind: \"global\", declares: [], children: [{ name: \"f\", kind: \"function\", declares: [], children: [{ name: \"b1\", kind: \"block\", declares: [{ name: \"x\", keyword: \"let\" }], children: [] }, { name: \"b2\", kind: \"block\", declares: [{ name: \"x\", keyword: \"var\" }], children: [] }] }] };\nassert.deepEqual(bindingsByScope(tree), { global: [], f: [\"x\"], b1: [\"x\"], b2: [] });" },
    ],
  },
  {
    id: "ex-shadow-lint",
    chapter: "scope",
    level: "beginner",
    title: "A no-shadow linter",
    brief: "<p>ESLint's <code>no-shadow</code> rule reports a declaration that hides one of the same name further out, because the inner one stops every lookup from reaching the outer one. Write <code>findShadows(tree, allow)</code> that does the same on a tree of scopes.</p><ul><li>each scope is <code>{ name, declares, children }</code>, where <code>declares</code> is an array of names</li><li>for every declared name that an <b>enclosing</b> scope also declares, report <code>{ name, scope, shadows }</code>: the inner scope's name, and the name of the <b>nearest</b> enclosing scope that declares it. Siblings and children do not count.</li><li>names in the optional <code>allow</code> array are never reported</li><li>report in depth-first order: a scope's own names in order, then each child in order</li></ul>",
    starter: "function findShadows(tree, allow = []) {\n  // TODO: carry the list of enclosing scopes down as you recurse\n}\n\nconst tree = {\n  name: \"global\", declares: [\"user\"],\n  children: [{ name: \"render\", declares: [\"user\", \"html\"], children: [] }],\n};\nconsole.log(findShadows(tree)); // [{ name: \"user\", scope: \"render\", shadows: \"global\" }]\n",
    hints: [
      "Recurse with a second argument: the array of scopes that enclose the one you are visiting, outermost first.",
      "For each name a scope declares, search that array from its end backwards; the first scope that declares the name is the one being shadowed, so stop there.",
      "Skip names that are in allow before searching, and add the current scope to the array only when you move on to its children.",
    ],
    solution: "function findShadows(tree, allow = []) {\n  const found = [];\n  const visit = (scope, outer) => {\n    for (const name of scope.declares) {\n      if (allow.includes(name)) continue;\n      for (let k = outer.length - 1; k >= 0; k--) {\n        if (outer[k].declares.includes(name)) {\n          found.push({ name, scope: scope.name, shadows: outer[k].name });\n          break;\n        }\n      }\n    }\n    for (const child of scope.children) visit(child, [...outer, scope]);\n  };\n  visit(tree, []);\n  return found;\n}\n",
    tests: [
      { name: "no shared names means nothing to report", body: "const tree = { name: \"global\", declares: [\"a\"], children: [{ name: \"f\", declares: [\"b\"], children: [] }] };\nassert.deepEqual(findShadows(tree), []);" },
      { name: "a local that hides a global is reported", body: "const tree = { name: \"global\", declares: [\"user\"], children: [{ name: \"render\", declares: [\"user\", \"html\"], children: [] }] };\nassert.deepEqual(findShadows(tree), [{ name: \"user\", scope: \"render\", shadows: \"global\" }]);" },
      { name: "reports the nearest enclosing declaration, not the outermost", body: "const tree = { name: \"global\", declares: [\"x\"], children: [{ name: \"outer\", declares: [\"x\"], children: [{ name: \"inner\", declares: [\"x\"], children: [] }] }] };\nassert.deepEqual(findShadows(tree), [\n  { name: \"x\", scope: \"outer\", shadows: \"global\" },\n  { name: \"x\", scope: \"inner\", shadows: \"outer\" },\n]);" },
      { name: "a sibling with the same name is not shadowing", body: "const tree = { name: \"global\", declares: [], children: [{ name: \"a\", declares: [\"item\"], children: [] }, { name: \"b\", declares: [\"item\"], children: [] }] };\nassert.deepEqual(findShadows(tree), []);" },
      { name: "skips levels that do not declare the name", body: "const tree = { name: \"global\", declares: [\"config\"], children: [{ name: \"f\", declares: [], children: [{ name: \"block\", declares: [], children: [{ name: \"g\", declares: [\"config\"], children: [] }] }] }] };\nassert.deepEqual(findShadows(tree), [{ name: \"config\", scope: \"g\", shadows: \"global\" }]);" },
      { name: "names in allow are never reported", body: "const tree = { name: \"global\", declares: [\"err\", \"data\"], children: [{ name: \"handler\", declares: [\"err\", \"data\"], children: [] }] };\nassert.deepEqual(findShadows(tree, [\"err\"]), [{ name: \"data\", scope: \"handler\", shadows: \"global\" }]);" },
      { name: "reports in depth-first order across several scopes", body: "const tree = { name: \"global\", declares: [\"a\", \"b\"], children: [\n  { name: \"f\", declares: [\"b\"], children: [{ name: \"f1\", declares: [\"a\"], children: [] }] },\n  { name: \"g\", declares: [\"a\"], children: [] },\n] };\nassert.deepEqual(findShadows(tree), [\n  { name: \"b\", scope: \"f\", shadows: \"global\" },\n  { name: \"a\", scope: \"f1\", shadows: \"global\" },\n  { name: \"a\", scope: \"g\", shadows: \"global\" },\n]);" },
      { name: "an inner declaration never makes the outer one a shadow", body: "const tree = { name: \"global\", declares: [], children: [{ name: \"outer\", declares: [\"temp\"], children: [{ name: \"inner\", declares: [\"temp\"], children: [] }] }] };\nconst found = findShadows(tree);\nassert.equal(found.length, 1);\nassert.equal(found[0].scope, \"inner\");\nassert.equal(found[0].shadows, \"outer\");" },
    ],
  },
  {
    id: "ex-nesting-depth",
    chapter: "single-thread",
    level: "beginner",
    title: "Measure nesting without the call stack",
    brief: "<p>Write <code>nestingDepth(value)</code>: how many arrays deep the deepest element sits. A value that is not an array has depth <code>0</code>, <code>[]</code> and <code>[1, 2]</code> have depth <code>1</code>, and <code>[1, [2, [3]]]</code> has depth <code>3</code>.</p><p>The catch: it must work on an array nested 200,000 levels deep. A recursive solution uses one stack frame per level and overflows the call stack long before that, so keep your own stack in an array instead.</p>",
    starter: "function nestingDepth(value) {\n  // TODO: no recursion. Keep a stack of [array, depth] pairs.\n}\n\nconsole.log(nestingDepth([1, [2, [3]], [4]])); // 3\n\nlet deep = [];\nfor (let i = 1; i < 200000; i++) deep = [deep];\nconsole.log(nestingDepth(deep)); // 200000\n",
    hints: [
      "The recursive version is two lines, and each level costs one frame. 200,000 levels is many times what the stack holds, so the stack has to live in an ordinary array on the heap.",
      "If value is not an array, return 0. Otherwise start with stack = [[value, 1]]: the array, and how deep it sits.",
      "Loop while the stack is not empty: pop a pair, keep the largest depth seen, and push every child that is an array with depth + 1.",
    ],
    solution: "function nestingDepth(value) {\n  if (!Array.isArray(value)) return 0;\n  let max = 0;\n  const stack = [[value, 1]];\n  while (stack.length > 0) {\n    const [arr, depth] = stack.pop();\n    if (depth > max) max = depth;\n    for (const item of arr) {\n      if (Array.isArray(item)) stack.push([item, depth + 1]);\n    }\n  }\n  return max;\n}\n",
    tests: [
      { name: "a value that is not an array has depth 0", body: "assert.equal(nestingDepth(5), 0);\nassert.equal(nestingDepth(\"abc\"), 0);\nassert.equal(nestingDepth(null), 0);" },
      { name: "an empty array has depth 1", body: "assert.equal(nestingDepth([]), 1);" },
      { name: "a flat array has depth 1", body: "assert.equal(nestingDepth([1, 2, 3]), 1);" },
      { name: "the deepest branch wins", body: "assert.equal(nestingDepth([1, [2, [3]], [4]]), 3);" },
      { name: "siblings take the maximum, not the sum", body: "assert.equal(nestingDepth([[1], [2], [3]]), 2);" },
      { name: "empty arrays inside still count as a level", body: "assert.equal(nestingDepth([[[]]]), 3);\nassert.equal(nestingDepth([1, [], 2]), 2);" },
      { name: "survives 200,000 levels, which overflows a recursive version", body: "let deep = [];\nfor (let i = 1; i < 200000; i++) deep = [deep];\nassert.equal(nestingDepth(deep), 200000);" },
      { name: "a wide array nested inside a deep one", body: "let deep = [Array.from({ length: 1000 }, (_, i) => i)];\nfor (let i = 0; i < 5000; i++) deep = [0, deep, [1]];\nassert.equal(nestingDepth(deep), 5002);" },
      { name: "the input is not changed", body: "const input = [1, [2, [3]], []];\nconst before = JSON.stringify(input);\nnestingDepth(input);\nassert.equal(JSON.stringify(input), before);" },
    ],
  },
  {
    id: "ex-thread-timeline",
    chapter: "single-thread",
    level: "beginner",
    title: "One thread, one queue: when does each task start?",
    brief: "<p>Model the main thread. Each task is <code>{ name, arrives, runs }</code>, in milliseconds: when it joins the queue and how long it takes. One thread takes tasks in order of arrival and runs each to completion, so a task that arrives while another is running waits.</p><p>Write <code>timeline(tasks)</code> that returns, in the order the tasks run, <code>{ name, start, waited }</code> for each, where <code>start</code> is when it begins and <code>waited</code> is <code>start - arrives</code>. Tasks that arrive at the same moment keep their input order. Do not change the input array.</p>",
    starter: "function timeline(tasks) {\n  // TODO: sort a copy by arrival, then walk it with a \"thread is free at\" clock\n}\n\nconsole.log(timeline([\n  { name: \"script\", arrives: 0, runs: 300 },\n  { name: \"click\", arrives: 30, runs: 5 },\n]));\n// [{ name: \"script\", start: 0, waited: 0 }, { name: \"click\", start: 300, waited: 270 }]\n",
    hints: [
      "Copy the array before sorting it by arrives. Array sort is stable, so tasks that arrive together keep their input order.",
      "Keep one number: when the thread is next free. A task starts at whichever is later, that number or its own arrival time.",
      "After a task starts, the thread is next free at start + runs. Push { name, start, waited: start - arrives } as you go.",
    ],
    solution: "function timeline(tasks) {\n  let free = -Infinity;\n  return [...tasks]\n    .sort((a, b) => a.arrives - b.arrives)\n    .map((task) => {\n      const start = Math.max(free, task.arrives);\n      free = start + task.runs;\n      return { name: task.name, start, waited: start - task.arrives };\n    });\n}\n",
    tests: [
      { name: "tasks that never overlap never wait", body: "assert.deepEqual(\n  timeline([{ name: \"a\", arrives: 0, runs: 10 }, { name: \"b\", arrives: 20, runs: 5 }]),\n  [{ name: \"a\", start: 0, waited: 0 }, { name: \"b\", start: 20, waited: 0 }]\n);" },
      { name: "a click during a long task waits for it to finish", body: "const out = timeline([{ name: \"script\", arrives: 0, runs: 300 }, { name: \"click\", arrives: 30, runs: 5 }]);\nassert.deepEqual(out[1], { name: \"click\", start: 300, waited: 270 });" },
      { name: "a timer that expires at 1 ms still waits for the busy thread", body: "const out = timeline([{ name: \"loop\", arrives: 0, runs: 300 }, { name: \"timer\", arrives: 1, runs: 1 }]);\nassert.equal(out[1].start, 300);\nassert.equal(out[1].waited, 299);" },
      { name: "waiting tasks queue behind each other", body: "const out = timeline([\n  { name: \"long\", arrives: 0, runs: 100 },\n  { name: \"a\", arrives: 10, runs: 20 },\n  { name: \"b\", arrives: 20, runs: 20 },\n]);\nassert.deepEqual(out.map((t) => t.start), [0, 100, 120]);\nassert.deepEqual(out.map((t) => t.waited), [0, 90, 100]);" },
      { name: "tasks arriving together keep their input order", body: "const out = timeline([{ name: \"x\", arrives: 5, runs: 1 }, { name: \"y\", arrives: 5, runs: 1 }, { name: \"z\", arrives: 5, runs: 1 }]);\nassert.deepEqual(out.map((t) => t.name), [\"x\", \"y\", \"z\"]);\nassert.deepEqual(out.map((t) => t.start), [5, 6, 7]);" },
      { name: "input out of order is run in order of arrival", body: "const out = timeline([{ name: \"late\", arrives: 50, runs: 1 }, { name: \"early\", arrives: 0, runs: 10 }]);\nassert.deepEqual(out.map((t) => t.name), [\"early\", \"late\"]);" },
      { name: "an idle gap means the next task starts on arrival", body: "const out = timeline([{ name: \"a\", arrives: 0, runs: 5 }, { name: \"b\", arrives: 100, runs: 5 }, { name: \"c\", arrives: 101, runs: 5 }]);\nassert.deepEqual(out.map((t) => t.start), [0, 100, 105]);" },
      { name: "no tasks gives an empty timeline", body: "assert.deepEqual(timeline([]), []);" },
      { name: "the input array is not reordered", body: "const input = [{ name: \"late\", arrives: 50, runs: 1 }, { name: \"early\", arrives: 0, runs: 10 }];\ntimeline(input);\nassert.equal(input[0].name, \"late\");" },
    ],
  },
  {
    id: "ex-deadline-slice",
    chapter: "single-thread",
    level: "beginner",
    title: "Slice work by a deadline, not by a count",
    brief: "<p>Real chunking loops do not count items. They work until a time budget is spent, then yield. Write the slice: <code>runSlice(job, budgetMs, now)</code>.</p><ul><li><code>job</code> is <code>{ items, index, handle }</code>: <code>index</code> is the next item to do, and <code>handle(item)</code> does the work.</li><li>Save the start time with <code>now()</code> before the first item. Handle items from <code>job.index</code> on, moving <code>job.index</code> forward after each one.</li><li>After each item, stop if <code>now() - start &gt;= budgetMs</code>. Always do at least one item when any remain, even if it overruns the budget, or a slow item would never run.</li><li>Return <code>true</code> if items remain (yield, then call again) and <code>false</code> when the job is done.</li></ul><p>The tests pass a fake clock that each item moves forward by its cost, so they run instantly. The starter shows the three lines that use your slice for real.</p>",
    starter: "function runSlice(job, budgetMs, now) {\n  // TODO: start = now(); handle items until the budget is spent or none remain\n}\n\n// How it is used for real: one slice, hand the thread back, repeat.\nasync function runAll(job, budgetMs) {\n  while (runSlice(job, budgetMs, () => performance.now())) {\n    await new Promise((resolve) => setTimeout(resolve, 0));\n  }\n}\n\nconst seen = [];\nawait runAll({ items: [1, 2, 3, 4, 5], index: 0, handle: (n) => seen.push(n) }, 8);\nconsole.log(seen); // [1, 2, 3, 4, 5]\n",
    hints: [
      "Save start = now() before the loop. The budget is measured from the start of this slice, not from zero and not from the start of the whole job.",
      "Loop while job.index < job.items.length: call job.handle(job.items[job.index]), then job.index++.",
      "Check the deadline after the item, not before it, so every slice does at least one item. Break when now() - start >= budgetMs, and return whether job.index is still short of the end.",
    ],
    solution: "function runSlice(job, budgetMs, now) {\n  const start = now();\n  while (job.index < job.items.length) {\n    job.handle(job.items[job.index]);\n    job.index++;\n    if (now() - start >= budgetMs) break;\n  }\n  return job.index < job.items.length;\n}\n",
    tests: [
      { name: "a big budget finishes the job in one slice", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now } = fake([1, 1, 1]);\nassert.equal(runSlice(job, 100, now), false);\nassert.equal(job.index, 3);" },
      { name: "stops once the budget is used up", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now } = fake([10, 10, 10, 10, 10]);\nassert.equal(runSlice(job, 25, now), true);\nassert.equal(job.index, 3);" },
      { name: "the next slice gets a fresh budget", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now } = fake([10, 10, 10, 10, 10]);\nrunSlice(job, 25, now);\nassert.equal(runSlice(job, 25, now), false);\nassert.equal(job.index, 5);" },
      { name: "using exactly the budget counts as used up", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now } = fake([5, 5, 5]);\nassert.equal(runSlice(job, 10, now), true);\nassert.equal(job.index, 2);" },
      { name: "an item slower than the budget still runs, on its own", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now, done } = fake([100, 1]);\nassert.equal(runSlice(job, 10, now), true);\nassert.deepEqual(done, [100]);" },
      { name: "time is measured from the slice start, not from zero", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now } = fake([10, 10, 10], 1000);\nrunSlice(job, 15, now);\nassert.equal(job.index, 2);" },
      { name: "an empty job is done and handles nothing", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now, done } = fake([]);\nassert.equal(runSlice(job, 10, now), false);\nassert.deepEqual(done, []);" },
      { name: "a finished job stays finished", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now, done } = fake([1, 2]);\njob.index = 2;\nassert.equal(runSlice(job, 10, now), false);\nassert.deepEqual(done, []);" },
      { name: "over many slices every item is handled once, in order", body: "function fake(costs, startAt = 0) {\n  let t = startAt;\n  const done = [];\n  const job = { items: costs, index: 0, handle: (ms) => { t += ms; done.push(ms); } };\n  return { job, now: () => t, done };\n}\nconst { job, now, done } = fake([4, 9, 2, 7, 7, 1, 30, 3]);\nlet slices = 1;\nwhile (runSlice(job, 10, now)) slices++;\nassert.deepEqual(done, [4, 9, 2, 7, 7, 1, 30, 3]);\nassert.equal(slices, 4);" },
    ],
  },
  {
    id: "ex-open-elements",
    chapter: "in-the-browser",
    level: "beginner",
    title: "Build a DOM tree with a stack of open elements",
    brief: "<p>The HTML tree builder keeps a <b>stack of open elements</b>. Write <code>buildTree(tokens)</code> that does the same for a simplified token list and returns the tree.</p><p>A token is a string: <code>\"&lt;div&gt;\"</code> is a start tag, <code>\"&lt;/div&gt;\"</code> an end tag, and anything else is text. Return <code>{ tag: \"root\", children: [...] }</code>, where an element is <code>{ tag, children }</code> and text is a plain string.</p><ul><li>A <b>start tag</b> makes an element, appends it to the element on top of the stack, and pushes it. <code>br</code>, <code>img</code>, <code>hr</code> and <code>input</code> are void elements: append them, never push them.</li><li><b>Text</b> is appended to the element on top of the stack.</li><li>An <b>end tag</b> looks for the nearest open element with that tag. If it finds one, it pops the stack until that element is gone, which also closes anything opened inside it. If none is open, the token is ignored. The root can never be closed.</li><li>Anything still open at the end stays where it is: it is closed for you.</li></ul><p>Real browsers do extra repairs for tags such as <code>&lt;b&gt;</code>, <code>&lt;p&gt;</code> and <code>&lt;table&gt;</code>; leave those out.</p>",
    starter: "function buildTree(tokens) {\n  // TODO: a root, a stack that starts with it, and one pass over the tokens\n}\n\nconsole.log(JSON.stringify(buildTree([\"<ul>\", \"<li>\", \"tea\", \"</li>\", \"</ul>\"])));\n// {\"tag\":\"root\",\"children\":[{\"tag\":\"ul\",\"children\":[{\"tag\":\"li\",\"children\":[\"tea\"]}]}]}\n",
    hints: [
      "Start with const root = { tag: \"root\", children: [] } and const stack = [root]. The current parent is always stack[stack.length - 1].",
      "Tell tokens apart by how they start: \"</\" is an end tag, \"<\" a start tag, anything else text. token.slice(2, -1) and token.slice(1, -1) give the tag names.",
      "For an end tag, search from the top of the stack down to index 1 (never the root) for that tag. If you find it at index i, cut the stack back to length i; if not, skip the token.",
    ],
    solution: "function buildTree(tokens) {\n  const VOID = [\"br\", \"img\", \"hr\", \"input\"];\n  const root = { tag: \"root\", children: [] };\n  const stack = [root];\n  for (const token of tokens) {\n    const top = stack[stack.length - 1];\n    if (token.startsWith(\"</\")) {\n      const tag = token.slice(2, -1);\n      for (let i = stack.length - 1; i >= 1; i--) {\n        if (stack[i].tag === tag) {\n          stack.length = i;\n          break;\n        }\n      }\n    } else if (token.startsWith(\"<\")) {\n      const el = { tag: token.slice(1, -1), children: [] };\n      top.children.push(el);\n      if (!VOID.includes(el.tag)) stack.push(el);\n    } else {\n      top.children.push(token);\n    }\n  }\n  return root;\n}\n",
    tests: [
      { name: "one paragraph with text", body: "assert.deepEqual(buildTree([\"<p>\", \"hi\", \"</p>\"]), {\n  tag: \"root\",\n  children: [{ tag: \"p\", children: [\"hi\"] }],\n});" },
      { name: "a list with two items nests correctly", body: "assert.deepEqual(buildTree([\"<ul>\", \"<li>\", \"tea\", \"</li>\", \"<li>\", \"milk\", \"</li>\", \"</ul>\"]), {\n  tag: \"root\",\n  children: [{ tag: \"ul\", children: [{ tag: \"li\", children: [\"tea\"] }, { tag: \"li\", children: [\"milk\"] }] }],\n});" },
      { name: "no tokens gives an empty root", body: "assert.deepEqual(buildTree([]), { tag: \"root\", children: [] });" },
      { name: "elements left open at the end are closed for you", body: "assert.deepEqual(buildTree([\"<div>\", \"<p>\", \"text\"]), {\n  tag: \"root\",\n  children: [{ tag: \"div\", children: [{ tag: \"p\", children: [\"text\"] }] }],\n});" },
      { name: "a stray end tag is ignored", body: "assert.deepEqual(buildTree([\"<div>\", \"a\", \"</span>\", \"b\", \"</div>\"]), {\n  tag: \"root\",\n  children: [{ tag: \"div\", children: [\"a\", \"b\"] }],\n});" },
      { name: "an end tag also closes everything opened inside it", body: "assert.deepEqual(buildTree([\"<div>\", \"<span>\", \"a\", \"</div>\", \"b\"]), {\n  tag: \"root\",\n  children: [{ tag: \"div\", children: [{ tag: \"span\", children: [\"a\"] }] }, \"b\"],\n});" },
      { name: "void elements are appended but never become a parent", body: "assert.deepEqual(buildTree([\"<p>\", \"a\", \"<br>\", \"b\", \"</p>\"]), {\n  tag: \"root\",\n  children: [{ tag: \"p\", children: [\"a\", { tag: \"br\", children: [] }, \"b\"] }],\n});" },
      { name: "an end tag closes the nearest open element with that tag", body: "assert.deepEqual(buildTree([\"<div>\", \"<div>\", \"inner\", \"</div>\", \"outer\", \"</div>\"]), {\n  tag: \"root\",\n  children: [{ tag: \"div\", children: [{ tag: \"div\", children: [\"inner\"] }, \"outer\"] }],\n});" },
      { name: "the root cannot be closed", body: "assert.deepEqual(buildTree([\"</root>\", \"<p>\", \"x\", \"</p>\", \"</root>\", \"y\"]), {\n  tag: \"root\",\n  children: [{ tag: \"p\", children: [\"x\"] }, \"y\"],\n});" },
    ],
  },
  {
    id: "ex-layout-thrash",
    chapter: "in-the-browser",
    level: "beginner",
    title: "Count the layouts a script forces",
    brief: "<p>Browsers lay out lazily: a geometry write only marks layout stale, and a read that needs geometry forces a layout on the spot. Write <code>countLayouts(ops)</code> that counts the layouts a sequence of operations causes.</p><p>Each op is a string:</p><ul><li><code>\"write\"</code>: a change that affects geometry, like <code>el.style.width = ...</code>. Layout becomes stale.</li><li><code>\"paint\"</code>: a change that only affects looks, like <code>el.style.color = ...</code>. Layout stays valid.</li><li><code>\"read\"</code>: a read that needs geometry, like <code>el.offsetHeight</code>. If layout is stale, the browser lays out now: a <b>forced</b> layout.</li><li><code>\"frame\"</code>: the browser renders a frame, laying out first if layout is stale.</li></ul><p>After the last op the browser renders one more frame. Layout starts valid. Return <code>{ forced, total }</code>: the forced layouts, and all layouts including those in frames.</p>",
    starter: "function countLayouts(ops) {\n  // TODO: one flag, two counters\n}\n\nconsole.log(countLayouts([\"read\", \"write\", \"read\", \"write\"])); // { forced: 1, total: 2 }\n",
    hints: [
      "Keep a boolean stale, starting false, plus two counters. Only \"write\" sets stale to true; \"paint\" changes nothing that layout cares about.",
      "A \"read\" that finds stale true runs a layout: add one to both counters and set stale to false. A \"frame\" that finds it true adds to total only.",
      "When the loop ends, behave as if one more \"frame\" op arrived.",
    ],
    solution: "function countLayouts(ops) {\n  let stale = false;\n  let forced = 0;\n  let total = 0;\n  for (const op of [...ops, \"frame\"]) {\n    if (op === \"write\") stale = true;\n    else if ((op === \"read\" || op === \"frame\") && stale) {\n      total++;\n      if (op === \"read\") forced++;\n      stale = false;\n    }\n  }\n  return { forced, total };\n}\n",
    tests: [
      { name: "no operations, no layouts", body: "assert.deepEqual(countLayouts([]), { forced: 0, total: 0 });" },
      { name: "a single write is laid out once, in the frame", body: "assert.deepEqual(countLayouts([\"write\"]), { forced: 0, total: 1 });" },
      { name: "reads of a fresh layout are free", body: "assert.deepEqual(countLayouts([\"read\", \"read\", \"read\"]), { forced: 0, total: 0 });" },
      { name: "write then read forces a layout each time", body: "assert.deepEqual(countLayouts([\"write\", \"read\", \"write\", \"read\"]), { forced: 2, total: 2 });" },
      { name: "read then write leaves the last layout for the frame", body: "assert.deepEqual(countLayouts([\"read\", \"write\", \"read\", \"write\"]), { forced: 1, total: 2 });" },
      { name: "batched reads then writes cost one layout", body: "assert.deepEqual(countLayouts([\"read\", \"read\", \"write\", \"write\"]), { forced: 0, total: 1 });" },
      { name: "a paint-only change does not make layout stale", body: "assert.deepEqual(countLayouts([\"paint\", \"read\", \"paint\", \"read\"]), { forced: 0, total: 0 });" },
      { name: "a frame in between lays out, so the next read is free", body: "assert.deepEqual(countLayouts([\"write\", \"frame\", \"read\"]), { forced: 0, total: 1 });" },
      { name: "a second read after a forced layout is free", body: "assert.deepEqual(countLayouts([\"write\", \"read\", \"read\"]), { forced: 1, total: 1 });" },
      { name: "a 100-box thrashing loop against its batched version", body: "const thrash = [];\nfor (let i = 0; i < 100; i++) thrash.push(\"read\", \"write\");\nassert.deepEqual(countLayouts(thrash), { forced: 99, total: 100 });\nconst batched = [...Array(100).fill(\"read\"), ...Array(100).fill(\"write\")];\nassert.deepEqual(countLayouts(batched), { forced: 0, total: 1 });" },
    ],
  },
  {
    id: "ex-same-value",
    chapter: "types-values",
    level: "beginner",
    title: "Same value, by hand",
    brief: "<p><code>===</code> has two exceptions for numbers: <code>NaN === NaN</code> is <code>false</code>, and <code>0 === -0</code> is <code>true</code>. <code>Object.is</code> fixes both.</p><p>Write <code>sameValue(a, b)</code> that gives exactly the same answer as <code>Object.is(a, b)</code> for every pair of values, without calling <code>Object.is</code>. Objects compare by identity, values of different types are never the same, and bigints have no negative zero.</p>",
    starter: "function sameValue(a, b) {\n  // TODO: the same answers as Object.is, without using it\n}\n\nconsole.log(sameValue(NaN, NaN));   // true\nconsole.log(sameValue(0, -0));      // false\nconsole.log(sameValue({}, {}));     // false: two different objects\n",
    hints: [
      "Start from a === b. It is already right for every pair except the two number exceptions, so only the case where both values are numbers needs extra work.",
      "NaN is the one value for which x !== x. If a is NaN, the answer is whether b is NaN too.",
      "For two zeros, check the sign by dividing: 1 / 0 is Infinity and 1 / -0 is -Infinity. Use === to find the zeros: 0n === 0 is false, so a bigint never reaches the division, where 1 / 0n would throw a TypeError. Loose == would let it through.",
    ],
    solution: "function sameValue(a, b) {\n  if (typeof a === \"number\" && typeof b === \"number\") {\n    if (a !== a) return b !== b;\n    if (a === 0 && b === 0) return 1 / a === 1 / b;\n  }\n  return a === b;\n}\n",
    tests: [
      { name: "NaN is the same as NaN", body: "assert.equal(sameValue(NaN, NaN), true);\nassert.equal(sameValue(NaN, 0 / 0), true);\nassert.equal(sameValue(NaN, 1), false);" },
      { name: "zero and negative zero differ", body: "assert.equal(sameValue(0, -0), false);\nassert.equal(sameValue(-0, 0), false);" },
      { name: "each zero is the same as itself", body: "assert.equal(sameValue(-0, -0), true);\nassert.equal(sameValue(0, 0), true);\nassert.equal(sameValue(-0, 0 * -1), true);" },
      { name: "objects compare by identity", body: "const box = {};\nassert.equal(sameValue(box, box), true);\nassert.equal(sameValue({}, {}), false);\nassert.equal(sameValue([], []), false);" },
      { name: "different types are never the same", body: "assert.equal(sameValue(\"1\", 1), false);\nassert.equal(sameValue(null, undefined), false);\nassert.equal(sameValue(0, false), false);\nassert.equal(sameValue(1n, 1), false);" },
      { name: "bigint zero has no sign, and nothing throws", body: "assert.equal(sameValue(0n, -0n), true);\nassert.equal(sameValue(0n, 0), false);\nassert.equal(sameValue(5n, 5n), true);" },
      { name: "strings, booleans and symbols compare as values", body: "assert.equal(sameValue(\"ab\" + \"c\", \"abc\"), true);\nassert.equal(sameValue(true, true), true);\nconst s = Symbol(\"s\");\nassert.equal(sameValue(s, s), true);\nassert.equal(sameValue(Symbol(\"s\"), Symbol(\"s\")), false);" },
      { name: "agrees with Object.is on every pair from a grid", body: "const values = [0, -0, NaN, 1, -1, Infinity, -Infinity, \"\", \"0\", null, undefined, true, false, 0n, 1n, {}, []];\nfor (const a of values) {\n  for (const b of values) {\n    assert.equal(sameValue(a, b), Object.is(a, b), \"disagrees with Object.is on a pair\");\n  }\n}" },
    ],
  },
  {
    id: "ex-apply-patch",
    chapter: "types-values",
    level: "beginner",
    title: "Patch with null and undefined",
    brief: "<p>A profile is updated by sending a <em>patch</em>: an object holding only the fields to change. A patch has to say three different things, and it uses the two kinds of nothing to say them:</p><ul><li>a key holding a value: set the field to that value</li><li>a key holding <code>null</code>: clear the field, removing it from the result</li><li>a key holding <code>undefined</code>, or no key at all: leave the field as it is</li></ul><p>Write <code>applyPatch(record, patch)</code> that returns a <b>new</b> object with the patch applied. Neither argument may change. Every value other than <code>null</code> and <code>undefined</code>, including <code>0</code>, <code>\"\"</code> and <code>false</code>, is a real value and is set.</p>",
    starter: "function applyPatch(record, patch) {\n  // TODO: a new object; null removes a field, undefined leaves it alone\n}\n\nconst profile = { name: \"Ana\", phone: \"555-0100\", city: \"Pune\" };\nconsole.log(applyPatch(profile, { phone: null, city: undefined, name: \"Ana K\" }));\n// { name: \"Ana K\", city: \"Pune\" }\nconsole.log(profile.phone);   // still \"555-0100\"\n",
    hints: [
      "Start from a shallow copy, const result = { ...record }. Every change then goes to result, and record is never touched.",
      "Loop over Object.keys(patch) with three branches: undefined means skip the key, null means delete result[key], and anything else means result[key] = patch[key].",
      "Test with === null and === undefined, not with a truthiness check: if (!value) would treat 0, \"\" and false as missing too, and those are values a user can really mean.",
    ],
    solution: "function applyPatch(record, patch) {\n  const result = { ...record };\n  for (const key of Object.keys(patch)) {\n    const value = patch[key];\n    if (value === undefined) continue;\n    if (value === null) delete result[key];\n    else result[key] = value;\n  }\n  return result;\n}\n",
    tests: [
      { name: "a value sets the field", body: "assert.deepEqual(applyPatch({ a: 1 }, { a: 2 }), { a: 2 });" },
      { name: "a new field can be added", body: "assert.deepEqual(applyPatch({ a: 1 }, { b: 2 }), { a: 1, b: 2 });" },
      { name: "null removes the field entirely", body: "const out = applyPatch({ a: 1, b: 2 }, { b: null });\nassert.deepEqual(out, { a: 1 });\nassert.equal(\"b\" in out, false);" },
      { name: "undefined leaves the field alone and adds nothing", body: "assert.deepEqual(applyPatch({ a: 1 }, { a: undefined }), { a: 1 });\nconst out = applyPatch({ a: 1 }, { b: undefined });\nassert.equal(\"b\" in out, false);" },
      { name: "0, the empty string and false are real values", body: "assert.deepEqual(applyPatch({ n: 5, s: \"x\", f: true }, { n: 0, s: \"\", f: false }), { n: 0, s: \"\", f: false });" },
      { name: "the record does not change", body: "const record = { a: 1, b: 2 };\napplyPatch(record, { a: 9, b: null, c: 3 });\nassert.deepEqual(record, { a: 1, b: 2 });" },
      { name: "the patch does not change", body: "const patch = { a: null, b: undefined, c: 3 };\napplyPatch({ a: 1 }, patch);\nassert.deepEqual(Object.keys(patch), [\"a\", \"b\", \"c\"]);\nassert.equal(patch.a, null);" },
      { name: "the result is a new object", body: "const record = { a: 1 };\nassert.notEqual(applyPatch(record, {}), record);" },
      { name: "an empty patch gives an equal copy", body: "assert.deepEqual(applyPatch({ a: 1, b: [2] }, {}), { a: 1, b: [2] });" },
      { name: "null on a field that is not there is harmless", body: "assert.deepEqual(applyPatch({ a: 1 }, { z: null }), { a: 1 });" },
    ],
  },
];
