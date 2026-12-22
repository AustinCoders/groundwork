import type { Chapter } from "../types";

export const tsFullstackTypeSafety: Chapter = {
  id: "ts-fullstack-type-safety",
  num: "A10",
  title: "End-to-end type safety",
  short: "End-to-end type safety",
  levels: ["advanced"],
  prerequisites: [
    "ts-runtime-validation",
    "ts-async-typing",
    "ts-modules-declarations",
    "ts-structural-vs-nominal",
    "ts-monorepo-setups",
  ],
  practice: ["ex-tsfull-rpc-router", "ex-tsfull-codec", "ex-tsfull-compat", "ex-tsfull-search-params"],
  ready: true,
  subtitle:
    "One app, four boundaries where the types stop: how each one is closed, from the database row to the field error on screen.",
  body: `<h3>Where the types stop</h3>
<p>
  A full-stack TypeScript app looks like one program. The React
  component, the API handler and the code that talks to the database
  are all <code>.ts</code> files, often in one repository, and the
  editor can jump from any of them to any other. It is tempting to
  believe the compiler checks the whole path. It does not. The compiler
  checks one program at a time, and a running app is at least three:
  the browser's, the server's and the database's. Between them, values
  leave as bytes and come back as bytes, and every hop has a spot where
  the static type is simply made up.
</p>
<pre><code>const res = await fetch("/api/users/u1");
const user = await res.json();                    <span class="c">// any</span>

const { rows } = await pool.query("select * from users where id = $1", [id]);
const row = rows[0];                              <span class="c">// any</span>

const page = new URLSearchParams(location.search).get("page");   <span class="c">// string | null</span>
const email = new FormData(form).get("email");    <span class="c">// FormDataEntryValue | null</span>
const port = process.env.PORT;                    <span class="c">// string | undefined</span></code></pre>
<p>
  Those five lines are the whole problem. Two of them return
  <code>any</code>, which the compiler lets you assign to anything, so
  the first annotation you write there is a guess nobody checks. The
  other three are honest but poor: everything that comes in through a
  URL, a form or the environment is a string or nothing, whatever you
  meant it to be. <a href="/typescript/ts-runtime-validation">Runtime
  validation</a> (I3) gave you the tool for one boundary: a schema that
  checks a value and hands back a typed one. This chapter applies it,
  and two other tools, to every boundary of a real app, and adds what a
  single program never has to think about: two halves that are deployed
  at different times.
</p>
<figure>
  <svg viewBox="0 0 680 470" class="dg" role="img" aria-label="The path of a value through a full-stack app: UI, form fields, client code, HTTP, server handler, database driver and database. The form, HTTP and driver hops and the environment are gaps where types are lost, each with the tool that restores them.">
    <g class="rough">
      <rect class="boxg" x="20" y="20" width="300" height="46" rx="8" />
      <rect class="boxr" x="20" y="86" width="300" height="46" rx="8" />
      <rect class="boxg" x="20" y="152" width="300" height="46" rx="8" />
      <rect class="boxr" x="20" y="218" width="300" height="46" rx="8" />
      <rect class="boxg" x="20" y="284" width="300" height="46" rx="8" />
      <rect class="boxr" x="20" y="350" width="300" height="46" rx="8" />
      <rect class="boxy" x="20" y="416" width="300" height="46" rx="8" />
      <rect class="box" x="400" y="86" width="260" height="46" rx="8" />
      <rect class="box" x="400" y="218" width="260" height="46" rx="8" />
      <rect class="boxr" x="400" y="284" width="260" height="46" rx="8" />
      <rect class="box" x="400" y="350" width="260" height="46" rx="8" />
    </g>
    <line class="ln" x1="170" y1="66" x2="170" y2="83" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="132" x2="170" y2="149" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="198" x2="170" y2="215" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="264" x2="170" y2="281" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="330" x2="170" y2="347" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="396" x2="170" y2="413" marker-end="url(#arrow)" />
    <line class="lng dash" x1="320" y1="109" x2="397" y2="109" />
    <line class="lng dash" x1="320" y1="241" x2="397" y2="241" />
    <line class="lng dash" x1="320" y1="373" x2="397" y2="373" />
    <line class="lnr" x1="400" y1="307" x2="324" y2="307" marker-end="url(#arrow)" />
    <text class="lbl" x="170" y="40" text-anchor="middle" style="font-size:15px">UI component</text>
    <text class="sm" x="170" y="58" text-anchor="middle">typed props and state</text>
    <text class="lbl" x="170" y="106" text-anchor="middle" style="font-size:15px">Form fields</text>
    <text class="sm" x="170" y="124" text-anchor="middle">every value a string, or missing</text>
    <text class="lbl" x="170" y="172" text-anchor="middle" style="font-size:15px">Client code</text>
    <text class="sm" x="170" y="190" text-anchor="middle">one TypeScript program</text>
    <text class="lbl" x="170" y="238" text-anchor="middle" style="font-size:15px">HTTP</text>
    <text class="sm" x="170" y="256" text-anchor="middle">JSON text, both ways; json() is any</text>
    <text class="lbl" x="170" y="304" text-anchor="middle" style="font-size:15px">Server handler</text>
    <text class="sm" x="170" y="322" text-anchor="middle">another TypeScript program</text>
    <text class="lbl" x="170" y="370" text-anchor="middle" style="font-size:15px">Database driver</text>
    <text class="sm" x="170" y="388" text-anchor="middle">rows come back as any</text>
    <text class="lbl" x="170" y="436" text-anchor="middle" style="font-size:15px">Database</text>
    <text class="sm" x="170" y="454" text-anchor="middle">its own schema, outside TypeScript</text>
    <text class="lbl" x="530" y="106" text-anchor="middle" style="font-size:14px">shared schema, parsed</text>
    <text class="sm" x="530" y="124" text-anchor="middle">on the client, then again on the server</text>
    <text class="lbl" x="530" y="238" text-anchor="middle" style="font-size:14px">parse in, encode out</text>
    <text class="sm" x="530" y="256" text-anchor="middle">or a contract both sides are generated from</text>
    <text class="lbl" x="530" y="304" text-anchor="middle" style="font-size:14px">Environment</text>
    <text class="sm" x="530" y="322" text-anchor="middle">strings; parse once at startup (I3)</text>
    <text class="lbl" x="530" y="370" text-anchor="middle" style="font-size:14px">table types</text>
    <text class="sm" x="530" y="388" text-anchor="middle">generated from the schema, or the reverse</text>
  </svg>
  <figcaption>Green boxes are code the compiler checks. Red boxes are hops where a value travels as text or rows and its static type is invented. Each gap has a different fix, written on the right.</figcaption>
</figure>
<p>
  Read the figure as a checklist. "End-to-end type safety" does not mean
  the compiler sees through the gaps. It means every gap has a fix, and
  you know which of two kinds it is. A <b>check</b> runs at run time and
  rejects a value that does not match: a schema parse. A <b>promise</b>
  is a type both sides were compiled against, generated or shared, that
  nothing verifies when the code runs. Promises are cheap and good
  enough where you control both ends; checks are needed where you do
  not. Most bugs in this area come from treating a promise as a check.
</p>

<h3>Sharing types versus sharing schemas</h3>
<p>
  The first idea everyone has is to put the types in a package both
  sides import, as in <a href="/typescript/ts-monorepo-setups">Monorepo
  setups</a> (A7):
</p>
<pre><code><span class="c">// packages/shared/src/user.ts</span>
export type User = { id: string; email: string; createdAt: Date };

<span class="c">// apps/web/src/profile.ts</span>
import type { User } from "@acme/shared";

const user: User = await res.json();     <span class="c">// compiles: any goes into anything</span>
user.createdAt.getTime();                <span class="c">// TypeError at run time: getTime is not a function</span></code></pre>
<p>
  This is a promise, and here it is a false one. The server did put a
  <code>Date</code> in the object, but <code>JSON.stringify</code> turned
  it into a string on the way out, and nothing turns it back. The shared
  type described the server's memory, not the bytes on the wire. A
  shared type is still worth having: it costs nothing at run time, it
  makes a renamed field a compile error on both sides, and inside one
  deployable it is all you need. But at the HTTP gap it only moves the
  guess into a package.
</p>
<p>
  The stronger version shares a <b>schema</b>, a value, and derives the
  type from it with <code>z.infer</code>. Now each side can run the
  check: the server parses request bodies, the client parses responses
  if it does not fully trust them, and the form parses before it sends.
  The costs are real and worth naming: the schema library ships in the
  client bundle, every parse takes time proportional to the size of the
  value, and the shared package must not import anything server-only.
  The usual split is to share schemas for everything that crosses HTTP
  and plain types for everything that does not.
</p>
<p>
  Branded ids from <a href="/typescript/ts-structural-vs-nominal">Structural
  vs nominal typing</a> (A5) fit here too: a schema can brand an id as
  it parses (Zod has <code>.brand()</code>), so an id that came over the
  wire is a <code>UserId</code> only after the parse said so. The brand
  itself never travels; on the wire it is a plain string again.
</p>

<h3>Date, bigint and the values JSON changes</h3>
<p>
  The <code>createdAt</code> bug is not a one-off. JSON has six kinds of
  value: object, array, string, number, boolean and null. Everything
  else in JavaScript has to become one of those, and
  <code>JSON.stringify</code> decides how. It calls a value's
  <code>toJSON</code> method if it has one, which is how a
  <code>Date</code> becomes an ISO string. It drops
  <code>undefined</code> and functions from objects, writes
  <code>NaN</code> as <code>null</code>, writes a <code>Map</code> as
  <code>{}</code>, and throws on a <code>bigint</code>. On the way back,
  <code>JSON.parse</code> knows nothing about what a string used to be.
</p>
<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const order = { id: 7, placedAt: new Date("2026-03-01T10:00:00Z") };
const back = JSON.parse(JSON.stringify(order));

console.log(typeof back.placedAt, back.placedAt instanceof Date);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>object true</code></li>
    <li data-choice="b"><code>object false</code></li>
    <li data-choice="c"><code>string false</code></li>
    <li data-choice="d"><code>undefined false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Date.prototype.toJSON</code> turned the date into
      <code>"2026-03-01T10:00:00.000Z"</code>, and <code>JSON.parse</code>
      gives back a string, because a string is all the text says. A shared
      type that still claims <code>Date</code> is now wrong, and the
      compiler cannot know.
    </p>
  </div>
</div>
<p>
  <code>bigint</code> fails in two ways. Serializing one throws a
  <code>TypeError</code>, so an id column read as <code>bigint</code>
  crashes the response. Sending it as a plain JSON number instead loses
  digits silently, because the client parses every number into a
  64-bit float, which is exact only up to
  <code>Number.MAX_SAFE_INTEGER</code>, 2<sup>53</sup> &minus; 1.
</p>
<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const fromServer = '{"orderId": 9007199254740993}';
console.log(JSON.parse(fromServer).orderId);

try {
  JSON.stringify({ totalCents: 900n });
} catch (err) {
  console.log(err.name);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>9007199254740993</code> then <code>TypeError</code></li>
    <li data-choice="b"><code>9007199254740992</code> then <code>TypeError</code></li>
    <li data-choice="c"><code>9007199254740992</code> then nothing: it prints {"totalCents":"900"}</li>
    <li data-choice="d"><code>9007199254740993n</code> then <code>TypeError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      2<sup>53</sup> + 1 has no exact float, so <code>JSON.parse</code>
      rounds it to the nearest one, 2<sup>53</sup>: a different order
      id, with no error. And <code>JSON.stringify</code> refuses
      <code>bigint</code> outright with a <code>TypeError</code> rather
      than guess a format. The usual fix for both is to send big integers
      as decimal strings.
    </p>
  </div>
</div>
<p>
  You can make the compiler aware of the rule. The type below is the
  rule <code>JSON.stringify</code> follows, written with the conditional
  and mapped types of <a href="/typescript/ts-mapped-conditional">Mapped
  and conditional types</a> (I6): anything with a <code>toJSON</code>
  becomes what that returns, <code>bigint</code> becomes
  <code>never</code> because it throws, and arrays and objects are
  walked.
</p>
<pre><code>type Wire&lt;T&gt; =
  T extends { toJSON(): infer R } ? Wire&lt;R&gt; :
  T extends bigint ? never :
  T extends (infer U)[] ? Wire&lt;U&gt;[] :
  T extends object ? { [K in keyof T]: Wire&lt;T[K]&gt; } :
  T;

type Order = { id: string; placedAt: Date; total: bigint; lines: { sku: string; at: Date }[] };
const sent: Wire&lt;Order&gt; = { id: "o1", placedAt: new Date(), total: 1n, lines: [] };

error TS2322: Type 'Date' is not assignable to type 'string'.
error TS2322: Type 'bigint' is not assignable to type 'never'.</code></pre>
<p>
  <code>Wire&lt;Order&gt;</code> is <code>{ id: string; placedAt: string;
  total: never; lines: { sku: string; at: string }[] }</code>: an honest
  description of what the client receives. tRPC applies a similar
  rule to its inferred output types, which is why a date returned by a
  procedure is typed as a string unless you add a transformer. That is the first fix: admit
  the wire type. The second fix restores the rich type, and the clean
  way to do it is a <b>codec</b>, a schema that knows both directions.
  Zod 4 has one:
</p>
<pre><code>const isoDate = z.codec(z.iso.datetime(), z.date(), {
  decode: (text) =&gt; new Date(text),
  encode: (date) =&gt; date.toISOString(),
});
const bigintString = z.codec(z.string().regex(/^-?\\d+$/), z.bigint(), {
  decode: (text) =&gt; BigInt(text),
  encode: (n) =&gt; n.toString(),
});

export const OrderDto = z.object({ id: z.string(), placedAt: isoDate, totalCents: bigintString });
type OrderWire = z.input&lt;typeof OrderDto&gt;;    <span class="c">// { id: string; placedAt: string; totalCents: string }</span>
type Order = z.output&lt;typeof OrderDto&gt;;       <span class="c">// { id: string; placedAt: Date; totalCents: bigint }</span>

<span class="c">// server: JSON.stringify(z.encode(OrderDto, order))</span>
<span class="c">//   gives {"id":"o1","placedAt":"2026-03-01T10:00:00.000Z","totalCents":"900"}</span>
<span class="c">// client: const order = z.decode(OrderDto, await res.json());   // throws ZodError if the text is wrong</span></code></pre>
<p>
  One schema now names both types: the input side is the wire format,
  the output side is the in-memory form, and <code>decode</code> both
  checks and converts. The alternative is a serializer that writes the
  type information into the payload, such as superjson, which sends
  <code>{"json": ..., "meta": ...}</code> and rebuilds
  <code>Date</code>, <code>bigint</code>, <code>Map</code> and
  <code>Set</code> on the other side. That needs no schema per field,
  but both ends must run the same library, so it suits a TypeScript
  client talking to its own server and nothing else.
</p>
<p>
  Money deserves one sentence of its own: never send it as a float.
  Send integer minor units (cents) as a number while they stay below
  2<sup>53</sup>, or as a decimal string, and parse it into whatever
  the client does arithmetic with.
</p>

<h3>Code-first: the client infers from the server</h3>
<p>
  If the server is TypeScript and the client is TypeScript, there is a
  shortcut that needs no shared type file at all: let the client read
  the server's types directly. The server's router is an ordinary
  object; <code>typeof router</code> describes every procedure's input
  and output; and a type-only import
  (<a href="/typescript/ts-modules-declarations">Modules and
  declarations</a>, I7) carries that description to the client and is
  erased before bundling, so no server code ships to the browser. This
  is the idea behind tRPC. Here is the whole mechanism in about thirty
  lines, with the network replaced by a function that passes text:
</p>
<div class="try" data-lang="ts">
  <pre><code>type Procedure&lt;I, O&gt; = { parse(raw: unknown): I; run(input: I): O };
function procedure&lt;I, O&gt;(parse: (raw: unknown) =&gt; I, run: (input: I) =&gt; O): Procedure&lt;I, O&gt; {
  return { parse, run };
}

<span class="c">// ---------- server.ts ----------</span>
const users = new Map([
  ["u1", { id: "u1", email: "ana@example.com", joined: new Date("2026-01-15T09:00:00Z") }],
]);

const router = {
  userById: procedure(
    (raw) =&gt; {
      const id = (raw as { id?: unknown } | null)?.id;
      if (typeof id !== "string") throw new Error("id must be a string");
      return { id };
    },
    (input) =&gt; users.get(input.id) ?? null,
  ),
};
type AppRouter = typeof router;

function handle(name: string, body: string): string {
  const proc = (router as Record&lt;string, Procedure&lt;unknown, unknown&gt;&gt;)[name];
  return JSON.stringify(proc.run(proc.parse(JSON.parse(body))));
}

<span class="c">// ---------- client.ts (would say: import type { AppRouter } from "../server") ----------</span>
type Client&lt;R&gt; = {
  [K in keyof R]: R[K] extends Procedure&lt;infer I, infer O&gt; ? (input: I) =&gt; Promise&lt;O&gt; : never;
};

function createClient&lt;R&gt;(send: (name: string, body: string) =&gt; Promise&lt;string&gt;): Client&lt;R&gt; {
  return new Proxy({} as Client&lt;R&gt;, {
    get: (_target, name) =&gt; async (input: unknown) =&gt;
      JSON.parse(await send(String(name), JSON.stringify(input))),
  });
}

const api = createClient&lt;AppRouter&gt;(async (name, body) =&gt; handle(name, body));

const user = await api.userById({ id: "u1" });
console.log(user?.email);
console.log("joined is a", typeof user?.joined, "but the type says Date");

try {
  await api.userById(JSON.parse('{"userId":"u1"}'));
} catch (err) {
  console.log("server refused:", (err as Error).message);
}</code></pre>
</div>
<p class="sub">
  The client never names a type by hand. <code>Client&lt;AppRouter&gt;</code>
  maps each procedure to an async function whose parameter is the
  procedure's input and whose result is its output, so a typo is caught
  where it is written:
</p>
<pre><code>await api.userById({ userId: "u1" });
error TS2353: Object literal may only specify known properties, and 'userId' does not exist in type '{ id: string; }'.

await api.userByID({ id: "u1" });
error TS2551: Property 'userByID' does not exist on type 'Client&lt;{ userById: ... }&gt;'. Did you mean 'userById'?</code></pre>
<p>
  Look at the three things the toy gets right and the one it gets
  wrong. Right: the server still parses its input, because the
  <code>JSON.parse</code> call in the last lines stands for any client
  that does not use your types (it was refused); the proxy is the one
  place where the client asserts a type it has not checked, and it is
  written once; and the router is the single source of truth, so
  renaming a procedure breaks every caller at compile time. Wrong: the
  output type is <code>Promise&lt;O&gt;</code>, and the run shows that
  <code>joined</code> arrived as a string. Changing it to
  <code>Promise&lt;Wire&lt;O&gt;&gt;</code> makes the type honest; a
  codec or a transformer on both ends makes the value rich again.
</p>
<p>
  The real tRPC has the same shape, with Zod (or any Standard Schema
  library) as the parser:
</p>
<pre><code><span class="c">// server/router.ts</span>
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";

const t = initTRPC.create();
export const appRouter = t.router({
  userById: t.procedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) =&gt; {
      const user = await findUser(input.id);
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "No such user" });
      return user;
    }),
});
export type AppRouter = typeof appRouter;

<span class="c">// web/api.ts</span>
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import type { AppRouter } from "../server/router";

const api = createTRPCClient&lt;AppRouter&gt;({ links: [httpBatchLink({ url: "/trpc" })] });
const user = await api.userById.query({ id: "u1" });</code></pre>
<p>
  Without a transformer, tRPC's inferred output already types a
  <code>Date</code> field as <code>string</code>, the same correction as
  <code>Wire</code>. Passing <code>transformer: superjson</code> to
  <code>initTRPC.create</code> and to the link makes it a
  <code>Date</code> on both sides.
</p>
<p>
  React's <b>server functions</b>, the <code>"use server"</code>
  functions that Next.js calls server actions, take the idea one step
  further: the client imports the server function itself, and the
  framework turns each call into a request. The types flow through an
  ordinary import. The danger is the same as with every code-first
  setup: the function's parameter types describe your own client, but
  the endpoint behind them is public, and anyone can call it with
  anything. Parse the arguments inside the function as you would parse
  a request body, and check who is calling.
</p>
<p>
  Code-first's limits come from its strength. Inference needs the
  client to compile against the server's source, so both must be
  TypeScript and usually live in one repository. A mobile app in Swift,
  a partner's Python script or a public API gets nothing from
  <code>typeof router</code>.
</p>

<h3>Contract-first: write the contract, generate both sides</h3>
<p>
  The other direction starts from a document that is neither side's
  code. For REST that document is an <b>OpenAPI</b> description, a YAML
  or JSON file listing every path, its parameters, its request body and
  each response's schema. For GraphQL it is the schema written in the
  GraphQL language. Tools turn the document into TypeScript, and the
  client code calls through types that came from the contract:
</p>
<pre><code><span class="c">// npx openapi-typescript ./openapi.yaml -o ./src/api-schema.d.ts</span>
<span class="c">// generates interfaces named paths and components, e.g.</span>
<span class="c">//   components["schemas"]["User"] = { id: string; email: string; createdAt: string }</span>

import createClient from "openapi-fetch";
import type { paths } from "./api-schema";

const api = createClient&lt;paths&gt;({ baseUrl: "https://shop.example" });

const { data, error } = await api.GET("/users/{id}", { params: { path: { id: "u1" } } });
if (error) {
  console.log(error.code);       <span class="c">// typed from the 404 response's schema</span>
} else {
  console.log(data.email);       <span class="c">// typed from the 200 response's schema</span>
}

await api.GET("/user/{id}", { params: { path: { id: "u1" } } });
error TS2345: Argument of type '"/user/{id}"' is not assignable to parameter of type '"/users/{id}"'.</code></pre>
<p>
  Notice <code>createdAt: string</code>. A contract describes the wire,
  so a contract-first type is already the honest wire type; the
  <code>format: date-time</code> on that field survives only as a
  comment. For GraphQL the equivalent is GraphQL Code Generator: it
  reads the server's schema and the queries the client writes, and
  emits a result type and a variables type for each operation, so a
  component that selects three fields gets a type with exactly those
  three.
</p>
<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Contract-first: one contract file generates both server and client types. Code-first: the server router's type is imported by the client, which infers its calls from it.">
    <g class="rough">
      <rect class="boxy" x="40" y="50" width="260" height="46" rx="8" />
      <rect class="boxg" x="20" y="150" width="140" height="46" rx="8" />
      <rect class="boxg" x="180" y="150" width="140" height="46" rx="8" />
      <rect class="box" x="20" y="236" width="140" height="46" rx="8" />
      <rect class="box" x="180" y="236" width="140" height="46" rx="8" />
      <rect class="boxg" x="380" y="50" width="260" height="46" rx="8" />
      <rect class="boxy" x="380" y="150" width="260" height="46" rx="8" />
      <rect class="box" x="380" y="236" width="260" height="46" rx="8" />
    </g>
    <line class="ln" x1="130" y1="96" x2="90" y2="147" marker-end="url(#arrow)" />
    <line class="ln" x1="210" y1="96" x2="250" y2="147" marker-end="url(#arrow)" />
    <line class="ln" x1="90" y1="196" x2="90" y2="233" marker-end="url(#arrow)" />
    <line class="ln" x1="250" y1="196" x2="250" y2="233" marker-end="url(#arrow)" />
    <line class="ln" x1="510" y1="96" x2="510" y2="147" marker-end="url(#arrow)" />
    <line class="ln" x1="510" y1="196" x2="510" y2="233" marker-end="url(#arrow)" />
    <text class="lbl" x="170" y="30" text-anchor="middle" style="font-size:15px">Contract-first</text>
    <text class="lbl" x="510" y="30" text-anchor="middle" style="font-size:15px">Code-first</text>
    <text class="lbl" x="170" y="78" text-anchor="middle" style="font-size:14px">openapi.yaml or schema.graphql</text>
    <text class="lbl" x="90" y="170" text-anchor="middle" style="font-size:14px">server types</text>
    <text class="sm" x="90" y="187" text-anchor="middle">generated</text>
    <text class="lbl" x="250" y="170" text-anchor="middle" style="font-size:14px">client types</text>
    <text class="sm" x="250" y="187" text-anchor="middle">generated</text>
    <text class="lbl" x="90" y="264" text-anchor="middle" style="font-size:14px">any language</text>
    <text class="lbl" x="250" y="264" text-anchor="middle" style="font-size:14px">any language</text>
    <text class="lbl" x="510" y="70" text-anchor="middle" style="font-size:14px">server router</text>
    <text class="sm" x="510" y="87" text-anchor="middle">TypeScript code with input schemas</text>
    <text class="lbl" x="510" y="170" text-anchor="middle" style="font-size:14px">typeof router</text>
    <text class="sm" x="510" y="187" text-anchor="middle">import type: erased before bundling</text>
    <text class="lbl" x="510" y="264" text-anchor="middle" style="font-size:14px">TypeScript client: inferred calls</text>
    <text class="sm" x="122" y="128" text-anchor="end">generator</text>
    <text class="sm" x="220" y="128">generator</text>
  </svg>
  <figcaption>Contract-first puts the source of truth in a file neither side owns, so any language can use it. Code-first makes the server's code the source of truth, which only a TypeScript client compiled against it can read.</figcaption>
</figure>
<p>
  The weak point of contract-first is the gap between the contract and
  the server that claims to implement it. Generated client types are a
  promise that the server keeps the contract, and a hand-written server
  can drift. The fixes: generate the server's request types and
  validators from the same document; or reverse the arrow and generate
  the OpenAPI document from the server's schemas, so the server's code
  stays the truth and other languages still get a contract; and in
  either case run a contract test in CI that calls the real server and
  checks responses against the document. GraphQL servers have an
  advantage here: the server executes against its schema, so a response
  cannot contain a field the schema does not declare.
</p>

<h3>Choosing between them</h3>
<table>
  <tr><th>Question</th><th>Code-first (tRPC, server functions)</th><th>Contract-first (OpenAPI, GraphQL)</th></tr>
  <tr><td>Who can call it with types?</td><td>TypeScript clients compiled against the server's source</td><td>Any language with a generator</td></tr>
  <tr><td>Rename a field</td><td>One edit; every caller fails to compile</td><td>Edit the contract, regenerate, fix both sides</td></tr>
  <tr><td>Extra build step</td><td>None</td><td>Generation, and a CI check that generated files are current</td></tr>
  <tr><td>Wire format visible?</td><td>Hidden behind the library; you read it in the network tab</td><td>It is the document; reviewable in a pull request</td></tr>
  <tr><td>Fits</td><td>One team, one repository, a web app and its own backend</td><td>Public APIs, mobile apps, several teams, several languages</td></tr>
</table>
<p>
  Neither choice removes the server-side parse, and neither knows when
  each half is deployed. Mixing them is common: code-first between the
  web app and its backend, a contract for everyone else.
</p>

<h3>The database: the third contract</h3>
<p>
  The bottom gap in the figure is the one most tutorials skip. A
  database driver such as <code>pg</code> returns rows typed
  <code>any</code>, and its <code>query&lt;T&gt;()</code> generic is an
  assertion: you say what the row is, and nothing checks. The truth is
  the database's own schema, written in SQL migrations, and the job is
  to keep a TypeScript description of it in step. There are two
  directions, and the tools split along them.
</p>
<p>
  A <b>query builder</b> such as Kysely takes a <code>Database</code>
  interface, one entry per table, and computes each query's result type
  from it, using the technique shown in
  <a href="/typescript/ts-type-level-programming">Type-level
  programming</a> (A3). You write the interface or generate it from the
  live database with a codegen tool:
</p>
<pre><code>import type { ColumnType, Generated } from "kysely";

interface UsersTable {
  id: Generated&lt;string&gt;;                                     <span class="c">// filled in by the database</span>
  email: string;
  display_name: string | null;
  created_at: ColumnType&lt;Date, string | undefined, never&gt;;  <span class="c">// select as Date, insert as string or omit, never update</span>
}
export interface Database { users: UsersTable }

const row = await db.selectFrom("users").select(["id", "email"]).where("id", "=", id).executeTakeFirst();
<span class="c">// row: { id: string; email: string } | undefined</span></code></pre>
<p>
  An <b>ORM with a schema in code</b>, such as Drizzle, reverses the
  arrow: you define tables in TypeScript, its migration tool produces
  the SQL, and the row types are read off the definitions.
  <b>Prisma</b> uses its own schema file; a generate step writes a
  client whose methods return types that follow your
  <code>select</code> and <code>include</code>.
</p>
<pre><code>import { pgTable, uuid, text, timestamp, bigint } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  displayName: text("display_name"),
  balance: bigint("balance", { mode: "bigint" }).notNull().default(0n),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

type User = typeof users.$inferSelect;     <span class="c">// { id: string; email: string; displayName: string | null; balance: bigint; createdAt: Date }</span>
type NewUser = typeof users.$inferInsert;  <span class="c">// email required; id, displayName, balance, createdAt optional</span></code></pre>
<p>
  Notice what both get right that a hand-written <code>User</code> type
  usually gets wrong: <b>the insert type differs from the select
  type</b>. A column with a default is optional when you insert and
  always present when you read; a nullable column is
  <code>| null</code>, not optional. Notice too that none of this checks
  rows at run time. That is a deliberate trade: you own the database
  and every write goes through your migrations, so the generated types
  are a promise you can keep, provided the generation runs whenever the
  schema changes and CI fails when the committed types are stale.
</p>
<p>
  The driver adds one more layer: it converts column types to
  JavaScript values, and the defaults are not what most people guess.
  By default <code>pg</code> returns <code>bigint</code> and
  <code>numeric</code> columns as strings, because a JavaScript number
  cannot hold them exactly, and turns a <code>timestamptz</code> into a
  <code>Date</code>. A plain <code>date</code> column becomes a
  <code>Date</code> at local midnight, which can show the previous day
  once it is formatted in another time zone. The table types must match
  what the driver really produces, which is why query builders let you
  say "select as X, insert as Y".
</p>

<h3>Routes and search params</h3>
<p>
  A URL is the smallest boundary and the most often ignored. Typing the
  path itself, so that <code>href("/users/:id", { id })</code> rejects a
  missing parameter, is a type-level parser you have already built in
  <a href="/typescript/ts-type-level-programming">Type-level
  programming</a> (A3); several routers generate the same thing from
  their route files. Search params are different: they are user input
  that anyone can edit in the address bar, and every value is a string.
</p>
<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const params = new URLSearchParams("?page=2&amp;tag=ts&amp;tag=node&amp;q=");

console.log(typeof params.get("page"), params.get("tag"), params.getAll("tag").length);
console.log(JSON.stringify(params.get("q")), params.get("sort"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>number ts,node 2</code> then <code>"" null</code></li>
    <li data-choice="b"><code>string node 2</code> then <code>"" undefined</code></li>
    <li data-choice="c"><code>number ts 2</code> then <code>null null</code></li>
    <li data-choice="d"><code>string ts 2</code> then <code>"" null</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Every value is a string, so <code>page</code> is <code>"2"</code>.
      <code>get</code> returns the <b>first</b> value of a repeated key;
      <code>getAll</code> returns all of them. A key with an empty value
      gives <code>""</code>, and a missing key gives <code>null</code>,
      not <code>undefined</code>. Four different "nothing"s and
      "somethings" that a type like <code>{ page: number; tag: string[]
      }</code> hides.
    </p>
  </div>
</div>
<p>
  So search params get a schema like any other input, with one
  difference in policy: a bad value in the URL should not be an error
  page. Someone edited the address or followed an old link; fall back
  to the default and carry on. Zod's <code>.catch(value)</code> does
  exactly that:
</p>
<pre><code>const ProductSearch = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  sort: z.enum(["price", "newest"]).catch("newest"),
  tags: z.array(z.string()).catch([]),
});

const search = ProductSearch.parse({
  page: params.get("page") ?? undefined,
  sort: params.get("sort") ?? undefined,
  tags: params.getAll("tag"),
});
<span class="c">// "?page=abc&amp;sort=cheap&amp;tag=ts" gives { page: 1, sort: "newest", tags: ["ts"] }</span></code></pre>
<p>
  The reverse direction matters as much: build links from the typed
  object, writing keys in a fixed order and leaving out values equal to
  their default, so one page has one URL. That keeps caches and
  analytics from counting <code>?page=1&amp;sort=newest</code> and the
  bare path as two pages. The last exercise builds both directions.
</p>

<h3>Errors across the wire</h3>
<p>
  A thrown error is the worst-typed thing in a program
  (<a href="/typescript/ts-async-typing">Typing async code</a>, I10,
  showed why <code>catch</code> gives <code>unknown</code>), and HTTP
  makes it worse: an <code>Error</code> does not survive JSON at all.
</p>
<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const err = new Error("Email already taken");
err.code = "CONFLICT";

console.log(JSON.stringify({ error: err }));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>{"error":{"message":"Email already taken","code":"CONFLICT"}}</code></li>
    <li data-choice="b"><code>{"error":{"code":"CONFLICT"}}</code></li>
    <li data-choice="c"><code>{"error":{}}</code></li>
    <li data-choice="d"><code>{"error":"Error: Email already taken"}</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>JSON.stringify</code> writes only own enumerable properties.
      <code>message</code> is an own property of an error but not
      enumerable, and neither is <code>stack</code>, so both vanish; the
      <code>code</code> you assigned is an ordinary property and
      survives. A server that sends errors this way loses the one field
      a person could read.
    </p>
  </div>
</div>
<p>
  So the server never sends an error object. It sends a
  <b>designed error body</b>: a discriminated union on a
  <code>code</code> field, with a status code to match. RFC 9457
  ("Problem Details for HTTP APIs") is a standard shape for this, if you
  want one; the important part is that the shape is part of the
  contract, shared like any other schema:
</p>
<pre><code>type ApiError =
  | { code: "VALIDATION"; message: string; fieldErrors: Record&lt;string, string[]&gt; }
  | { code: "NOT_FOUND"; message: string }
  | { code: "CONFLICT"; message: string; field?: string }
  | { code: "INTERNAL"; message: string; requestId: string };

function messageFor(error: ApiError): string {
  switch (error.code) {
    case "VALIDATION": return "Check the highlighted fields.";
    case "NOT_FOUND": return "That item no longer exists.";
    case "CONFLICT": return error.message;
    case "INTERNAL": return "Something went wrong (ref " + error.requestId + ").";
    default: {
      const unhandled: never = error;   <span class="c">// compile time: a new code breaks this build</span>
      return "Something went wrong.";    <span class="c">// run time: an old bundle meets a new code</span>
    }
  }
}</code></pre>
<p>
  The <code>default</code> branch does two jobs at once. At compile
  time, adding <code>RATE_LIMITED</code> to the union makes the
  <code>never</code> line fail (<code>Type '{ code: "RATE_LIMITED"; ...
  }' is not assignable to type 'never'</code>), so the current client is
  updated. At run time, a client built last week still meets the new
  code, and the fallback keeps it working. Exhaustiveness is a
  compile-time promise about this build; forward compatibility is a
  run-time fact about every build still out there.
</p>
<p>
  Two rules finish the design. Map expected failures to specific codes
  at the edge of the server (a unique-constraint violation, SQLSTATE
  <code>23505</code> in Postgres, becomes <code>CONFLICT</code> on the
  <code>email</code> field); and turn everything unexpected into
  <code>INTERNAL</code> with a request id, logging the real error on the
  server and sending none of it. Stack traces and SQL in a response are
  a security leak. On the client, the fetch wrapper returns the
  <code>Result</code> type from I10, so expected failures are values
  and only bugs throw.
</p>

<h3>Forms: one schema, two runs, errors on the right field</h3>
<p>
  I3 built the client half of a form. End to end, the same schema runs
  twice: on the client to save a round trip, and on the server because
  the client is optional for an attacker. Three details make the two
  halves fit.
</p>
<ul>
  <li><b>The form state is the schema's input type, the handler gets its output type.</b> While typing, <code>age</code> is the string in the input box; after the parse it is a number. <code>z.input&lt;typeof Signup&gt;</code> and <code>z.output&lt;typeof Signup&gt;</code> name both, so the form library and the server handler use different, correct types.</li>
  <li><b>Server errors come back in the client's shape.</b> The server's <code>VALIDATION</code> body uses the same <code>fieldErrors</code> keys as the client's own parse, so one function puts both under the right inputs. Errors only the server can find, such as "email already taken", use the same shape.</li>
  <li><b>The keys are typed.</b> Give <code>fieldErrors</code> the type <code>Partial&lt;Record&lt;keyof z.input&lt;typeof Signup&gt;, string[]&gt;&gt;</code>. Renaming a field in the schema then breaks the component that shows its error, instead of silently showing nothing.</li>
</ul>

<h3>When client and server deploy separately</h3>
<p>
  Everything so far assumed the client and server were built from the
  same commit. In production they almost never are. A browser tab
  opened yesterday runs yesterday's bundle against today's server; a
  mobile app runs a months-old build; during a rolling deploy, half the
  servers are new. Your types describe one commit. The running system
  is several commits talking to each other, and the compiler has seen
  only one of them.
</p>
<p>
  So compatibility is a property of <b>changes</b>, and the direction
  matters. A response change is read by old clients; a request change
  is sent by old clients to the new server.
</p>
<table>
  <tr><th>Change</th><th>Old client, new server</th><th>Why</th></tr>
  <tr><td>Add a field to a response</td><td>Safe, if clients ignore unknown keys</td><td>Zod's <code>z.object</code> strips unknown keys; a client that parses with <code>z.strictObject</code> breaks</td></tr>
  <tr><td>Remove or rename a response field</td><td>Breaks</td><td>Old clients still read it</td></tr>
  <tr><td>Add a value to a response enum</td><td>Breaks, unless the client has a fallback</td><td>An old <code>z.enum</code> rejects it; <code>.catch()</code> or a default branch survives</td></tr>
  <tr><td>Add a required request field</td><td>Breaks</td><td>Old clients do not send it; make it optional with a default</td></tr>
  <tr><td>Remove a request field</td><td>Safe, if the server ignores unknown keys</td><td>Old clients keep sending it</td></tr>
  <tr><td>Accept more values in a request field</td><td>Safe</td><td>Everything old clients send is still accepted</td></tr>
</table>
<p>
  The pattern behind the table: be strict in what you send, tolerant in
  what you read. A rename is never one change. It is the
  <b>expand and contract</b> sequence: the server starts accepting and
  sending both names; clients move to the new name; you wait until
  traffic from old clients stops (log a client version header to know);
  only then does the server drop the old name. The database has the same
  dance for column renames, for the same reason. Deploy order follows
  from it: for additive changes, ship the server first, so a new client
  never calls a server that does not understand it yet.
</p>
<p>
  For a public API or a mobile app, add explicit versions
  (<code>/v2/</code> paths or a version header) for the changes that
  cannot be made additive. For a web app and its own backend, you can
  also shrink the window: send the build id in a header, and have the
  client reload when it sees a newer one; some hosting platforms keep
  the old deployment serving the clients that loaded it. These shorten
  the skew. None of them removes it, so the table still applies.
</p>

<h3>One request, from form to row and back</h3>
<p>
  Now put every fix on one path. A person signs up; the app uses a
  shared <code>Signup</code> schema, a <code>UserDto</code> codec for
  responses, Kysely table types generated from the database, and the
  error union above.
</p>
<h4>Dry run: a signup, form submit to database row and back</h4>
<table>
  <tr><th>Step</th><th>The value</th><th>Its static type</th><th>Why that type is true</th></tr>
  <tr><td>1. Form submit</td><td><code>email: " Ana@Example.com "</code>, <code>displayName: ""</code></td><td><code>FormDataEntryValue | null</code> per field</td><td>Nothing is known yet; a person typed it</td></tr>
  <tr><td>2. Client parse</td><td><code>{ email: "ana@example.com", displayName: null }</code></td><td><code>z.output&lt;typeof Signup&gt;</code></td><td>The schema checked, trimmed, lowercased and turned <code>""</code> into <code>null</code></td></tr>
  <tr><td>3. On the network</td><td><code>{"email":"ana@example.com","displayName":null}</code></td><td>none: text</td><td>No types exist here</td></tr>
  <tr><td>4. Server receives</td><td>the same object, from <code>await request.json()</code></td><td><code>any</code>, treated as <code>unknown</code></td><td>Nothing: any program could have sent it</td></tr>
  <tr><td>5. Server parse</td><td><code>{ email: "ana@example.com", displayName: null }</code></td><td><code>z.output&lt;typeof Signup&gt;</code></td><td>The same schema, run again where it counts</td></tr>
  <tr><td>6. Insert and return</td><td><code>{ id: "u_81", email, display_name: null, created_at: Date }</code></td><td>Kysely's row type for <code>users</code></td><td>Table types generated from the live schema; the driver made <code>timestamptz</code> a <code>Date</code></td></tr>
  <tr><td>7. Server responds</td><td>201, <code>{"data":{"id":"u_81",...,"createdAt":"2026-03-01T10:00:00.000Z"}}</code></td><td><code>z.input&lt;typeof UserDto&gt;</code></td><td><code>z.encode</code> built the wire form from the schema</td></tr>
  <tr><td>8. Client decodes</td><td><code>createdAt</code> is a <code>Date</code> again</td><td><code>z.output&lt;typeof UserDto&gt;</code></td><td><code>z.decode</code> checked and converted the text</td></tr>
  <tr><td>9. UI renders</td><td>"Welcome, ana@example.com"</td><td>typed props</td><td>Step 8's type, inside one program</td></tr>
</table>
<p class="sub">
  Steps 3 and 4 are the only places with no type at all, and each sits
  between two parses. If the email exists, step 6 fails with SQLSTATE
  <code>23505</code>; the server maps it to 409 and <code>{ code:
  "CONFLICT", fieldErrors: { email: [...] } }</code>, and the client puts
  the message under the email input with the same function it uses for
  its own errors.
</p>
<p>
  The same path runs below with hand-written stand-ins: a schema
  function both sides call, a <code>Map</code> for the table, and a
  function call for the network. Change the inputs and watch which side
  stops each one.
</p>
<div class="try">
  <pre><code><span class="c">// shared/signup.js: imported by the client and the server</span>
function parseSignup(raw) {
  const fieldErrors = {};
  const email = typeof raw?.email === "string" ? raw.email.trim().toLowerCase() : "";
  if (!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(email)) fieldErrors.email = ["Enter an email address"];
  const name = typeof raw?.displayName === "string" ? raw.displayName.trim() : "";
  if (name.length &gt; 40) fieldErrors.displayName = ["40 characters at most"];
  return Object.keys(fieldErrors).length &gt; 0
    ? { ok: false, fieldErrors }
    : { ok: true, data: { email, displayName: name === "" ? null : name } };
}

<span class="c">// server.js</span>
const usersTable = new Map();   <span class="c">// email -&gt; row; stands in for the database</span>
let nextId = 81;
function server(bodyText) {
  const input = parseSignup(JSON.parse(bodyText));
  if (!input.ok) {
    return { status: 422, body: JSON.stringify({ error: { code: "VALIDATION", fieldErrors: input.fieldErrors } }) };
  }
  if (usersTable.has(input.data.email)) {   <span class="c">// the unique index, SQLSTATE 23505</span>
    const fieldErrors = { email: ["That email already has an account"] };
    return { status: 409, body: JSON.stringify({ error: { code: "CONFLICT", fieldErrors } }) };
  }
  const row = { id: "u_" + nextId++, email: input.data.email, display_name: input.data.displayName,
                created_at: new Date("2026-03-01T10:00:00Z") };
  usersTable.set(row.email, row);
  const dto = { id: row.id, email: row.email, displayName: row.display_name, createdAt: row.created_at.toISOString() };
  return { status: 201, body: JSON.stringify({ data: dto }) };
}

<span class="c">// client.js</span>
function submit(fields) {
  const input = parseSignup(fields);
  if (!input.ok) return "client stopped it: " + JSON.stringify(input.fieldErrors);
  const res = server(JSON.stringify(input.data));   <span class="c">// stands in for fetch</span>
  const payload = JSON.parse(res.body);
  if (res.status !== 201) return res.status + " " + JSON.stringify(payload.error.fieldErrors);
  const user = { ...payload.data, createdAt: new Date(payload.data.createdAt) };   <span class="c">// decode</span>
  return "201 welcome " + user.email + ", joined " + user.createdAt.getUTCFullYear();
}

console.log(submit({ email: " Ana@Example.com ", displayName: "" }));
console.log(submit({ email: "ana@example.com", displayName: "Ana" }));
console.log(submit({ email: "not an email", displayName: "" }));
console.log("no client at all:", server(JSON.stringify({ email: 42 })).status);</code></pre>
</div>

<h3>Interview questions</h3>
<p>
  Full-stack typing comes up in senior interviews as a design
  discussion, not a syntax quiz. These four are the usual openings.
</p>

<h4>1. How would you get type safety from the database to the UI?</h4>
<p>
  <b>Model answer.</b> "I list the gaps first: form input, HTTP in both
  directions, the database driver, URLs and the environment. Inside each
  program the compiler is enough. At HTTP I share schemas, not just
  types: the server parses every request, and the client decodes
  responses with a codec so dates and big integers come back as the
  right types. For the database I generate table types from the schema
  or the schema from TypeScript, and fail CI when they drift. The
  environment is parsed once at startup."
</p>
<p>
  <b>Follow-up: which of those are checks and which are promises?</b>
  "The parses are checks: they run and reject. Generated database types,
  a shared type package and an inferred tRPC client are promises: they
  are right only if the thing they describe has not changed since they
  were compiled. I accept promises where I own both ends and the
  generation runs in CI, and I insist on checks wherever input comes
  from something I do not control."
</p>

<h4>2. tRPC or OpenAPI for a new product?</h4>
<p>
  <b>Model answer.</b> "It depends on who calls the API. If the only
  client is our own TypeScript web app in the same repository, tRPC or
  server functions give end-to-end types with no build step, and a
  rename is one edit. If there is a mobile app in another language,
  partners, or a public API, I want a contract any language can
  generate from and a person can review, so OpenAPI or GraphQL. Many
  teams use both."
</p>
<p>
  <b>Follow-up: how do you stop an OpenAPI document drifting from the
  server?</b> "Make one of them generated from the other. Either the
  server's validators come from the document, or the document is
  generated from the server's schemas. Then add a contract test in CI
  that calls the running server and validates its responses against the
  document, so a hand edit cannot slip through."
</p>

<h4>3. A shared User type says createdAt: Date, and the client crashes with "getTime is not a function". Why, and what is the fix?</h4>
<p>
  <b>Model answer.</b> "The server's object had a <code>Date</code>, but
  <code>JSON.stringify</code> called its <code>toJSON</code> and sent an
  ISO string. <code>res.json()</code> returns <code>any</code>, so
  annotating it as <code>User</code> compiled without checking anything.
  The type described the server's memory, not the wire. The fix is at
  the boundary: decode the response with a schema that turns the string
  into a <code>Date</code>, a codec, or at least type the response as
  its wire form so the compiler sees a string."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The tempting answer is "wrap it in <code>new Date(user.createdAt)</code>
  where it crashed". That fixes one call site and leaves the type lying
  to every other one; the next developer trusts it again. The answer
  that shows understanding moves the conversion to the boundary and
  makes the static type match the runtime value from then on.
</div>
<p>
  <b>Follow-up: and a bigint id?</b> "<code>JSON.stringify</code> throws
  on <code>bigint</code>, and sending it as a number loses precision
  above 2<sup>53</sup> &minus; 1. Send it as a decimal string and decode
  it with <code>BigInt</code>. The database driver often already returns
  <code>bigint</code> columns as strings for the same reason, so the
  table types should say <code>string</code> there."
</p>

<h4>4. How do you rename a field in an API that a web app and a mobile app both use?</h4>
<p>
  <b>Model answer.</b> "Never in one step, because old clients keep
  running. Expand: the server accepts and returns both names. Migrate:
  ship clients that use the new name. Wait: watch client version
  headers until old versions stop calling. Contract: remove the old
  name. Deploy the server before the clients for each additive step."
</p>
<p>
  <b>Follow-up: what makes adding a field safe?</b> "Readers that ignore
  unknown keys. A client that parses responses with a strict object
  schema turns every new field into an outage, so client response
  schemas should strip unknown keys, and enums read from the server
  need a fallback for values that did not exist when the client was
  built."
</p>

<p><b>How to recognise an end-to-end typing question in the wild:</b></p>
<ul>
  <li><code>as SomeType</code> or a type annotation on the result of <code>res.json()</code>, <code>JSON.parse</code> or a raw database query.</li>
  <li>A <code>Date</code>, <code>bigint</code>, <code>Map</code> or class instance in a type that is also sent over HTTP.</li>
  <li>"It works locally" bugs that appear only after a deploy: version skew between a cached client and a new server.</li>
  <li>A server handler that trusts its parameter types because "only our client calls it".</li>
  <li>Error responses with an empty body, or with a stack trace in them.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Types end where a
  program ends. Between the browser, the server and the database,
  values travel as text and rows, so I close each gap on purpose: parse
  what comes in, encode what goes out, generate types from the schema I
  own, and make every change readable by the versions still running."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the gaps in a full-stack app where a static type is invented, and the fix for each.</li>
    <li>Explain the difference between a check and a promise, with one example of each from this chapter.</li>
    <li>Say what <code>JSON.stringify</code> does to a <code>Date</code>, a <code>bigint</code>, <code>undefined</code> and an <code>Error</code>, and why.</li>
    <li>Write a <code>Wire&lt;T&gt;</code> type, and a codec that turns an ISO string into a <code>Date</code> and back.</li>
    <li>Explain how a tRPC-style client knows the server's types without shipping server code.</li>
    <li>Choose between code-first and contract-first for a given set of clients, and say how each keeps the server honest.</li>
    <li>Say why a database's insert type differs from its select type, and what the driver does to <code>bigint</code> and <code>timestamptz</code>.</li>
    <li>Design an error body as a union, and explain why the client needs both an exhaustive check and a run-time fallback.</li>
    <li>Classify an API change as safe or breaking for old clients, and plan a rename with expand and contract.</li>
  </ul>
</div>`,
};
