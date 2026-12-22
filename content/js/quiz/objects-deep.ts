import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "objdeep-define-defaults",
      chapter: "objects-deep",
      level: "intermediate",
      skill: "concept",
      section: "a-property-is-a-value-plus-three-switches",
      kind: "single",
      prompt:
        '<p>A teammate replaces <code>cfg.mode = "prod"</code> with <code>Object.defineProperty(cfg, "mode", { value: "prod" })</code>, saying it is the same thing written more formally. <code>cfg</code> is a plain object without a <code>mode</code> key. What actually changed?</p>',
      choices: [
        {
          id: "a",
          text: "Nothing: both create a normal property, so every switch is on in both cases.",
          why: "Assignment turns all three switches on, but defineProperty defaults every switch it is not given to false. The two lines make different properties.",
        },
        {
          id: "b",
          text: "mode is read-only, hidden from Object.keys and JSON, and cannot be deleted.",
          why: "Only value was given, so writable, enumerable and configurable all default to false: assignment throws in strict code, listings skip it, and delete fails.",
        },
        {
          id: "c",
          text: "mode is read-only, but it still shows up in Object.keys and in JSON output.",
          why: "enumerable also defaults to false when defineProperty is not told otherwise, so Object.keys and JSON.stringify skip the property.",
        },
        {
          id: "d",
          text: 'mode becomes a getter that returns "prod", so it is recomputed on every read.',
          why: "Passing value makes a data property. Only a descriptor with get or set makes an accessor property.",
        },
      ],
      answer: "b",
    },
    {
      id: "objdeep-freeze-map",
      chapter: "objects-deep",
      level: "intermediate",
      skill: "diagnose",
      section: "preventextensions-seal-and-freeze-compared",
      kind: "single",
      prompt:
        '<p>An app exports <code>Object.freeze({ limits: { max: 10 }, cache: new Map() })</code> as its settings, in a module. Later code runs <code>settings.limits.max = 0</code> and <code>settings.cache.set("k", 1)</code>, and neither throws. Why did freezing not stop them?</p>',
      choices: [
        {
          id: "a",
          text: "Modules run in sloppy mode, so failed writes are silently ignored there.",
          why: "Modules are always strict, and both changes actually took effect. Nothing failed; freeze simply does not cover these objects.",
        },
        {
          id: "b",
          text: "Object.freeze only lasts until the end of the module that called it.",
          why: "Freezing is permanent and belongs to the object: there is no way to undo it, in that module or any other.",
        },
        {
          id: "c",
          text: "The Map was frozen, but Map.prototype.set bypasses the freeze on purpose.",
          why: "The Map itself was never frozen. And a frozen Map would still accept set, because entries are internal slots, not properties.",
        },
        {
          id: "d",
          text: "Freeze is shallow, and Map entries are internal slots, not properties.",
          why: "Freeze locks the settings object's own properties only. limits is a separate, unfrozen object, and a Map's entries are not properties freeze can lock.",
        },
      ],
      answer: "d",
    },
    {
      id: "objdeep-dictionary-choice",
      chapter: "objects-deep",
      level: "intermediate",
      skill: "tradeoff",
      section: "map-and-set-when-a-plain-object-is-the-wrong-tool",
      kind: "single",
      prompt:
        "<p>A search page counts how often each word appears in text that users type, shows the number of distinct words, and adds and removes words as the text is edited. Words can be anything, including <code>constructor</code> and <code>__proto__</code>. What should hold the counts?</p>",
      choices: [
        {
          id: "a",
          text: "A Map from word to count.",
          why: "Keys come from data, so this is a dictionary: no inherited names to collide with, a real size, insertion order, and cheap adds and deletes.",
        },
        {
          id: "b",
          text: "A plain object literal from word to count.",
          why: 'counts.constructor already holds an inherited function, assigning counts["__proto__"] never stores a key, and the size needs Object.keys every time.',
        },
        {
          id: "c",
          text: "A WeakMap from word to count, so unused words are collected.",
          why: "WeakMap keys must be objects or unregistered symbols; a string key throws a TypeError. It also has no size and cannot be iterated.",
        },
        {
          id: "d",
          text: "A Set of words, with the counts kept in a parallel array.",
          why: "A Set has no positions to line up with an array, and deleting a word would leave every later count out of step.",
        },
      ],
      answer: "a",
    },
    {
      id: "objdeep-weak-promise",
      chapter: "objects-deep",
      level: "intermediate",
      skill: "concept",
      section: "weakmap-and-weakset-what-weak-really-promises",
      kind: "multi",
      prompt:
        "<p>A library keeps <code>const meta = new WeakMap()</code> and stores extra data per DOM node with <code>meta.set(node, info)</code>. Which statements about this map are true? Choose every one that is.</p>",
      choices: [
        {
          id: "a",
          text: "The entry does not stop the collector from freeing a node the page has forgotten.",
          why: "That is the whole guarantee: the map is never the reason a key stays alive, so a forgotten node can be collected along with its entry.",
        },
        {
          id: "b",
          text: "The entry is removed the moment the last other reference to the node goes away.",
          why: "Weak promises nothing about timing. The collector removes the entry whenever it runs, which may be much later, or never if memory is plentiful.",
        },
        {
          id: "c",
          text: "If info holds a reference back to node, that cycle keeps the node alive for good.",
          why: "A WeakMap value does not keep its own key alive, even when it points back at it. Only references from outside the entry count.",
        },
        {
          id: "d",
          text: "meta has no size or keys(), since they would depend on when the collector ran.",
          why: "Exposing size or keys would make the same program print different results depending on garbage-collection timing, so the API leaves them out.",
        },
      ],
      answers: ["a", "d"],
    },
    {
      id: "objdeep-for-of-steps",
      chapter: "objects-deep",
      level: "intermediate",
      skill: "sequence",
      section: "iterators-and-iterables-from-the-protocol-up",
      kind: "order",
      prompt:
        "<p><code>for (const x of collection) { if (x === stop) break; }</code> runs over a custom iterable whose iterator has both <code>next()</code> and <code>return()</code>, and the very first value is <code>stop</code>. Put the steps in the order the loop performs them.</p>",
      items: [
        { id: "iterator", text: "Call collection[Symbol.iterator]() to get an iterator" },
        { id: "next", text: "Call next() on the iterator" },
        { id: "done", text: "Check the done field of the result" },
        { id: "body", text: "Bind x to the value field and run the body" },
        { id: "return", text: "The body breaks, so call the iterator's return()" },
      ],
      why: "The iterable is asked once for an iterator. Each round calls next(), stops if done is true, and otherwise runs the body with value. Leaving early through break makes the loop call return() so the iterator can clean up; running to the end would not.",
    },
    {
      id: "objdeep-generator-one-shot",
      chapter: "objects-deep",
      level: "intermediate",
      skill: "diagnose",
      section: "generators-the-short-way-to-write-an-iterator",
      kind: "single",
      prompt:
        "<p><code>const rows = readRows(file)</code>, where <code>readRows</code> is a generator function. A loop over <code>rows</code> breaks after finding a header row. A second <code>for (const r of rows)</code> later in the function runs zero times and throws nothing. What happened?</p>",
      choices: [
        {
          id: "a",
          text: "Generators can only be looped over inside the function that created them.",
          why: "A generator object can be passed around and looped over anywhere. The problem is that this particular object was already finished.",
        },
        {
          id: "b",
          text: "The second loop needs to call rows.next() once by hand to restart it.",
          why: "Calling next() on a finished generator just returns done: true again. Nothing restarts a generator object.",
        },
        {
          id: "c",
          text: "The break called the generator's return(), which finished it for good.",
          why: "A generator object is its own iterator. break called its return(), the generator ran its finally blocks and ended, so the second loop got done: true at once.",
        },
        {
          id: "d",
          text: "The first loop closed the file, and reading a closed file yields nothing.",
          why: "Closing the file may happen in a finally block, but the loop sees zero values because the generator object itself has finished, whatever it reads from.",
        },
      ],
      answer: "c",
    },
    {
      id: "objdeep-shape-hot-loop",
      chapter: "objects-deep",
      level: "intermediate",
      skill: "tradeoff",
      section: "how-engines-store-objects-shapes",
      kind: "single",
      prompt:
        "<p>A simulation updates a million particle objects per frame, reading <code>p.x</code> and <code>p.y</code> in one hot loop. Particles get a <code>trail</code> key only when they move fast, and the loop runs <code>delete p.temp</code> after each update. Profiling shows the property reads are slow. Which change targets the cause?</p>",
      choices: [
        {
          id: "a",
          text: "Freeze every particle after it is created, so the engine knows it cannot change.",
          why: "Particles must change every frame, so they cannot be frozen, and freezing does nothing about the late trail key and the delete that split the shapes.",
        },
        {
          id: "b",
          text: "Make all fields, trail and temp too, in one factory; set null, never delete.",
          why: "Then every particle keeps one shape, so the inline cache at p.x sees a single shape and reads the slot directly. In V8, delete can also push an object into slow dictionary mode.",
        },
        {
          id: "c",
          text: 'Read the coordinates as p["x"] and p["y"], which skip the dot-access path.',
          why: "Bracket access with a constant string is the same property lookup as a dot. The cost comes from the objects having many shapes, not from the syntax.",
        },
        {
          id: "d",
          text: "Store the particles in a Map keyed by id, for O(1) lookups, not an array.",
          why: "The slow part is reading fields of each particle, which a Map of particles does not change. It would add a hash lookup per particle on top.",
        },
      ],
      answer: "b",
    },
    {
      id: "objdeep-clone-class",
      chapter: "objects-deep",
      level: "intermediate",
      skill: "diagnose",
      section: "deep-cloning-what-survives-the-copy",
      kind: "single",
      prompt:
        "<p>An undo feature stores <code>structuredClone(doc)</code> snapshots, where <code>doc</code> is an instance of a <code>Document</code> class with a <code>wordCount()</code> method and a <code>get title()</code> getter. Restoring a snapshot and calling <code>snapshot.wordCount()</code> throws a <code>TypeError</code>. Why?</p>",
      choices: [
        {
          id: "a",
          text: "structuredClone throws on any object with methods, and the error surfaced late.",
          why: "It throws on function values stored as own properties. Class methods live on the prototype, which structuredClone never copies, so the clone succeeded.",
        },
        {
          id: "b",
          text: "The snapshot shares its prototype with doc, which was edited after the snapshot.",
          why: "A clone shares nothing with the original. The snapshot has no link to Document.prototype at all, edited or not.",
        },
        {
          id: "c",
          text: "The title getter ran during cloning and threw, leaving the copy half-built.",
          why: "Getters on the prototype are not copied at all. Had a getter thrown, structuredClone itself would have thrown, not a later method call.",
        },
        {
          id: "d",
          text: "The clone is a plain object: the prototype, and wordCount with it, was dropped.",
          why: "structuredClone copies own data properties into a plain object. instanceof Document is false and wordCount is undefined, so calling it throws.",
        },
      ],
      answer: "d",
    },
  ],
};
