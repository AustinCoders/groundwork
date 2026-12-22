import type { Chapter } from "../types";

export const tsFunctions: Chapter = {
  id: "ts-functions",
  num: "B3",
  title: "Functions",
  short: "Functions",
  levels: ["beginner"],
  prerequisites: ["ts-setup-compiler", "ts-basic-types", "functions-basics", "this-keyword"],
  practice: ["ex-tsfn-arity-check", "ex-tsfn-apply-defaults", "ex-tsfn-pick-overload", "ex-tsfn-assignable"],
  ready: true,
  subtitle: "Type the edges of a function and let inference fill in the middle.",
  body: `<h3>Types live on a function's edges</h3>
<p>
  A JavaScript function already has a contract. <code>area(width, height)</code>
  expects two numbers and gives one back. The trouble is that the contract
  lives in your head, or in a comment, and nothing checks it. Call
  <code>area(3)</code> and JavaScript happily multiplies <code>3</code> by
  <code>undefined</code> and hands you <code>NaN</code>, which then travels on
  until it surfaces somewhere far from the mistake.
</p>
<p>
  TypeScript writes the contract into the signature, where the compiler can
  read it:
</p>
<pre><code>function area(width: number, height: number): number {
  return width * height;
}</code></pre>
<p>
  The part after each parameter name is its type. The part after the closing
  parenthesis, <code>: number</code>, is the return type. Everything you
  learned about annotations in <a href="/typescript/ts-basic-types">Basic types</a>
  applies; the only new thing is where they sit.
</p>
<p>
  Now look at what the compiler does with that contract at a call site. These
  are the messages <code>tsc --strict</code> prints:
</p>
<pre><code>area(3);
<span class="c">// error TS2554: Expected 2 arguments, but got 1.</span>
area(3, 4, 5);
<span class="c">// error TS2554: Expected 2 arguments, but got 3.</span>
area("3", 4);
<span class="c">// error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.</span></code></pre>
<p>
  The first two errors have no JavaScript equivalent: there, a missing
  argument quietly becomes <code>undefined</code> and an extra one is quietly
  ignored. TypeScript is stricter on purpose. If you declared a parameter and
  did not mark it optional, the compiler takes you at your word that the
  function needs it. The rule relaxes in one place, when a function is passed
  somewhere as a value, and the reason why comes later in the chapter.
</p>

<h4>Why parameters need annotations and locals do not</h4>
<p>
  Leave a parameter bare under <code>strict</code> and you get an error, not a
  guess:
</p>
<pre><code>function scale(n) { return n * 2; }
<span class="c">// error TS7006: Parameter 'n' implicitly has an 'any' type.</span></code></pre>
<p>
  Inference, as Basic types showed, flows from a value to the variable that
  receives it: <code>const total = 0</code> is a <code>number</code> because
  <code>0</code> is. A parameter has no value when the function is written; it
  arrives later, from the caller, and TypeScript does not work backwards from
  how the body uses it. So parameters are where the compiler has nothing to
  infer from, and that is where you annotate. Inside the body, locals are
  inferred from the values you compute.
</p>

<figure>
  <svg viewBox="0 0 680 240" class="dg" role="img" aria-label="A caller passes arguments into the typed parameters of a function; inside, locals are inferred; the return type flows back to the caller">
    <g class="rough">
      <rect class="boxy" x="20" y="90" width="140" height="56" rx="8" />
      <rect class="box" x="220" y="16" width="300" height="208" rx="10" />
      <rect class="boxg" x="240" y="34" width="260" height="46" rx="8" />
      <rect class="box" x="240" y="97" width="260" height="46" rx="8" />
      <rect class="boxg" x="240" y="160" width="260" height="46" rx="8" />
    </g>
    <line class="ln" x1="160" y1="104" x2="236" y2="62" marker-end="url(#arrow)" />
    <line class="lng" x1="236" y1="184" x2="164" y2="134" marker-end="url(#arrow)" />
    <line class="ln dash" x1="370" y1="80" x2="370" y2="95" />
    <line class="ln dash" x1="370" y1="143" x2="370" y2="158" />
    <text class="lbl" x="90" y="123" text-anchor="middle" style="font-size:15px">the caller</text>
    <text class="lbl" x="370" y="62" text-anchor="middle" style="font-size:14px">parameters: you annotate</text>
    <text class="lbl" x="370" y="125" text-anchor="middle" style="font-size:14px">locals: inferred from values</text>
    <text class="lbl" x="370" y="188" text-anchor="middle" style="font-size:14px">return: inferred, or you state it</text>
    <text class="sm" x="176" y="74">arguments</text>
    <text class="sm" x="160" y="178">result</text>
    <text class="sm" x="540" y="56">checked at every call:</text>
    <text class="sm" x="540" y="74">how many, and what type</text>
    <text class="sm" x="540" y="180">checked at every return</text>
    <text class="sm" x="540" y="198">statement in the body</text>
  </svg>
  <figcaption>The compiler needs types where values cross the boundary. The middle of the function infers itself.</figcaption>
</figure>

<p>
  None of this survives compilation. As <a href="/typescript/ts-setup-compiler">Setup
  and the compiler</a> showed, <code>tsc</code> deletes the annotations. The
  code boxes on this site do the same: they strip the types and run what is
  left, unchecked, which shows what the checker protects you from.
</p>
<div class="try" data-lang="ts">
  <pre><code>function area(width: number, height: number): number {
  return width * height;
}

console.log(area(3, 4));
<span class="c">// tsc rejects the next line (TS2554), but the types are gone at run time,</span>
<span class="c">// so here it runs, and you get the bug the checker would have caught.</span>
console.log(area(3));</code></pre>
</div>

<h3>Return types: let it infer, or write it down</h3>
<p>
  You can leave the return type off. TypeScript then looks at every
  <code>return</code> statement in the body, takes the type of each returned
  expression, and joins them into one type. A <code>return;</code> with no
  value counts as <code>undefined</code>. Here is a parser with a quiet early
  exit:
</p>
<pre><code>function parsePort(text: string) {
  const n = Number(text);
  if (Number.isNaN(n)) return;   <span class="c">// contributes undefined</span>
  return n;                      <span class="c">// contributes number</span>
}
<span class="c">// inferred: function parsePort(text: string): number | undefined</span></code></pre>
<p>
  The bar in <code>number | undefined</code> reads as "or": the result is a
  number or it is <code>undefined</code>. <a href="/typescript/ts-union-intersection">Union
  and intersection types</a> covers these properly; for this chapter "or" is
  all you need.
</p>
<p>
  Inference describes the function you wrote, not the one you meant. If the
  early <code>return;</code> was a slip, the inferred type quietly absorbs it,
  and the error surfaces at some caller that does arithmetic with the result,
  perhaps in another file. Write the return type and the slip is reported on
  the line that caused it:
</p>
<pre><code>function parsePort(text: string): number {
  const n = Number(text);
  if (Number.isNaN(n)) return;
  <span class="c">// error TS2322: Type 'undefined' is not assignable to type 'number'.</span>
  return n;
}</code></pre>
<p>
  A stated return type also catches a path that forgets to return at all:
</p>
<pre><code>function sign(n: number): string {
  if (n &gt; 0) return "positive";
  if (n &lt; 0) return "negative";
}
<span class="c">// error TS2366: Function lacks ending return statement and return type does not include 'undefined'.</span></code></pre>
<p>
  Zero falls through both <code>if</code>s and the function ends without a
  value. Without the annotation this compiles, and the inferred return type is
  <code>"positive" | "negative" | undefined</code>: correct, and easy to miss
  in an editor tooltip.
</p>

<h4>Recursion needs an annotation</h4>
<pre><code>function fact(n: number) {
  return n &lt;= 1 ? 1 : n * fact(n - 1);
}
<span class="c">// error TS7023: 'fact' implicitly has return type 'any' because it does not have</span>
<span class="c">// a return type annotation and is referenced directly or indirectly in one of</span>
<span class="c">// its return expressions.</span></code></pre>
<p>
  To infer <code>fact</code>'s return type, the compiler has to know the type
  of <code>n * fact(n - 1)</code>, which needs <code>fact</code>'s return type,
  which is what it was trying to find. It refuses to go round in a circle and
  gives up. Writing <code>: number</code> breaks the loop: the compiler now
  knows the answer before it reads the body, and checks the body against it.
</p>

<h4>A rule you can apply</h4>
<ul>
  <li><b>Annotate</b> the return type of any function other files call. It is
  the contract; a change to the body should not be able to change it silently.
  Some build setups go further (TypeScript's <code>isolatedDeclarations</code>
  option) and require it on every export.</li>
  <li><b>Annotate</b> recursive functions, because you must.</li>
  <li><b>Annotate</b> functions with several return paths when you want each
  path checked against what you meant.</li>
  <li><b>Let it infer</b> for small local helpers and for callbacks, where the
  type is obvious from one line and an annotation is noise.</li>
</ul>
<p>
  A function that returns nothing is inferred as <code>void</code>. One that
  always throws can be written <code>: never</code>, the type from Basic types
  for "no value ever arrives here". An arrow that always throws is inferred as
  <code>never</code>, but a function declaration that always throws is
  inferred as <code>void</code>, so write <code>: never</code> yourself when
  you want the stronger promise.
</p>

<h3>Optional and default parameters</h3>
<p>
  Since TypeScript insists on every declared parameter, you need a way to say
  "this one may be left out". There are two, and they do different jobs.
</p>

<h4>The question mark</h4>
<pre><code>function greet(name: string, greeting?: string) {
  return (greeting ?? "Hello") + ", " + name;
}

greet("Ana");               <span class="c">// fine</span>
greet("Ana", "Hi");         <span class="c">// fine</span>
greet("Ana", undefined);    <span class="c">// also fine: the same as leaving it out</span></code></pre>
<p>
  <code>greeting?: string</code> means two things. To callers it means the
  argument may be omitted. Inside the body it means the parameter's type is
  <code>string | undefined</code>, because if the caller left it out, that is
  what JavaScript puts there. The compiler holds you to that:
</p>
<pre><code>function shout(greeting?: string) {
  return greeting.toUpperCase();
  <span class="c">// error TS18048: 'greeting' is possibly 'undefined'.</span>
}</code></pre>
<p>
  It is tempting to think <code>greeting?: string</code> and
  <code>greeting: string | undefined</code> are the same. Inside the body they
  are. At the call site they are not:
</p>
<pre><code>function greet2(name: string, greeting: string | undefined) { <span class="c">/* ... */</span> }
greet2("Ana");
<span class="c">// error TS2554: Expected 2 arguments, but got 1.</span></code></pre>
<p>
  The second version says the argument must be <em>passed</em>, even if the
  value is <code>undefined</code>: occasionally useful for a parameter callers
  should think about every time.
</p>
<p>
  Optional parameters must come after required ones:
</p>
<pre><code>function bad(greeting?: string, name: string) { <span class="c">/* ... */</span> }
<span class="c">// error TS1016: A required parameter cannot follow an optional parameter.</span></code></pre>
<p>
  Arguments are matched by position, left to right. If the first parameter
  could be skipped, is <code>"Ana"</code> in <code>bad("Ana")</code> the
  greeting or the name? The skippable ones have to be at the end.
</p>

<h4>Default values</h4>
<pre><code>function pad(text: string, width = 10, fill = " ") {
  return text.padStart(width, fill);
}
<span class="c">// inferred: function pad(text: string, width?: number, fill?: string): string</span>

pad("x", "10");
<span class="c">// error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.</span></code></pre>
<p>
  A default does three jobs at once: it makes the parameter optional for
  callers, gives it a type (inferred from the default), and keeps it from ever
  being <code>undefined</code> inside the body. So prefer a default whenever
  there is a sensible fallback, and keep the question mark for when "not
  given" is a real state the body must handle.
</p>
<p>
  The default is ordinary JavaScript, and it follows the rule from
  <a href="/notes/functions-basics">Functions</a>: it applies only when the
  argument is <code>undefined</code>. Run this to see the rule at work,
  in plain JavaScript:
</p>
<div class="try">
  <pre><code>function pad(text, width = 6, fill = ".") {
  return text.padStart(width, fill);
}

console.log(pad("ab"));              <span class="c">// both defaults</span>
console.log(pad("ab", undefined));   <span class="c">// undefined means "use the default"</span>
console.log(pad("ab", 0));           <span class="c">// 0 is a real value: no padding</span>
console.log(pad("ab", 4, ""));       <span class="c">// "" is a real value too</span></code></pre>
</div>
<p class="sub">
  The last line prints <code>ab</code> with no padding: an empty fill string
  is passed as a value, and <code>padStart</code> treats an empty fill as
  "nothing to pad with".
</p>
<p>
  One shape to avoid: a default before a required parameter. TypeScript allows
  it, but the result is awkward. <code>function mid(a = 1, b: number)</code>
  gets the signature <code>(a: number | undefined, b: number)</code>, so callers
  must write <code>mid(undefined, 2)</code> to use the default. Put defaulted
  parameters at the end.
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function a(x: number, y?: number) { return x; }
function b(x: number, y = 2) { return x + y; }
function c(x: number, ...rest: number[]) { return x; }

console.log(a.length, b.length, c.length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 1 1</code></li>
    <li data-choice="b"><code>2 1 1</code></li>
    <li data-choice="c"><code>2 2 1</code></li>
    <li data-choice="d"><code>1 2 2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A function's <code>length</code> is a JavaScript property: the number of
      parameters before the first one with a default or a rest. The question
      mark is a TypeScript annotation and is deleted on compile, so
      <code>a</code> becomes <code>function a(x, y)</code> and has length 2.
      The default in <code>b</code> is real JavaScript and stops the count at
      1. A rest parameter never counts, so <code>c</code> is 1. To the checker
      all three accept a call with one argument; at run time they differ.
    </p>
  </div>
</div>

<h3>Rest parameters and spread arguments</h3>
<p>
  A rest parameter collects every remaining argument into an array, so its
  type is an array type:
</p>
<pre><code>function sum(...nums: number[]) {
  return nums.reduce((a, b) =&gt; a + b, 0);
}

sum();             <span class="c">// fine: nums is []</span>
sum(1, 2, 3);      <span class="c">// fine</span>
sum(1, 2, "3");
<span class="c">// error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.</span></code></pre>
<p>
  Each argument is checked against the element type, <code>number</code>. A
  rest parameter must be last (<code>TS1014: A rest parameter must be last in a
  parameter list</code>), for the same positional reason as optional ones: it
  swallows everything after it.
</p>
<p>
  The opposite direction, spreading an array into a call, has a catch that
  surprises people:
</p>
<pre><code>function area(width: number, height: number) { return width * height; }

const pair = [3, 4];                <span class="c">// inferred as number[]</span>
area(...pair);
<span class="c">// error TS2556: A spread argument must either have a tuple type or be passed to a rest parameter.</span>

const fixed: [number, number] = [3, 4];
area(...fixed);                     <span class="c">// fine</span></code></pre>
<p>
  The literal has two numbers, but its inferred type is <code>number[]</code>,
  which says nothing about length. <code>area</code> needs exactly two, so the
  compiler cannot prove the call is right. A tuple type, from Basic types,
  records the length, and the spread lines up position by position.
  Writing <code>[3, 4] as const</code> also works, because it infers the tuple
  <code>readonly [3, 4]</code>. Spreading into a rest parameter is always fine:
  <code>Math.max(...pair)</code> compiles, because a rest parameter accepts any
  count.
</p>

<h3>Function types and call signatures</h3>
<p>
  Functions are values you store, pass and keep in objects, so they need a
  type you can write without writing a function. The simplest is a
  <b>function type expression</b>: an arrow function with a type in place of
  the body, here named with a <code>type</code> alias as in Basic types.
</p>
<pre><code>type BinaryOp = (a: number, b: number) =&gt; number;

const add: BinaryOp = (a, b) =&gt; a + b;
const join: BinaryOp = (a, b) =&gt; String(a + b);
<span class="c">// error TS2322: Type 'string' is not assignable to type 'number'.</span></code></pre>
<p>
  The names <code>a</code> and <code>b</code> in the type are documentation:
  they show up in editor hints, and the function assigned to the type can use
  any names it likes. But the names are not optional, and leaving one out is a
  classic slip:
</p>
<pre><code>type Bad = (number) =&gt; number;
<span class="c">// error TS7051: Parameter has a name but no type. Did you mean 'arg0: number'?</span></code></pre>
<p>
  In a type, <code>(number)</code> is a parameter <em>named</em>
  <code>number</code> with no type, which means <code>any</code>. Under
  <code>strict</code> the compiler spots it; without <code>strict</code> it
  compiles to a function type that accepts anything.
</p>
<p>
  You cannot put a type alias on a function declaration; there is no syntax
  for <code>function add: BinaryOp</code>. When you want a named function type
  to govern an implementation, write the implementation as a
  <code>const</code> with an arrow or function expression, as above.
</p>

<h4>Functions that also have properties</h4>
<p>
  A JavaScript function is an object, so it can carry properties too. A
  function type expression cannot describe those. A <b>call signature</b>
  inside an object type can:
</p>
<pre><code>type Formatter = {
  (value: number): string;     <span class="c">// call signature: note the colon, not =&gt;</span>
  label: string;               <span class="c">// an ordinary property</span>
};

function makePercent(): Formatter {
  const f = (value: number) =&gt; value + "%";
  f.label = "percent";
  return f;
}</code></pre>
<p>
  Read <code>(value: number): string</code> as "calling this with a number
  gives a string". The body of <code>makePercent</code> also shows something
  convenient: TypeScript lets you add properties to a function stored in a
  <code>const</code> right after creating it, and counts them as part of its
  type. An object type can also hold a <b>method signature</b>,
  <code>{ save(value: string): void }</code>, or a property whose type is a
  function, <code>{ save: (value: string) =&gt; void }</code>. They look
  interchangeable, and almost always are. The one place they differ is the
  last section of this chapter.
</p>
<p>
  What about the built-in type <code>Function</code>? It accepts any function,
  and that is its problem: calling a value of type <code>Function</code>
  checks no arguments and returns <code>any</code>. It is the function version
  of <code>any</code>. Write the real signature instead.
</p>

<h3>Contextual typing: callbacks without annotations</h3>
<p>
  Here is a puzzle. Parameters need annotations, yet this compiles under
  <code>strict</code> with no annotation in sight:
</p>
<pre><code>[1, 2, 3].map((n) =&gt; n.toFixed(1));     <span class="c">// n is number</span></code></pre>
<p>
  The answer is that inference can also flow the other way. The arrow is
  written <em>into a slot</em>: the parameter of <code>map</code>, whose type
  says "a function that receives a number, its index and the array". When a
  function expression appears in a place whose type is already known,
  TypeScript types the function from the place. This is called <b>contextual
  typing</b>. The same thing happened earlier with
  <code>const add: BinaryOp = (a, b) =&gt; a + b</code>: the annotation on the
  variable is the slot, and <code>a</code> and <code>b</code> get
  <code>number</code> from it.
</p>
<p>
  Contextual typing needs the function to be written in the slot. Move it out
  and the context is gone:
</p>
<pre><code>function double(n) { return n * 2; }
<span class="c">// error TS7006: Parameter 'n' implicitly has an 'any' type.</span>
[1, 2, 3].map(double);

const onKey = (e) =&gt; e.key;
<span class="c">// error TS7006: Parameter 'e' implicitly has an 'any' type.</span></code></pre>
<p>
  <code>double</code> is checked on its own line, with no slot to borrow
  from. Annotate it, or write the arrow inline where the context exists.
  <a href="/typescript/ts-structural-typing">Structural typing and inference in
  depth</a> follows contextual typing into generics; for now, remember the
  rule: <em>inline callbacks get their types from where they are passed</em>.
</p>

<h4>Callbacks may take fewer parameters</h4>
<p>
  <code>map</code> offers three arguments to its callback, but the callback
  above declared one. That is fine for a plain JavaScript reason: arguments
  beyond the declared parameters are ignored. Run this, where one caller feeds
  callbacks of different sizes:
</p>
<div class="try">
  <pre><code>function each(items, fn) {
  for (let i = 0; i &lt; items.length; i++) {
    fn(items[i], i, items);   <span class="c">// always offers three arguments</span>
  }
}

each(["a", "b"], (item) =&gt; console.log("one:", item));
each(["a", "b"], (item, i) =&gt; console.log("two:", item, i));
each(["a", "b"], (item, i, all) =&gt; console.log("three:", item, i, all.length));</code></pre>
</div>
<p>
  This is why the strict "expected 2 arguments" rule from the first section
  does not apply when one function type is checked against another. It applies
  to <em>calls</em>, where a missing argument is a bug. It does not apply to
  <em>passing a function</em> somewhere, where taking fewer parameters than
  are offered is safe.
</p>
<p>
  One consequence for types you write yourself: do not mark callback
  parameters optional just because some callbacks will ignore them. In a
  callback type, <code>(err: Error | null, data?: string) =&gt; void</code>
  says "I, the caller, may not pass <code>data</code>", so every callback
  must handle <code>data</code> being <code>undefined</code>. If you always
  pass it, write it as required, and let callbacks that do not need it leave
  it off.
</p>

<h3>void in a callback type means ignored, not undefined</h3>
<p>
  Here is a line that looks as if it should fail:
</p>
<pre><code>const seen: number[] = [];
[1, 2].forEach((n) =&gt; seen.push(n));</code></pre>
<p>
  <code>forEach</code>'s callback type returns <code>void</code>.
  <code>seen.push(n)</code> returns a number (the new length), and the arrow
  returns whatever its expression gives. Yet it compiles. And yet this, which
  looks like the same thing, does not:
</p>
<pre><code>function record(): void {
  return seen.push(1);
}
<span class="c">// error TS2322: Type 'number' is not assignable to type 'void'.</span></code></pre>
<p>
  The difference is who is making the promise. On a function you write,
  <code>: void</code> is your statement that it returns nothing, and returning
  a number contradicts it. In a function <em>type</em>, a <code>void</code>
  return is the caller's statement: "I will ignore whatever comes back." Any
  function's result can be ignored, so any return type is acceptable there.
  Otherwise <code>(n) =&gt; seen.push(n)</code> would need braces just to
  satisfy <code>forEach</code>.
</p>
<p>
  The flip side is that the compiler stops you from using a value the type
  says to ignore:
</p>
<pre><code>type Visit = (n: number) =&gt; void;
const visit: Visit = (n) =&gt; seen.push(n);

const r = visit(5);             <span class="c">// r has type void</span>
if (r) { }
<span class="c">// error TS1345: An expression of type 'void' cannot be tested for truthiness.</span>
const count: number = visit(1);
<span class="c">// error TS2322: Type 'void' is not assignable to type 'number'.</span></code></pre>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>type Visit = (n: number) =&gt; void;
const seen: number[] = [];
const visit: Visit = (n) =&gt; seen.push(n);

const r = visit(5);
console.log(r, seen.length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>undefined 1</code></li>
    <li data-choice="b"><code>1 1</code></li>
    <li data-choice="c"><code>5 1</code></li>
    <li data-choice="d"><code>undefined 0</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>void</code> is a promise about how the result will be used, not a
      change to the function. The arrow still returns what
      <code>push</code> returns, the new length, which is 1. The type system
      calls <code>r</code> <code>void</code> to stop you relying on it, but at
      run time it is the number 1. Types never change what code does.
    </p>
  </div>
</div>

<p>
  So when you write a callback type and you will ignore the result, use
  <code>void</code>, not <code>undefined</code> and not <code>any</code>. A
  return type of <code>undefined</code> is a demand that the callback return
  exactly <code>undefined</code>, and it rejects
  <code>() =&gt; seen.push(1)</code> (<code>TS2322: Type 'number' is not
  assignable to type 'undefined'</code>). A return type of <code>any</code>
  accepts everything but lets callers use the result as anything, which hides
  mistakes. <code>void</code> accepts everything and forbids using it.
</p>

<h3>Overloads: when the output depends on the input</h3>
<p>
  Some functions return a different type depending on what you give them.
  This parser takes one string or an array of strings, and returns one number
  or an array of numbers to match:
</p>
<pre><code>function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}

const port = parse("8080");       <span class="c">// number | number[]</span>
port.toFixed(0);
<span class="c">// error TS2339: Property 'toFixed' does not exist on type 'number | number[]'.</span></code></pre>
<p>
  (Inside the body, the <code>Array.isArray</code> check tells TypeScript
  which kind <code>input</code> is in each branch;
  <a href="/typescript/ts-narrowing">Narrowing</a> explains how.) The
  signature is true but too vague. It does not record the link "string in,
  number out", so every caller must check which one came back, though it
  already knows. <b>Overloads</b> record the link. You write
  several call signatures, one per shape of call, followed by one
  implementation:
</p>
<pre><code>function parse(input: string): number;            <span class="c">// overload 1</span>
function parse(input: string[]): number[];        <span class="c">// overload 2</span>
function parse(input: string | string[]): number | number[] {   <span class="c">// implementation</span>
  return Array.isArray(input) ? input.map(Number) : Number(input);
}

const port = parse("8080");          <span class="c">// number</span>
const ports = parse(["80", "443"]);  <span class="c">// number[]</span></code></pre>
<p>
  Three rules make overloads work, each explaining an error you will meet.
</p>
<ol>
  <li><b>Callers see only the overloads.</b> The implementation's own
  signature is hidden. It exists so the body can be type-checked, and it has
  to be broad enough to cover every overload.</li>
  <li><b>The implementation must be compatible with each overload.</b> If an
  overload promises something the implementation's parameters cannot accept,
  the compiler says <code>TS2394: This overload signature is not compatible
  with its implementation signature</code>.</li>
  <li><b>Overloads are tried top to bottom, and the first match wins.</b> The
  compiler does not look for the best match, only the first.</li>
</ol>

<h4>Dry run: resolving four calls against parse's overloads</h4>
<p>
  Take the two overloads above and trace what the compiler does for each
  call. <code>raw</code> is a variable whose type is
  <code>string | string[]</code>, for example a value read from a config file
  that may hold one entry or several.
</p>
<table>
  <tr><th>Call</th><th>Overload 1 <code>(input: string)</code></th><th>Overload 2 <code>(input: string[])</code></th><th>Result</th></tr>
  <tr><td><code>parse("42")</code></td><td>one argument, <code>string</code> fits <code>string</code>: match</td><td>not tried</td><td><code>number</code></td></tr>
  <tr><td><code>parse(["1", "2"])</code></td><td><code>string[]</code> does not fit <code>string</code>: skip</td><td>fits: match</td><td><code>number[]</code></td></tr>
  <tr><td><code>parse(raw)</code></td><td><code>string | string[]</code> might be an array: skip</td><td>might be a single string: skip</td><td><code>TS2769: No overload matches this call</code></td></tr>
  <tr><td><code>parse()</code></td><td>needs 1 argument, got 0: skip</td><td>needs 1, got 0: skip</td><td><code>TS2554: Expected 1 arguments, but got 0</code></td></tr>
</table>
<p class="sub">
  The third row is the one to remember. The implementation signature accepts
  <code>string | string[]</code> perfectly well, but callers cannot see it, and
  neither visible overload accepts the union as a whole. Each overload must
  fit the argument's entire type, not just part of it.
</p>
<p>
  The fix for the third row is a third overload that takes the union and
  returns the union, placed last:
  <code>function parse(input: string | string[]): number | number[];</code>.
  Callers who know their shape get the precise type from the first two;
  callers who do not get the honest vague one.
</p>

<h4>Order matters</h4>
<p>
  Because the first match wins, a general overload placed first hides every
  specific one below it:
</p>
<pre><code>function g(x: unknown): string;
function g(x: string): number;          <span class="c">// can never be chosen</span>
function g(x: unknown): string | number { <span class="c">/* ... */</span> }

const r = g("hi");                      <span class="c">// string, not number</span></code></pre>
<p>
  <code>"hi"</code> fits <code>unknown</code>, so resolution stops at the first
  line. Order overloads from most specific to most general.
</p>

<h4>What overloads do not check</h4>
<p>
  The body is checked against the implementation signature only, never
  against each overload. Swap the two branches so a string returns an array,
  and the compiler says nothing: both results still fit
  <code>number | number[]</code>. Keeping the overloads' promise is your job.
  Here is the honest version running, types stripped:
</p>
<div class="try" data-lang="ts">
  <pre><code>function parse(input: string): number;
function parse(input: string[]): number[];
function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}

console.log(parse("8080"));
console.log(parse(["80", "443"]));
<span class="c">// after compiling, only one function is left:</span>
console.log(parse.length, typeof parse);</code></pre>
</div>

<h4>When a union is the better tool</h4>
<p>
  Overloads earn their keep only when the <em>return type depends on which
  argument type</em> was passed. When it does not, a single signature with a
  union parameter is simpler and strictly more useful:
</p>
<pre><code><span class="c">// two overloads that add nothing</span>
function len(x: string): number;
function len(x: unknown[]): number;
function len(x: string | unknown[]) { return x.length; }

declare const s: string | string[];
len(s);       <span class="c">// error TS2769: No overload matches this call.</span>

<span class="c">// one signature that does the same job and accepts s</span>
function len2(x: string | unknown[]): number { return x.length; }
len2(s);      <span class="c">// fine</span></code></pre>
<p>
  (<code>declare const</code> tells the compiler a variable of that type
  exists, without giving it a value.) The TypeScript team's own guidance
  agrees: prefer union parameters to overloads whenever the return type would
  be identical. When
  the output type simply mirrors the input type, such as "give me a value back
  of whatever type you gave me", the right tool is a generic, which
  <a href="/typescript/ts-generics">Generics</a> covers.
</p>

<h3>Typing this</h3>
<p>
  As <a href="/notes/this-keyword">The this keyword</a> showed,
  <code>this</code> is a hidden argument that the call site supplies. Since
  TypeScript types every other argument, it needs a way to type this one too.
  Under <code>strict</code> (which turns on <code>noImplicitThis</code>), a
  free function that uses <code>this</code> without saying what it is gets an
  error:
</p>
<pre><code>function shout() {
  return this.name.toUpperCase();
  <span class="c">// error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.</span>
}</code></pre>
<p>
  The fix is a <b>this parameter</b>: a fake first parameter literally named
  <code>this</code>. <code>User</code> is an object type, as in Basic types.
</p>
<pre><code>type User = { name: string };

function describe(this: User, prefix: string) {
  return prefix + this.name;
}

const ana: User = { name: "ana" };
describe.call(ana, "hi ");            <span class="c">// fine</span>
const card = { name: "raj", describe };
card.describe("hey ");                <span class="c">// fine: card has a name</span>

describe("hi ");
<span class="c">// error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'User'.</span></code></pre>
<p>
  Every call is now checked like an ordinary argument. A plain call passes no
  receiver, which TypeScript models as <code>void</code>, and that does not fit
  <code>User</code>. The this parameter is not real: the compiler deletes it,
  so the emitted JavaScript is <code>function describe(prefix)</code> and
  <code>describe.length</code> is 1.
</p>
<p>
  An arrow function cannot declare a this parameter (<code>TS2730: An arrow function cannot have a 'this'
  parameter</code>), because arrows have no <code>this</code> of their own;
  they use the one from the code around them. And you can write
  <code>this: void</code> to say a function must not use <code>this</code> at
  all, which suits callbacks that an API will call with no receiver.
</p>

<h4>What the compiler does not catch</h4>
<p>
  Methods written in an object literal or a class do not get a this parameter
  automatically. Inside them, TypeScript assumes <code>this</code> is the
  object, but it records no requirement on callers, so pulling a method off its
  object and calling it bare compiles without a word:
</p>
<div class="try" data-lang="ts">
  <pre><code>class Button {
  label = "save";
  click() {
    return "clicked " + this.label;
  }
}

const button = new Button();
console.log(button.click());

const click = button.click;     <span class="c">// tsc accepts this line and the next</span>
try {
  console.log(click());
} catch (err) {
  console.log("run time:", (err as Error).message);
}</code></pre>
</div>
<p class="sub">
  This is the "lost this" bug from The this keyword, and strict mode does not
  stop it. If a function is meant to be passed around, make it an arrow, bind
  it, or give it a this parameter so the compiler checks its callers.
</p>

<h3>When one function type can stand in for another</h3>
<p>
  Every time you pass a callback or store a function in a typed variable, the
  compiler asks: can this function be used where that function type is
  expected? Think about who calls whom. The expected type is a promise made to
  the code that will <em>call</em> the slot: "you may pass these arguments, and
  you will get this back." The function in the slot must keep that promise,
  which gives three checks.
</p>
<ul>
  <li><b>Parameter count.</b> The function may take fewer parameters than the
  slot offers, never more required ones. Fewer is safe because extra arguments
  are ignored. More is unsafe because the function would read a parameter the
  slot's callers never pass. Assigning
  <code>(item: string, index: number) =&gt; void</code> to
  <code>(item: string) =&gt; void</code> fails with <code>TS2322 ... Target
  signature provides too few arguments. Expected 2 or more, but got
  1</code>.</li>
  <li><b>Return type, same direction.</b> Whatever the function returns, the
  slot's callers receive. So the function's return type must fit the slot's.
  A function returning <code>number</code> can stand in for one returning
  <code>number | undefined</code>, but not the other way round. (A
  <code>void</code> slot is the exception you already know: it accepts any
  return.)</li>
  <li><b>Parameter types, reversed direction.</b> The slot's callers will
  pass whatever the slot's parameter type allows, so the function must
  <em>accept at least that much</em>. A function that accepts more is fine; a
  function that accepts less is not.</li>
</ul>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Parameters are checked in reverse: the function must accept everything the slot's callers may pass. Returns are checked forwards: the slot's callers must accept everything the function returns.">
    <g class="rough">
      <rect class="boxy" x="20" y="30" width="230" height="52" rx="8" />
      <rect class="boxg" x="330" y="30" width="250" height="52" rx="8" />
      <rect class="boxy" x="20" y="122" width="230" height="52" rx="8" />
      <rect class="boxr" x="330" y="122" width="250" height="52" rx="8" />
      <rect class="boxg" x="20" y="222" width="230" height="52" rx="8" />
      <rect class="boxy" x="330" y="222" width="250" height="52" rx="8" />
    </g>
    <line class="lng" x1="250" y1="56" x2="326" y2="56" marker-end="url(#arrow)" />
    <line class="lnr" x1="250" y1="148" x2="326" y2="148" marker-end="url(#arrow)" />
    <line class="lng" x1="250" y1="248" x2="326" y2="248" marker-end="url(#arrow)" />
    <text class="lbl" x="135" y="53" text-anchor="middle" style="font-size:14px">slot's callers pass</text>
    <text class="lbl" x="135" y="72" text-anchor="middle" style="font-size:14px">string</text>
    <text class="lbl" x="455" y="53" text-anchor="middle" style="font-size:14px">function accepts</text>
    <text class="lbl" x="455" y="72" text-anchor="middle" style="font-size:14px">string | number</text>
    <text class="lbl" x="135" y="145" text-anchor="middle" style="font-size:14px">slot's callers pass</text>
    <text class="lbl" x="135" y="164" text-anchor="middle" style="font-size:14px">string | number</text>
    <text class="lbl" x="455" y="145" text-anchor="middle" style="font-size:14px">function accepts</text>
    <text class="lbl" x="455" y="164" text-anchor="middle" style="font-size:14px">string</text>
    <text class="lbl" x="135" y="245" text-anchor="middle" style="font-size:14px">function returns</text>
    <text class="lbl" x="135" y="264" text-anchor="middle" style="font-size:14px">number</text>
    <text class="lbl" x="455" y="245" text-anchor="middle" style="font-size:14px">slot's callers expect</text>
    <text class="lbl" x="455" y="264" text-anchor="middle" style="font-size:14px">number | undefined</text>
    <text class="sm gr" x="596" y="60">fits</text>
    <text class="sm rd" x="594" y="145">a number</text>
    <text class="sm rd" x="594" y="162">will not fit</text>
    <text class="sm gr" x="596" y="252">fits</text>
    <text class="sm" x="20" y="20">parameters: values flow from the slot's callers into the function</text>
    <text class="sm" x="20" y="210">returns: values flow from the function out to the slot's callers</text>
  </svg>
  <figcaption>Follow the values. Whatever flows across an arrow must fit the box it lands in. For parameters the arrow points into the function; for returns it points out.</figcaption>
</figure>

<p>
  In code, with two handler types:
</p>
<pre><code>type TakesText = (value: string) =&gt; void;
type TakesAny = (value: string | number) =&gt; void;

const logAny: TakesAny = (v) =&gt; console.log(v);
const logUpper: TakesText = (v) =&gt; console.log(v.toUpperCase());

const a: TakesText = logAny;     <span class="c">// fine: logAny handles strings, and more</span>
const b: TakesAny = logUpper;
<span class="c">// error TS2322: Type 'TakesText' is not assignable to type 'TakesAny'.</span>
<span class="c">//   Types of parameters 'value' and 'value' are incompatible.</span>
<span class="c">//     Type 'string | number' is not assignable to type 'string'.</span></code></pre>
<p>
  The error is real protection: anyone holding <code>b</code> may call
  <code>b(42)</code>, and <code>logUpper</code> would call
  <code>toUpperCase</code> on a number. The two directions have names: return
  types are <b>covariant</b> (same direction as the function type) and
  parameter types are <b>contravariant</b> (opposite direction). You do not
  need the words; follow the values.
</p>

<h4>Bivariance and strictFunctionTypes</h4>
<p>
  TypeScript did not always check parameters this way. Originally it compared
  parameter types in <em>either</em> direction, called <b>bivariance</b>: if
  either type fitted the other, it passed, so <code>const b: TakesAny =
  logUpper</code> compiled. The <code>strictFunctionTypes</code> option, which
  <code>strict</code> turns on, switched to the correct reversed check. Turn it
  off and the error above disappears.
</p>
<p>
  But even with <code>strict</code>, the correct check applies only to
  parameters of types written as <em>function types</em>. Members written with
  <em>method syntax</em> are still compared bivariantly:
</p>
<pre><code>interface PropBox   { save: (value: string | number) =&gt; void }
interface MethodBox { save(value: string | number): void }

const p: PropBox = { save: logUpper };
<span class="c">// error TS2322: Type 'TakesText' is not assignable to type '(value: string | number) =&gt; void'.</span>
const m: MethodBox = { save: logUpper };   <span class="c">// compiles</span></code></pre>
<p>
  The reason is arrays. Everyone expects a list of strings to be usable as a
  list of "strings or numbers": <code>string[]</code> to
  <code>(string | number)[]</code>. But an array type has methods such as
  <code>push(item)</code> whose parameter is the element type, so under a
  fully correct check, <code>string[]</code>'s <code>push(item: string)</code>
  could not stand in for <code>push(item: string | number)</code>, and that
  everyday assignment would fail. TypeScript chose convenience: methods stay
  bivariant, and the price is a hole you can drive a number through.
</p>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output (tsc accepts every line)</p>
  <pre><code>const names: string[] = ["ana"];
const mixed: (string | number)[] = names;
mixed.push(42);

console.log(names.length);
console.log(names.map((n) =&gt; n.toUpperCase()).join());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1</code>, then <code>ANA</code></li>
    <li data-choice="b"><code>2</code>, then <code>ANA,42</code></li>
    <li data-choice="c"><code>2</code>, then a TypeError</li>
    <li data-choice="d"><code>1</code>, then a TypeError</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>mixed</code> and <code>names</code> are the same array, so pushing
      42 through <code>mixed</code> makes <code>names</code> hold two items.
      The type of <code>names</code> still says every item is a string, so the
      compiler lets you call <code>toUpperCase</code> on each, and the second
      call fails at run time: <code>n.toUpperCase is not a function</code>.
      Method bivariance is what let the assignment on line 2 through.
    </p>
  </div>
</div>

<p>
  The practical lesson: when you declare a callback in an object type and want
  the strict check, write it in property syntax,
  <code>onSave: (value: string) =&gt; void</code>, not method syntax.
</p>

<h3>Interview questions</h3>

<h4>1. When do you write a function's return type, and when do you let TypeScript infer it?</h4>
<p>
  <b>Model answer.</b> "Parameters always need types, because nothing can be
  inferred for them. Return types are inferred from the return statements, and
  that is fine for small local functions and callbacks. I write the return
  type on anything exported, because it is the contract and a change to the
  body should not change it silently; on recursive functions, because
  inference cannot go in a circle; and on functions with several return paths,
  because then a wrong or missing path is reported where it happens rather than
  at some caller."
</p>
<p>
  <b>Follow-up: why exactly does a recursive function need it?</b> "To infer
  the return type of <code>fact</code> the compiler must know the type of
  <code>n * fact(n - 1)</code>, which needs <code>fact</code>'s return type,
  the thing it is computing. It reports <code>TS7023</code> instead of
  guessing. An annotation gives it the answer up front, and then it simply
  checks the body against it."
</p>

<h4>2. forEach's callback type returns void. Why does forEach((n) =&gt; out.push(n)) compile?</h4>
<p>
  <b>Model answer.</b> "A <code>void</code> return in a function type means
  the caller will ignore the result, and any function's result can be
  ignored, so any return type is accepted. That is different from writing
  <code>: void</code> on a function declaration, which is a claim that the
  function returns nothing, so <code>return 1</code> there is an error. The
  value is still returned at run time; the type just stops you using it."
</p>
<p>
  <b>Follow-up: what is the difference between a callback type returning
  void and one returning undefined?</b> "<code>() =&gt; undefined</code>
  demands that the callback return exactly <code>undefined</code>, so
  <code>() =&gt; arr.push(1)</code> is rejected. <code>() =&gt; void</code>
  accepts any callback and forbids the caller from using the result. For
  callbacks whose result I ignore, <code>void</code> is right; for ones whose
  result I use, I write the real type."
</p>

<h4>3. When would you use overloads instead of a union parameter?</h4>
<p>
  <b>Model answer.</b> "Only when the return type depends on which argument
  type was passed, like <code>parse(string): number</code> and
  <code>parse(string[]): number[]</code>. If the return type is the same
  either way, one signature with a union parameter is better: it is simpler,
  and it accepts a caller whose argument is itself the union, which the
  overloads would reject with 'No overload matches this call'. If the output
  type just mirrors the input type, I would use a generic."
</p>
<p>
  <b>Follow-up: why can't a caller with a string | string[] value call the
  overloaded parse, when the implementation accepts exactly that?</b>
  "Because the implementation signature is invisible to callers. Resolution
  tries each overload in order, and each must accept the argument's whole
  type. Neither does. The fix is a third overload taking and returning the
  union, placed last so the precise ones still win."
</p>

<h4>4. What does strictFunctionTypes do?</h4>
<p>
  <b>Model answer.</b> "It makes the compiler check function parameters in the
  correct, reversed direction. A function can stand in for a function type
  only if it accepts at least everything the type's callers may pass. Without
  it, parameters are checked bivariantly, in either direction, so a handler
  that only accepts strings could be assigned where numbers will also arrive.
  <code>strict</code> turns it on."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates stop at "parameters are contravariant under strict". The
  check applies only to function type syntax. Members written as methods,
  <code>save(value: T): void</code>, are still bivariant even with
  <code>strictFunctionTypes</code>, deliberately, so that
  <code>string[]</code> can be assigned to <code>(string | number)[]</code>.
  Mentioning the exception, and the array hole it leaves, is what separates a
  memorised answer from an understood one.
</div>
<p>
  <b>Follow-up: how do you get the strict check on a callback in an object
  type?</b> "Declare it as a property with a function type,
  <code>onSave: (value: string) =&gt; void</code>, instead of method syntax,
  <code>onSave(value: string): void</code>. The two look the same and mean the
  same to callers, but only the property form gets the contravariant
  parameter check."
</p>

<p><b>How to recognise a function-typing question in the wild:</b></p>
<ul>
  <li>An error mentioning "Types of parameters ... are incompatible" when passing or assigning a handler.</li>
  <li><code>No overload matches this call</code> when the argument is a union: an overload set with no union fallback.</li>
  <li>A return type of <code>X | undefined</code> appearing where nobody expected it: an inferred return type absorbed a forgotten path.</li>
  <li><code>'this' implicitly has type 'any'</code> or "The 'this' context of type 'void'": a function that needs a this parameter, or a detached method.</li>
  <li>A parameter that is <code>any</code> in a function type, such as <code>(string) =&gt; void</code>: a type with no parameter name.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "I type the edges of a
  function: parameters always, the return type when it is a contract. Inline
  callbacks take their types from the slot they are passed into. A function
  fits a function type if it takes no more parameters, accepts at least what
  the callers pass, and returns no more than they expect. Overloads only when
  the output type depends on the input; otherwise a union."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain why parameters must be annotated but local variables need not be.</li>
    <li>Say where a return-type annotation turns a far-away error into a local one, and give the error for a forgotten path.</li>
    <li>Tell <code>x?: T</code>, <code>x: T | undefined</code> and <code>x = value</code> apart, both for callers and inside the body.</li>
    <li>Explain why <code>area(...[3, 4])</code> with a <code>number[]</code> is rejected and two ways to fix it.</li>
    <li>Write a function type, a call signature for a function with a property, and spot the <code>(number) =&gt; number</code> slip.</li>
    <li>Explain contextual typing, and why moving a callback out to its own declaration loses it.</li>
    <li>Explain why a <code>() =&gt; void</code> slot accepts a function that returns a number, and what <code>void</code> stops you doing.</li>
    <li>Write overloads, trace how a call resolves, and say when a union parameter is the better tool.</li>
    <li>Add a this parameter to a function and say which calls it rejects; name the case it does not catch.</li>
    <li>Decide whether one function type can stand in for another by following the values, and explain why method syntax is still bivariant.</li>
  </ul>
</div>`,
};
