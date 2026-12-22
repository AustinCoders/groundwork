import type { Chapter } from "../types";

export const tsEnumsLiterals: Chapter = {
  id: "ts-enums-literals",
  num: "B6",
  title: "Enums & literal types",
  short: "Enums & literals",
  levels: ["beginner"],
  prerequisites: ["ts-setup-compiler", "ts-basic-types", "ts-union-intersection"],
  practice: ["ex-tsenum-compile", "ex-tsenum-members", "ex-tsenum-inline-const", "ex-tsenum-template-expand"],
  ready: true,
  subtitle: "Three ways to name a fixed set of values, and what each one leaves behind in your JavaScript.",
  body: `<h3>A fixed set of values</h3>
<p>
  A lot of program state is a choice from a short, closed list. An order
  is <code>"pending"</code>, <code>"paid"</code> or
  <code>"shipped"</code>. A button is <code>"sm"</code>,
  <code>"md"</code> or <code>"lg"</code>. A log line is
  <code>debug</code>, <code>info</code>, <code>warn</code> or
  <code>error</code>. In plain JavaScript these are usually strings, and
  strings have one big weakness: every string is accepted.
  <code>setStatus("payed")</code> runs, stores a status nothing else in
  the program understands, and fails somewhere far away.
</p>
<p>
  JavaScript developers have two old defences. One is discipline: write
  the strings carefully and hope. The other is a constants object, so
  that a typo becomes a missing property instead of a wrong value:
</p>
<pre><code>const Status = { Pending: "pending", Paid: "paid", Shipped: "shipped" };
setStatus(Status.Payed);   <span class="c">// undefined: still runs, but at least it is wrong loudly</span></code></pre>
<p>
  TypeScript gives you three tools for the same job, and this chapter is
  about choosing between them:
</p>
<ul>
  <li>a <b>union of literal types</b>, which exists only for the checker
  and disappears from the output;</li>
  <li>an <b>object marked <code>as const</code></b>, which is the
  JavaScript constants object above with a type derived from it;</li>
  <li>an <b>enum</b>, TypeScript's own syntax, which generates a runtime
  object for you.</li>
</ul>
<p>
  They overlap, and teams argue about them. The argument gets short once
  you know two things about each: what the checker does with it, and
  what JavaScript it leaves behind. The second matters more every year,
  because many tools now run TypeScript by deleting the types and
  nothing else.
</p>
<p class="sub">
  This chapter builds on two earlier ones. The chapter on basic types
  (B2) introduced literal types, widening and <code>as const</code>; the
  chapter on unions (B5) showed how a union is narrowed and checked for
  exhaustiveness. Both are used here without being taught again.
</p>

<h3>Unions of literals: the default</h3>
<p>
  The cheapest tool is a union of literal types. A string written in a
  type position is a type with exactly one value, and joining a few with
  <code>|</code> gives a type whose values are exactly that list:
</p>
<pre><code>type Status = "idle" | "loading" | "done";

function setStatus(s: Status) { <span class="c">/* ... */</span> }

setStatus("loading");   <span class="c">// fine</span>
setStatus("loadng");    <span class="c">// error</span></code></pre>
<pre><code>error TS2345: Argument of type '"loadng"' is not assignable to parameter of type 'Status'.</code></pre>
<p>
  For one line of code, callers pass plain strings as they would in
  JavaScript, the editor offers the three values as completions, and a
  typo is a compile error on the line that made it. Inside a <code>switch</code>, each
  <code>case</code> narrows the value, and the <code>never</code> check
  from B5 tells you when a new member is added and a branch is missing.
</p>
<p>
  Numbers and booleans work the same way. A die roll is
  <code>1 | 2 | 3 | 4 | 5 | 6</code>, and writing
  <code>const roll: Die = 7</code> gives
  <code>Type '7' is not assignable to type 'Die'</code>. The type
  <code>boolean</code> is itself nothing more than the union
  <code>true | false</code>.
</p>

<h4>What a literal union costs at run time</h4>
<p>
  Nothing. A type alias is erased, so the compiled file contains no
  trace of <code>Status</code>, and the call is still
  <code>setStatus("loading")</code>. There is no object to import, no
  lookup to perform, and nothing to keep in step with the type.
</p>
<p>
  The same fact is the union's one real weakness. Because nothing
  exists at run time, there is nothing to loop over. You cannot write
  "for each status, render an option", and you cannot ask "is this
  string from the URL one of the statuses?", because at run time the
  list is gone. When you need the values as well as the type, you have
  to write them down as a value, and then the question becomes how to
  avoid writing them down twice.
</p>

<h3>When you need the values at run time</h3>
<p>
  The naive fix keeps a type and an array side by side:
</p>
<pre><code>type Size = "sm" | "md" | "lg";
const SIZES = ["sm", "md", "lg"];   <span class="c">// must be kept in step by hand</span></code></pre>
<p>
  Add <code>"xl"</code> to one and forget the other, and nothing
  complains. The better fix is to write the list once, as the value, and
  ask the compiler to compute the type from it. That needs two small
  pieces of type syntax this course has not used yet.
</p>

<h4>typeof in a type position</h4>
<p>
  In JavaScript, <code>typeof x</code> is an operator that runs and
  returns a string such as <code>"object"</code>. TypeScript reuses the
  word in type positions with a different meaning: <b>the type the
  checker has inferred for this variable</b>.
</p>
<pre><code>const config = { port: 8080, host: "localhost" };

type Config = typeof config;   <span class="c">// { port: number; host: string }</span></code></pre>
<p>
  Which meaning applies depends on where the word stands. After
  <code>type X =</code>, or after a colon in an annotation, it is the
  type query and is erased. Anywhere an expression is expected, it is
  the JavaScript operator. Only variables and properties can follow the
  type query; <code>typeof f()</code> is not allowed, because types are
  never computed by running code.
</p>

<h4>Indexed access: reading one part of a type</h4>
<p>
  The second piece reads the type of a property, using the same square
  brackets JavaScript uses to read a value:
</p>
<pre><code>type Port = Config["port"];   <span class="c">// number</span></code></pre>
<p>
  For an array or tuple, the index can be the type <code>number</code>,
  which means "the type of any element". That is the piece we need.
  Combined with <code>as const</code> from B2, which keeps every element
  as its literal type:
</p>
<pre><code>const SIZES = ["sm", "md", "lg"] as const;   <span class="c">// readonly ["sm", "md", "lg"]</span>
type Size = (typeof SIZES)[number];          <span class="c">// "sm" | "md" | "lg"</span></code></pre>
<p>
  Read it inside out: take the type of <code>SIZES</code>, then the
  type of any element of it. Because <code>as const</code> made that a
  tuple of three literal types, "any element" is the union of the three.
  Now the array is the single source of truth. Add <code>"xl"</code> to
  it and <code>Size</code> grows by itself.
</p>
<p>
  Drop the <code>as const</code> and the trick quietly fails: the
  elements widen, <code>SIZES</code> is <code>string[]</code>, and
  <code>Size</code> is plain <code>string</code>. Nothing errors; you
  just lose the checking. Hover over a derived type once to confirm it
  is the union you expected.
</p>

<h4>Validating input against the list</h4>
<p>
  The point of having the values at run time is to check strings that
  arrive from outside: a URL parameter, a form field, a JSON body. The
  obvious line does not compile:
</p>
<pre><code>function toSize(input: string) {
  if (SIZES.includes(input)) { <span class="c">/* ... */</span> }
}</code></pre>
<pre><code>error TS2345: Argument of type 'string' is not assignable to parameter of type '"sm" | "md" | "lg"'.</code></pre>
<p>
  The error looks backwards at first. The checker reads
  <code>includes</code> on a tuple of sizes as "takes a size", so it
  refuses a <code>string</code>, even though asking whether an arbitrary
  string is in the list is exactly what you want to do. One clean way
  around it is to let <code>find</code> do the comparison. Comparing a
  <code>Size</code> with a <code>string</code> using
  <code>===</code> is allowed, and <code>find</code> returns an element
  of the array, so the result is already typed:
</p>
<div class="try" data-lang="ts">
  <pre><code>const SIZES = ["sm", "md", "lg"] as const;
type Size = (typeof SIZES)[number];

function toSize(input: string): Size | undefined {
  return SIZES.find((s) =&gt; s === input);
}

<span class="c">// One list drives both the menu and the validation.</span>
for (const s of SIZES) console.log("option:", s);

console.log(toSize("md"));
console.log(toSize("xl"));
console.log(toSize("MD"));</code></pre>
</div>
<p class="sub">
  Run it, then add <code>"xl"</code> to the array and run again: the
  menu, the validator and the <code>Size</code> type all change
  together. The chapter on narrowing (I2) shows a second way, a function
  that tells the checker "if I return true, this string is a
  <code>Size</code>".
</p>

<h3>Objects with as const: named constants</h3>
<p>
  A tuple gives you the values. Often you also want <em>names</em> for
  them, so code reads <code>Status.Paid</code> rather than a bare
  <code>"paid"</code>, and so a value can be renamed in one place. That
  is the JavaScript constants object from the first section, plus
  <code>as const</code>, plus one more piece of type syntax.
</p>

<h4>keyof: the names of a type's properties</h4>
<p>
  <code>keyof T</code> is the union of the property names of
  <code>T</code>, as string literal types:
</p>
<pre><code>type Key = keyof Config;          <span class="c">// "port" | "host"</span>
const k: Key = "url";             <span class="c">// error</span></code></pre>
<pre><code>error TS2322: Type '"url"' is not assignable to type '"port" | "host"'.</code></pre>
<p>
  Indexed access accepts a union as the index and gives the union of
  the answers, so <code>T[keyof T]</code> means "the type of any
  property value of <code>T</code>". Put the pieces together:
</p>
<pre><code>const Status = {
  Pending: "pending",
  Paid: "paid",
  Shipped: "shipped",
} as const;

type Status = (typeof Status)[keyof typeof Status];   <span class="c">// "pending" | "paid" | "shipped"</span>
type StatusName = keyof typeof Status;                <span class="c">// "Pending" | "Paid" | "Shipped"</span></code></pre>
<p>
  Reading the long line inside out once more: <code>typeof Status</code>
  is the object's type, whose properties are readonly literal types
  because of <code>as const</code>. <code>keyof</code> of that is the
  three names. Indexing the object type with all three names gives the
  union of the three values.
</p>

<h4>One name, two meanings</h4>
<p>
  The value and the type above are both called <code>Status</code>,
  and that is allowed. TypeScript keeps types and values in separate
  namespaces, so a name can mean one thing after a colon and another in
  an expression:
</p>
<pre><code>function setStatus(s: Status) { <span class="c">/* ... */</span> }   <span class="c">// the type: "pending" | "paid" | "shipped"</span>

setStatus(Status.Paid);   <span class="c">// the value: an ordinary object property</span>
setStatus("paid");        <span class="c">// also fine: the type is just a union of strings</span></code></pre>
<p>
  This pattern behaves almost exactly like the string enum you will meet
  in a moment, but it is plain JavaScript with types layered on top.
  When types are deleted, what is left is the constants object, which
  any runtime understands. Two cautions carry over from B2. First,
  <code>as const</code> only stops the <em>checker</em> from allowing
  writes; wrap the object in <code>Object.freeze</code> if you need the
  engine to refuse them too. Second, if you also want to check the
  object's shape, add <code>satisfies</code> after
  <code>as const</code>:
  <code>{ ... } as const satisfies Record&lt;string, string&gt;</code>
  checks every value is a string while keeping the literal types.
</p>

<h3>Enums</h3>
<p>
  An <b>enum</b> is TypeScript's built-in syntax for a named set of
  constants. It predates <code>as const</code> by years, and many
  codebases and libraries use it, so you need to read it fluently even
  if you rarely choose it.
</p>
<pre><code>enum Direction {
  Up,
  Down,
  Left,
  Right,
}

let heading: Direction = Direction.Up;   <span class="c">// Direction is a type and a value</span></code></pre>
<p>
  Members without an initializer are numbered automatically, starting at
  <code>0</code>, so <code>Up</code> is 0 and <code>Right</code> is 3.
  You can set a member's number, and the counting continues from the
  last number you set:
</p>
<pre><code>enum Code { A = 5, B, C = 10, D }   <span class="c">// A 5, B 6, C 10, D 11</span></code></pre>
<p>
  A <b>string enum</b> gives each member a string value. There is no
  sensible "next string", so every member needs an initializer, and a
  member after a string member with none is an error
  (<code>TS1061: Enum member must have initializer</code>):
</p>
<pre><code>enum OrderStatus {
  Pending = "pending",
  Paid = "paid",
  Shipped = "shipped",
}</code></pre>
<p>
  Like the <code>as const</code> object, one name is both a value
  (<code>Direction.Up</code>) and a type (<code>Direction</code>). When
  every member is a literal, as here, each member is also a type of its
  own, and the enum type is the union of its members. That is why the
  B5 exhaustiveness check works on enums unchanged: delete the
  <code>Down</code> branch of a switch and the checker reports
  <code>Argument of type 'Direction.Down' is not assignable to parameter
  of type 'never'</code>.
</p>

<h3>What an enum compiles to</h3>
<p>
  B1 listed the enum among the few TypeScript features that are not
  erased. Here is exactly what <code>tsc</code> writes for
  <code>Direction</code> and <code>OrderStatus</code>:
</p>
<pre><code>var Direction;
(function (Direction) {
    Direction[Direction["Up"] = 0] = "Up";
    Direction[Direction["Down"] = 1] = "Down";
    Direction[Direction["Left"] = 2] = "Left";
    Direction[Direction["Right"] = 3] = "Right";
})(Direction || (Direction = {}));

var OrderStatus;
(function (OrderStatus) {
    OrderStatus["Pending"] = "pending";
    OrderStatus["Paid"] = "paid";
    OrderStatus["Shipped"] = "shipped";
})(OrderStatus || (OrderStatus = {}));</code></pre>
<p>
  Three pieces of plain JavaScript are doing the work, and each one is
  worth understanding.
</p>
<p>
  <b>The wrapper.</b> The body is a function that is called at once,
  receiving the object to fill. The argument
  <code>Direction || (Direction = {})</code> reads "use the existing
  object, or create an empty one and store it". The first time, the
  <code>var</code> is still <code>undefined</code>, so an empty object
  is created. The reason for allowing an existing object is that an enum
  may be declared in several blocks with the same name, which TypeScript
  merges, and each block then adds its members to the one object. (Only
  one of the blocks may leave its first member without an initializer;
  otherwise two members would both claim 0, and the checker says so with
  <code>TS2432</code>.)
</p>
<p>
  <b>The assignment that returns a value.</b> In JavaScript an
  assignment is an expression, and its value is the value assigned. So
  <code>Direction["Up"] = 0</code> stores <code>Up: 0</code> and then
  evaluates to <code>0</code>.
</p>
<p>
  <b>The outer assignment.</b> That <code>0</code> becomes the key of a
  second assignment, <code>Direction[0] = "Up"</code>. One line has
  stored the mapping both ways. The string enum lines have no outer
  assignment, so they store one direction only.
</p>

<h4>Dry run: building the Direction object</h4>
<p>
  Trace the four statements of the function body by hand. Remember that
  object keys are always strings, so the number <code>0</code> used as a
  key becomes <code>"0"</code>.
</p>
<table>
  <tr><th>Statement</th><th>Inner assignment stores</th><th>It evaluates to</th><th>Outer assignment stores</th><th>Keys afterwards</th></tr>
  <tr><td>wrapper argument</td><td><code>Direction = {}</code></td><td><code>{}</code></td><td>nothing</td><td>none</td></tr>
  <tr><td><code>Up</code> line</td><td><code>Up: 0</code></td><td><code>0</code></td><td><code>"0": "Up"</code></td><td><code>0, Up</code></td></tr>
  <tr><td><code>Down</code> line</td><td><code>Down: 1</code></td><td><code>1</code></td><td><code>"1": "Down"</code></td><td><code>0, 1, Up, Down</code></td></tr>
  <tr><td><code>Left</code> line</td><td><code>Left: 2</code></td><td><code>2</code></td><td><code>"2": "Left"</code></td><td><code>0, 1, 2, Up, Down, Left</code></td></tr>
  <tr><td><code>Right</code> line</td><td><code>Right: 3</code></td><td><code>3</code></td><td><code>"3": "Right"</code></td><td><code>0, 1, 2, 3, Up, Down, Left, Right</code></td></tr>
</table>
<p class="sub">
  The last column is in the order <code>Object.keys</code> reports it.
  JavaScript lists keys that look like array indexes first, in numeric
  order, and the other keys after them in the order they were added. So
  the four numbers come first even though each was added after its name.
  The finished object has eight keys for four members.
</p>

<figure>
  <svg viewBox="0 0 700 330" class="dg" role="img" aria-label="Two enum objects. Direction, a numeric enum, maps each of Up, Down, Left, Right to 0, 1, 2, 3 with forward arrows, and maps each number back to its name with dashed reverse arrows. OrderStatus, a string enum, maps Pending, Paid, Shipped to their strings with forward arrows only.">
    <g class="rough">
      <rect class="box" x="30" y="70" width="120" height="40" rx="6" />
      <rect class="box" x="30" y="130" width="120" height="40" rx="6" />
      <rect class="box" x="30" y="190" width="120" height="40" rx="6" />
      <rect class="box" x="30" y="250" width="120" height="40" rx="6" />
      <rect class="boxg" x="250" y="70" width="70" height="40" rx="6" />
      <rect class="boxg" x="250" y="130" width="70" height="40" rx="6" />
      <rect class="boxg" x="250" y="190" width="70" height="40" rx="6" />
      <rect class="boxg" x="250" y="250" width="70" height="40" rx="6" />
      <rect class="box" x="390" y="70" width="120" height="40" rx="6" />
      <rect class="box" x="390" y="130" width="120" height="40" rx="6" />
      <rect class="box" x="390" y="190" width="120" height="40" rx="6" />
      <rect class="boxy" x="570" y="70" width="110" height="40" rx="6" />
      <rect class="boxy" x="570" y="130" width="110" height="40" rx="6" />
      <rect class="boxy" x="570" y="190" width="110" height="40" rx="6" />
    </g>
    <text class="lbl" x="175" y="36" text-anchor="middle" style="font-size:17px">enum Direction (numeric)</text>
    <text class="lbl" x="535" y="36" text-anchor="middle" style="font-size:17px">enum OrderStatus (string)</text>
    <text class="lbl" x="90" y="95" text-anchor="middle">"Up"</text>
    <text class="lbl" x="90" y="155" text-anchor="middle">"Down"</text>
    <text class="lbl" x="90" y="215" text-anchor="middle">"Left"</text>
    <text class="lbl" x="90" y="275" text-anchor="middle">"Right"</text>
    <text class="lbl" x="285" y="95" text-anchor="middle">0</text>
    <text class="lbl" x="285" y="155" text-anchor="middle">1</text>
    <text class="lbl" x="285" y="215" text-anchor="middle">2</text>
    <text class="lbl" x="285" y="275" text-anchor="middle">3</text>
    <line class="ln" x1="150" y1="82" x2="246" y2="82" marker-end="url(#arrow)" />
    <line class="ln" x1="150" y1="142" x2="246" y2="142" marker-end="url(#arrow)" />
    <line class="ln" x1="150" y1="202" x2="246" y2="202" marker-end="url(#arrow)" />
    <line class="ln" x1="150" y1="262" x2="246" y2="262" marker-end="url(#arrow)" />
    <line class="lng dash" x1="250" y1="100" x2="154" y2="100" marker-end="url(#arrow)" />
    <line class="lng dash" x1="250" y1="160" x2="154" y2="160" marker-end="url(#arrow)" />
    <line class="lng dash" x1="250" y1="220" x2="154" y2="220" marker-end="url(#arrow)" />
    <line class="lng dash" x1="250" y1="280" x2="154" y2="280" marker-end="url(#arrow)" />
    <text class="lbl" x="450" y="95" text-anchor="middle">"Pending"</text>
    <text class="lbl" x="450" y="155" text-anchor="middle">"Paid"</text>
    <text class="lbl" x="450" y="215" text-anchor="middle">"Shipped"</text>
    <text class="lbl" x="625" y="95" text-anchor="middle">"pending"</text>
    <text class="lbl" x="625" y="155" text-anchor="middle">"paid"</text>
    <text class="lbl" x="625" y="215" text-anchor="middle">"shipped"</text>
    <line class="ln" x1="510" y1="90" x2="566" y2="90" marker-end="url(#arrow)" />
    <line class="ln" x1="510" y1="150" x2="566" y2="150" marker-end="url(#arrow)" />
    <line class="ln" x1="510" y1="210" x2="566" y2="210" marker-end="url(#arrow)" />
    <text class="sm" x="198" y="64" text-anchor="middle">name to value</text>
    <text class="sm gr" x="198" y="312" text-anchor="middle">value to name (reverse)</text>
    <text class="sm" x="538" y="64" text-anchor="middle">name to value</text>
    <text class="sm rd" x="535" y="262" text-anchor="middle">no reverse mapping:</text>
    <text class="sm rd" x="535" y="280" text-anchor="middle">a value could collide with a name</text>
  </svg>
  <figcaption>A numeric enum is one object holding two maps: names to numbers, and numbers back to names. A string enum holds only the first. Every arrow is a real key on the object, which is why <code>Object.keys(Direction)</code> has eight entries.</figcaption>
</figure>

<p>
  There is nothing magic in that output, which means you can write it
  yourself. The function below builds the same object from a list of
  names. It is plain JavaScript, the kind of code an enum saves you
  from writing:
</p>
<div class="try">
  <pre><code>function makeNumericEnum(names) {
  const e = {};
  names.forEach((name, i) =&gt; {
    e[e[name] = i] = name;   <span class="c">// the same double assignment tsc emits</span>
  });
  return e;
}

const Direction = makeNumericEnum(["Up", "Down", "Left", "Right"]);
console.log(Direction.Left);              <span class="c">// name to number</span>
console.log(Direction[2]);                <span class="c">// number back to name</span>
console.log(Object.keys(Direction).join(" "));
console.log(Direction[Direction.Right]);  <span class="c">// round trip</span></code></pre>
</div>
<p class="sub">
  Try changing the function so it accepts a starting number, then make
  it continue counting after an explicit value the way
  <code>Code</code> did. The first exercise asks for the full rules,
  including string members.
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>enum Code { A = 5, B, C = 10, D }

console.log(Code.B, Code.D, Code[6], Code[7]);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 3 B D</code></li>
    <li data-choice="b"><code>6 11 B undefined</code></li>
    <li data-choice="c"><code>6 11 B C</code></li>
    <li data-choice="d"><code>6 7 B D</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Counting restarts from every explicit value: <code>B</code>
      follows 5, so it is 6, and <code>D</code> follows 10, so it is 11.
      The reverse map only has keys for numbers that some member
      actually holds. <code>Code[6]</code> is <code>"B"</code>, but no
      member is 7, so <code>Code[7]</code> is an ordinary missing
      property: <code>undefined</code>.
    </p>
  </div>
</div>

<h3>Reverse mappings and what they cost</h3>
<p>
  The reverse mapping is handy in one situation: turning a number back
  into something a human can read. A log line that says
  <code>direction=2</code> is less useful than one that says
  <code>direction=Left</code>, and <code>Direction[d]</code> produces
  the second. The same lookup can validate a number from outside:
  <code>typeof Direction[n] === "string"</code> is true only when some
  member holds <code>n</code>.
</p>
<p>
  The cost is that the object no longer describes the members cleanly.
  Anything that walks it sees both directions:
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>enum Direction { Up, Down, Left, Right }
enum OrderStatus { Pending = "pending", Paid = "paid", Shipped = "shipped" }

console.log(Object.keys(Direction).length);
console.log(Object.keys(OrderStatus).length);
console.log(Object.values(Direction).slice(0, 2).join(","));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>4, 3, 0,1</code></li>
    <li data-choice="b"><code>8, 6, Up,Down</code></li>
    <li data-choice="c"><code>8, 3, Up,Down</code></li>
    <li data-choice="d"><code>8, 3, 0,1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The numeric enum has a key per name and a key per number, eight in
      all. The string enum has only its three names. The surprise is the
      last line: the number keys <code>"0"</code> to <code>"3"</code>
      come first in key order, and their values are the names, so
      <code>Object.values</code> starts with <code>Up,Down</code>, not
      with numbers.
    </p>
  </div>
</div>
<p>
  So a dropdown built with <code>Object.keys(Direction)</code> shows
  eight options, four of them <code>"0"</code> to <code>"3"</code>. To
  list the real members of a numeric enum, filter out the keys that are
  numbers, for example by keeping the keys whose value is a number. The
  second exercise writes that filter so it also works for string enums
  and for enums that mix both.
</p>

<h4>Why string enums have no reverse mapping</h4>
<p>
  If <code>OrderStatus</code> had a reverse map, the line for
  <code>Paid</code> would also store <code>OrderStatus["paid"] =
  "Paid"</code>. That is harmless here, but nothing stops an enum like
  <code>{ A = "B", B = "A" }</code>, where the reverse entries would
  overwrite the members themselves. Numbers cannot collide that way,
  because a member name may not be a number. So TypeScript generates
  reverse entries only for numeric members. An enum that mixes number
  and string members (allowed, rarely a good idea) gets reverse entries
  for the numeric ones only.
</p>

<h4>A numeric enum accepts any number</h4>
<p>
  Enums have a type-checking gap that a union of literals does not.
  Current versions of the compiler reject a number <em>literal</em> that
  matches no member, but accept any value whose type is plain
  <code>number</code>:
</p>
<pre><code>let d: Direction = Direction.Up;
d = 2;              <span class="c">// fine: Left is 2</span>
d = 42;             <span class="c">// error TS2322: Type '42' is not assignable to type 'Direction'.</span>

const fromServer: number = 42;
d = fromServer;     <span class="c">// fine, and wrong</span></code></pre>
<p>
  The looseness is deliberate. Numeric enums are often used as bit
  flags, where members are powers of two and values are combined with
  <code>|</code>. <code>Read | Write</code> is a <code>number</code>
  that no single member holds, and it has to be storable in a variable
  of the enum's type. The price is that a number from a database or an
  API passes the checker whether or not it is a member.
</p>
<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>enum Level { Low = 1, High = 3 }

function label(l: Level): string {
  return Level[l] ?? "unknown";
}

const fromServer: number = 2;
console.log(label(Level.High), label(fromServer));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>High unknown</code></li>
    <li data-choice="b"><code>3 unknown</code></li>
    <li data-choice="c"><code>High Low</code></li>
    <li data-choice="d">It does not compile: <code>number</code> is not a <code>Level</code>.</li>
  </ul>
  <div class="predict__why">
    <p>
      It compiles, because a <code>number</code> is assignable to a
      numeric enum type. <code>Level[3]</code> uses the reverse map and
      gives <code>"High"</code>. No member is 2, so
      <code>Level[2]</code> is <code>undefined</code> and the fallback
      prints <code>unknown</code>. The checker never noticed that 2 was
      not a level: that check had to happen at run time.
    </p>
  </div>
</div>

<h4>String enums are stricter than strings</h4>
<p>
  String enums go the other way. TypeScript mostly compares types by
  shape, but each enum is treated as its own named type, so a matching
  raw string is refused:
</p>
<pre><code>let s: OrderStatus = OrderStatus.Paid;
s = "paid";   <span class="c">// error TS2322: Type '"paid"' is not assignable to type 'OrderStatus'.</span></code></pre>
<p>
  Two enums with identical members are not interchangeable either. Some
  teams like this, because every value comes through the enum; others
  find it clumsy, because a value from JSON must be converted before it
  can be passed anywhere. The reverse direction is fine:
  <code>const raw: string = OrderStatus.Paid</code> compiles, since
  every member is a string.
</p>

<h3>const enums: inlined, then gone</h3>
<p>
  The generated object costs a little code and one property lookup per
  use. A <b>const enum</b> removes both. Each use is replaced by the
  value itself, and the declaration produces no JavaScript at all:
</p>
<pre><code><span class="c">// source</span>
const enum Level { Low, Mid, High }
const l = Level.High;
console.log(l, Level.Low);

<span class="c">// emitted by tsc</span>
const l = 2 /* Level.High */;
console.log(l, 0 /* Level.Low */);</code></pre>
<p>
  Since no object exists, anything that needs one is refused:
  <code>Level[0]</code> gives
  <code>TS2476: A const enum member can only be accessed using a string
  literal</code>, and there is nothing to loop over. You get the
  checking of an enum and the zero runtime cost of a literal union.
</p>
<p>
  That sounds ideal, and for code compiled by <code>tsc</code> as one
  whole program it works. The trouble is the inlining step: to replace
  <code>Level.High</code> with <code>2</code>, the compiler has to know
  the value, and the value may live in another file.
</p>

<h4>Why per-file compilers cannot inline</h4>
<p>
  B1 described <code>isolatedModules</code>: many projects compile each
  file on its own with a fast transpiler such as esbuild, swc or Babel,
  and use <code>tsc</code> only to check. A per-file tool sees this:
</p>
<pre><code><span class="c">// app.ts</span>
import { Mode } from "./config";
console.log(Mode.Fast);   <span class="c">// what number is Mode.Fast? only config.ts knows</span></code></pre>
<p>
  It cannot open <code>config.ts</code>, so it cannot inline. The best
  it can do is leave <code>Mode.Fast</code> as a property read. That
  works only if <code>config.ts</code> really produces a
  <code>Mode</code> object at run time. If the const enum only exists in
  a declaration file, as when a library publishes
  <code>export declare const enum Mode</code> in its
  <code>.d.ts</code>, there is no object anywhere, and the read fails
  when the program runs. With <code>isolatedModules</code> on, the
  checker catches that case ahead of time:
</p>
<pre><code>error TS2748: Cannot access ambient const enums when 'isolatedModules' is enabled.</code></pre>
<p>
  For const enums declared in your own <code>.ts</code> files,
  <code>isolatedModules</code> takes the cautious route instead: in our
  test, <code>tsc</code> with the flag on emitted
  <code>const enum Level</code> as an ordinary enum object and left
  <code>Level.High</code> as a property read, exactly what a per-file
  tool can reproduce. The separate <code>preserveConstEnums</code>
  option asks for that object explicitly. Either way, the inlining that
  made const enums attractive is gone. So projects built by per-file
  tools, which is most front-end projects and anything run with type
  stripping, usually forbid const enums outright, and library authors
  are advised not to export them from public types.
</p>

<h3>erasableSyntaxOnly: TypeScript that strips cleanly</h3>
<p>
  B1 showed Node running <code>.ts</code> files by overwriting type
  syntax with spaces. That only works for syntax with no runtime
  meaning. An enum declaration is not a type: delete it and the
  <code>Direction</code> object is gone, and every
  <code>Direction.Up</code> crashes. So Node refuses the file before it
  runs a line:
</p>
<pre><code>$ node app.ts
SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not supported in strip-only mode</code></pre>
<p>
  A const enum gets the same error: it would have to be inlined, which
  is a rewrite, not a deletion. The <code>as const</code> object and the
  literal union run unchanged, since one is ordinary JavaScript and the
  other is pure type.
</p>
<p>
  Finding this out when the program starts is late. The
  <code>erasableSyntaxOnly</code> compiler option, added in TypeScript
  5.8, moves the error to the checker. It is easy to describe loosely,
  so here is what it does precisely:
</p>
<ul>
  <li>
    <b>It reports an error</b>, <code>TS1294: This syntax is not allowed
    when 'erasableSyntaxOnly' is enabled</code>, on each piece of
    TypeScript-only syntax that has runtime behaviour. In our test with
    the compiler used for this chapter, that was: enums, including
    const enums; namespaces that contain values; parameter properties
    such as <code>constructor(public x: number)</code>; the old
    angle-bracket assertion <code>&lt;number&gt;value</code>; and the
    CommonJS-style <code>import x = require("...")</code> and
    <code>export =</code> forms.
  </li>
  <li>
    <b>It does not change the output.</b> It is a check, like a lint
    rule built into the compiler. A file that passes compiles to the
    same JavaScript it did before.
  </li>
  <li>
    <b>It does not touch ambient declarations.</b>
    <code>declare enum</code> and <code>declare const enum</code>
    describe something that exists elsewhere and generate nothing, so
    they pass. So do namespaces that contain only types. (Using an
    ambient const enum is still caught by
    <code>isolatedModules</code>, as shown above.)
  </li>
  <li>
    <b>It does not check types any harder.</b> It is about syntax only,
    and it says nothing about whether the code is correct.
  </li>
</ul>
<p>
  Turn it on in any project whose code reaches a runtime by type
  stripping, together with <code>verbatimModuleSyntax</code> from B1.
  The fix for an enum it rejects is almost always the
  <code>as const</code> object, which keeps the names, the values and
  the derived type.
</p>

<h3>Choosing between the three</h3>
<p>
  Put side by side, the trade-offs are smaller than the arguments
  suggest:
</p>
<table>
  <tr><th></th><th>Literal union</th><th><code>as const</code> object</th><th>enum</th><th>const enum</th></tr>
  <tr><td>JavaScript emitted</td><td>none</td><td>the object you wrote</td><td>a generated object</td><td>none; uses inlined</td></tr>
  <tr><td>Values at run time (loop, validate)</td><td>no</td><td>yes</td><td>yes, plus reverse keys when numeric</td><td>no</td></tr>
  <tr><td>Callers may pass a raw value</td><td>yes</td><td>yes</td><td>numeric: any <code>number</code>; string: no</td><td>same as enum</td></tr>
  <tr><td>Survives type stripping</td><td>yes</td><td>yes</td><td>no</td><td>no</td></tr>
  <tr><td>Safe with per-file compilers</td><td>yes</td><td>yes</td><td>yes</td><td>not across files</td></tr>
  <tr><td>Named constants (<code>X.Paid</code>)</td><td>no</td><td>yes</td><td>yes</td><td>yes</td></tr>
</table>
<p>
  A rule that holds up well:
</p>
<ul>
  <li>
    <b>Start with a literal union.</b> Most closed lists are parameters
    and fields that only the checker needs to know about. It costs
    nothing and reads like the strings it stands for.
  </li>
  <li>
    <b>Move to an <code>as const</code> array or object</b> when the
    values are needed at run time or when names help, and derive the
    type from it so there is one source of truth.
  </li>
  <li>
    <b>Use an enum</b> when the codebase already does (consistency beats
    a marginal gain), when you want the strictness of a string enum, or
    for numeric codes where the reverse map earns its keep. Not when the
    project uses type stripping.
  </li>
  <li>
    <b>Avoid const enums</b> unless the whole project is compiled by
    <code>tsc</code> and never exports them.
  </li>
</ul>

<h4>Migrating an enum to an as const object</h4>
<p>
  The change is mechanical, and uses keep compiling:
</p>
<pre><code><span class="c">// before</span>
enum OrderStatus { Pending = "pending", Paid = "paid", Shipped = "shipped" }

<span class="c">// after</span>
const OrderStatus = { Pending: "pending", Paid: "paid", Shipped: "shipped" } as const;
type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];</code></pre>
<p>
  <code>OrderStatus.Paid</code> still works as a value and
  <code>OrderStatus</code> still works as a type. Two things change.
  The type now accepts the raw string <code>"paid"</code>, which is
  looser than the string enum was; usually that is welcome. And a
  numeric enum loses its reverse map, so any code that did
  <code>Direction[n]</code> needs a small lookup of its own. Search for
  index access on the enum before migrating one.
</p>

<h3>Template literal types</h3>
<p>
  Literal types can also be built from other literal types. A
  <b>template literal type</b> uses the same backtick syntax as a
  JavaScript template string, but in a type position, with types in the
  placeholders:
</p>
<pre><code>type Size = "sm" | "lg";
type Tone = "primary" | "danger";

type ButtonClass = &#96;btn-&#36;{Size}-&#36;{Tone}&#96;;
<span class="c">// "btn-sm-primary" | "btn-sm-danger" | "btn-lg-primary" | "btn-lg-danger"</span></code></pre>
<p>
  When a placeholder holds a union, the result has one member for each
  choice, and with several unions it has one member for every
  combination: two sizes times two tones gives four class names. The
  checker uses the expanded list in its messages:
</p>
<pre><code>error TS2820: Type '"btn-md-danger"' is not assignable to type '"btn-sm-primary" | "btn-sm-danger" | "btn-lg-primary" | "btn-lg-danger"'. Did you mean '"btn-sm-danger"'?</code></pre>
<p>
  Multiplying is also the cost. A template with five placeholders of
  ten digits each would need 100,000 members, and the compiler gives up:
  <code>TS2590: Expression produces a union type that is too complex to
  represent</code>. In our test four digits (10,000 members) was fine
  and five was refused. Keep the unions you combine small.
</p>
<p>
  A placeholder can also hold a wide type such as <code>string</code>
  or <code>number</code>. Then the result is not a list but a
  <em>pattern</em>:
</p>
<pre><code>type Px = &#96;&#36;{number}px&#96;;
const a: Px = "12px";    <span class="c">// fine</span>
const b: Px = "1.5px";   <span class="c">// fine</span>
const c: Px = "12em";    <span class="c">// error TS2322: Type '"12em"' is not assignable to type '&#96;&#36;{number}px&#96;'.</span>

type HexColor = &#96;#&#36;{string}&#96;;   <span class="c">// any string that starts with #</span></code></pre>
<p>
  Four built-in types transform string literals:
  <code>Uppercase</code>, <code>Lowercase</code>,
  <code>Capitalize</code> and <code>Uncapitalize</code>. They take the
  type in angle brackets, the way <code>Array&lt;string&gt;</code> does,
  and they combine well with templates, for example to derive the names
  of event handler props from event names:
</p>
<pre><code>type EventName = "click" | "keydown";
type HandlerName = &#96;on&#36;{Capitalize&lt;EventName&gt;}&#96;;   <span class="c">// "onClick" | "onKeydown"</span></code></pre>
<p>
  Like every type, a template literal type checks only values the
  compiler can see: <code>Px</code> stops you writing
  <code>"12em"</code> in code, but does nothing for a string read at run
  time, and a plain <code>string</code> is not assignable to it. The chapter on
  mapped and conditional types (I6) uses templates to rename the keys of
  whole object types, which is where they become most powerful.
</p>

<h3>Interview questions</h3>
<p>
  Enum questions are popular because one short answer shows whether you
  know what TypeScript actually emits. These four come up most.
</p>

<h4>1. What does a TypeScript enum compile to?</h4>
<p>
  <b>Model answer.</b> "A real JavaScript object, built by an
  immediately called function. For a numeric enum each member line is a
  double assignment, <code>E[E["A"] = 0] = "A"</code>, so the object
  maps names to numbers and numbers back to names. A string enum maps
  names to strings only. Unlike almost every other TypeScript feature,
  it is not erased, which is why type-stripping runtimes such as Node
  refuse it."
</p>
<p>
  <b>Follow-up: why do string enums have no reverse mapping?</b> "A
  reverse entry uses the value as a key. With strings, a value can equal
  another member's name, as in <code>{ A = "B", B = "A" }</code>, and
  the reverse entries would overwrite real members. Member names can
  never be numbers, so numeric values cannot collide, and only numeric
  members get reverse entries."
</p>

<h4>2. Enum or union of string literals?</h4>
<p>
  <b>Model answer.</b> "A union by default. It costs nothing at run
  time, callers pass plain strings, and switch statements narrow and
  check exhaustiveness the same way. I reach for something with a
  runtime presence only when I need the values themselves, and then I
  usually prefer an <code>as const</code> object with the type derived
  from it, because it is plain JavaScript and survives type stripping. I
  use enums where the codebase already does."
</p>
<p>
  <b>Follow-up: we need every status in a dropdown. Does that change
  your answer?</b> "It changes the union, not the approach. I write the
  statuses once as an <code>as const</code> array, render the dropdown
  from the array, and derive the type with
  <code>(typeof STATUSES)[number]</code>. Then the list and the type
  cannot drift apart, and the same array validates input from the
  URL."
</p>

<h4>3. Why would a project ban const enums?</h4>
<p>
  <b>Model answer.</b> "Because they are inlined at compile time, and
  inlining needs the value, which may live in another file. Tools that
  compile one file at a time, such as esbuild, swc and Babel, cannot see
  it. With <code>isolatedModules</code> the checker refuses uses of
  ambient const enums, and <code>tsc</code> emits local ones as ordinary
  objects, so the benefit disappears and the hazard remains. Node's type
  stripping refuses them outright."
</p>
<p>
  <b>Follow-up: what does erasableSyntaxOnly add?</b> "It makes the
  checker report every piece of syntax that cannot simply be deleted:
  enums of both kinds, namespaces with values, parameter properties,
  angle-bracket assertions and <code>import =</code>. The emitted
  JavaScript is unchanged; it is a guarantee that a type stripper will
  accept every file, found at check time instead of at startup."
</p>

<h4>4. Is this call type-safe?</h4>
<pre><code>enum Role { User = 1, Admin = 2 }
function grant(r: Role) { <span class="c">/* ... */</span> }

const fromDb: number = row.role;
grant(fromDb);</code></pre>
<p>
  <b>Model answer.</b> "It compiles, but it is not safe. Any value of
  type <code>number</code> is assignable to a numeric enum type, partly
  so that bit flags combined with <code>|</code> still fit. Only number
  literals that match no member are rejected. If <code>row.role</code>
  is 7, <code>grant</code> receives 7. I would validate at the boundary,
  for example <code>typeof Role[n] === "string"</code> using the reverse
  map, or switch to a string union checked against an
  <code>as const</code> list."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The tempting answer is "the compiler only allows enum members, so it
  is safe". That is true for literals: <code>grant(7)</code> is an
  error. It is false for values typed <code>number</code>, and data from
  a database or an API always arrives typed that way, or as
  <code>any</code>. Saying where the check stops is what the question
  is testing.
</div>
<p>
  <b>Follow-up: would a string enum behave differently?</b> "Yes, in the
  other direction. A <code>string</code> is not assignable to a string
  enum at all, so the line would not compile until the value was
  converted. That forces the validation step, which is safer but means
  every value read from JSON needs a conversion before it can be
  passed in."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>A dropdown or log line showing <code>0</code>, <code>1</code>, <code>2</code> next to member names: someone looped over a numeric enum.</li>
  <li><code>ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX</code> when running a <code>.ts</code> file directly, or <code>TS1294</code> in CI.</li>
  <li>A runtime <code>undefined</code> or "cannot read properties" on a const enum member after a build-tool change.</li>
  <li>A type and an array listing the same strings: a derived type with <code>(typeof X)[number]</code> is missing.</li>
  <li>A function typed with an enum receiving numbers straight from JSON or a database.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A literal union is
  pure type and costs nothing. An <code>as const</code> object is plain
  JavaScript with the type derived from it, for when I need the values.
  An enum generates an object, with a reverse map if it is numeric, so
  type strippers refuse it. A const enum is inlined, which per-file
  compilers cannot do across files. I default to the union."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Write a literal union for a closed list and say what it compiles to.</li>
    <li>Derive a union type from an <code>as const</code> array with <code>(typeof X)[number]</code>, and say why it collapses to <code>string</code> without <code>as const</code>.</li>
    <li>Build the <code>as const</code> object pattern from memory, including <code>(typeof X)[keyof typeof X]</code>, and explain why the value and the type can share a name.</li>
    <li>Write out by hand what <code>tsc</code> emits for a three-member numeric enum, and explain the double assignment.</li>
    <li>Say how many keys <code>Object.keys</code> returns for numeric and for string enums, and why.</li>
    <li>Show the numeric enum gap: which assignments the checker rejects and which it accepts.</li>
    <li>Explain why const enums and per-file compilers do not mix, and what <code>isolatedModules</code> does about it.</li>
    <li>Say what <code>erasableSyntaxOnly</code> reports, and what it leaves alone.</li>
    <li>Write a template literal type that combines two unions, and say how many members it has.</li>
  </ul>
</div>`,
};
