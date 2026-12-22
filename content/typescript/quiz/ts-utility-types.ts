import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsutil-partial-undefined",
      chapter: "ts-utility-types",
      level: "intermediate",
      skill: "diagnose",
      section: "partial-and-required",
      kind: "single",
      prompt:
        '<p>A profile form sends <code>{ name: "Ana Rao", email: undefined }</code> when the email box is left empty. The server runs <code>update(user, body)</code>, where <code>update(user: User, patch: Partial&lt;User&gt;): User</code> returns <code>{ ...user, ...patch }</code>. It compiles under <code>strict</code>, yet users report that saving their name wipes their email. Why?</p>',
      choices: [
        {
          id: "a",
          text: "Partial makes every property required to be present, so the missing email became an empty string.",
          why: "Partial makes properties optional, not required, and nothing turns undefined into an empty string. The value written is undefined itself.",
        },
        {
          id: "b",
          text: "Spread skips undefined values, so the bug must be somewhere other than update.",
          why: "Spread copies every own property, whatever its value. The body really has an email key, so its undefined replaces the old address.",
        },
        {
          id: "c",
          text: "An optional property accepts an explicit undefined by default, and the spread copies it over the email.",
          why: "Without exactOptionalPropertyTypes, email?: string allows undefined. The compiler still types the spread result as User, so the hole goes unreported. Skip undefined values when merging, or turn the option on.",
        },
        {
          id: "d",
          text: "Partial is deep, so it also made the email's string type optional and erased the value.",
          why: "Partial is shallow: it adds ? to top-level properties only and copies each property's type unchanged. The erasure comes from the run-time spread.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsutil-omit-typo",
      chapter: "ts-utility-types",
      level: "intermediate",
      skill: "diagnose",
      section: "pick-and-omit",
      kind: "single",
      prompt:
        '<p>A code review finds <code>type PublicUser = Omit&lt;User, "passwrod"&gt;</code>. The file compiles, and the editor shows <code>password: string</code> still inside <code>PublicUser</code>. Why did the compiler accept the misspelt key?</p>',
      choices: [
        {
          id: "a",
          text: "Omit only requires its keys to be keyof any, so a key User lacks is allowed and removes nothing.",
          why: "Omit's definition is Omit&lt;T, K extends keyof any&gt;. Only Pick checks keys against keyof T. A StrictOmit&lt;T, K extends keyof T&gt; = Omit&lt;T, K&gt; turns the typo into error TS2344.",
        },
        {
          id: "b",
          text: "Type aliases are never checked until the alias is used in an annotation somewhere.",
          why: 'Alias declarations are checked where they are written: Pick&lt;User, "nmae"&gt; on the same line is an error at once. The difference is in the constraints of the two utilities.',
        },
        {
          id: "c",
          text: "TypeScript matches property names loosely, ignoring small spelling differences, when it computes keyof for Omit.",
          why: 'keyof gives exact literal names. "passwrod" and "password" are different literal types, which is why the real password survives.',
        },
        {
          id: "d",
          text: "strict mode is off, and with strict on the same line reports an error at once.",
          why: "No strict flag changes Omit's constraint. The typo is accepted in every configuration, which is why teams write their own strict version.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsutil-allow-list",
      chapter: "ts-utility-types",
      level: "intermediate",
      skill: "tradeoff",
      section: "pick-and-omit",
      kind: "single",
      prompt:
        "<p>The <code>users</code> table type grows a few columns every quarter, some of them internal (a reset token, a fraud score). You are typing the JSON your public <code>/me</code> endpoint returns. Which choice ages best?</p>",
      choices: [
        {
          id: "a",
          text: 'Omit&lt;User, "password"&gt;, so that new columns appear in the response without any extra work.',
          why: "That is exactly the risk: a deny-list lets the next internal column, such as the reset token, into the public type automatically.",
        },
        {
          id: "b",
          text: 'Exclude&lt;User, "password" | "resetToken"&gt;, which removes the sensitive fields as a union.',
          why: "Exclude filters members of a union. User is a single member that does not fit those string literals, so this is User unchanged.",
        },
        {
          id: "c",
          text: 'Return the whole User typed as Pick&lt;User, "id" | "name" | "email"&gt;; the type drops the rest from the JSON.',
          why: "Types never remove properties. Returning the full object with a narrower type still serialises every field, internal ones included.",
        },
        {
          id: "d",
          text: "A Pick of the safe fields, plus code that copies only those fields into a new object.",
          why: "An allow-list keeps new columns out until someone adds them on purpose, and building a fresh object makes the run-time data match the type.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsutil-exclude-object",
      chapter: "ts-utility-types",
      level: "intermediate",
      skill: "concept",
      section: "filtering-unions-exclude-extract-and-nonnullable",
      kind: "single",
      prompt:
        '<p>Given <code>interface User { id: string; name: string; password: string }</code>, what is <code>Exclude&lt;User, "password"&gt;</code>?</p>',
      choices: [
        {
          id: "a",
          text: '{ id: string; name: string }, exactly the same type as Omit&lt;User, "password"&gt;.',
          why: "That is what Omit gives. Exclude does not look inside the object; it tests each union member against U as a whole.",
        },
        {
          id: "b",
          text: 'User, unchanged, because its one member does not fit "password".',
          why: "Exclude&lt;T, U&gt; keeps each member of T that does not fit U. The object type User does not fit a string literal, so it survives whole, password included.",
        },
        {
          id: "c",
          text: "never, because User contains a property that is called password.",
          why: 'Exclude asks whether the whole member fits U, not whether it has a property with that name. User does not fit "password", so it is kept.',
        },
        {
          id: "d",
          text: 'A compile error, because "password" is not a member of the User type.',
          why: "Exclude puts no constraint on U at all, which is why using it on the wrong axis is a silent no-op rather than an error.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsutil-awaited-return",
      chapter: "ts-utility-types",
      level: "intermediate",
      skill: "concept",
      section: "types-from-functions-and-classes",
      kind: "single",
      prompt:
        '<p><code>async function loadUser(id: string) { return { id, name: "Ana" }; }</code> is exported, but its result type is not. You want a type for the user object it resolves to. Which works?</p>',
      choices: [
        {
          id: "a",
          text: "ReturnType&lt;loadUser&gt;",
          why: "loadUser is a value, so this is error TS2749: it refers to a value but is used as a type. typeof is needed to get its type.",
        },
        {
          id: "b",
          text: "ReturnType&lt;typeof loadUser&gt;",
          why: "This compiles but gives Promise&lt;{ id: string; name: string }&gt;: an async function's return type is the promise, not its contents.",
        },
        {
          id: "c",
          text: "Awaited&lt;ReturnType&lt;typeof loadUser&gt;&gt;",
          why: "typeof gives the function type, ReturnType gives the promise, and Awaited unwraps it the way await would, leaving { id: string; name: string }.",
        },
        {
          id: "d",
          text: "Parameters&lt;typeof loadUser&gt;[0]",
          why: "Parameters reads the inputs, not the result. Its first element is the type of id, which is string.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsutil-readonly-view",
      chapter: "ts-utility-types",
      level: "intermediate",
      skill: "concept",
      section: "readonly-one-level-deep-compile-time-only",
      kind: "multi",
      prompt:
        '<p>Given <code>interface Settings { theme: string; limits: { upload: number } }</code>, <code>const s: Settings = { theme: "dark", limits: { upload: 10 } }</code> and <code>const view: Readonly&lt;Settings&gt; = s</code>, which of these lines compile? Choose all that apply.</p>',
      choices: [
        {
          id: "a",
          text: 'view.theme = "light";',
          why: "This is the one write Readonly forbids: theme is a top-level property, so it is error TS2540, a read-only property.",
        },
        {
          id: "b",
          text: "view.limits.upload = 99;",
          why: "Readonly is shallow. limits itself is read-only, but the object inside keeps its own writable upload property.",
        },
        {
          id: "c",
          text: 's.theme = "light";',
          why: "s has the plain Settings type, so writing through it is allowed, and view sees the change because both names refer to one object.",
        },
        {
          id: "d",
          text: 'const again: Settings = view; again.theme = "light";',
          why: "readonly does not affect assignability, so a Readonly&lt;Settings&gt; can be assigned to a Settings variable without a cast and written through it.",
        },
      ],
      answers: ["b", "c", "d"],
    },
    {
      id: "tsutil-derive-or-declare",
      chapter: "ts-utility-types",
      level: "intermediate",
      skill: "tradeoff",
      section: "one-source-of-truth",
      kind: "single",
      prompt:
        '<p>A library exports <code>getInvoice()</code>, whose return type is currently inferred from a long function body. Downstream teams build on that result. A teammate proposes keeping it inferred, "so the type is always in sync with the code". What is the better approach?</p>',
      choices: [
        {
          id: "a",
          text: "Keep it inferred: a derived type can never be wrong, so it is always the safer choice.",
          why: "It is never out of sync with the body, but that is the problem: any refactor of the body silently changes what every caller receives.",
        },
        {
          id: "b",
          text: "Declare an Invoice interface as the return type and let the compiler check the body.",
          why: "The return type is a contract with other teams. Declaring it at the boundary means a change to the body that breaks the promise fails here, not in a caller's build.",
        },
        {
          id: "c",
          text: "Tell callers to use ReturnType&lt;typeof getInvoice&gt; so they all stay in sync automatically.",
          why: "That only moves the problem: callers would track every accidental change in the body. Deriving suits shapes inside one module, not public contracts.",
        },
        {
          id: "d",
          text: "Annotate the return type as any, so that changes to the body never break callers.",
          why: "any switches checking off on both sides. Callers lose their errors entirely instead of being protected from breaking changes.",
        },
      ],
      answer: "b",
    },
  ],
};
