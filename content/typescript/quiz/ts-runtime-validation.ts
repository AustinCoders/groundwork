import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsvalid-as-erased",
      chapter: "ts-runtime-validation",
      level: "intermediate",
      skill: "concept",
      section: "types-are-gone-by-the-time-your-code-runs",
      kind: "single",
      prompt:
        '<p>A fetch helper ends with <code>return (await response.json()) as Invoice;</code>. The server starts sending <code>total</code> as the string <code>"19.90"</code> instead of a number. What does the <code>as Invoice</code> do when this code runs?</p>',
      choices: [
        {
          id: "a",
          text: "It converts total to a number when the object is returned, because Invoice says total is a number.",
          why: "Types never convert values. The assertion is erased, so total stays the string the server sent.",
        },
        {
          id: "b",
          text: "It throws a TypeError, because the value does not match Invoice.",
          why: "Nothing checks the value. A type assertion has no run-time code, so there is nothing that could throw.",
        },
        {
          id: "c",
          text: "Nothing: it was erased, so the string flows on while the compiler believes it is a number.",
          why: "Right. as only changes what the checker believes. Later code such as total + tax will concatenate strings with no error anywhere.",
        },
        {
          id: "d",
          text: "It sets total to undefined, because the value has the wrong type.",
          why: "Erased code cannot drop or rewrite properties. The object is returned exactly as response.json() parsed it.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsvalid-which-boundaries",
      chapter: "ts-runtime-validation",
      level: "intermediate",
      skill: "concept",
      section: "where-the-trust-boundaries-are",
      kind: "multi",
      prompt:
        "<p>A full-stack TypeScript app keeps its client and server in one repository. Which of these values cross a trust boundary and should be parsed before the code relies on their types? Pick every one that applies.</p>",
      choices: [
        {
          id: "a",
          text: "The JSON body of a POST request arriving at the server.",
          why: "Any client, including a hand-written curl command or an attacker, can send any body. This is the classic boundary.",
        },
        {
          id: "b",
          text: "process.env.PORT read by the server at startup.",
          why: "Environment values are strings or missing, set by a deployment the compiler never saw. Parse and coerce them once at startup.",
        },
        {
          id: "c",
          text: "A settings object the client saved to localStorage two releases ago.",
          why: "It was written by an older version of your own code, with older types, and the user can edit it. Stored data is a boundary.",
        },
        {
          id: "d",
          text: "The return value of a pure helper the compiler checked, called with typed arguments.",
          why: "The compiler read both sides of this call, so the type is a fact. Parsing it again only costs time.",
        },
        {
          id: "e",
          text: "The JSON the client receives from the app's own API.",
          why: "Client and server deploy separately and old clients keep running, so sharing a repository does not make the response trustworthy.",
        },
      ],
      answers: ["a", "b", "c", "e"],
    },
    {
      id: "tsvalid-safeparse-form",
      chapter: "ts-runtime-validation",
      level: "intermediate",
      skill: "tradeoff",
      section: "zod-the-same-idea-finished",
      kind: "single",
      prompt:
        "<p>A signup form's submit handler checks the fields with a Zod schema. The team must choose between <code>SignupForm.parse(data)</code> inside a <code>try</code>/<code>catch</code> and <code>SignupForm.safeParse(data)</code>. Which reasoning is sound?</p>",
      choices: [
        {
          id: "a",
          text: "parse, because only parse runs refinements; safeParse checks types alone.",
          why: "Both run the whole schema, refinements included. They differ only in how failure is reported.",
        },
        {
          id: "b",
          text: "safeParse: bad input is expected and handled right here, and the result union makes both branches explicit.",
          why: "Right. Bad form input is routine, the handler shows messages next to fields, and branching on success is clearer than catching an exception around one line.",
        },
        {
          id: "c",
          text: "parse, because safeParse stops at the first invalid field and hides the rest.",
          why: "Neither stops at the first problem; both collect every issue. safeParse returns them in result.error.issues.",
        },
        {
          id: "d",
          text: "Either one, since both throw a ZodError when the form is invalid.",
          why: "safeParse never throws for invalid data. It returns { success: false, error }, which is the whole point of having it.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsvalid-mass-assignment",
      chapter: "ts-runtime-validation",
      level: "intermediate",
      skill: "diagnose",
      section: "zod-the-same-idea-finished",
      kind: "single",
      prompt:
        '<p>A profile endpoint runs <code>const r = ProfileUpdate.safeParse(req.body)</code>, where <code>ProfileUpdate</code> is a <code>z.object</code> with only <code>name</code> and <code>bio</code>. On success it saves <code>{ ...req.body, id: user.id }</code>. A user sends <code>"role": "admin"</code> and becomes an admin. What went wrong?</p>',
      choices: [
        {
          id: "a",
          text: "z.object keeps unknown keys by default, so role passed validation.",
          why: "z.object strips unknown keys from its output. The schema did its job; the output was not used.",
        },
        {
          id: "b",
          text: "safeParse should have been parse, which rejects unknown keys.",
          why: "parse and safeParse apply the same rules. Rejecting unknown keys is what z.strictObject does, with either method.",
        },
        {
          id: "c",
          text: "The schema should have declared role as an optional field, so that its value could be checked against the allowed roles.",
          why: "Declaring role would let users set it legally. The point is that undeclared keys should never reach the database.",
        },
        {
          id: "d",
          text: "The handler saved req.body instead of r.data, so the spread brought back the key the parse had stripped.",
          why: "Right. r.data has only name and bio. Spreading req.body restores everything the parse removed; save r.data instead.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsvalid-coerce-boolean",
      chapter: "ts-runtime-validation",
      level: "intermediate",
      skill: "diagnose",
      section: "coercion-refinements-and-transforms",
      kind: "single",
      prompt:
        "<p>A service's config schema has <code>DEBUG: z.coerce.boolean().default(false)</code>. Production sets <code>DEBUG=false</code>, yet debug logging is on. Which explanation fits?</p>",
      choices: [
        {
          id: "a",
          text: 'Coercion calls Boolean("false"), and a non-empty string is truthy.',
          why: 'Right. z.coerce.boolean uses JavaScript\'s Boolean conversion. z.stringbool() accepts a fixed set of words and maps "false" to false.',
        },
        {
          id: "b",
          text: "default(false) is ignored whenever coercion is used, so the value falls back to true.",
          why: "The default only applies when the variable is missing. Here it is present, and coercion turned it into true.",
        },
        {
          id: "c",
          text: "process.env stores false as the number 0, and the schema reads 0 as true.",
          why: 'process.env holds strings only. The value is the string "false", and that is exactly what Boolean treats as true.',
        },
        {
          id: "d",
          text: 'Zod rejects "false", and the service falls back to its debug defaults after the ZodError.',
          why: "Coercion accepts any string, so there is no ZodError. The value parses successfully, to the wrong boolean.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsvalid-refine-skipped",
      chapter: "ts-runtime-validation",
      level: "intermediate",
      skill: "concept",
      section: "coercion-refinements-and-transforms",
      kind: "single",
      prompt:
        '<p>A schema is <code>z.object({ password: z.string(), confirm: z.string() }).refine((v) =&gt; v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] })</code>. What does <code>safeParse({ password: 42, confirm: "x" })</code> report?</p>',
      choices: [
        {
          id: "a",
          text: "Two issues: invalid_type at password and the custom issue at confirm.",
          why: "The refinement would see a value whose password is not a string. Zod skips object refinements when the fields already failed.",
        },
        {
          id: "b",
          text: "One issue, invalid_type at password; the refinement never runs.",
          why: "Right. Refinements run only on values that passed the base checks, which is why the predicate can use v.password without guarding its type.",
        },
        {
          id: "c",
          text: "One issue, the custom one at confirm, because refinements run first.",
          why: "The order is the other way round: base checks first, refinements only on a value that passed them.",
        },
        {
          id: "d",
          text: 'No issues, because 42 is coerced to the string "42" first.',
          why: "z.string() does not coerce. Only z.coerce.string() would convert 42, and nothing here asks for coercion.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsvalid-parse-at-edge",
      chapter: "ts-runtime-validation",
      level: "intermediate",
      skill: "tradeoff",
      section: "the-cost-of-validating-everywhere",
      kind: "single",
      prompt:
        '<p>After a bug from a malformed payload, a teammate proposes that every service function call <code>Order.parse</code> on its <code>order</code> argument, "to be safe". The handler already parses the request body. What is the best response?</p>',
      choices: [
        {
          id: "a",
          text: "Agree: parsing is cheap, so repeating it in every layer is free insurance.",
          why: "Each parse walks the whole value and copies it, so cost grows with data size times layers, and inside the boundary it catches nothing new.",
        },
        {
          id: "b",
          text: "Agree, but use safeParse so that the extra checks can never throw.",
          why: "Switching methods changes how failure is reported, not whether the repeated work is useful. The value was already parsed.",
        },
        {
          id: "c",
          text: "Decline: parse once at the edge, pass typed values inward, and find the edge the payload slipped through.",
          why: "Right. Inside the boundary the compiler already guarantees the type. The bug means some edge skipped its parse; fix that edge.",
        },
        {
          id: "d",
          text: "Decline: runtime validation belongs in the browser, so the server can skip it.",
          why: "The server is where validation matters most, because anyone can send it a request. Client checks are only a convenience.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsvalid-env-startup-order",
      chapter: "ts-runtime-validation",
      level: "intermediate",
      skill: "sequence",
      section: "environment-variables-checked-at-startup",
      kind: "order",
      prompt:
        "<p>Put the steps of validating environment variables in a Node service in the order they happen, from process start to the first request being handled.</p>",
      items: [
        { id: "a", text: "One config module reads process.env, where every value is a string or missing" },
        { id: "b", text: "A schema parses it: coercing numbers and booleans, applying defaults, requiring secrets" },
        { id: "c", text: "On failure the process exits, naming every bad variable without printing its value" },
        { id: "d", text: "On success the module exports a frozen, typed config object" },
        { id: "e", text: "Handlers import the config and never read process.env themselves" },
      ],
      why: "The parse happens once, before the server takes traffic, so a broken deployment fails at startup rather than on the first request that needs the missing value. Everything after the parse relies on the typed config.",
    },
  ],
};
