import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsdeco-runs-once",
      chapter: "ts-decorators",
      level: "advanced",
      skill: "concept",
      section: "a-decorator-is-a-function-the-class-calls-on-itself",
      kind: "single",
      prompt:
        "<p>A method decorator increments a counter <code>applied++</code> in its own body, outside the wrapper it returns, and the wrapper increments <code>calls++</code>. The program creates three instances of the class and calls the decorated method four times in total. What are <code>applied</code> and <code>calls</code>?</p>",
      choices: [
        {
          id: "a",
          text: "applied is 4 and calls is 4, because the decorator runs on every call.",
          why: "Only the function the decorator returns runs on each call. The decorator body itself ran once, when the class statement executed.",
        },
        {
          id: "b",
          text: "applied is 3 and calls is 4, because the decorator runs once per instance.",
          why: "A method decorator is not re-run for each new. The method lives on the prototype and was replaced once, before any instance existed.",
        },
        {
          id: "c",
          text: "applied is 1 and calls is 4: the decorator ran once at class definition, the wrapper on every call.",
          why: "Right. The decorator runs while the class is being defined and installs the wrapper on the prototype; every instance then shares that one wrapper, which runs on each of the four calls.",
        },
        {
          id: "d",
          text: "applied is 0 and calls is 4, because decorators are lazy and only run when the decorated method is first called.",
          why: "Decorators are not lazy. They run during class definition, even if the method is never called at all.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsdeco-arrow-wrapper",
      chapter: "ts-decorators",
      level: "advanced",
      skill: "diagnose",
      section: "method-decorators-wrap-and-return",
      kind: "single",
      prompt:
        '<p>A logging decorator is written as <code>function log(method, context) { return (...args) =&gt; { console.log(context.name); return method.apply(this, args); }; }</code>. On <code>account.withdraw(50)</code>, the log line prints, then <code>this.balance</code> inside <code>withdraw</code> throws "Cannot read properties of undefined". What is wrong?</p>',
      choices: [
        {
          id: "a",
          text: "apply should be call; apply does not forward this.",
          why: "apply and call both set this to their first argument; they differ only in how the other arguments are passed. The problem is which this is being forwarded.",
        },
        {
          id: "b",
          text: "The wrapper is an arrow function, so its this is the decorator's this (undefined), not the instance the wrapper was called on.",
          why: "Right. An arrow has no this of its own, so it uses the this of log, which was called as a plain function during class definition. A regular function wrapper receives account as this and can pass it on.",
        },
        {
          id: "c",
          text: "Decorated methods lose access to instance fields, because the decorator runs during class definition, before any of the fields exist.",
          why: "The decorator does run before any instance exists, but the wrapper runs later, on the call. With the right this it can read every field.",
        },
        {
          id: "d",
          text: "context.name must be read inside the original method, not in the wrapper.",
          why: "Reading context.name in the wrapper is fine; the closure keeps the context alive. The log line printed, which shows that part works.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsdeco-nest-flag",
      chapter: "ts-decorators",
      level: "advanced",
      skill: "tradeoff",
      section: "two-decorator-systems-share-one",
      kind: "single",
      prompt:
        '<p>In a NestJS service, a developer proposes removing <code>experimentalDecorators</code> and <code>emitDecoratorMetadata</code> from tsconfig, "to use the modern standard decorators instead". The service\'s constructor uses <code>@Inject("CONFIG")</code> on one parameter and plain class types on the others. What is the right call?</p>',
      choices: [
        {
          id: "a",
          text: "Do it: the standard decorators are a newer release of the same feature, and NestJS detects the mode and adapts to it automatically at startup.",
          why: "The two systems have different signatures, and the standard one is not a superset. NestJS's decorators are written for the legacy signature.",
        },
        {
          id: "b",
          text: "Do it, but keep emitDecoratorMetadata so injection still sees the constructor types.",
          why: "emitDecoratorMetadata without experimentalDecorators is error TS5052; the option only exists for the legacy system.",
        },
        {
          id: "c",
          text: "Do it, and replace @Inject on the parameter with a standard parameter decorator.",
          why: 'The standard has no parameter decorators; one on a constructor parameter is error TS1206, "Decorators are not valid here".',
        },
        {
          id: "d",
          text: "Keep the flags: without them @Inject on a parameter is an error and no design:paramtypes are emitted, so constructor injection breaks.",
          why: "Right. NestJS injection depends on parameter decorators and on emitted constructor types, and both exist only in the legacy system. Switching would mean a different injection design, not a config change.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsdeco-define-sequence",
      chapter: "ts-decorators",
      level: "advanced",
      skill: "sequence",
      section: "evaluation-and-application-order",
      kind: "order",
      prompt:
        '<p>Given <code>@register class Store { @cache(60) load() {} constructor() { console.log("body"); } }</code>, where both <code>register</code> and the decorator returned by <code>cache(60)</code> call <code>context.addInitializer</code>, the program defines the class and then runs <code>new Store()</code>. Put these steps in the order they happen, first to last.</p>',
      items: [
        { id: "factory", text: "cache(60) is called and returns the method decorator" },
        { id: "method", text: "The method decorator is applied to load" },
        { id: "class", text: "register is applied to the class" },
        { id: "class-init", text: "register's initializer runs, with the class as this" },
        { id: "method-init", text: "The method decorator's initializer runs, with the new instance as this" },
        { id: "body", text: "The constructor body prints body" },
      ],
      why: "Decorator expressions are evaluated first, so the factory runs. Member decorators are applied before class decorators. Class initializers run as the definition finishes. Only new runs the per-instance initializers, which come before fields and before the constructor body you wrote.",
    },
    {
      id: "tsdeco-trim-every-write",
      chapter: "ts-decorators",
      level: "advanced",
      skill: "tradeoff",
      section: "fields-auto-accessors-and-addinitializer",
      kind: "single",
      prompt:
        '<p>You want a <code>@trimmed</code> decorator so that <code>user.name = "  ana "</code> always stores <code>"ana"</code>, both for the initial value and for every later assignment, using standard decorators. How should <code>name</code> be declared and decorated?</p>',
      choices: [
        {
          id: "a",
          text: 'As @trimmed accessor name = "", with a decorator returning set and init that trim the value.',
          why: "Right. An auto-accessor is a getter and setter over a private slot, so the decorator can replace set to trim every write and use init for the initial value.",
        },
        {
          id: "b",
          text: 'As @trimmed name = "", with a field decorator returning an initializer that trims.',
          why: "A field initializer runs once per instance, on the initial value. Later writes go straight to the data property and no decorator sees them.",
        },
        {
          id: "c",
          text: "As a method decorator on the constructor, trimming all string fields after the body runs.",
          why: "A constructor cannot be decorated, and trimming once after construction would still miss every later assignment.",
        },
        {
          id: "d",
          text: 'As @trimmed name = "", with a field decorator that calls Object.defineProperty on the prototype.',
          why: "The field is created on each instance as an own data property, which shadows anything put on the prototype, so a prototype setter never runs.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsdeco-metadata-leak",
      chapter: "ts-decorators",
      level: "advanced",
      skill: "diagnose",
      section: "symbol-metadata-metadata-in-the-standard",
      kind: "single",
      prompt:
        "<p>A <code>@required</code> field decorator records names with <code>(context.metadata.required ??= []).push(String(context.name))</code>. <code>Signup</code> marks <code>email</code>; <code>TeamSignup extends Signup</code> marks <code>team</code>. Now validating a plain <code>Signup</code> reports <code>team</code> as missing. Why?</p>",
      choices: [
        {
          id: "a",
          text: "Symbol.metadata is a single global object shared by every class in the program.",
          why: "Each decorated class gets its own metadata object. The subclass's object is separate, but it inherits from the parent's.",
        },
        {
          id: "b",
          text: "Field decorators of a subclass run on the parent class too, because fields are inherited.",
          why: "A decorator runs only for the class it is written in. The parent was decorated once, when it was defined.",
        },
        {
          id: "c",
          text: "TeamSignup's metadata object has the parent's as its prototype, so ??= finds the inherited array and push adds team to the parent's list.",
          why: "Right. The lookup finds Signup's array through the prototype chain, so ??= assigns nothing and push mutates the shared array. Copy instead: read the inherited list, then assign a new array on the subclass's own object.",
        },
        {
          id: "d",
          text: 'The polyfill Symbol("Symbol.metadata") creates a symbol that every class shares by name.',
          why: "Every class uses the same symbol as the key; that is intended. Each class still stores its own object under that key.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsdeco-paramtypes",
      chapter: "ts-decorators",
      level: "advanced",
      skill: "diagnose",
      section: "legacy-decorators-and-emitdecoratormetadata",
      kind: "multi",
      prompt:
        "<p>A container builds constructor arguments only from the <code>design:paramtypes</code> array that <code>emitDecoratorMetadata</code> writes, with no explicit tokens. For which of these constructor parameters will it fail to build the right dependency? Choose all that apply.</p>",
      choices: [
        {
          id: "a",
          text: "logger: AppLogger, where AppLogger is an interface",
          why: "Fails. An interface has no run-time value, so the compiler records Object, and the container cannot know which class to build.",
        },
        {
          id: "b",
          text: "db: Database, where Database is a class imported with a normal import",
          why: "Works. A class is a run-time value, so the array holds the Database constructor and the container can build or reuse one.",
        },
        {
          id: "c",
          text: "mailer: Mailer, where the class Mailer is imported with import type",
          why: "Fails. A type-only import is erased, so there is no class to reference; the compiler writes Function in its place, which the container cannot build.",
        },
        {
          id: "d",
          text: "cache: Cache, where cache.ts and this file import each other in a cycle",
          why: "Can fail. If this module's class definition runs before cache.ts has finished evaluating, the Cache binding is still undefined when the array is built.",
        },
      ],
      answers: ["a", "c", "d"],
    },
  ],
};
