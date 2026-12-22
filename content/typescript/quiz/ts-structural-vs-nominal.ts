import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsbrand-alias-no-protection",
      chapter: "ts-structural-vs-nominal",
      level: "advanced",
      skill: "concept",
      section: "when-two-meanings-share-one-shape",
      kind: "single",
      prompt:
        "<p>A codebase declares <code>type UserId = string</code> and <code>type OrderId = string</code>, and <code>cancelOrder(orderId: OrderId)</code>. A reviewer finds <code>cancelOrder(user.id)</code>, where <code>user.id</code> is a <code>UserId</code>, and it compiles under <code>strict</code>. Why?</p>",
      choices: [
        {
          id: "a",
          text: "strict does not check type aliases; another option such as noUncheckedIndexedAccess would catch it.",
          why: "No compiler option makes aliases distinct. The behaviour is the definition of an alias, not a missing check.",
        },
        {
          id: "b",
          text: "An alias is only another name, so both are plain string and the check passes.",
          why: "Right. Aliases document intent for readers. The checker compares string with string and has nothing to reject.",
        },
        {
          id: "c",
          text: "TypeScript widens UserId to string at the call, then narrows it to OrderId because the value is a string.",
          why: "There is no widening and narrowing step here. UserId and OrderId were the same type from the start.",
        },
        {
          id: "d",
          text: "The call is an error, but tsc reports it only as a warning because both aliases resolve to string.",
          why: "tsc has no warnings for assignability. The call is simply valid, which is exactly the problem.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsbrand-assignability",
      chapter: "ts-structural-vs-nominal",
      level: "advanced",
      skill: "concept",
      section: "branded-types-a-member-that-never-exists",
      kind: "multi",
      prompt:
        '<p>Given <code>declare const brand: unique symbol</code>, <code>type UserId = string &amp; { readonly [brand]: "UserId" }</code>, an <code>OrderId</code> built the same way, and <code>declare const userId: UserId</code>, which lines compile? Choose all that do.</p>',
      choices: [
        {
          id: "a",
          text: "const s: string = userId;",
          why: "Compiles. A branded string is a subtype of string, so widening is free.",
        },
        {
          id: "b",
          text: 'const u: UserId = "usr_1";',
          why: "Fails with TS2322. A plain string has no [brand] property, so it does not fit the brand part of the intersection.",
        },
        {
          id: "c",
          text: 'const u = "usr_1" as UserId;',
          why: "Compiles. An assertion only needs one type to be comparable with the other, and UserId fits string. This is the door a smart constructor uses.",
        },
        {
          id: "d",
          text: "const o = 42 as OrderId;",
          why: "Fails with TS2352. Neither number nor OrderId fits the other, so even an assertion is refused.",
        },
        {
          id: "e",
          text: "const o: OrderId = userId;",
          why: 'Fails. The [brand] property is "UserId" in the source and "OrderId" in the target, and those literals do not match.',
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "tsbrand-unique-symbol-key",
      chapter: "ts-structural-vs-nominal",
      level: "advanced",
      skill: "tradeoff",
      section: "a-unique-symbol-for-the-brand-key",
      kind: "single",
      prompt:
        '<p>Two internal packages each declare <code>type UserId = string &amp; { readonly __brand: "UserId" }</code>. A third package passes ids from one to the other without a single cast, and a refactor later reveals the two packages use different id formats. What change would have made the compiler flag the hand-over?</p>',
      choices: [
        {
          id: "a",
          text: "Key each brand with a unique symbol declared in its own package.",
          why: "Right. Every unique symbol declaration is its own type, so the two brands no longer match structurally, and the hand-over needs an explicit conversion.",
        },
        {
          id: "b",
          text: "Rename the property to __userIdBrand in both packages so the key is more specific to the id.",
          why: "Both packages would still declare the identical string key and literal, so the types would still be structurally the same.",
        },
        {
          id: "c",
          text: "Make the brand property optional, so that only values created by a smart constructor carry it.",
          why: "An optional brand is satisfied by any plain string, which removes the protection completely.",
        },
        {
          id: "d",
          text: "Turn on isolatedModules, which makes types declared in different packages incompatible.",
          why: "isolatedModules restricts syntax that needs cross-file information to emit. It does not change how types are compared.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsbrand-combine-never",
      chapter: "ts-structural-vs-nominal",
      level: "advanced",
      skill: "diagnose",
      section: "a-unique-symbol-for-the-brand-key",
      kind: "single",
      prompt:
        "<p>With <code>type Brand&lt;T, B extends string&gt; = T &amp; { readonly [brand]: B }</code>, a teammate writes <code>type LowerEmail = Brand&lt;string, \"Email\"&gt; &amp; Brand&lt;string, \"Lower\"&gt;</code>. Assigning an <code>Email</code> to it reports <code>The intersection 'LowerEmail' was reduced to 'never'</code>. What is wrong, and what is the usual fix?</p>",
      choices: [
        {
          id: "a",
          text: "Intersections of two string-based types are always never; brand the second one on number instead.",
          why: "string &amp; string is just string. The clash is in the brand property, and branding on number would change the value's type.",
        },
        {
          id: "b",
          text: "A unique symbol may key only one brand per file; declare a second symbol for Lower and rebuild the type.",
          why: "One symbol can key any number of brand types. A second symbol would sidestep the clash, but the cause is the conflicting literals on one key.",
        },
        {
          id: "c",
          text: "The assignment needs a cast through unknown, because the target is an intersection of two brands.",
          why: "A cast would compile but would produce a value of type never, which is useless. The type itself is broken.",
        },
        {
          id: "d",
          text: '[brand] cannot be "Email" and "Lower" at once; use an object of flags such as { Email: true }.',
          why: "Right. Objects of flags merge under intersection, so the type means has both flags, and more flags gives a subtype. Zod brands use this shape.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsbrand-any-bypass",
      chapter: "ts-structural-vs-nominal",
      level: "advanced",
      skill: "diagnose",
      section: "what-branding-costs",
      kind: "single",
      prompt:
        "<p>A service brands <code>OrderId</code> and allows casts only inside <code>parseOrderId</code>. A bug report shows an invalid id reached <code>cancelOrder</code> from the handler <code>cancelOrder(JSON.parse(req.body).orderId)</code>, which has no cast. Why did the compiler accept it?</p>",
      choices: [
        {
          id: "a",
          text: "JSON.parse returns any, and any is assignable to every type.",
          why: "Right. The brand only rejects values whose type is known to be wrong. Typing the parsed body as unknown would force it through the parser.",
        },
        {
          id: "b",
          text: "Property access on a parsed object widens to string, and string fits OrderId in argument position.",
          why: "A plain string does not fit OrderId anywhere. The access gave any, not string.",
        },
        {
          id: "c",
          text: "Brands are only checked for variables, not for expressions passed directly as arguments.",
          why: "Arguments are checked exactly like assignments. A typed string expression there fails with TS2345.",
        },
        {
          id: "d",
          text: "The brand is erased before type checking, so it never protected anything in the first place.",
          why: "Erasure happens when JavaScript is emitted. During checking the brand is real, which is why typed strings are rejected.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsbrand-double-escape",
      chapter: "ts-structural-vs-nominal",
      level: "advanced",
      skill: "tradeoff",
      section: "raw-versus-escaped-strings",
      kind: "single",
      prompt:
        "<p>An app types its markup sink as <code>setMarkup(el, html: SafeHtml)</code>, with <code>SafeHtml</code> a branded string and <code>escapeHtml(raw: string): SafeHtml</code>. Some comments appear on screen as <code>&amp;lt;b&amp;gt;</code> instead of bold text. Which change stops this at its root?</p>",
      choices: [
        {
          id: "a",
          text: "Change escapeHtml's parameter to Exclude&lt;string, SafeHtml&gt; so the compiler rejects input that is already escaped.",
          why: "Exclude removes union members; string is not a union containing SafeHtml, so the result is still string and nothing changes.",
        },
        {
          id: "b",
          text: "Add a second brand, DoubleEscaped, and make setMarkup reject it.",
          why: "Nothing would produce DoubleEscaped values, because escapeHtml cannot tell what it was given. The cause is left in place.",
        },
        {
          id: "c",
          text: "Make SafeHtml a #private class, and return the argument unchanged when SafeHtml.is(x).",
          why: "Right. A branded string flows into string parameters and leaves no run-time mark. A #private class gives escaped markup an identity running code can check.",
        },
        {
          id: "d",
          text: "Turn on strictFunctionTypes so that a SafeHtml can no longer be passed where a string is expected.",
          why: "That option concerns function parameter variance. SafeHtml is a subtype of string, and a subtype is always accepted where its parent is expected.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsbrand-private-class",
      chapter: "ts-structural-vs-nominal",
      level: "advanced",
      skill: "concept",
      section: "classes-that-compare-by-name",
      kind: "single",
      prompt:
        '<p><code>class UserKey { private readonly kind = "user"; constructor(readonly value: string) {} }</code>, and <code>OrderKey</code> is declared with exactly the same body. Which statement is true?</p>',
      choices: [
        {
          id: "a",
          text: "An OrderKey fits UserKey, because the members have the same names, types and values.",
          why: "That would hold for public members only. A private member matches only when it comes from the same declaration.",
        },
        {
          id: "b",
          text: 'The literal { value: "u1", kind: "user" } fits UserKey, because private members are erased.',
          why: "They are erased from the JavaScript, not from the checker: the literal's kind is public, and the compiler reports that kind is private in UserKey.",
        },
        {
          id: "c",
          text: "The two classes are incompatible at compile time, and an instanceof check cannot be fooled at run time either.",
          why: "The compile-time half is right. At run time, private is a plain property and instanceof only follows the prototype chain, which Object.create can fake.",
        },
        {
          id: "d",
          text: "OrderKey does not fit UserKey, but an instance of a subclass of UserKey does.",
          why: "Right. A private member matches only when it comes from the same declaration: instances of UserKey and its subclasses fit, and nothing else does.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsbrand-when-to-brand",
      chapter: "ts-structural-vs-nominal",
      level: "advanced",
      skill: "tradeoff",
      section: "when-branding-is-worth-it",
      kind: "single",
      prompt:
        "<p>A billing service has dozens of functions taking <code>(customerId: string, invoiceId: string, amount: number)</code>. Customer ids look like <code>cus_...</code> and invoice ids like <code>inv_...</code>. Amounts are always integer cents and are added and multiplied throughout. Which plan gives the most protection for the effort?</p>",
      choices: [
        {
          id: "a",
          text: "Wrap all three values in classes with #private fields so every check also happens at run time.",
          why: "This pays an allocation per value and breaks === and Map keys for ids that are compared and stored constantly, with no run-time need for identity.",
        },
        {
          id: "b",
          text: "Type the two ids apart (template literal types or brands, parsed at the boundaries) and leave amount as number.",
          why: "Right. The ids are the likely swap and their prefixes differ, so the types catch it cheaply. A unit brand on arithmetic-heavy code costs helpers for every operator.",
        },
        {
          id: "c",
          text: "Brand all three, including amount as Cents, and add a cast after each arithmetic step to restore the brand.",
          why: "Casting after every + and * spreads casts everywhere, which defeats the point of keeping them in one constructor.",
        },
        {
          id: "d",
          text: "Keep plain aliases and add JSDoc comments naming the expected format of each id.",
          why: "Comments do not stop a swapped argument, and the swap is the bug most likely to happen here.",
        },
      ],
      answer: "b",
    },
  ],
};
