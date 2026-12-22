import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tstest-runner-strips",
      chapter: "ts-testing-typed-code",
      level: "intermediate",
      skill: "diagnose",
      section: "two-checks-two-tools",
      kind: "single",
      prompt:
        "<p>A project's CI runs only <code>vitest run</code>. A pull request changes <code>formatPrice(cents: number)</code> to take a <code>Money</code> object, but forgets one test that still passes a number. CI is green; the production build, which runs <code>tsc</code>, fails on that test file. Why did CI miss it?</p>",
      choices: [
        {
          id: "a",
          text: "Vitest checks types only in files that changed in the pull request.",
          why: "Vitest does not type-check changed files either. In its normal mode it strips types from every file without checking any of them.",
        },
        {
          id: "b",
          text: "Vitest strips the types file by file and runs the JavaScript; nothing in CI ran the checker.",
          why: "Right. Test runners transpile without checking, so a type error in a test is invisible unless tsc --noEmit (or tsc -b) also runs in CI.",
        },
        {
          id: "c",
          text: "Type errors in test files are ignored by design, because tests are allowed to be loosely typed.",
          why: "tsc checks test files like any other file its config includes, which is exactly why the production build failed on it.",
        },
        {
          id: "d",
          text: "The test must have used as any, because otherwise Vitest would have refused to run it.",
          why: "No cast is needed. Vitest would run that file whatever its type errors were, since it never asks the checker.",
        },
      ],
      answer: "b",
    },
    {
      id: "tstest-jest-transform",
      chapter: "ts-testing-typed-code",
      level: "intermediate",
      skill: "tradeoff",
      section: "running-typescript-tests-with-vitest-and-jest",
      kind: "single",
      prompt:
        "<p>A team's Jest suite uses the default <code>ts-jest</code> preset and has become slow. Someone proposes switching the transform to <code>@swc/jest</code>. What do they give up, and what should they add to make up for it?</p>",
      choices: [
        {
          id: "a",
          text: "Nothing: SWC also type-checks, only faster, because it is written in Rust.",
          why: "SWC only removes types. It is fast precisely because it never reads other files or runs the checker.",
        },
        {
          id: "b",
          text: "They lose support for TypeScript syntax such as enums and generics, so every test file must be rewritten in plain JavaScript.",
          why: "SWC understands TypeScript syntax and strips it. The tests stay in TypeScript; only checking goes away.",
        },
        {
          id: "c",
          text: "They lose the type check that ts-jest ran on each compiled file, so CI needs a separate tsc --noEmit or tsc -b step.",
          why: "Right. Strip-only transforms run faster and never fail on types, so the project's type check must live in its own command.",
        },
        {
          id: "d",
          text: "They lose mock functions, because jest.fn needs ts-jest to know the mocked types.",
          why: "jest.fn is a run-time function and works with any transform. Its type argument is checked by tsc, not by the transform.",
        },
      ],
      answer: "c",
    },
    {
      id: "tstest-untyped-mock",
      chapter: "ts-testing-typed-code",
      level: "intermediate",
      skill: "diagnose",
      section: "typing-mock-functions",
      kind: "single",
      prompt:
        '<p>A test builds <code>const findById = vi.fn()</code>, calls <code>findById.mockResolvedValue({ nmae: "Ana" })</code> and passes <code>{ findById, save: vi.fn() }</code> as a <code>UserRepo</code>. It compiles, then fails with a confusing <code>undefined</code> inside the code under test. Which change makes the compiler catch the typo?</p>',
      choices: [
        {
          id: "a",
          text: 'Write const findById = vi.fn&lt;UserRepo["findById"]&gt;(), so the mock\'s return values are checked against the real signature.',
          why: "Right. With the real function type, mockResolvedValue expects a User or undefined, and the object literal's excess property check reports nmae.",
        },
        {
          id: "b",
          text: "Add as UserRepo after the object that holds the mocks.",
          why: "An assertion makes the compiler believe the object fits. It adds no check and would hide even more mistakes.",
        },
        {
          id: "c",
          text: "Wrap the mock with vi.mocked(findById) before setting its value.",
          why: "vi.mocked changes only the static type to a mock type of the same function. An untyped mock stays typed as returning any.",
        },
        {
          id: "d",
          text: "Nothing can catch it: a mock's return values are only known at run time, after mockResolvedValue has been called, so the compiler never sees them.",
          why: "They are known at compile time once the mock has a function type, because mockResolvedValue's parameter comes from that type.",
        },
      ],
      answer: "a",
    },
    {
      id: "tstest-vi-mocked",
      chapter: "ts-testing-typed-code",
      level: "intermediate",
      skill: "concept",
      section: "mocking-modules-with-types",
      kind: "single",
      prompt:
        "<p>A test file imports <code>sendEmail</code> from <code>./mailer</code> and calls <code>vi.mocked(sendEmail).mockResolvedValue(undefined)</code>. The author forgot the <code>vi.mock</code> call for <code>./mailer</code>. What happens?</p>",
      choices: [
        {
          id: "a",
          text: "vi.mocked notices the module is real and mocks it automatically.",
          why: "vi.mocked does no work at run time. It returns the object it was given, so nothing gets mocked by calling it.",
        },
        {
          id: "b",
          text: "It fails to compile, because the compiler knows the module was not mocked.",
          why: "The compiler cannot see whether vi.mock ran. vi.mocked's whole job is to give the value a mock type regardless.",
        },
        {
          id: "c",
          text: "It compiles, then throws a TypeError, because the real sendEmail has no mockResolvedValue method.",
          why: "Right. vi.mocked is a type assertion with a friendly name: the type says mock, the value is the real function.",
        },
        {
          id: "d",
          text: "It compiles and runs, but sends a real email, because mockResolvedValue is ignored on real functions.",
          why: "Calling a method that does not exist throws before anything else happens. Nothing is ignored silently here.",
        },
      ],
      answer: "c",
    },
    {
      id: "tstest-partial-fake",
      chapter: "ts-testing-typed-code",
      level: "intermediate",
      skill: "tradeoff",
      section: "fakes-without-as-any",
      kind: "multi",
      prompt:
        "<p>A test writes <code>const fake: Partial&lt;Repo&gt; = { find: async (id) =&gt; makeUser({ id }) }</code> and calls <code>service(fake as Repo)</code>. Compared with writing <code>{ find: ... } as any</code>, which statements are true? Pick every one that applies.</p>",
      choices: [
        {
          id: "a",
          text: "A misspelled method name in the literal, such as fnd, is reported by the compiler.",
          why: "True. The literal is checked against Partial&lt;Repo&gt;, and excess property checks still apply to optional members.",
        },
        {
          id: "b",
          text: "If find's signature in Repo changes, the fake's find is checked against the new signature.",
          why: "True. Each provided member must still match its type in Repo; only the requirement that it exist is removed.",
        },
        {
          id: "c",
          text: "If the service starts calling repo.save, the test fails to compile until the fake provides save.",
          why: "False. The cast to Repo promises that save exists, so the compiler is silent and the test throws a TypeError at run time.",
        },
        {
          id: "d",
          text: "If Repo gains a new required method, the fake must be updated before the test compiles.",
          why: "False. Partial makes every member optional, so new members are optional too. Only a full fake that implements Repo is forced to change.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "tstest-type-test-runtime",
      chapter: "ts-testing-typed-code",
      level: "intermediate",
      skill: "diagnose",
      section: "type-level-tests",
      kind: "single",
      prompt:
        "<p>A developer adds <code>expectTypeOf(parse).returns.toEqualTypeOf&lt;Config&gt;()</code> to <code>parse.test.ts</code>. <code>parse</code> actually returns <code>Config | null</code>, yet <code>vitest run</code> reports the test as passing. What is going on?</p>",
      choices: [
        {
          id: "a",
          text: "toEqualTypeOf treats null as matching any type, so the assertion is true.",
          why: "toEqualTypeOf is the strict check and would report the mismatch. The issue is that nothing asked the compiler.",
        },
        {
          id: "b",
          text: "expectTypeOf does nothing at run time; the failure only appears when tsc checks the file, for example in a .test-d.ts file run with vitest --typecheck.",
          why: "Right. Type assertions are compile-time only. A normal run strips the types and calls empty functions, so the test always passes.",
        },
        {
          id: "c",
          text: "Vitest skipped the test because type assertions must be wrapped in assertType.",
          why: "Nothing was skipped: the test ran and passed. assertType is equally silent at run time.",
        },
        {
          id: "d",
          text: "The return type was inferred as any, which equals every type.",
          why: "toEqualTypeOf rejects any, and parse's inferred type here is Config | null. The check simply was never compiled.",
        },
      ],
      answer: "b",
    },
    {
      id: "tstest-what-to-test",
      chapter: "ts-testing-typed-code",
      level: "intermediate",
      skill: "concept",
      section: "what-types-make-unnecessary-and-what-still-needs-a-test",
      kind: "multi",
      prompt:
        "<p>A fully typed internal module exports <code>applyCoupon(cart: Cart, code: string): Cart</code>, called only from other typed modules. Under <code>strict</code>, which of these still need run-time tests? Pick every one that applies.</p>",
      choices: [
        {
          id: "a",
          text: "That a 10% coupon on a 200 cart leaves a total of 180.",
          why: "Needed. The type says a Cart comes back; only a test shows the arithmetic is right.",
        },
        {
          id: "b",
          text: "That applyCoupon throws a TypeError when code is a number.",
          why: "Not needed here. Typed callers cannot pass a number without a cast, and no untyped caller reaches this internal function.",
        },
        {
          id: "c",
          text: "That the same coupon applied twice is only counted once.",
          why: "Needed. A rule about values over repeated calls is invisible to the type system.",
        },
        {
          id: "d",
          text: "That an expired coupon leaves the cart unchanged.",
          why: "Needed. Both results are valid Carts, so the compiler cannot tell the right one from the wrong one.",
        },
      ],
      answers: ["a", "c", "d"],
    },
  ],
};
