import type { Chapter } from "../types";

export const tsRuntimeValidation: Chapter = {
  id: "ts-runtime-validation",
  num: "I3",
  title: "Runtime validation with Zod",
  short: "Runtime validation",
  levels: ["intermediate"],
  prerequisites: ["ts-basic-types", "ts-union-intersection", "ts-dom-json", "error-handling-debugging"],
  practice: [
    "ex-tsvalid-mini-schema",
    "ex-tsvalid-refine-transform",
    "ex-tsvalid-parse-env",
    "ex-tsvalid-shape-errors",
  ],
  ready: true,
  subtitle: "Types vanish when the code runs; a schema is the part that stays behind and checks.",
  body: `<h3>Types are gone by the time your code runs</h3>
<p>
  Everything the compiler knows lives in your <code>.ts</code> files.
  When it produces JavaScript, it deletes every annotation, every
  <code>type</code> and <code>interface</code>, and every
  <code>as</code>. This is called <b>type erasure</b>, and it is the
  first thing to hold on to in this chapter. Here is a small file and
  what <code>tsc</code> emits for it:
</p>
<pre><code><span class="c">// order.ts, what you write</span>
type Order = { id: string; qty: number };

function total(order: Order, price: number): number {
  return order.qty * price;
}

const order = JSON.parse(text) as Order;

<span class="c">// order.js, what runs</span>
function total(order, price) {
    return order.qty * price;
}
const order = JSON.parse(text);</code></pre>
<p>
  The type alias, the parameter types and the <code>as Order</code> are
  all gone. The <code>as</code> never did anything at run time: it told
  the checker "treat this value as an <code>Order</code>"; it did not
  test the value. Recent versions of Node can even run a
  <code>.ts</code> file directly, by blanking out the type syntax and
  running what is left. A few features, such as enums, do emit code, but
  none of that code checks a value against a type.
</p>
<p>
  So what does a type actually guarantee? It guarantees that <b>your own
  code</b> is consistent with itself. If every value of type
  <code>Order</code> was built by code the compiler read, then every
  value of type <code>Order</code> really has a numeric
  <code>qty</code>. The guarantee holds only as far as the compiler can
  see. The moment a value comes from somewhere the compiler never read,
  the type is a claim that nobody checked.
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>type Order = { id: string; qty: number };

const order = JSON.parse('{"id": "a1", "qty": "2"}') as Order;
const doubled = order.qty * 2;
const plusOne = order.qty + 1;

console.log(doubled, plusOne);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>4 3</code></li>
    <li data-choice="b"><code>4 21</code></li>
    <li data-choice="c"><code>"22" "21"</code></li>
    <li data-choice="d">A <code>TypeError</code>, because <code>qty</code> is not a number</li>
  </ul>
  <div class="predict__why">
    <p>
      The <code>as Order</code> made the compiler believe
      <code>qty</code> is a number, and it erased itself. At run time
      <code>qty</code> is the string <code>"2"</code>. Multiplication
      converts strings to numbers, so <code>doubled</code> is 4, but
      <code>+</code> with a string concatenates, so
      <code>plusOne</code> is <code>"21"</code>. Nothing throws. Half
      the code works and half is quietly wrong, which is the usual shape
      of a boundary bug.
    </p>
  </div>
</div>

<p>
  <a href="/typescript/ts-dom-json">Working with the DOM &amp; JSON</a>
  (B8) showed the local version of this problem: <code>JSON.parse</code>
  returns <code>any</code>, <code>any</code> spreads, and the honest fix
  is to receive <code>unknown</code> and check it by hand. This chapter
  scales that idea up. It asks where in a whole application values
  arrive unchecked, and how to check them without writing every check
  twice.
</p>

<h3>Where the trust boundaries are</h3>
<p>
  A <b>trust boundary</b> is any point where data enters your program
  from something the compiler did not check. Inside the boundary, types
  are facts. Outside, they are hopes. Listing the boundaries is the
  first job, because a check you never wrote cannot run.
</p>
<table>
  <tr><th>Boundary</th><th>What actually arrives</th><th>A typical surprise</th></tr>
  <tr><td>HTTP request on a server: body, query, params, headers</td><td>Whatever any client chose to send, including attackers</td><td>An extra <code>"isAdmin": true</code> field; a number sent as a string; a 5 MB array</td></tr>
  <tr><td>HTTP response on a client, or from a third-party API</td><td>JSON from a server deployed separately from you</td><td>A field renamed in a newer API version; <code>null</code> where the docs said a string</td></tr>
  <tr><td>Environment variables</td><td>Strings, or nothing at all</td><td><code>PORT="80a"</code>; <code>DEBUG="false"</code> read as truthy; a missing secret</td></tr>
  <tr><td>Storage: <code>localStorage</code>, cookies, URL, IndexedDB, cache, JSON columns</td><td>Data written by an older version of your own code, or edited by a user</td><td>A saved settings object from before you added a required field</td></tr>
  <tr><td>Forms</td><td>Strings from <code>FormData</code>, plus files</td><td><code>age</code> is <code>"30"</code>, not 30; an unchecked box is simply missing</td></tr>
  <tr><td>Messages: <code>postMessage</code>, WebSocket frames, queues, model output</td><td>Text or structured clones from another program</td><td>A message type your code has never seen; an LLM reply that is almost JSON</td></tr>
</table>
<p>
  Two rows deserve a second look. Your <b>own backend</b> is still a
  boundary for your front end, even in one repository: they deploy at
  different moments, and a phone may run last month's app against this
  month's API. And <b>storage written by your own code</b> is a
  boundary too, because the code that wrote it was a different version
  of your program, with different types.
</p>

<figure>
  <svg viewBox="0 0 680 400" class="dg" role="img" aria-label="An application drawn as a typed core surrounded by a ring of parse steps; arrows from HTTP requests, API responses, environment variables, storage, forms and messages all pass through the ring before reaching the core; inside the core, functions call each other with no checks">
    <g class="rough">
      <rect class="boxy" x="10" y="20" width="150" height="40" rx="8" />
      <rect class="boxy" x="10" y="180" width="150" height="40" rx="8" />
      <rect class="boxy" x="10" y="340" width="150" height="40" rx="8" />
      <rect class="boxy" x="520" y="20" width="150" height="40" rx="8" />
      <rect class="boxy" x="520" y="180" width="150" height="40" rx="8" />
      <rect class="boxy" x="520" y="340" width="150" height="40" rx="8" />
      <rect class="box" x="200" y="70" width="280" height="260" rx="14" />
      <rect class="boxg" x="240" y="120" width="200" height="160" rx="10" />
    </g>
    <line class="ln" x1="160" y1="40" x2="236" y2="128" marker-end="url(#arrow)" />
    <line class="ln" x1="160" y1="200" x2="236" y2="200" marker-end="url(#arrow)" />
    <line class="ln" x1="160" y1="360" x2="236" y2="272" marker-end="url(#arrow)" />
    <line class="ln" x1="520" y1="40" x2="444" y2="128" marker-end="url(#arrow)" />
    <line class="ln" x1="520" y1="200" x2="444" y2="200" marker-end="url(#arrow)" />
    <line class="ln" x1="520" y1="360" x2="444" y2="272" marker-end="url(#arrow)" />
    <line class="lng" x1="290" y1="190" x2="390" y2="190" marker-end="url(#arrow)" />
    <line class="lng" x1="390" y1="230" x2="290" y2="230" marker-end="url(#arrow)" />
    <text class="lbl" x="85" y="45" text-anchor="middle" style="font-size:14px">HTTP request</text>
    <text class="lbl" x="85" y="205" text-anchor="middle" style="font-size:14px">env variables</text>
    <text class="lbl" x="85" y="365" text-anchor="middle" style="font-size:14px">form submit</text>
    <text class="lbl" x="595" y="45" text-anchor="middle" style="font-size:14px">API response</text>
    <text class="lbl" x="595" y="205" text-anchor="middle" style="font-size:14px">storage, cache</text>
    <text class="lbl" x="595" y="365" text-anchor="middle" style="font-size:14px">messages</text>
    <text class="lbl" x="340" y="95" text-anchor="middle" style="font-size:14px">the edge: parse once</text>
    <text class="sm" x="340" y="318" text-anchor="middle">unknown in, typed value or issues out</text>
    <text class="lbl" x="340" y="148" text-anchor="middle" style="font-size:14px">typed core</text>
    <text class="sm" x="340" y="170" text-anchor="middle">types are facts here</text>
    <text class="sm" x="340" y="262" text-anchor="middle">functions call functions,</text>
    <text class="sm" x="340" y="276" text-anchor="middle">no checks needed</text>
  </svg>
  <figcaption>Every arrow from outside crosses the ring exactly once, where it is parsed. Inside the ring, values were either built by checked code or produced by a parse, so their types can be trusted.</figcaption>
</figure>

<p>
  The figure is the plan for the rest of the chapter. The design
  question is never "should this function check its arguments?" but
  "did this value cross the ring, and was it parsed when it did?"
</p>

<h3>From hand-written checks to a schema</h3>
<p>
  B8's <code>parseUser</code> did the right thing. It took
  <code>unknown</code>, checked each field, built a fresh object from the
  checked fields, and returned a result union. It had one structural
  weakness, which B8 named at the end: the shape is written twice, once
  as a <code>type</code> and once as a sequence of <code>if</code>
  statements. Add an optional <code>phone</code> to the type and forget
  the check, and the compiler is happy while the validator lets anything
  through.
</p>
<p>
  The fix is to write the shape once, as a <b>value</b>, and derive
  everything else from it. Look at what every check in
  <code>parseUser</code> had in common: it took a value and a location,
  and either accepted the value or produced a message about that
  location. That is a function with a fixed signature, so make it one.
  A <b>schema</b> is an object wrapping such a function, and small
  schemas compose into bigger ones: an object schema runs the schema of
  each of its fields, adding the field's name to the path.
</p>
<div class="try">
  <pre><code>function kindOf(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  return typeof v;
}

<span class="c">// run(value, path) returns { value, issues }; safeParse and parse wrap it</span>
function schema(run) {
  function safeParse(input) {
    const result = run(input, []);
    if (result.issues.length === 0) return { success: true, data: result.value };
    return { success: false, issues: result.issues };
  }
  function parse(input) {
    const result = safeParse(input);
    if (result.success) return result.data;
    const lines = result.issues.map((i) =&gt; (i.path.join(".") || "(root)") + ": " + i.message);
    throw new Error(lines.join("; "));
  }
  return { run, safeParse, parse };
}

function primitive(kind) {
  return schema((value, path) =&gt;
    kindOf(value) === kind
      ? { value, issues: [] }
      : { value, issues: [{ path, message: "expected " + kind + ", got " + kindOf(value) }] }
  );
}

const s = {
  string: () =&gt; primitive("string"),
  number: () =&gt; primitive("number"),
  object: (shape) =&gt;
    schema((value, path) =&gt; {
      if (kindOf(value) !== "object") {
        return { value, issues: [{ path, message: "expected object, got " + kindOf(value) }] };
      }
      const out = {};
      const issues = [];
      for (const key of Object.keys(shape)) {
        const result = shape[key].run(value[key], [...path, key]);
        out[key] = result.value;
        issues.push(...result.issues);
      }
      return { value: out, issues };
    }),
};

<span class="c">// the shape, written once</span>
const User = s.object({
  id: s.number(),
  name: s.string(),
  address: s.object({ city: s.string() }),
});

const good = User.safeParse({ id: 7, name: "Ana", address: { city: "Pune" }, admin: true });
console.log(JSON.stringify(good));

const bad = User.safeParse({ id: "7", name: "Ana", address: { city: 42 } });
console.log(JSON.stringify(bad.issues));

try {
  User.parse(null);
} catch (err) {
  console.log("parse threw: " + err.message);
}</code></pre>
</div>
<p class="sub">
  Forty lines, and it already has the three properties that matter: the
  shape is declared once, every problem is reported with its path, and
  the output is a new object holding only declared keys
  (<code>admin</code> never makes it through). Try adding
  <code>email: s.string()</code> to the shape and run it again.
</p>

<h4>Dry run: User.safeParse on a bad payload</h4>
<p>
  Trace the second call,
  <code>{ id: "7", name: "Ana", address: { city: 42 } }</code>. The
  important column is <code>path</code>: each object schema passes its
  own path plus one key down to its children, which is how an issue deep
  in the tree knows exactly where it is.
</p>
<table>
  <tr><th>Step</th><th>Schema running</th><th>Value it sees</th><th><code>path</code></th><th>Outcome</th></tr>
  <tr><td>1</td><td>outer <code>object</code></td><td>the whole payload</td><td><code>[]</code></td><td>it is an object, so walk the shape's keys in order</td></tr>
  <tr><td>2</td><td><code>number</code> for <code>id</code></td><td><code>"7"</code></td><td><code>["id"]</code></td><td>issue: expected number, got string</td></tr>
  <tr><td>3</td><td><code>string</code> for <code>name</code></td><td><code>"Ana"</code></td><td><code>["name"]</code></td><td>no issues; <code>out.name = "Ana"</code></td></tr>
  <tr><td>4</td><td>inner <code>object</code> for <code>address</code></td><td><code>{ city: 42 }</code></td><td><code>["address"]</code></td><td>it is an object, so walk its shape</td></tr>
  <tr><td>5</td><td><code>string</code> for <code>city</code></td><td><code>42</code></td><td><code>["address", "city"]</code></td><td>issue: expected string, got number</td></tr>
  <tr><td>6</td><td>inner <code>object</code> returns</td><td></td><td></td><td>one issue, passed up</td></tr>
  <tr><td>7</td><td>outer <code>object</code> returns</td><td></td><td></td><td>two issues collected</td></tr>
  <tr><td>8</td><td><code>safeParse</code></td><td></td><td></td><td>issues not empty, so <code>{ success: false, issues }</code></td></tr>
</table>
<p class="sub">
  Two decisions are visible in the trace. The walk does not stop at the
  first problem, so a caller sees every bad field in one round trip,
  which B8 argued for. And the walk is driven by the <b>schema's</b>
  keys, not the input's, so unknown input keys are never visited, never
  copied, and cost nothing.
</p>
<p>
  What the builder cannot do yet is produce a TypeScript type. A
  library does that with generic types that read the schema's structure
  at compile time and compute the matching type; the machinery is the
  subject of <a href="/typescript/ts-generics">Generics</a> (I4) and
  later chapters. You get to use it now, through Zod.
</p>

<h3>Zod: the same idea, finished</h3>
<p>
  <b>Zod</b> is the most widely used schema library in TypeScript, and
  its model is exactly the builder above: small schemas composed into
  bigger ones, each able to parse an <code>unknown</code> into a typed
  value or a list of issues. This site's code boxes cannot import
  libraries, so the Zod examples are plain listings; every output shown
  was produced by running them.
</p>
<pre><code>import { z } from "zod";

const User = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  email: z.email().optional(),
});

type User = z.infer&lt;typeof User&gt;;
<span class="c">// { id: number; name: string; email?: string | undefined }</span></code></pre>
<p>
  Three things happen in those lines. <code>z.number().int().positive()</code>
  chains extra checks onto a base schema; each method returns a new
  schema, so the chain reads left to right. <code>z.email()</code> is a
  string schema with an email format check (older code writes it
  <code>z.string().email()</code>). And <code>z.infer</code> computes the
  TypeScript type from the schema. Naming the type and the schema the
  same, <code>User</code>, is a common convention: TypeScript keeps types
  and values in separate namespaces, so the two never clash.
</p>
<p>
  The inferred type is a real type. Use it anywhere you would have
  written the alias by hand, and the compiler holds you to it:
</p>
<pre><code>const u: User = { id: 1, name: "Ana", role: "x" };

error TS2353: Object literal may only specify known properties, and 'role'
does not exist in type '{ id: number; name: string; email?: string | undefined; }'.</code></pre>

<figure>
  <svg viewBox="0 0 680 270" class="dg" role="img" aria-label="One schema value produces two things: at compile time z.infer derives the type User, which is erased from the JavaScript; at run time the schema's parse function stays in the JavaScript and checks values">
    <g class="rough">
      <rect class="box" x="230" y="20" width="220" height="50" rx="10" />
      <rect class="boxg" x="30" y="130" width="250" height="50" rx="10" />
      <rect class="boxy" x="400" y="130" width="250" height="50" rx="10" />
      <rect class="boxr" x="30" y="210" width="250" height="44" rx="10" />
      <rect class="boxg" x="400" y="210" width="250" height="44" rx="10" />
    </g>
    <line class="ln" x1="300" y1="70" x2="170" y2="126" marker-end="url(#arrow)" />
    <line class="ln" x1="380" y1="70" x2="510" y2="126" marker-end="url(#arrow)" />
    <line class="ln dash" x1="155" y1="180" x2="155" y2="207" marker-end="url(#arrow)" />
    <line class="ln" x1="525" y1="180" x2="525" y2="207" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="50" text-anchor="middle" style="font-size:15px">const User = z.object({...})</text>
    <text class="sm" x="215" y="100" text-anchor="end">compile time</text>
    <text class="sm" x="465" y="100">run time</text>
    <text class="lbl" x="155" y="160" text-anchor="middle" style="font-size:14px">type User = z.infer&lt;...&gt;</text>
    <text class="lbl" x="525" y="160" text-anchor="middle" style="font-size:14px">User.parse(input)</text>
    <text class="lbl" x="155" y="237" text-anchor="middle" style="font-size:14px">erased from the .js</text>
    <text class="lbl" x="525" y="237" text-anchor="middle" style="font-size:14px">stays, and checks</text>
  </svg>
  <figcaption>One definition, two products. The type helps you while you write code and then disappears; the schema object is ordinary JavaScript, so it is still there when data arrives.</figcaption>
</figure>

<h4>parse versus safeParse</h4>
<p>
  Like the builder, every Zod schema offers two ways to run it.
  <code>parse</code> returns the typed value or throws a
  <code>ZodError</code>. <code>safeParse</code> never throws for bad
  data; it returns a discriminated union on <code>success</code>, the
  pattern from <a href="/typescript/ts-union-intersection">Union and
  intersection types</a>:
</p>
<pre><code>const result = User.safeParse({ id: "7", name: "" });

if (result.success) {
  result.data.name;          <span class="c">// string</span>
} else {
  console.log(result.error.issues);
}

<span class="c">// printed:</span>
[
  { expected: "number", code: "invalid_type", path: ["id"],
    message: "Invalid input: expected number, received string" },
  { origin: "string", code: "too_small", minimum: 1, inclusive: true, path: ["name"],
    message: "Too small: expected string to have &gt;=1 characters" }
]</code></pre>
<p>
  Each <b>issue</b> has a machine-readable <code>code</code>, a
  <code>path</code> into the input, and a default <code>message</code>,
  plus extra fields that depend on the code. Both fields were reported,
  as in the dry run. If you reach for <code>result.data</code> without
  checking <code>success</code>, the compiler stops you with
  <code>'result.data' is possibly 'undefined'</code>.
</p>
<p>
  Which one to call is a question about who handles the failure.
  <b>Use <code>safeParse</code> when bad input is an expected event</b>
  that the code right here will deal with: a form the user can correct,
  a request body you will answer with a 400. Branching on a result is
  cheaper and clearer than a <code>try</code>/<code>catch</code> wrapped
  around one line. <b>Use <code>parse</code> when bad input means
  something is broken</b> and there is nothing sensible to do locally:
  configuration at startup, a response from your own backend that should
  never be malformed. The throw travels up to whatever error handling
  already exists, as <a href="/notes/error-handling-debugging">Error
  handling and debugging</a> described.
</p>

<h4>Unknown keys: strip, reject or keep</h4>
<p>
  <code>z.object</code> behaves like the builder: keys not in the schema
  are dropped from the output. Two siblings change that.
  <code>z.strictObject</code> reports an issue with code
  <code>unrecognized_keys</code> when extra keys appear, which suits
  configuration files where an extra key is almost certainly a typo.
  <code>z.looseObject</code> copies unknown keys through unchanged.
  Older code spells these as <code>.strict()</code> and
  <code>.passthrough()</code> on an object schema.
</p>
<p>
  Stripping is a security feature, but only if you use what the parse
  returned. The classic bug is <b>mass assignment</b>: validating the
  request body and then saving the original.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code><span class="c">// builds a new object from declared keys, as z.object does</span>
function parseProfileUpdate(input) {
  return { name: String(input.name), bio: String(input.bio) };
}

const body = { name: "Ana", bio: "hi", isAdmin: true };
const update = parseProfileUpdate(body);

const savedA = { ...body, updatedAt: 1 };
const savedB = { ...update, updatedAt: 1 };

console.log(Object.keys(savedA).length, Object.keys(savedB).length, "isAdmin" in savedB);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3 3 false</code></li>
    <li data-choice="b"><code>4 4 true</code></li>
    <li data-choice="c"><code>4 3 false</code></li>
    <li data-choice="d"><code>4 3 true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>savedA</code> spreads the raw body, so it carries
      <code>name</code>, <code>bio</code>, <code>isAdmin</code> and
      <code>updatedAt</code>: four keys, one of which a user should never
      be able to set. <code>savedB</code> spreads the parsed value, which
      only has the two declared keys, plus <code>updatedAt</code>. The
      parse did its job in both cases; only the second line used its
      result.
    </p>
  </div>
</div>

<h3>Coercion, refinements and transforms</h3>
<p>
  Type checks alone describe JSON well, but much boundary data is not
  JSON, and many rules are not about types. Zod adds three tools, and
  each has a sharp edge worth knowing before you need it.
</p>

<h4>Coercion: converting before checking</h4>
<p>
  Forms, query strings and environment variables deliver only strings.
  <code>z.coerce.number()</code> first converts the input with
  JavaScript's <code>Number(input)</code>, then runs the ordinary number
  check, which rejects <code>NaN</code>. Likewise
  <code>z.coerce.boolean()</code> uses <code>Boolean(input)</code>, and
  <code>z.coerce.date()</code> uses <code>new Date(input)</code>. That
  means coercion inherits every quirk of those built-in conversions, and
  you can see them without any library:
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const inputs = ["42", " 7 ", "", "abc", "false"];

console.log(inputs.map(Number).join(" "));
console.log(inputs.map(Boolean).join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>42 7 0 NaN NaN</code> then <code>true true false true true</code></li>
    <li data-choice="b"><code>42 7 NaN NaN NaN</code> then <code>true true false true false</code></li>
    <li data-choice="c"><code>42 NaN 0 NaN 0</code> then <code>true true false true false</code></li>
    <li data-choice="d"><code>42 7 0 NaN NaN</code> then <code>true true false true false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Number</code> trims whitespace, so <code>" 7 "</code> is 7,
      and it turns the empty string into <code>0</code>, not
      <code>NaN</code>. <code>Boolean</code> only asks whether a string
      is empty, so <code>"false"</code> is <code>true</code>. Through
      coercion, an empty form field becomes the valid number 0 and
      <code>DEBUG=false</code> turns debugging on.
    </p>
  </div>
</div>

<p>
  Zod behaves exactly as the predict block says:
  <code>z.coerce.number()</code> accepts <code>""</code> as 0, and
  <code>z.coerce.boolean()</code> turns <code>"false"</code> into
  <code>true</code>. Guard the first with a range check that 0 fails, or
  with <code>z.string().min(1)</code> before converting. For the second,
  use <code>z.stringbool()</code>, which accepts a fixed vocabulary
  (<code>"true"</code>, <code>"false"</code>, <code>"1"</code>,
  <code>"0"</code>, <code>"yes"</code>, <code>"no"</code>,
  <code>"on"</code>, <code>"off"</code> and similar, ignoring case) and
  rejects anything else.
</p>

<h4>Refinements: rules that are not types</h4>
<p>
  "The end date is after the start date" or "the two password fields
  match" cannot be said with a type. <code>.refine</code> attaches a
  predicate and a message; it adds an issue when the predicate returns
  <code>false</code>:
</p>
<pre><code>const Signup = z
  .object({ password: z.string().min(12), confirm: z.string() })
  .refine((v) =&gt; v.password === v.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

Signup.safeParse({ password: "correct horse battery", confirm: "x" }).error.issues;
<span class="c">// [{ code: "custom", path: ["confirm"], message: "Passwords do not match" }]</span></code></pre>
<p>
  The <code>path</code> option matters for forms: a refinement on the
  whole object would otherwise report at the root, and the message would
  not appear next to any field. Two more facts complete the picture. A
  refinement on an object runs <b>only after the object's fields
  pass</b>: if <code>password</code> were a number, the predicate would
  never see it, which is what lets you write <code>v.password</code>
  without defensive checks. And if a predicate is <code>async</code>,
  say a database lookup for "is this username taken?", you must call
  <code>parseAsync</code> or <code>safeParseAsync</code>; the
  synchronous methods throw an error saying they met a promise. When one
  rule needs to report several issues, <code>.superRefine</code> gives
  you a context object with an <code>addIssue</code> method instead of a
  single true or false.
</p>

<h4>Transforms: when the output is not the input</h4>
<p>
  A schema can also change the value it accepts.
  <code>.transform(fn)</code> runs <code>fn</code> on the checked value
  and makes its return value the output. Some common transforms are
  built in as methods, such as <code>.trim()</code> and
  <code>.toLowerCase()</code> on strings, and <code>.pipe(next)</code>
  feeds the output of one schema into another:
</p>
<pre><code>const Email = z.string().trim().toLowerCase().pipe(z.email());
Email.parse("  Ana@Example.COM ");      <span class="c">// "ana@example.com"</span>

const Tags = z.string().transform((s) =&gt; s.split(",").map((t) =&gt; t.trim()).filter(Boolean));
Tags.parse(" ts, zod ,, node ");        <span class="c">// ["ts", "zod", "node"]</span>

type TagsIn = z.input&lt;typeof Tags&gt;;     <span class="c">// string</span>
type TagsOut = z.output&lt;typeof Tags&gt;;   <span class="c">// string[]</span></code></pre>
<p>
  Once a schema transforms, it has two types: what it accepts and what
  it produces. <code>z.input</code> and <code>z.output</code> name them;
  <code>z.infer</code> is the output. Keep the distinction in mind when
  one schema is shared by a client and a server: the client sends the
  input type, the server's handler receives the output type. Coercion
  and defaults have the same effect, since they also make input and
  output differ.
</p>
<p>
  Use transforms with restraint. Normalising (trimming, lowercasing,
  turning an ISO string into a <code>Date</code>) belongs at the
  boundary, because every caller wants it. Business logic does not: a
  transform that charges a card charges it every time anything parses.
</p>

<h3>Validating API responses and form input</h3>
<p>
  The two syllabus cases are mirror images. A response is data your
  code <b>asked for</b>, from a server you mostly trust; a form is data
  a <b>person typed</b>, who is mostly trying to help. The schema code
  is the same; what changes is who gets the failure.
</p>
<h4>A response that does not match</h4>
<pre><code>async function fetchUser(id: number): Promise&lt;User&gt; {
  const response = await fetch("/api/users/" + id);
  if (!response.ok) throw new Error("GET /api/users/" + id + " failed: " + response.status);

  const result = User.safeParse(await response.json());
  if (!result.success) {
    throw new Error("GET /api/users/" + id + " returned an unexpected shape:\\n" + z.prettifyError(result.error));
  }
  return result.data;
}</code></pre>
<p>
  This is B8's honest fetch with the hand-written check replaced by a
  schema. The <code>any</code> from <code>response.json()</code> goes
  straight into <code>safeParse</code>, so it never reaches the rest of
  your code. A shape mismatch is not something the user can fix, so it
  throws, with a message for developers. The payoff is <b>where</b> the
  error appears: at the boundary, naming the endpoint and the field,
  rather than three components later as "cannot read properties of
  undefined". A version that takes the schema as a parameter needs <a
  href="/typescript/ts-generics">Generics</a>.
</p>
<h4>A form the user can fix</h4>
<pre><code>const SignupForm = z.object({
  email: z.email("Enter an email address like ana@example.com"),
  age: z.coerce.number().int().min(13, "You must be 13 or older"),
  terms: z.literal("on", "Accept the terms to continue"),
});

form.addEventListener("submit", (event) =&gt; {
  event.preventDefault();
  const result = SignupForm.safeParse(Object.fromEntries(new FormData(form)));
  if (!result.success) {
    showFieldErrors(z.flattenError(result.error).fieldErrors);
    return;
  }
  submitSignup(result.data);    <span class="c">// { email: string; age: number; terms: "on" }</span>
});

<span class="c">// z.flattenError for { email: "ana.example.com", age: "12" } and no terms:</span>
{
  formErrors: [],
  fieldErrors: {
    email: ["Enter an email address like ana@example.com"],
    age: ["You must be 13 or older"],
    terms: ["Accept the terms to continue"],
  },
}</code></pre>
<p>
  Every <code>FormData</code> entry is a string (or a file), so
  <code>age</code> needs coercion. An unchecked checkbox is not sent at
  all, so <code>terms</code> arrives as <code>undefined</code> and fails
  the literal check. The string passed as the last argument replaces
  Zod's default message.
</p>
<p>
  The same schema should run again on the server, and this is not
  optional. Client-side validation is a convenience for the user: it
  saves a round trip. Server-side validation is the security boundary,
  because anyone can send any request without your form. Put the schema
  in a module both sides import, and the two can never drift apart. (How
  far that sharing can go, up to types that flow from the server's
  routes to the client's calls, is the subject of <a
  href="/typescript/ts-fullstack-type-safety">End-to-end type
  safety</a>.)
</p>

<h3>Environment variables, checked at startup</h3>
<p>
  Environment variables are the boundary people forget, because they
  feel like part of the program. They are not. In Node,
  <code>process.env</code> holds strings: assigning a number to a key
  stores its string form, and a variable that was never set reads as
  <code>undefined</code>. A typo in a deployment file, a secret that was
  not copied to a new environment, <code>PORT=80a</code>: none of these
  is visible to the compiler.
</p>
<p>
  The usual failure is a <b>late</b> crash: code reads
  <code>process.env.PAYMENT_KEY</code> inside the payment handler, so
  the server starts, passes its health check, and fails on the first
  payment an hour later. The fix is to parse the whole environment once,
  at startup, and refuse to start if anything is wrong:
</p>
<pre><code><span class="c">// env.ts: the only file that reads process.env</span>
import { z } from "zod";

const Env = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url(),
  DEBUG: z.stringbool().default(false),
});

export const env = Env.parse(process.env);

<span class="c">// with NODE_ENV=prod, PORT=80a and no DATABASE_URL, the process stops at startup;</span>
<span class="c">// z.prettifyError on the same failure reads:</span>
✖ Invalid option: expected one of "development"|"test"|"production"
  → at NODE_ENV
✖ Invalid input: expected number, received NaN
  → at PORT
✖ Invalid input: expected string, received undefined
  → at DATABASE_URL</code></pre>
<p>
  Every problem is listed in one go, so a broken deployment is fixed in
  one edit. The rest of the program imports <code>env</code> and gets
  <code>env.PORT</code> as a <code>number</code> and
  <code>env.DEBUG</code> as a real <code>boolean</code>; a lint rule or
  review habit keeps <code>process.env</code> out of every other file.
  Stripping helps too: <code>env</code> holds only the four variables
  you declared.
</p>
<p>
  The same logic without a library shows what the schema is doing for
  you. The object passed in stands for <code>process.env</code>:
</p>
<div class="try">
  <pre><code>function loadConfig(env) {
  const errors = [];

  const mode = env.NODE_ENV ?? "development";
  if (!["development", "test", "production"].includes(mode)) {
    errors.push("NODE_ENV: expected development, test or production");
  }

  const rawPort = env.PORT ?? "3000";
  const port = Number(rawPort);
  if (rawPort.trim() === "" || !Number.isInteger(port) || port &lt; 1 || port &gt; 65535) {
    errors.push("PORT: expected a whole number from 1 to 65535");
  }

  const url = env.DATABASE_URL;
  if (url === undefined || url === "") {
    errors.push("DATABASE_URL: required");
  } else {
    try {
      new URL(url);
    } catch {
      errors.push("DATABASE_URL: not a valid URL (value hidden)");
    }
  }

  if (errors.length &gt; 0) throw new Error("Invalid environment:\\n  " + errors.join("\\n  "));
  return Object.freeze({ mode, port, databaseUrl: url });
}

<span class="c">// a broken deployment: every value is a string, as in process.env</span>
try {
  loadConfig({ NODE_ENV: "prod", PORT: "80a", DATABASE_URL: "postgres//admin:hunter2@db" });
} catch (err) {
  console.log(err.message);
}

const config = loadConfig({ PORT: "8080", DATABASE_URL: "postgres://app@db:5432/shop" });
console.log(config.mode, config.port, typeof config.port);</code></pre>
</div>
<p class="sub">
  Look at the URL message: it says the value is invalid without printing
  it. The bad value contained a password. Startup errors end up in
  deployment logs that many people can read, so a check on a secret
  reports which variable failed, never what it held.
</p>
<p>
  One caution for front-end code. Bundlers such as Vite and Next.js
  replace references to public environment variables with their values
  when they <b>build</b>, so the browser never sees an environment at
  all, just literals baked into the JavaScript. Checking them at run time
  in the browser checks a value fixed months ago. Run the check during
  the build instead, so a bad value fails the deploy rather than the
  page.
</p>

<h3>Shaping errors for users and for logs</h3>
<p>
  A failed parse produces one list of issues, but it has two very
  different audiences, and serving both from the same string is a
  common mistake.
</p>
<p>
  The <b>user</b> needs to know what to change, in their words, next to
  the field they typed in: no paths like <code>items.1.price</code>, no
  error codes. Zod's default messages are written for developers, which
  is why the form above passed its own. The <b>log</b> needs the
  opposite: the path, the code, which schema and which request, and
  never the raw values, because inputs contain passwords, tokens and
  personal data that have no business in a log store.
</p>
<div class="try">
  <pre><code><span class="c">// issues as Zod reports them: code, path, message, plus the input,</span>
<span class="c">// which Zod includes only when you ask it to</span>
const issues = [
  { code: "invalid_format", path: ["email"], message: "Enter an email address like ana@example.com", input: "ana.example.com" },
  { code: "too_small", path: ["password"], message: "Use at least 12 characters", input: "hunter2" },
  { code: "too_small", path: ["password"], message: "Include a number", input: "hunter2" },
  { code: "custom", path: [], message: "This invite link has expired", input: undefined },
];

function forUser(issues) {
  const form = [];
  const fields = {};
  for (const issue of issues) {
    if (issue.path.length === 0) {
      form.push(issue.message);
    } else {
      const key = issue.path.join(".");
      if (!(key in fields)) fields[key] = issue.message;   <span class="c">// first message per field</span>
    }
  }
  return { form, fields };
}

function forLog(issues, requestId) {
  return {
    requestId,
    schema: "SignupForm",
    problems: issues.map((i) =&gt; (i.path.join(".") || "(root)") + " " + i.code),   <span class="c">// no values</span>
  };
}

console.log(JSON.stringify(forUser(issues)));
console.log(JSON.stringify(forLog(issues, "req_81f2")));</code></pre>
</div>
<p class="sub">
  Two outputs from one list. Issues with an empty path belong to the
  whole form; the rest are keyed by field. Showing one message per field
  at a time is gentler than a stack of three.
</p>
<p>
  Zod ships the common shapes as functions: <code>z.flattenError</code>
  gives the <code>{ formErrors, fieldErrors }</code> object you saw
  above (fine for flat forms), <code>z.treeifyError</code> gives a nested
  object that mirrors the schema (better for nested forms), and
  <code>z.prettifyError</code> gives the multi-line string used in the
  environment example (good for developers and startup logs). Older code
  calls <code>error.flatten()</code> on the error itself.
</p>
<p>
  Finally, the kind of boundary decides what the failure <b>means</b>,
  and so how to respond:
</p>
<table>
  <tr><th>What failed to parse</th><th>Whose fault</th><th>Response</th></tr>
  <tr><td>A form or a request body</td><td>The sender's</td><td>A 400-class response (some APIs use 422) with field messages</td></tr>
  <tr><td>A response from another service</td><td>That service's, or your assumptions'</td><td>Log the details, show the user a generic error; to your own callers it is a server error</td></tr>
  <tr><td>Environment or config</td><td>The deployment's</td><td>Refuse to start, listing every problem</td></tr>
  <tr><td>Stored data from an old version</td><td>Nobody's: it is a migration you have not written</td><td>Migrate it, fall back to defaults, or discard it, but decide on purpose</td></tr>
</table>

<h3>Zod, Valibot, ArkType and Standard Schema</h3>
<p>
  Zod is not the only library with this design. Here is the same
  <code>User</code> in two well-known alternatives:
</p>
<pre><code><span class="c">// Valibot: every schema and check is a separate function</span>
import * as v from "valibot";

const User = v.object({
  id: v.pipe(v.number(), v.integer(), v.minValue(1)),
  name: v.pipe(v.string(), v.minLength(1)),
  email: v.optional(v.pipe(v.string(), v.email())),
});
type User = v.InferOutput&lt;typeof User&gt;;
const result = v.safeParse(User, input);        <span class="c">// { success, output, issues, ... }</span>

<span class="c">// ArkType: shapes are written in a TypeScript-like string syntax</span>
import { type } from "arktype";

const User = type({
  id: "number.integer &gt; 0",
  name: "string &gt; 0",
  "email?": "string.email",
});
type User = typeof User.infer;
const out = User(input);                         <span class="c">// the data, or an errors object</span>
if (out instanceof type.errors) console.log(out.summary);</code></pre>
<table>
  <tr><th></th><th>Zod</th><th>Valibot</th><th>ArkType</th></tr>
  <tr><td>How you write a schema</td><td>Method chains on schema objects</td><td>Plain functions composed with <code>pipe</code></td><td>Strings that read like TypeScript types</td></tr>
  <tr><td>Why that matters</td><td>Familiar, discoverable through autocomplete</td><td>A bundler can drop every check you never import, so small schemas stay small</td><td>Very compact; the strings are checked by the compiler as you type</td></tr>
  <tr><td>Failure result</td><td><code>{ success: false, error }</code> or a thrown <code>ZodError</code></td><td><code>{ success: false, issues }</code> or a thrown <code>ValiError</code></td><td>An <code>ArkErrors</code> value returned instead of the data</td></tr>
  <tr><td>Unknown keys by default</td><td>Stripped</td><td>Stripped</td><td>Kept (configurable)</td></tr>
</table>
<p>
  The last row is a real trap when switching libraries: code that relied
  on Zod stripping <code>isAdmin</code> will pass it through under
  ArkType's default. Speed and bundle size also differ; each project
  publishes benchmarks favouring its own design, so measure with your
  own schemas if it matters.
</p>
<p>
  Because so many libraries solve the same problem, tools that accept a
  schema (form libraries, API frameworks, tools that ask a model for
  structured output) faced a choice: support one library, or write an
  adapter for each. <b>Standard Schema</b> is the answer the library
  authors agreed on: a small shared interface that each library's
  schemas implement, under a property named <code>~standard</code>.
  Zod, Valibot and ArkType all provide it.
</p>
<pre><code>const result = await User["~standard"].validate(input);

if (result.issues) {
  <span class="c">// a list of { message, path? }, the same shape whichever library made User</span>
} else {
  result.value;   <span class="c">// the parsed output</span>
}</code></pre>
<p>
  <code>validate</code> may return a promise, for schemas with async
  checks, so callers <code>await</code> it. The spec also publishes a
  TypeScript type, <code>StandardSchemaV1</code>, in the
  <code>@standard-schema/spec</code> package, so a tool can accept "any
  standard schema" and infer the output type from it. For you, the
  consequence is that the choice between Zod, Valibot and ArkType
  becomes a question of taste and size rather than lock-in.
</p>

<h3>The cost of validating everywhere</h3>
<p>
  If validation is good at the edge, why not validate everywhere, in
  every function, to be safe? Because it costs something each time and,
  inside the ring, buys nothing.
</p>
<p>
  The cost model follows from the dry run. A parse visits every value
  the schema describes, so its time grows linearly with the data: an
  array of 10,000 orders with 8 fields means about 80,000 checks, plus a
  new object for every object and array it copies. Once is cheap for
  most payloads. Repeated in every layer, it becomes the hot spot in a
  profile and adds nothing, because nothing outside your code has
  touched the value since the first parse.
</p>
<p>
  The rule that falls out is the figure's rule: <b>parse at the edge,
  then trust the types</b>. Concretely:
</p>
<ul>
  <li>Parse a request body once, in the handler or the middleware, and pass the typed result inward. Services and helpers take <code>User</code>, not <code>unknown</code>.</li>
  <li>Never parse a value your own code just built. The compiler already checked it.</li>
  <li>Do not re-parse in the client what the server parsed and sent, beyond the one parse at the client's own edge.</li>
  <li>Keep schemas for the edges. Inner types can be plain types or <code>z.infer</code> results, which cost nothing at run time.</li>
</ul>
<p>
  Some places are grey. <b>Database reads</b>: if only your code writes
  the rows, the column types do most of the work; a JSON column, or a
  table other systems write, is a boundary.
  <b>Outgoing responses</b>: parsing what you send is not about trust,
  it is about leaks; running the response through a stripping schema
  guarantees a new <code>passwordHash</code> column cannot ride out to
  clients. <b>Very large payloads</b>: if a profile shows parsing
  dominates, validate the fields you actually use, or move the work off
  the main thread, but measure first.
</p>
<p>
  There is a deeper version of this idea. A value that has been parsed
  is different from one that has not, even when the types look
  identical: a parsed email has been checked, an unchecked
  <code>string</code> has not. Some codebases make that difference
  visible in the types with <b>branded types</b>, so a function can
  demand "an email that passed the schema" rather than any string. Zod
  supports this with <code>.brand()</code>; the idea behind it belongs
  to <a href="/typescript/ts-structural-vs-nominal">Structural vs
  nominal typing</a>.
</p>

<h3>Interview questions</h3>
<p>
  These questions test whether you know where TypeScript's guarantees
  stop. Each answer takes under a minute to say.
</p>

<h4>1. We already use TypeScript. Why would we need Zod?</h4>
<p>
  <b>Model answer.</b> "TypeScript checks code, not data. Types are
  erased when the code compiles, so at run time nothing checks that a
  request body or an API response matches the type I gave it; an
  <code>as</code> or an annotation on <code>response.json()</code> is a
  claim, not a check. Zod gives me a schema that exists at run time, and
  derives the static type from it with <code>z.infer</code>, so the check
  and the type cannot drift apart. I use it at the trust boundaries:
  requests, responses, environment, storage, forms."
</p>
<p>
  <b>Follow-up: the backend team promises the shape. Isn't a type
  assertion enough?</b> "The promise is real but not enforced. The two
  sides deploy separately, old clients keep running against new APIs,
  and a field that was always a string becomes nullable one day. Parsing
  costs microseconds for a normal payload, and when the promise breaks,
  the error appears at the fetch, naming the field, instead of as an
  undefined property three components later."
</p>

<h4>2. When do you use parse and when safeParse?</h4>
<p>
  <b>Model answer.</b> "<code>safeParse</code> when failure is expected
  and handled right there: form input, request bodies I answer with a
  400. It returns a union on <code>success</code>, so the compiler makes
  me handle both branches. <code>parse</code> when failure means
  something is broken and there is nothing local to do, like config at
  startup or my own backend's response: it throws a
  <code>ZodError</code> and existing error handling takes over."
</p>
<p>
  <b>Follow-up: what changes if a refinement is async?</b> "The schema
  can only be run with <code>parseAsync</code> or
  <code>safeParseAsync</code>; the synchronous methods throw when they
  meet a promise. That usually means a database check, like 'is this
  username taken?', and I ask whether it belongs in the schema at all or
  in the service that handles the request, since the schema may be
  shared with the client."
</p>

<h4>3. How do you handle environment variables in a Node service?</h4>
<p>
  <b>Model answer.</b> "One module reads <code>process.env</code>, parses
  it with a schema at startup, and exports a typed, frozen config. Every
  value is a string or missing, so numbers and booleans are coerced and
  required values have no default. If parsing fails, the process exits
  and lists every problem, so a bad deploy fails immediately instead of
  on the first request that touches the missing value. Error messages
  name the variable but never print secret values."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Writing <code>DEBUG: z.coerce.boolean()</code>. Coercion calls
  <code>Boolean("false")</code>, which is <code>true</code>, because any
  non-empty string is truthy. Every environment with
  <code>DEBUG=false</code> runs in debug mode. Use
  <code>z.stringbool()</code>, or <code>z.enum(["true", "false"])</code>
  followed by a transform, and say why.
</div>
<p>
  <b>Follow-up: what about environment variables in a front-end
  app?</b> "Bundlers inline public variables as literals at build time,
  so there is nothing to read at run time and anything in the bundle is
  public. I validate them in the build step, so a bad value fails the
  deploy, and I keep secrets out of the client entirely."
</p>

<h4>4. Should every function validate its arguments at run time?</h4>
<p>
  <b>Model answer.</b> "No. Validation costs time proportional to the
  data and allocates new objects, and inside the boundary the compiler
  has already proven the types. I parse once at each edge and pass typed
  values inward. The exceptions are places that really are boundaries
  even though they look internal: JSON columns, caches, messages between
  services, anything an older version of the code wrote."
</p>
<p>
  <b>Follow-up: is client-side validation enough if we share the schema
  with the server?</b> "Sharing the schema keeps the rules identical, but
  the server must still run it. Client validation is a user experience
  feature; anyone can send a request without the form. The server parse
  is the security boundary, and its result, not the raw body, is what
  gets saved, which also blocks mass assignment."
</p>

<p><b>How to recognise a validation question in the wild:</b></p>
<ul>
  <li><code>await response.json() as Something</code>, or <code>const x: Something = JSON.parse(...)</code>: a claim where a check should be.</li>
  <li><code>process.env.X</code> read deep inside a handler, or <code>Number(process.env.PORT)</code> with no check for <code>NaN</code>.</li>
  <li>A bug report where a number is concatenated as a string, or <code>"false"</code> behaves as true.</li>
  <li>A database write that spreads <code>req.body</code>, or a "role" field users should not control.</li>
  <li>Validation code repeated in several layers for the same value, or a type and a validator that disagree.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Types are erased, so
  they only describe data my code produced. Anything that crosses a trust
  boundary (requests, responses, env, storage, forms) arrives as
  <code>unknown</code>, and I parse it once with a schema that gives me
  both the runtime check and the type. Inside the boundary I trust the
  types; users get field messages, logs get paths and codes, never
  values."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain type erasure with an example of an <code>as</code> that compiles and leads to a wrong result at run time.</li>
    <li>List five trust boundaries in a web app, including one that looks internal but is not.</li>
    <li>Build a tiny schema with <code>run(value, path)</code> and explain how nested paths are produced.</li>
    <li>Write a Zod schema, derive its type with <code>z.infer</code>, and say when you would call <code>parse</code> and when <code>safeParse</code>.</li>
    <li>Say what <code>z.object</code> does with unknown keys, and why saving the raw body defeats it.</li>
    <li>Explain why <code>z.coerce.number()</code> accepts an empty string and <code>z.coerce.boolean()</code> accepts <code>"false"</code> as true.</li>
    <li>Use <code>.refine</code> with a <code>path</code> for a cross-field rule, and say when it runs.</li>
    <li>Explain <code>z.input</code> versus <code>z.output</code> for a schema with a transform.</li>
    <li>Validate environment variables at startup, without leaking secret values in the error.</li>
    <li>Shape one list of issues into a user-facing field map and a log entry.</li>
    <li>Compare Zod, Valibot and ArkType, and say what Standard Schema gives a tool author.</li>
    <li>Argue for parsing at the edge rather than in every function, and name two grey areas.</li>
  </ul>
</div>`,
};
