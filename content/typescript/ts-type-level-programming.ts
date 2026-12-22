import type { Chapter } from "../types";

export const tsTypeLevelProgramming: Chapter = {
  id: "ts-type-level-programming",
  num: "A3",
  title: "Type-level programming",
  short: "Type-level programming",
  levels: ["advanced"],
  prerequisites: [
    "ts-conditional-recursive-types",
    "ts-advanced-generics",
    "ts-mapped-conditional",
    "ts-testing-typed-code",
    "ts-enums-literals",
  ],
  practice: ["ex-tslevel-route-match", "ex-tslevel-format", "ex-tslevel-event-bus", "ex-tslevel-query"],
  ready: true,
  subtitle:
    "Programs the compiler runs: counting with tuples, parsing strings, typed events and queries, and testing and debugging the result.",
  body: `<h3>A small functional language inside the checker</h3>
<p>
  The last two chapters handed you the parts.
  <a href="/typescript/ts-advanced-generics">Advanced generics</a> showed
  how type parameters flow through calls, and
  <a href="/typescript/ts-conditional-recursive-types">Conditional and
  recursive types</a> showed types that call themselves over tuples and
  strings. Put the parts side by side and they form a programming
  language. Its values are types, its functions are generic aliases, and
  its programs run while the compiler checks your code. The input is the
  types at a call site; the output is a type, or an error on that line.
</p>
<table>
  <tr><th>In JavaScript</th><th>At the type level</th></tr>
  <tr><td>a value: <code>3</code>, <code>"id"</code></td><td>a literal type: <code>3</code>, <code>"id"</code></td></tr>
  <tr><td>a function call <code>f(x)</code></td><td>a generic alias <code>F&lt;X&gt;</code></td></tr>
  <tr><td>a default parameter <code>acc = []</code></td><td><code>Acc extends unknown[] = []</code></td></tr>
  <tr><td><code>if (c) a; else b;</code></td><td><code>X extends Y ? A : B</code></td></tr>
  <tr><td>destructuring <code>const [h, ...t] = xs</code></td><td><code>T extends [infer H, ...infer R]</code></td></tr>
  <tr><td>a local <code>const x = expr</code></td><td><code>Expr extends infer X ? ... : never</code></td></tr>
  <tr><td>a loop</td><td>recursion</td></tr>
  <tr><td>an array and its <code>length</code></td><td>a tuple and <code>T["length"]</code></td></tr>
  <tr><td><code>obj[key]</code></td><td><code>T[K]</code></td></tr>
  <tr><td><code>throw</code></td><td><code>never</code>, or a parameter type no argument can satisfy</td></tr>
  <tr><td><code>console.log</code></td><td>a hover, or an error message</td></tr>
</table>
<p>
  Read one small program in both languages and the match is exact.
  <code>Includes</code> asks whether a tuple contains a type:
</p>
<pre><code>type Includes&lt;T extends readonly unknown[], X&gt; =
  T extends [infer Head, ...infer Rest]
    ? (Head extends X ? true : Includes&lt;Rest, X&gt;)
    : false;

type A = Includes&lt;["a", "b"], "b"&gt;;   <span class="c">// true</span>
type B = Includes&lt;[], "b"&gt;;           <span class="c">// false</span>

<span class="c">// the same program, run on values</span>
function includes(list, x) {
  if (list.length === 0) return false;
  const [head, ...rest] = list;
  return head === x ? true : includes(rest, x);
}</code></pre>
<p>
  The language is <b>purely functional</b>. Nothing can be reassigned:
  every name is bound once, by a type parameter or an <code>infer</code>.
  There are no loops, so repetition is recursion. There is no arithmetic,
  no input and no output beyond the final type. The compiler caches each
  alias with each exact set of arguments, so asking the same question twice
  costs nothing the second time. People have shown that the language is
  Turing complete: given enough depth, it can compute anything a program
  can. That is a fact about its power, not a reason to use it.
</p>
<p>
  Two things are different from JavaScript in practice. Errors are not
  thrown; a program "fails" by producing <code>never</code> or a type the
  caller's argument does not fit, and the compiler reports it where the
  call is. And there is no debugger, so a later section shows how to
  look inside a type while it is being built.
</p>

<h3>Numbers from tuple lengths</h3>
<p>
  The language has number literal types but no <code>+</code>. It does
  have one place where the compiler counts for you: the
  <code>length</code> of a tuple is a literal type.
  <code>[unknown, unknown, unknown]["length"]</code> is <code>3</code>,
  not <code>number</code>. So a number <code>n</code> can be represented
  as a tuple with <code>n</code> elements, and arithmetic becomes tuple
  surgery.
</p>
<pre><code>type BuildTuple&lt;N extends number, Acc extends unknown[] = []&gt; =
  Acc["length"] extends N ? Acc : BuildTuple&lt;N, [...Acc, unknown]&gt;;

type Add&lt;A extends number, B extends number&gt; =
  [...BuildTuple&lt;A&gt;, ...BuildTuple&lt;B&gt;]["length"];

type Subtract&lt;A extends number, B extends number&gt; =
  BuildTuple&lt;A&gt; extends [...BuildTuple&lt;B&gt;, ...infer Rest] ? Rest["length"] : never;

type LessThan&lt;A extends number, B extends number&gt; =
  BuildTuple&lt;B&gt; extends [...BuildTuple&lt;A&gt;, unknown, ...unknown[]] ? true : false;

type N1 = Add&lt;2, 3&gt;;         <span class="c">// 5</span>
type N2 = Subtract&lt;5, 2&gt;;    <span class="c">// 3</span>
type N3 = Subtract&lt;2, 5&gt;;    <span class="c">// never: no negative tuples</span>
type N4 = LessThan&lt;2, 4&gt;;    <span class="c">// true</span>
type N5 = LessThan&lt;4, 4&gt;;    <span class="c">// false</span></code></pre>
<p>
  <code>BuildTuple</code> grows an accumulator until its length equals
  <code>N</code>. The recursive call is the whole branch, so it runs in
  tail position, the loop form explained in the previous chapter.
  <code>Add</code> concatenates two tuples and reads the length.
  <code>Subtract</code> uses <code>infer</code> the way destructuring
  does: "the tuple of <code>A</code> elements is <code>B</code> elements
  followed by some rest; how long is the rest?" <code>LessThan</code>
  asks whether <code>B</code>'s tuple is <code>A</code>'s tuple plus at
  least one more element.
</p>

<h4>Where counting stops working</h4>
<p>
  This representation has three limits, and each one shows up as a
  different symptom.
</p>
<ul>
  <li><b>Size.</b> With the compiler this chapter was checked against,
  <code>BuildTuple&lt;999&gt;</code> works and
  <code>BuildTuple&lt;1000&gt;</code> fails with
  <code>error TS2589: Type instantiation is excessively deep and possibly
  infinite.</code> Anything over about a thousand is out of reach, and the
  error appears at the use, not the definition.</li>
  <li><b>Only whole, non-negative numbers.</b> A tuple's length is never
  <code>-1</code> or <code>1.5</code>, so <code>BuildTuple</code> keeps
  growing past them until it hits the same TS2589.</li>
  <li><b>The wide type <code>number</code>.</b> This one fails
  silently. <code>Add&lt;number, 1&gt;</code> is <code>1</code>.</li>
</ul>
<p>
  Trace the last one. <code>BuildTuple&lt;number&gt;</code> starts with
  <code>Acc = []</code> and asks <code>0 extends number</code>. That is
  true, so it returns <code>[]</code> straight away, and
  <code>Add</code> concatenates nothing with one element. Every type-level
  function that compares against its input has this hole, and the fix is
  the same each time: check for the wide type first and return the wide
  answer.
</p>
<pre><code>type IsNatural&lt;N extends number&gt; =
  number extends N ? false :
  &#96;&#36;{N}&#96; extends &#96;-&#36;{string}&#96; | &#96;&#36;{string}.&#36;{string}&#96; ? false : true;

type SafeAdd&lt;A extends number, B extends number&gt; =
  [IsNatural&lt;A&gt;, IsNatural&lt;B&gt;] extends [true, true]
    ? [...BuildTuple&lt;A&gt;, ...BuildTuple&lt;B&gt;]["length"]
    : number;

type S1 = SafeAdd&lt;number, 1&gt;;   <span class="c">// number</span>
type S2 = SafeAdd&lt;-1, 1&gt;;       <span class="c">// number, and no TS2589</span>
type S3 = SafeAdd&lt;20, 22&gt;;      <span class="c">// 42</span></code></pre>
<p>
  <code>number extends N</code> is true only when <code>N</code> is the
  whole of <code>number</code>, because a literal like <code>5</code>
  does not contain every number. Turning <code>N</code> into a string
  with a template type then catches the minus sign and the decimal point.
</p>
<p>
  What is counting good for in real code? Small, fixed things: a
  <code>Tuple&lt;number, 3&gt;</code> for an RGB colour that rejects
  <code>[255, 128]</code> with "Source has 2 element(s) but target
  requires 3", a <code>Range&lt;200, 300&gt;</code> union of the success
  status codes, and the depth counters that stop a recursive type, like
  the <code>Prev</code> table in the previous chapter. Libraries that do
  digit-by-digit arithmetic on number strings exist, and they lift the
  thousand limit, but each operation costs many instantiations. If your
  design needs real arithmetic in types, it is a sign that the work
  belongs at run time.
</p>

<h3>Parsing a route at the type level</h3>
<p>
  Here is a problem where type-level code pays its way. A router builds
  links from patterns:
</p>
<pre><code>href("/users/:id/posts/:postId", { id: "7", postId: "42" });   <span class="c">// "/users/7/posts/42"</span></code></pre>
<p>
  Typed as <code>(path: string, params: Record&lt;string, string&gt;)</code>,
  a misspelled <code>postID</code> or a forgotten parameter compiles and
  produces <code>/users/7/posts/undefined</code>. The pattern is a string
  literal written in the source, so the compiler can see it. A parser for
  it, written in types, can work out which keys <code>params</code>
  needs.
</p>
<p>
  The parser has one job: collect every name that follows a colon. It
  uses template patterns from the previous chapter, whose matching rule
  is that a placeholder followed by fixed text stops at the <em>first</em>
  place that text appears.
</p>
<pre><code>type ParamNames&lt;Path extends string&gt; =
  Path extends &#96;&#36;{string}:&#36;{infer Param}/&#36;{infer Rest}&#96;
    ? Param | ParamNames&lt;Rest&gt;
    : Path extends &#96;&#36;{string}:&#36;{infer Param}&#96;
      ? Param
      : never;

type Params&lt;Path extends string&gt; = { [K in ParamNames&lt;Path&gt;]: string };</code></pre>
<p>
  The first pattern reads "anything, a colon, a name up to the next slash,
  then the rest". The plain <code>&#36;{string}</code> matches text without
  capturing it. If there is no slash after the colon, the parameter is the
  last one, and the second pattern takes everything after the colon. If
  there is no colon at all, the answer is <code>never</code>, the empty
  union.
</p>

<h4>Dry run: ParamNames&lt;"/users/:id/posts/:postId"&gt;</h4>
<table>
  <tr><th>Step</th><th>Input</th><th>Pattern that matches</th><th>Captured</th><th>Result so far</th></tr>
  <tr><td>1</td><td><code>"/users/:id/posts/:postId"</code></td><td>first: <code>:&#36;{Param}/&#36;{Rest}</code></td><td>skips <code>"/users/"</code>; <code>Param = "id"</code>; <code>Rest = "posts/:postId"</code></td><td><code>"id" | ParamNames&lt;"posts/:postId"&gt;</code></td></tr>
  <tr><td>2</td><td><code>"posts/:postId"</code></td><td>first fails: no slash after the colon. Second: <code>:&#36;{Param}</code></td><td>skips <code>"posts/"</code>; <code>Param = "postId"</code></td><td><code>"id" | "postId"</code></td></tr>
  <tr><td>3</td><td>the union</td><td><code>Params</code> maps over it</td><td>one key per member</td><td><code>{ id: string; postId: string }</code></td></tr>
</table>
<p class="sub">
  Two levels of recursion for two parameters: the depth grows with the
  number of parameters, not the length of the path, because the pattern
  skips whole stretches of text in one step. Real routes stay far inside
  the depth budget.
</p>

<figure>
  <svg viewBox="0 0 700 270" class="dg" role="img" aria-label="Pipeline: the string literal type of the route goes into ParamNames, which produces the union id or postId. The mapped type Params turns the union into an object type with id and postId as string keys, and that object type becomes the type of href's second parameter, which checks each call.">
    <g class="rough">
      <rect class="box" x="20" y="40" width="230" height="56" rx="8" />
      <rect class="boxy" x="290" y="40" width="160" height="56" rx="8" />
      <rect class="box" x="490" y="40" width="190" height="56" rx="8" />
      <rect class="boxy" x="490" y="180" width="190" height="56" rx="8" />
      <rect class="box" x="250" y="180" width="200" height="56" rx="8" />
      <rect class="boxg" x="20" y="180" width="190" height="56" rx="8" />
    </g>
    <line class="ln" x1="250" y1="68" x2="286" y2="68" marker-end="url(#arrow)" />
    <line class="ln" x1="450" y1="68" x2="486" y2="68" marker-end="url(#arrow)" />
    <line class="ln" x1="585" y1="96" x2="585" y2="176" marker-end="url(#arrow)" />
    <line class="ln" x1="490" y1="208" x2="454" y2="208" marker-end="url(#arrow)" />
    <line class="ln" x1="250" y1="208" x2="214" y2="208" marker-end="url(#arrow)" />
    <text class="sm" x="135" y="28" text-anchor="middle">a literal in your source</text>
    <text class="lbl" x="135" y="73" text-anchor="middle" style="font-size:13px">"/users/:id/posts/:postId"</text>
    <text class="lbl" x="370" y="73" text-anchor="middle" style="font-size:14px">ParamNames</text>
    <text class="sm" x="370" y="28" text-anchor="middle">template patterns</text>
    <text class="lbl" x="585" y="73" text-anchor="middle" style="font-size:14px">"id" | "postId"</text>
    <text class="sm" x="600" y="140">a union</text>
    <text class="lbl" x="585" y="213" text-anchor="middle" style="font-size:14px">Params (mapped)</text>
    <text class="lbl" x="350" y="213" text-anchor="middle" style="font-size:13px">{ id: string; postId: string }</text>
    <text class="lbl" x="115" y="205" text-anchor="middle" style="font-size:14px">href's params</text>
    <text class="sm" x="115" y="224" text-anchor="middle">checks every call</text>
    <text class="sm" x="350" y="258" text-anchor="middle">an object type</text>
  </svg>
  <figcaption>A type-level parser is a pipeline: a literal goes in, patterns pull it apart, a mapped type builds an object type, and that type checks the argument.</figcaption>
</figure>

<p>
  Now use it as a parameter type. <code>Path</code> is inferred from the
  first argument as a literal, because it is constrained to
  <code>string</code>, and the second parameter is computed from it:
</p>
<pre><code>function href&lt;Path extends string&gt;(path: Path, params: Params&lt;Path&gt;): string {
  return path.replace(/:([^/]+)/g, (_, name: string) =&gt;
    encodeURIComponent((params as Record&lt;string, string&gt;)[name]));
}

href("/users/:id/posts/:postId", { id: "7", postId: "42" });   <span class="c">// fine</span>
href("/users/:id/posts/:postId", { id: "7" });

error TS2345: Argument of type '{ id: string; }' is not assignable to parameter of type 'Params&lt;"/users/:id/posts/:postId"&gt;'.
  Property 'postId' is missing in type '{ id: string; }' but required in type 'Params&lt;"/users/:id/posts/:postId"&gt;'.

href("/users/:id", { id: "7", userId: "8" });

error TS2353: Object literal may only specify known properties, and 'userId' does not exist in type 'Params&lt;"/users/:id"&gt;'.</code></pre>
<p>
  The body needs a cast, as in the previous chapter's typed
  <code>get</code>: the checker cannot evaluate <code>Params&lt;Path&gt;</code>
  for a <code>Path</code> it does not know yet. The types check the
  callers; the body is trusted. Keep it short, and test it.
</p>

<h4>The grammar is the contract</h4>
<p>
  The type and the run-time code each contain a parser, and they must
  agree. The <code>replace</code> above treats any colon as the start of
  a parameter, up to the next slash. So does <code>ParamNames</code>:
  <code>ParamNames&lt;"/at/12:30"&gt;</code> is <code>"30"</code>, which
  may surprise you, but it is consistent. The safest way to keep two
  parsers in step is to write the run-time one in the same shape as the
  type, branch for branch:
</p>
<div class="try">
  <pre><code>function paramNames(path) {
  const colon = path.indexOf(":");              <span class="c">// the plain string placeholder: skip to the first colon</span>
  if (colon === -1) return [];                  <span class="c">// no match: never</span>
  const rest = path.slice(colon + 1);
  const slash = rest.indexOf("/");
  if (slash === -1) return [rest];              <span class="c">// second pattern: the last parameter</span>
  return [rest.slice(0, slash), ...paramNames(rest.slice(slash + 1))];
}

console.log(JSON.stringify(paramNames("/users/:id/posts/:postId")));
console.log(JSON.stringify(paramNames("/about")));
console.log(JSON.stringify(paramNames("/users/:id/")));</code></pre>
</div>
<p class="sub">
  Each line of the function matches a branch of the type. Try your own
  patterns, then the predict below.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function paramNames(path) {
  const colon = path.indexOf(":");
  if (colon === -1) return [];
  const rest = path.slice(colon + 1);
  const slash = rest.indexOf("/");
  if (slash === -1) return [rest];
  return [rest.slice(0, slash), ...paramNames(rest.slice(slash + 1))];
}

console.log(paramNames("/a/:x/:x").join(","));
console.log(paramNames("/at/12:30").join(","));
console.log(paramNames("/files/:name.json").join(","));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>x</code>, then <code>(empty)</code>, then <code>name</code></li>
    <li data-choice="b"><code>x,x</code>, then <code>(empty)</code>, then <code>name.json</code></li>
    <li data-choice="c"><code>x,x</code>, then <code>30</code>, then <code>name.json</code></li>
    <li data-choice="d"><code>x</code>, then <code>30</code>, then <code>name</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The function finds every colon and takes the text up to the next
      slash, so <code>12:30</code> yields <code>30</code> and
      <code>:name.json</code> yields <code>name.json</code>, exactly as
      <code>ParamNames</code> does. The duplicate is where values and types
      part company: the array keeps both <code>x</code> entries, but a
      union cannot hold a member twice, so the type says only
      <code>"x"</code>. A router that allows <code>/a/:x/:x</code> needs a
      run-time rule for it, because the type cannot see the duplicate.
    </p>
  </div>
</div>

<h4>When the path is not a literal</h4>
<p>
  The parser only runs on literal types. Declare the pattern with
  <code>let</code>, or read it from a config object, and its type widens to
  <code>string</code>. <code>ParamNames&lt;string&gt;</code> matches neither
  pattern and gives <code>never</code>, so <code>Params&lt;string&gt;</code>
  is <code>{}</code>, and then <code>href(path, {})</code> compiles even
  though the real route needs an <code>id</code>. Worse, the excess property
  check does not apply to the empty type <code>{}</code>, so
  <code>href(path, { anything: "goes" })</code> compiles too. A parser that
  quietly accepts everything is worse than none, because it looks safe. Say
  what you know instead:
</p>
<pre><code>type Params&lt;Path extends string&gt; =
  string extends Path ? Record&lt;string, string&gt; : { [K in ParamNames&lt;Path&gt;]: string };</code></pre>
<p>
  It is the same guard as <code>IsNatural</code>: test for the wide type
  first and give the honest wide answer. Keep patterns in
  <code>const</code> declarations or <code>as const</code> objects, so they
  stay literal.
</p>

<h4>Optional parameters</h4>
<p>
  Routers often allow <code>/blog/:year/:slug?</code>. The parser already
  captures <code>"slug?"</code>; key remapping, from
  <a href="/typescript/ts-mapped-conditional">Mapped and conditional
  types</a>, can split the names into required and optional keys:
</p>
<pre><code>type Prettify&lt;T&gt; = { [K in keyof T]: T[K] } &amp; {};

type Params&lt;Path extends string&gt; =
  string extends Path ? Record&lt;string, string&gt; :
  Prettify&lt;
    { [K in ParamNames&lt;Path&gt; as K extends &#96;&#36;{string}?&#96; ? never : K]: string } &amp;
    { [K in ParamNames&lt;Path&gt; as K extends &#96;&#36;{infer Name}?&#96; ? Name : never]?: string }
  &gt;;

type Blog = Params&lt;"/blog/:year/:slug?"&gt;;   <span class="c">// { year: string; slug?: string | undefined }</span></code></pre>
<p>
  The first mapped type keeps names without a question mark; the second
  keeps the rest, strips the mark, and makes them optional. Without
  <code>Prettify</code>, a hover shows the two halves as an intersection,
  <code>{ year: string } &amp; { slug?: string | undefined }</code>. The
  section on debugging explains why the <code>&amp; {}</code> flattens it.
</p>

<h3>A format-string parser</h3>
<p>
  The same technique types a function whose <em>number</em> of arguments
  depends on a string. A logging helper takes a template with
  placeholders: <code>%s</code> for a string, <code>%d</code> for a
  number, <code>%%</code> for a literal percent sign. The parser walks the
  template and builds a tuple of argument types, one element per
  placeholder:
</p>
<pre><code>type Spec = { s: string; d: number };

type FormatArgs&lt;F extends string&gt; =
  string extends F ? unknown[] :
  F extends &#96;&#36;{string}%&#36;{infer C}&#36;{infer Rest}&#96;
    ? C extends "%" ? FormatArgs&lt;Rest&gt;
    : C extends keyof Spec ? [Spec[C], ...FormatArgs&lt;Rest&gt;]
    : FormatArgs&lt;Rest&gt;
    : [];

type F1 = FormatArgs&lt;"%s has %d items"&gt;;    <span class="c">// [string, number]</span>
type F2 = FormatArgs&lt;"100%% done"&gt;;         <span class="c">// []</span>

declare function format&lt;F extends string&gt;(template: F, ...args: FormatArgs&lt;F&gt;): string;

format("%s has %d items", "cart", 3);       <span class="c">// fine</span>
format("%s has %d items", "cart", "3");

error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

format("%s has %d items", "cart");

error TS2554: Expected 3 arguments, but got 2.</code></pre>
<p>
  <code>&#36;{infer C}&#36;{infer Rest}</code> takes exactly one
  character after the percent sign, by the rule that an
  <code>infer</code> followed directly by another captures one
  character. A rest parameter typed as a tuple, from
  <a href="/typescript/ts-functions">Functions</a>, turns the tuple into
  a fixed argument list, which is why the second error counts arguments.
  A template ending in a lone <code>%</code> matches nothing, and an
  unknown code like <code>%x</code> consumes no argument. The run-time
  twin must make the same choices:
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function format(template, ...args) {
  let out = "";
  let next = 0;
  for (let i = 0; i &lt; template.length; i++) {
    const ch = template[i];
    if (ch !== "%" || i === template.length - 1) { out += ch; continue; }
    const code = template[++i];
    if (code === "%") out += "%";
    else if (code === "s") out += String(args[next++]);
    else if (code === "d") out += String(Math.trunc(args[next++]));
    else out += "%" + code;
  }
  return out;
}

console.log(format("%s is %d%% full", "disk", 93.7));
console.log(format("%%d and %x"));
console.log(format("100%"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>disk is 93.7% full</code>, <code>%d and %x</code>, <code>100</code></li>
    <li data-choice="b"><code>disk is 93% full</code>, <code>%d and %x</code>, <code>100%</code></li>
    <li data-choice="c"><code>disk is 93% full</code>, <code>%undefined and %x</code>, <code>100%</code></li>
    <li data-choice="d"><code>disk is 94%% full</code>, <code>%d and </code>, <code>100%</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>%d</code> truncates 93.7 to 93, and <code>%%</code> prints one
      percent sign. In <code>"%%d"</code> the first two characters form the
      escape, so the <code>d</code> is plain text, which is why
      <code>FormatArgs&lt;"%%d and %x"&gt;</code> is <code>[]</code> and the
      call takes no arguments. <code>%x</code> is not a known code and is
      copied as is, and a trailing <code>%</code> is kept. Every choice the
      loop makes matches a branch of the type.
    </p>
  </div>
</div>

<h3>Typed event maps</h3>
<p>
  <a href="/typescript/ts-generics">Generics</a> typed an emitter with
  <code>on&lt;K extends keyof Events&gt;(name: K, handler: (payload:
  Events[K]) =&gt; void)</code>. That covers the common case. Two
  real-world needs go further, and both are small type-level programs.
</p>
<p>
  The first is events with no payload. With
  <code>emit(name, payload)</code>, an event like <code>"app:ready"</code>
  forces callers to pass <code>undefined</code>. Computing the rest of the
  argument list fixes it:
</p>
<pre><code>interface Events {
  "user:created": { id: string; email: string };
  "user:deleted": { id: string };
  "order:paid": { orderId: string; amount: number };
  "app:ready": void;
}

type EmitArgs&lt;K extends keyof Events&gt; = Events[K] extends void ? [] : [payload: Events[K]];
declare function emit&lt;K extends keyof Events&gt;(name: K, ...args: EmitArgs&lt;K&gt;): void;

emit("app:ready");                                   <span class="c">// fine</span>
emit("order:paid");

error TS2554: Expected 2 arguments, but got 1.</code></pre>
<p>
  The second is wildcard listeners: a logger that wants every
  <code>user:</code> event. The valid patterns can be computed from the
  map, with <code>infer</code> pulling out the part before the colon:
</p>
<pre><code>type Domain&lt;K&gt; = K extends &#96;&#36;{infer D}:&#36;{string}&#96; ? D : never;
type Wildcard = &#96;&#36;{Domain&lt;keyof Events&gt;}:*&#96; | "*";
<span class="c">// "user:*" | "order:*" | "app:*" | "*"</span>

type Matching&lt;P extends string&gt; =
  P extends "*" ? keyof Events :
  P extends &#96;&#36;{infer D}:*&#96; ? Extract&lt;keyof Events, &#96;&#36;{D}:&#36;{string}&#96;&gt; :
  Extract&lt;keyof Events, P&gt;;

type Listener&lt;P extends string&gt; = (
  ...args: { [K in Matching&lt;P&gt;]: [payload: Events[K], name: K] }[Matching&lt;P&gt;]
) =&gt; void;

declare function on&lt;P extends keyof Events | Wildcard&gt;(pattern: P, listener: Listener&lt;P&gt;): () =&gt; void;</code></pre>
<p>
  <code>Domain</code> distributes over the union of event names, so
  <code>Wildcard</code> lists one pattern per domain. <code>Matching</code>
  turns a pattern back into the event names it covers, using
  <code>Extract</code> with a template type as the filter. The listener's
  arguments are the interesting part: the mapped type builds one tuple per
  matching event, <code>[payload, name]</code>, and indexing it with the
  key union turns those tuples into a union of argument lists. Since
  TypeScript 4.6 the checker can narrow parameters that are destructured
  from such a union, so checking <code>name</code> narrows
  <code>payload</code>:
</p>
<pre><code>on("user:*", (payload, name) =&gt; {
  if (name === "user:created") {
    payload;   <span class="c">// { id: string; email: string }</span>
  } else {
    payload;   <span class="c">// { id: string }</span>
  }
});

on("user:updated", () =&gt; {});

error TS2345: Argument of type '"user:updated"' is not assignable to parameter of type 'keyof Events | Wildcard'.</code></pre>
<p>
  The event map is written once, and every name, pattern and payload is
  derived from it. Adding <code>"user:renamed"</code> to the interface
  makes <code>"user:*"</code> listeners receive it, with the right payload
  type, without touching anything else. The run-time half is the
  exercise "A bus with wildcard listeners".
</p>

<h3>Typed queries</h3>
<p>
  Query builders are where type-level programming is most visible in
  everyday libraries. The idea: describe the database once as a type, and
  let each step of the builder compute the type of the next.
</p>
<pre><code>interface DB {
  users: { id: number; email: string; age: number; teamId: number | null };
  teams: { id: number; name: string };
}
type Op = "=" | "!=" | "&gt;" | "&lt;";

interface Query&lt;Table extends keyof DB, Row&gt; {
  select&lt;C extends keyof DB[Table]&gt;(...columns: C[]): Query&lt;Table, Pick&lt;DB[Table], C&gt;&gt;;
  where&lt;C extends keyof DB[Table]&gt;(column: C, op: Op, value: DB[Table][C]): Query&lt;Table, Row&gt;;
  run(): Promise&lt;Row[]&gt;;
}
declare function from&lt;T extends keyof DB&gt;(table: T): Query&lt;T, DB[T]&gt;;

const rows = await from("users").select("id", "email").where("age", "&gt;", 18).run();
<span class="c">// rows: Pick&lt;{ id: number; email: string; age: number; teamId: number | null }, "id" | "email"&gt;[]</span>

from("users").select("id", "emial");

error TS2345: Argument of type '"emial"' is not assignable to parameter of type '"id" | "email" | "age" | "teamId"'.

from("users").where("age", "&gt;", "18");

error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.</code></pre>
<p>
  The builder carries two pieces of state in its type parameters: which
  table it reads, and the shape of a result row. <code>select</code>
  returns a builder with a narrower <code>Row</code>;
  <code>where</code> keeps the row and checks the value against the
  column's type. It is the same move as the builder in
  <a href="/typescript/ts-advanced-generics">Advanced generics</a> that
  remembered which steps had run, applied to data instead of steps.
  Libraries such as Kysely are built this way, with more steps (joins
  add tables to the state, aliases rename columns) on the same principle.
</p>
<p>
  The other style takes the query as a string. Parsing all of SQL in types
  is out of reach, but a small subset shows the shape, and one more
  technique: an error message you write yourself.
</p>
<pre><code>type Trim&lt;S extends string&gt; =
  S extends &#96; &#36;{infer R}&#96; ? Trim&lt;R&gt; : S extends &#96;&#36;{infer L} &#96; ? Trim&lt;L&gt; : S;
type Columns&lt;S extends string&gt; =
  S extends &#96;&#36;{infer H},&#36;{infer T}&#96; ? [Trim&lt;H&gt;, ...Columns&lt;T&gt;] : [Trim&lt;S&gt;];
type Parsed&lt;Q extends string&gt; = Q extends &#96;select &#36;{infer Cols} from &#36;{infer Table}&#96;
  ? { cols: Columns&lt;Cols&gt;[number]; table: Trim&lt;Table&gt; }
  : never;

type Check&lt;Q extends string&gt; =
  [Parsed&lt;Q&gt;] extends [never] ? "expected: select &lt;columns&gt; from &lt;table&gt;" :
  Parsed&lt;Q&gt;["table"] extends keyof DB
    ? [Exclude&lt;Parsed&lt;Q&gt;["cols"], keyof DB[Parsed&lt;Q&gt;["table"]]&gt;] extends [never]
      ? Q
      : &#96;unknown column: &#36;{Exclude&lt;Parsed&lt;Q&gt;["cols"], keyof DB[Parsed&lt;Q&gt;["table"]]&gt;}&#96;
    : &#96;unknown table: &#36;{Parsed&lt;Q&gt;["table"]}&#96;;

declare function sql&lt;Q extends string&gt;(query: Check&lt;Q&gt;): Promise&lt;RowOf&lt;Q&gt;[]&gt;;

sql("select id, emial from users");

error TS2345: Argument of type '"select id, emial from users"' is not assignable to parameter of type '"unknown column: emial"'.

sql("select id from user");

error TS2345: Argument of type '"select id from user"' is not assignable to parameter of type '"unknown table: user"'.</code></pre>
<p>
  <code>Check</code> returns the query itself when it is valid, so the
  argument fits. When it is not, it returns a string literal that says
  what is wrong, and no argument can fit that, so the compiler prints the
  message in its error. (<code>RowOf</code>, left out here, picks the
  columns from the table the same way.) This is the closest the type
  level comes to <code>throw new Error("...")</code>, and it is far kinder
  than an error about <code>never</code>. The brackets around
  <code>[Parsed&lt;Q&gt;]</code> and the <code>Exclude</code> stop
  distribution, so each test asks about the whole union at once.
</p>

<h3>Branded types, as far as this chapter needs</h3>
<p>
  Type-level APIs often need to tell apart two values with the same
  shape. A user id and an order id are both strings, so structural typing,
  from <a href="/typescript/ts-structural-typing">Structural typing</a>,
  lets one stand in for the other. A <b>brand</b> adds a member that only
  the type system sees:
</p>
<pre><code>declare const brand: unique symbol;
type Brand&lt;T, Name extends string&gt; = T &amp; { readonly [brand]: Name };

type UserId = Brand&lt;string, "UserId"&gt;;
type OrderId = Brand&lt;string, "OrderId"&gt;;

function asUserId(raw: string): UserId {
  if (!/^u_[a-z0-9]+$/.test(raw)) throw new Error("not a user id: " + raw);
  return raw as UserId;
}

declare function loadUser(id: UserId): void;
loadUser(asUserId("u_42"));     <span class="c">// fine</span>
loadUser("u_42");

error TS2345: Argument of type 'string' is not assignable to parameter of type 'UserId'.
  Type 'string' is not assignable to type '{ readonly [brand]: "UserId"; }'.</code></pre>
<p>
  A plain string lacks the brand member, so it does not fit. An
  <code>OrderId</code> has the member with a different name in it, so it
  does not fit either. The <code>unique symbol</code> key cannot be
  written anywhere else, so the only way to make a <code>UserId</code> is
  the cast inside <code>asUserId</code>, and that is where the check lives.
  Put <code>id: UserId</code> in the <code>DB</code> interface above and
  <code>where("id", "=", orderId)</code> stops compiling, with no change to
  the builder.
</p>

<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>type UserId = string &amp; { readonly __brand: "UserId" };

const id = "u_42" as UserId;
console.log(typeof id, id.length);
console.log(JSON.stringify({ id }));
console.log(id === "u_42");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>string 4</code>, <code>{"id":"u_42"}</code>, <code>true</code></li>
    <li data-choice="b"><code>object 4</code>, <code>{"id":{"__brand":"UserId"}}</code>, <code>false</code></li>
    <li data-choice="c"><code>string 4</code>, <code>{"id":"u_42","__brand":"UserId"}</code>, <code>true</code></li>
    <li data-choice="d"><code>object undefined</code>, <code>{"id":"u_42"}</code>, <code>false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The brand exists only in the type. After compilation,
      <code>as UserId</code> is gone and <code>id</code> is the string
      <code>"u_42"</code>: no wrapper, no extra property, no cost. That is
      the point of a brand, and also its limit. Nothing stops a careless
      <code>as UserId</code> elsewhere, so a brand is as trustworthy as the
      functions allowed to create it. Weighing brands against other ways of
      getting nominal behaviour is the subject of
      <a href="/typescript/ts-structural-vs-nominal">Structural vs nominal
      typing</a>.
    </p>
  </div>
</div>

<h3>Testing type-level code</h3>
<p>
  A type-level function has inputs and outputs like any other, so it
  needs tests like any other. The community collection of puzzles known
  as type challenges popularised a format that needs no library at all.
  Each case is an <code>Expect&lt;Equal&lt;Actual, Expected&gt;&gt;</code>
  in a tuple, and inputs that must be rejected sit under
  <code>// @ts-expect-error</code>:
</p>
<pre><code>type Expect&lt;T extends true&gt; = T;

type cases = [
  Expect&lt;Equal&lt;ParamNames&lt;"/users/:id/posts/:postId"&gt;, "id" | "postId"&gt;&gt;,
  Expect&lt;Equal&lt;ParamNames&lt;"/about"&gt;, never&gt;&gt;,
  Expect&lt;Equal&lt;Add&lt;2, 3&gt;, 6&gt;&gt;,
];

error TS2344: Type 'false' does not satisfy the constraint 'true'.

<span class="c">// @ts-expect-error: params must match the route</span>
href("/users/:id", {});</code></pre>
<p>
  The third case is wrong on purpose, and the error points at it.
  <a href="/typescript/ts-testing-typed-code">Testing typed code</a>
  introduced this <code>Equal</code> and how to run such files in CI. It
  also said you did not need to derive it. Here, where your own types are
  the product, it is worth knowing why it works.
</p>

<h4>Why the obvious Equal is not enough</h4>
<p>
  The first idea is "each type extends the other":
</p>
<pre><code>type NaiveEqual&lt;A, B&gt; = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

type Equal&lt;X, Y&gt; =
  (&lt;T&gt;() =&gt; T extends X ? 1 : 2) extends (&lt;T&gt;() =&gt; T extends Y ? 1 : 2) ? true : false;</code></pre>
<table>
  <tr><th>Question</th><th><code>NaiveEqual</code></th><th><code>Equal</code></th></tr>
  <tr><td><code>any</code> and <code>string</code></td><td><code>true</code></td><td><code>false</code></td></tr>
  <tr><td><code>{ readonly a: 1 }</code> and <code>{ a: 1 }</code></td><td><code>true</code></td><td><code>false</code></td></tr>
  <tr><td><code>1 | 2</code> and <code>2 | 1</code></td><td><code>true</code></td><td><code>true</code></td></tr>
  <tr><td><code>{ a: 1 } &amp; { b: 2 }</code> and <code>{ a: 1; b: 2 }</code></td><td><code>true</code></td><td><code>false</code></td></tr>
</table>
<p>
  Mutual assignability is the wrong question, because <code>any</code> is
  assignable both ways to everything and <code>readonly</code> does not
  affect assignability. A test that compares with it would pass when your
  type has silently turned into <code>any</code>, the failure you most
  want to catch. (The brackets matter too: without them,
  <code>NaiveEqual</code> distributes, and comparing <code>1 | 2</code>
  with <code>1</code> gives <code>boolean</code>.)
</p>
<p>
  The working version compares two generic function types. Inside each,
  <code>T extends X ? 1 : 2</code> cannot be evaluated, because
  <code>T</code> is unknown until the function is called, so it stays a
  <b>deferred</b> conditional type. To decide whether one deferred
  conditional is assignable to another, the checker has a stricter rule:
  the types after <code>extends</code> must be <em>identical</em>, not
  merely assignable. Identity is the compiler's internal "same type"
  relation, and under it <code>any</code> is identical only to
  <code>any</code>, and a <code>readonly</code> property differs from a
  mutable one. So the whole expression is <code>true</code> only when
  <code>X</code> and <code>Y</code> are identical.
</p>
<p>
  That rule explains the last row too. An intersection is a different
  type from the flattened object, even though both describe the same
  values, so <code>Equal</code> says <code>false</code>. When a test fails
  this way, wrap the actual type in <code>Prettify</code> and compare
  again: <code>Equal&lt;Prettify&lt;{ a: 1 } &amp; { b: 2 }&gt;, { a: 1; b: 2
  }&gt;</code> is <code>true</code>.
</p>

<h3>Debugging types</h3>
<p>
  There is no debugger and no <code>console.log</code>, but there are four
  ways to see what a type computed.
</p>
<p>
  <b>Hover, and know what it hides.</b> Hovering an alias name shows its
  definition expanded. Hovering a <em>value</em> often shows only the alias
  application:
</p>
<pre><code>declare const a: Params&lt;"/teams/:teamId/members/:memberId"&gt;;
<span class="c">// hover a:  Params&lt;"/teams/:teamId/members/:memberId"&gt;</span>

declare const b: Prettify&lt;Params&lt;"/teams/:teamId/members/:memberId"&gt;&gt;;
<span class="c">// hover b:  { teamId: string; memberId: string; }</span></code></pre>
<p>
  The compiler keeps the name of an alias when it can, because a name is
  usually more useful than a long expansion. <code>Prettify</code> forces
  the expansion: the mapped type builds a fresh object type with the same
  keys and values, and the intersection with <code>{}</code>, which
  changes nothing about the values, gives the result no alias name to
  display. Checked on the same compiler, the mapped type without
  <code>&amp; {}</code> still showed as <code>Prettify&lt;...&gt;</code>.
</p>
<p>
  <b>Make an error print it.</b> Assigning a value that cannot fit makes
  the compiler describe the target type in the message. Error messages
  keep alias names too, so probe the expanded form:
</p>
<pre><code>const probe: ParamNames&lt;"/teams/:teamId/members/:memberId"&gt; = "probe";

error TS2322: Type '"probe"' is not assignable to type '"teamId" | "memberId"'.</code></pre>
<p>
  This works in any editor and in CI logs. Long unions are cut short with
  <code>... 372 more ...</code>; the compiler option
  <code>noErrorTruncation</code> prints them in full.
</p>
<p>
  <b>Name the intermediate steps.</b> When a type gives
  <code>never</code>, the bug is usually one pattern that did not match.
  Evaluate a single step by hand, with a marker string in the false branch
  so a failed match cannot be mistaken for anything else:
</p>
<pre><code>type Step1 = "/teams/:teamId/members/:memberId" extends &#96;&#36;{string}:&#36;{infer Param}/&#36;{infer Rest}&#96;
  ? [Param, Rest]
  : "no match";

const probe1: Step1 = "probe";

error TS2322: Type 'string' is not assignable to type '["teamId", "members/:memberId"]'.</code></pre>
<p>
  That is the dry-run table, produced by the compiler one row at a time.
  The same habit makes big types readable for good: a chain of small named
  aliases, each one testable with <code>Equal</code>, beats one nested
  expression.
</p>
<p>
  <b>Use <code>// ^?</code> in the Playground.</b> In the TypeScript
  Playground, a comment line containing <code>^?</code> placed under an
  identifier shows that identifier's type inline, and keeps showing it as
  you edit. The handbook's examples are written with the same notation,
  called twoslash, and editor extensions exist that do the same in a
  normal project:
</p>
<pre><code>type Blog = Params&lt;"/blog/:year/:slug?"&gt;;
<span class="c">//   ^?</span></code></pre>

<h3>When type-level code is worth it</h3>
<p>
  Every example in this chapter has a cheaper alternative, and choosing
  well is most of the skill. There are three tools.
</p>
<ul>
  <li><b>Type-level code</b> checks values written in the source:
  literals, call shapes, configuration objects. It costs compile time,
  error messages that only its authors find obvious, and a maintenance
  burden on whoever reads it next.</li>
  <li><b>A run-time check</b> checks values that arrive while the program
  runs: request bodies, files, environment variables. No type, however
  clever, can do this job, because types are erased before the data
  exists; <a href="/typescript/ts-runtime-validation">Runtime
  validation</a> covers schemas that check the data and give you its type
  in one step.</li>
  <li><b>Code generation</b> reads a source of truth that lives outside
  TypeScript (a database schema, an OpenAPI document, a folder of route
  files, a GraphQL schema) and writes plain, boring types from it. The
  types are fast to check and easy to read, and they are only as fresh as
  the last time the generator ran.</li>
</ul>

<figure>
  <svg viewBox="0 0 700 380" class="dg" role="img" aria-label="Decision chart. Does the value arrive at run time? If yes, use a run-time check. If no: does the truth live outside TypeScript, such as a database schema or route files? If yes, use code generation. If no: is it a literal written in source and used at many call sites? If yes, use type-level code. If no, use a plain type and a test.">
    <g class="rough">
      <rect class="box" x="20" y="20" width="330" height="60" rx="8" />
      <rect class="box" x="20" y="130" width="330" height="60" rx="8" />
      <rect class="box" x="20" y="240" width="330" height="60" rx="8" />
      <rect class="boxg" x="430" y="20" width="250" height="60" rx="8" />
      <rect class="boxg" x="430" y="130" width="250" height="60" rx="8" />
      <rect class="boxg" x="430" y="240" width="250" height="60" rx="8" />
      <rect class="boxy" x="20" y="330" width="330" height="40" rx="8" />
    </g>
    <line class="ln" x1="350" y1="50" x2="426" y2="50" marker-end="url(#arrow)" />
    <line class="ln" x1="350" y1="160" x2="426" y2="160" marker-end="url(#arrow)" />
    <line class="ln" x1="350" y1="270" x2="426" y2="270" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="80" x2="185" y2="126" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="190" x2="185" y2="236" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="300" x2="185" y2="326" marker-end="url(#arrow)" />
    <text class="lbl" x="185" y="46" text-anchor="middle" style="font-size:14px">Does the value arrive at run time?</text>
    <text class="sm" x="185" y="66" text-anchor="middle">requests, files, users, env</text>
    <text class="lbl" x="185" y="156" text-anchor="middle" style="font-size:14px">Does the truth live outside TypeScript?</text>
    <text class="sm" x="185" y="176" text-anchor="middle">DB schema, OpenAPI, route files</text>
    <text class="lbl" x="185" y="266" text-anchor="middle" style="font-size:14px">A literal in source, many call sites?</text>
    <text class="sm" x="185" y="286" text-anchor="middle">routes, format strings, event names</text>
    <text class="lbl" x="555" y="55" text-anchor="middle" style="font-size:14px">Run-time check (a schema)</text>
    <text class="lbl" x="555" y="165" text-anchor="middle" style="font-size:14px">Code generation</text>
    <text class="lbl" x="555" y="275" text-anchor="middle" style="font-size:14px">Type-level code</text>
    <text class="lbl" x="185" y="355" text-anchor="middle" style="font-size:14px">A plain type and a unit test</text>
    <text class="sm" x="388" y="42" text-anchor="middle">yes</text>
    <text class="sm" x="388" y="152" text-anchor="middle">yes</text>
    <text class="sm" x="388" y="262" text-anchor="middle">yes</text>
    <text class="sm" x="200" y="108">no</text>
    <text class="sm" x="200" y="218">no</text>
    <text class="sm" x="200" y="318">no</text>
  </svg>
  <figcaption>Ask in this order. Data from outside always needs a run-time check, whatever else you add; type-level code is the last resort for what neither of the first two covers, not the first.</figcaption>
</figure>

<p>
  Apply it to this chapter. The route parser is a good fit for a small
  app: the patterns are literals, there are many <code>href</code> calls,
  and the parser is twenty lines. With four hundred routes defined by
  files on disk, code generation fits better: a script writes a union of
  every route and its parameters, and the checker only compares strings.
  Some frameworks do exactly that for their typed links. A string SQL
  parser is a fine teaching example and a poor production choice: real
  SQL is too large a grammar, so tools either use a builder or generate
  types from the database or from the queries themselves.
</p>
<p>
  Three costs to weigh before writing a clever type:
</p>
<ul>
  <li><b>Errors.</b> A wrong call to <code>href</code> gives a clear
  message. A bug <em>inside</em> <code>ParamNames</code> gives
  <code>never</code> in someone else's file. Write custom messages, like
  <code>Check</code>'s, wherever a user can get it wrong.</li>
  <li><b>Compile time.</b> Every distinct input is a new instantiation.
  The previous chapter measured this and showed how to keep it down;
  <a href="/typescript/ts-build-performance">Type-checking performance</a>
  covers whole projects.</li>
  <li><b>People.</b> The next developer has to read and change it. If the
  type needs a comment longer than the run-time code it protects, a test
  is probably the better trade.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Advanced TypeScript interviews tend to ask for one small type-level
  program and then probe whether you know when not to write one.
</p>

<h4>1. Is TypeScript's type system a programming language?</h4>
<p>
  <b>Model answer.</b> "In effect, yes: a small, purely functional one
  that the compiler runs while checking. Literal types are its values,
  generic aliases are functions, conditional types are
  <code>if</code>, <code>infer</code> is pattern matching, recursion is
  the only loop and tuples are the lists. It has been shown to be Turing
  complete. It has no mutation, no arithmetic of its own, and its only
  output is a type or a compile error."
</p>
<p>
  <b>Follow-up: how do you do arithmetic in it?</b> "With tuple lengths,
  because a tuple's <code>length</code> is a literal type. Build a tuple
  of <code>n</code> elements, concatenate two for addition, use
  <code>infer</code> on a rest element for subtraction. It only works for
  whole non-negative numbers up to about a thousand, and a wide
  <code>number</code> input silently gives wrong answers unless you guard
  for it with <code>number extends N</code>."
</p>

<h4>2. Type href(path, params) so params must match the route's parameters.</h4>
<p>
  <b>Model answer.</b> "A recursive template pattern extracts the names:
  match <code>&#96;&#36;{string}:&#36;{infer Param}/&#36;{infer Rest}&#96;</code>,
  return <code>Param</code> in a union with the recursion on
  <code>Rest</code>, and handle the last parameter with a second pattern.
  A mapped type over that union gives the object type, and
  <code>href&lt;Path extends string&gt;(path: Path, params:
  Params&lt;Path&gt;)</code> infers <code>Path</code> as a literal from
  the first argument."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Most candidates stop there. Ask what happens when the path is a
  <code>string</code> variable: <code>ParamNames&lt;string&gt;</code> is
  <code>never</code>, <code>Params</code> becomes <code>{}</code>, and
  every call compiles, including one with no params at all. A
  <code>string extends Path</code> guard that falls back to
  <code>Record&lt;string, string&gt;</code> is what separates a demo from
  something you can ship.
</div>
<p>
  <b>Follow-up: how do you keep the type and the run-time parser in
  agreement?</b> "Write them in the same shape, branch for branch, and test
  the same inputs against both: type tests with <code>Equal</code> for the
  type, unit tests for the function. Edge cases like a duplicate name or a
  colon inside a segment must give the same answer, or the type is lying."
</p>

<h4>3. How does Equal&lt;A, B&gt; work, and why not mutual extends?</h4>
<p>
  <b>Model answer.</b> "Mutual assignability lets <code>any</code> equal
  everything and ignores <code>readonly</code>, so tests would pass when a
  type had collapsed to <code>any</code>. The usual <code>Equal</code>
  compares <code>&lt;T&gt;() =&gt; T extends X ? 1 : 2</code> with the same
  function over <code>Y</code>. Those conditionals are deferred, because
  <code>T</code> is unknown, and the checker relates two deferred
  conditionals only if their <code>extends</code> types are identical, so
  the result is true only for identical types."
</p>
<p>
  <b>Follow-up: why is Equal&lt;{ a: 1 } &amp; { b: 2 }, { a: 1; b: 2 }&gt;
  false?</b> "Identity is stricter than meaning: an intersection is a
  different type from the flattened object, even though both accept the
  same values. In a test I flatten the actual type with a
  <code>Prettify</code> mapped type before comparing, or I compare with
  an expected type written as the same intersection."
</p>

<h4>4. When would you generate types instead of computing them?</h4>
<p>
  <b>Model answer.</b> "When the source of truth is outside TypeScript, or
  large. A database schema, an OpenAPI document or a folder of route files
  can be turned into plain types by a script. Those types check fast, read
  clearly and give simple errors. Type-level computation suits small
  grammars written as literals in source. Data that arrives at run time
  needs a run-time check either way."
</p>
<p>
  <b>Follow-up: what is the cost of code generation?</b> "A build step that
  can go stale: if someone changes the schema and does not rerun the
  generator, the types lie. I run it in CI and fail the build when the
  generated files differ from what is committed, or generate on every
  build so there is nothing to forget."
</p>

<p><b>How to recognise a type-level question in the wild:</b></p>
<ul>
  <li>A string argument with structure (<code>"/users/:id"</code>, <code>"%s: %d"</code>, <code>"user:*"</code>, <code>"select ... from ..."</code>) and a second argument that depends on it.</li>
  <li>"Make this a compile error" about a value that is written in the source, not one that arrives at run time.</li>
  <li>A type that works on literals but accepts anything once the input is a variable: a missing guard for the wide type.</li>
  <li>A type test that passes even though the type is obviously wrong: a weak <code>Equal</code>, or a type that became <code>any</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Types are values in a
  small functional language the compiler runs: conditionals are
  <code>if</code>, recursion is the loop, tuples are lists and their
  lengths are numbers. I use it to check literals written in source, like
  routes and format strings, I guard every parser against the wide type,
  test it with a strict <code>Equal</code>, and reach for a run-time check
  or code generation whenever the truth lives outside the source."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Map <code>if</code>, destructuring, a loop, an array and its length to their type-level forms.</li>
    <li>Write <code>Add</code> and <code>Subtract</code> with tuples, and explain why <code>Add&lt;number, 1&gt;</code> is <code>1</code> without a guard.</li>
    <li>Trace <code>ParamNames</code> on a two-parameter route, step by step, and say what it gives for a <code>string</code>.</li>
    <li>Type a function whose argument count depends on a format string, using a tuple as a rest parameter.</li>
    <li>Explain how a union of argument tuples lets one parameter narrow another in a wildcard listener.</li>
    <li>Use a string literal as a parameter type to give a custom compile error.</li>
    <li>Say what a brand costs at run time and where the one unchecked cast lives.</li>
    <li>Explain why <code>Equal</code> uses generic functions, and list two cases where mutual extends gets it wrong.</li>
    <li>Use <code>Prettify</code>, a probe error and an intermediate alias to see inside a type.</li>
    <li>Choose between type-level code, a run-time check and code generation for a given problem, and say why.</li>
  </ul>
</div>`,
};
