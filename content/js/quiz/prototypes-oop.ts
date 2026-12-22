import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "proto-shared-array",
      chapter: "prototypes-oop",
      level: "intermediate",
      skill: "concept",
      section: "property-lookup-is-a-loop",
      kind: "single",
      prompt:
        '<p>Given <code>const base = { tags: [] }</code>, <code>const a = Object.create(base)</code> and <code>const b = Object.create(base)</code>, the code runs <code>a.tags.push("x")</code> and then <code>a.count = 1</code>. What do <code>b.tags</code> and <code>b.count</code> give?</p>',
      choices: [
        {
          id: "a",
          text: "<code>[]</code> and <code>undefined</code>: Object.create gave each object its own copy of base's tags array.",
          why: "Object.create copies nothing. a and b start empty and only link to base, so both reach the same tags array through the chain.",
        },
        {
          id: "b",
          text: '<code>["x"]</code> and <code>undefined</code>: push changed the shared array; count went onto a.',
          why: "a.tags is a read, which walks up to base.tags, and push mutates that one array. a.count = 1 is a write, which creates an own property on a and never touches base.",
        },
        {
          id: "c",
          text: '<code>["x"]</code> and <code>1</code>: everything done through a happens on base.',
          why: "Reads walk the chain but writes do not. The assignment lands on a as an own property, so b, which links to base, does not see count.",
        },
        {
          id: "d",
          text: "<code>[]</code> and <code>1</code>: push made a private copy for a, the assignment went to base.",
          why: "This is the rule exactly backwards. push mutates whatever object the lookup found, and assignment creates the property on the object written to.",
        },
      ],
      answer: "b",
    },
    {
      id: "proto-prototype-property",
      chapter: "prototypes-oop",
      level: "intermediate",
      skill: "concept",
      section: "three-names-for-one-link",
      kind: "single",
      prompt:
        '<p>With <code>function Dog(name) { this.name = name; }</code> and <code>const rex = new Dog("Rex")</code>, which statement about <code>Dog.prototype</code> is correct?</p>',
      choices: [
        {
          id: "a",
          text: "It is Dog's own [[Prototype]] link, so Object.getPrototypeOf(Dog) === Dog.prototype.",
          why: "Dog is a function, and its own link points at Function.prototype. Dog.prototype is a separate property that only matters to objects new Dog() creates.",
        },
        {
          id: "b",
          text: "new links each instance to it, so Object.getPrototypeOf(rex) === Dog.prototype.",
          why: "That is all the prototype property does: new links each new object to it, so methods put there are shared by every dog through lookup.",
        },
        {
          id: "c",
          text: "It holds the shared methods, and new copies each of them onto every instance it creates.",
          why: "Nothing is copied. rex has only its own name; it finds methods by walking one link up to Dog.prototype at the moment they are read.",
        },
        {
          id: "d",
          text: "It is the same thing as rex.__proto__ only for classes, never for constructor functions.",
          why: "Classes and constructor functions use the same object model. For both, an instance's link is the constructor's prototype property at the time of new.",
        },
      ],
      answer: "b",
    },
    {
      id: "proto-new-order",
      chapter: "prototypes-oop",
      level: "intermediate",
      skill: "sequence",
      section: "what-new-does-step-by-step",
      kind: "order",
      prompt:
        "<p>Put the steps of <code>new F(...args)</code>, for an ordinary constructor function <code>F</code>, in the order the engine performs them.</p>",
      items: [
        { id: "proto", text: "Read F.prototype, falling back to Object.prototype if it is not an object" },
        { id: "create", text: "Create a new object linked to that prototype" },
        { id: "call", text: "Call F with this set to the new object and new.target set to F" },
        { id: "check", text: "Look at F's return value: if it is an object or function, use it" },
        { id: "result", text: "Otherwise use the new object as the result" },
      ],
      why: "The prototype must be known before the object can be linked, and the object must exist before F can run with it as this. Only after F returns can new decide between a returned object and the one it made.",
    },
    {
      id: "proto-half-built",
      chapter: "prototypes-oop",
      level: "intermediate",
      skill: "diagnose",
      section: "extends-and-super",
      kind: "single",
      prompt:
        "<p>A base class <code>Widget</code> calls <code>this.render()</code> at the end of its constructor. A subclass <code>List</code> declares the field <code>items = []</code> and overrides <code>render()</code> to return <code>this.items.map(...)</code>. <code>new List()</code> throws \"Cannot read properties of undefined (reading 'map')\". Why?</p>",
      choices: [
        {
          id: "a",
          text: "Widget's constructor calls its own render, because methods called from a base constructor are looked up on the base class.",
          why: "If the base render ran, nothing would read this.items. The object is already linked to List.prototype, so the lookup finds the override.",
        },
        {
          id: "b",
          text: "The subclass forgot to call super(), so this is uninitialized when render runs.",
          why: "A missing super() gives a ReferenceError about the derived constructor, not a read of undefined. A class with no constructor calls super for you.",
        },
        {
          id: "c",
          text: "Class fields are stored on the prototype, and map is not available on prototypes.",
          why: "Fields are own properties of each instance. The problem is when they are defined, not where they live.",
        },
        {
          id: "d",
          text: "The override runs inside super(), before List's fields are defined, so this.items is still undefined.",
          why: "Derived fields are defined only after super() returns. Calling an overridable method from a base constructor hands it a half-built object, so move the call out of the constructor or keep it to state the base owns.",
        },
      ],
      answer: "d",
    },
    {
      id: "proto-class-rules",
      chapter: "prototypes-oop",
      level: "intermediate",
      skill: "concept",
      section: "class-is-that-pattern-with-rules",
      kind: "multi",
      prompt:
        '<p>A teammate says "a class is exactly a constructor function plus methods on its prototype". Which behaviours does a class have that the hand-written constructor function does not? Choose every one that applies.</p>',
      choices: [
        {
          id: "a",
          text: "Calling it without new throws a TypeError.",
          why: "Class constructors check how they were called. A constructor function called plainly just runs with the wrong this.",
        },
        {
          id: "b",
          text: "Its methods do not show up in a for...in loop over an instance.",
          why: "Class methods are defined non-enumerable. Methods assigned onto F.prototype are enumerable, so for...in lists them.",
        },
        {
          id: "c",
          text: "Using it above its declaration throws a ReferenceError.",
          why: "The class name is in the temporal dead zone until the declaration runs, like let. Function declarations are hoisted with their value.",
        },
        {
          id: "d",
          text: "Each instance receives its own copy of every method.",
          why: "Class methods sit once on the prototype, exactly as with the hand-written version. Only fields, including arrow fields, are per instance.",
        },
        {
          id: "e",
          text: "Instances use a different lookup mechanism instead of the prototype chain.",
          why: "Instances of a class are linked to Class.prototype and use the same lookup loop. The object model is the same; only the rules around it differ.",
        },
      ],
      answers: ["a", "b", "c"],
    },
    {
      id: "proto-hidden-state",
      chapter: "prototypes-oop",
      level: "intermediate",
      skill: "tradeoff",
      section: "private-fields-and-methods",
      kind: "single",
      prompt:
        "<p>A <code>Document</code> class keeps an internal revision counter. It must stay out of <code>JSON.stringify</code> and <code>Object.keys</code>; a subclass in another module of your own code must read it; and instances are stored in a state library that wraps every object in a <code>Proxy</code>. Which way of hiding the counter fits?</p>",
      choices: [
        {
          id: "a",
          text: "A #revision private field, because it is the only truly private option.",
          why: "Methods run with the proxy as this, and the proxy has no private fields, so this.#revision throws. The subclass could not read it either.",
        },
        {
          id: "b",
          text: "A variable captured in a closure inside the constructor.",
          why: "It survives the proxy, but the subclass cannot reach it, and every instance needs its own copies of the methods that use it.",
        },
        {
          id: "c",
          text: "A property keyed by a symbol that the module exports for the subclass.",
          why: "Symbol keys are skipped by JSON.stringify and Object.keys, a proxy forwards them like any property, and the subclass can import the symbol. It is hidden from accidents, not secure, which matches the needs.",
        },
        {
          id: "d",
          text: "A property named _revision, with a comment asking people not to touch it.",
          why: "An underscore name is an ordinary string key, so it appears in Object.keys and in the JSON output, which breaks the first requirement.",
        },
      ],
      answer: "c",
    },
    {
      id: "proto-realm-instanceof",
      chapter: "prototypes-oop",
      level: "intermediate",
      skill: "diagnose",
      section: "instanceof-and-symbol-hasinstance",
      kind: "single",
      prompt:
        "<p>A page receives an array from a same-origin iframe through <code>iframe.contentWindow.getItems()</code>. <code>items instanceof Array</code> is <code>false</code>, yet <code>items.map</code> works and <code>items.length</code> is 3. What is going on?</p>",
      choices: [
        {
          id: "a",
          text: "It was made in another realm, so its chain leads to the iframe's Array.prototype.",
          why: "instanceof walks the value's chain looking for the page's Array.prototype, which is a different object from the iframe's. Array.isArray checks the kind of object instead and returns true.",
        },
        {
          id: "b",
          text: "Arrays that cross a frame boundary are converted into array-like plain objects with a length.",
          why: "Same-origin frames share objects directly; nothing is converted. A plain object would not keep a live length that tracks its indexes.",
        },
        {
          id: "c",
          text: "Array has a Symbol.hasInstance method that rejects arrays from other windows.",
          why: "Array uses the default Symbol.hasInstance from Function.prototype, which only walks the chain. The failure comes from the chain, not from a custom check.",
        },
        {
          id: "d",
          text: "The iframe's code must have called Object.setPrototypeOf on the array.",
          why: "No relinking is needed: each realm has its own built-ins, so every array made there links to that realm's Array.prototype from birth.",
        },
      ],
      answer: "a",
    },
    {
      id: "proto-compose-cache",
      chapter: "prototypes-oop",
      level: "intermediate",
      skill: "tradeoff",
      section: "composition-or-inheritance-a-real-trade-off",
      kind: "single",
      prompt:
        "<p>You need an LRU cache that counts hits and evicts old entries. Callers only use <code>get</code>, <code>set</code> and <code>has</code>, and the team may later swap the storage for a third-party store with the same three methods. Should <code>LruCache</code> extend <code>Map</code> or hold one?</p>",
      choices: [
        {
          id: "a",
          text: "Extend Map, so every Map method comes for free and instanceof Map is true.",
          why: "Free methods are a liability here: callers could use delete or forEach to bypass the counting, and the class is tied to Map's internals, such as the Map constructor calling this.set.",
        },
        {
          id: "b",
          text: "Hold a Map in a private field and expose get, set and has.",
          why: "Callers need only three methods, so forwarding costs little; nothing can bypass the eviction logic; and swapping the store means changing one field. Losing instanceof Map does not matter because no caller checks it.",
        },
        {
          id: "c",
          text: "Extend Map and copy the counting methods on with Object.assign.",
          why: "Copying methods onto the prototype changes nothing about the coupling to Map and adds enumerable methods. It is the inheritance answer with extra steps.",
        },
        {
          id: "d",
          text: "Use a mixin that adds eviction to Map.prototype itself.",
          why: "That changes every Map in the program, including ones inside libraries, which is prototype pollution rather than reuse.",
        },
      ],
      answer: "b",
    },
  ],
};
