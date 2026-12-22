import type { Chapter } from "../types";

export const functionsBasics: Chapter = {
  id: "functions-basics",
  num: "B10",
  title: "Functions",
  short: "Functions",
  levels: ["beginner"],
  prerequisites: ["execution-context", "scope", "single-thread", "types-values", "operators-flow"],
  practice: ["ex-return-newline", "ex-rest-sum", "ex-map-with-callback", "ex-cart-no-leak", "ex-nested-sum"],
  ready: true,
  subtitle: "A function is a value first, a block of code second.",
  body: `<h3>A function is a value you can call</h3>
<p>
  Until now every line you wrote ran once, top to bottom. A function
  packages some lines under a name so you can run them whenever you
  like, as often as you like, with different inputs each time. Three
  words carry the whole chapter: you <b>define</b> a function once, you
  <b>call</b> it by putting parentheses after it, and it
  <b>returns</b> a value to whoever called it.
</p>
<pre><code>function area(width, height) {   <span class="c">// define: width and height are parameters</span>
  return width * height;         <span class="c">// return: hand the result back</span>
}

area(3, 4);                      <span class="c">// call: 3 and 4 are the arguments, result 12</span>
area(10, 2);                     <span class="c">// call again with new inputs, result 20</span></code></pre>
<p>
  Each call is a separate run. As the
  <a href="/notes/execution-context">execution context</a> chapter
  showed, a call creates a fresh context with its own parameters and
  local variables, pushes it onto the
  <a href="/notes/single-thread">call stack</a>, and throws it away
  when the call returns. Two calls of <code>area</code> share the code
  and nothing else.
</p>
<p>
  The subtitle is the other half. Written without parentheses,
  <code>area</code> is not a call: it is the function itself, a
  <b>value</b> you can store, pass to another function or return from
  one. <code>typeof</code> reports <code>"function"</code>, but
  underneath it is an object, with properties such as
  <code>name</code> and <code>length</code>.
</p>
<div class="try">
  <pre><code>function shout(text) {
  return text.toUpperCase() + "!";
}

console.log(typeof shout);
console.log(shout("hi"));

const alias = shout;              <span class="c">// no parentheses: the function, not a call</span>
console.log(alias("same function"));
console.log(alias === shout);</code></pre>
</div>
<p class="sub">
  It prints <code>function</code>, <code>HI!</code>,
  <code>SAME FUNCTION!</code> and <code>true</code>: <code>alias</code>
  and <code>shout</code> are one function with two names, as two
  variables can point at one object
  (<a href="/notes/types-values">Types and values</a>). Keep
  <code>shout</code>, the function, apart from <code>shout()</code>,
  the result of running it; mixing them up is a classic bug.
</p>

<h3>Three ways to write one</h3>
<p>
  JavaScript has three everyday spellings of a function. They look like
  style choices, but each one also changes a few rules.
</p>
<pre><code><span class="c">// 1. Declaration: a statement that starts with the word function</span>
function add(a, b) {
  return a + b;
}

<span class="c">// 2. Expression: the function keyword where a value is expected</span>
const subtract = function (a, b) {
  return a - b;
};

<span class="c">// 3. Arrow function: also an expression, shorter, added in 2015</span>
const multiply = (a, b) =&gt; a * b;</code></pre>
<p>
  A <b>declaration</b> is a statement on its own line, and it must have
  a name. A <b>function expression</b> is the same keyword used where a
  value goes: on the right of <code>=</code>, as an argument, inside an
  object. Its name is optional. If you give it one, that name is visible
  <em>only inside the function</em>, which makes it handy for a function
  that calls itself:
</p>
<pre><code>const factorial = function fact(n) {
  return n &lt;= 1 ? 1 : n * fact(n - 1);   <span class="c">// fact is visible in here</span>
};

factorial(5);    <span class="c">// 120</span>
typeof fact;     <span class="c">// "undefined": the name does not leak outside</span></code></pre>
<p>
  This is a <b>named function expression</b>. The inner name is
  read-only, so <code>fact</code> keeps meaning this function even if
  <code>factorial</code> is later reassigned, and it shows up in stack
  traces.
</p>
<p>
  <b>Arrow functions</b> have the most compact syntax, and a few rules
  about when you may drop characters:
</p>
<ul>
  <li>Exactly one parameter: the parentheses are optional,
    <code>n =&gt; n * 2</code>. Zero or two or more need them:
    <code>() =&gt; 42</code>, <code>(a, b) =&gt; a + b</code>.</li>
  <li>An <b>expression body</b> (no braces) returns its value
    automatically: <code>n =&gt; n * 2</code> returns the doubled number.</li>
  <li>A <b>block body</b> (with braces) is an ordinary function body
    and needs an explicit <code>return</code>, or it returns
    <code>undefined</code>.</li>
  <li>The <code>=&gt;</code> must be on the same line as the
    parameters; a line break before it is a <code>SyntaxError</code>.</li>
</ul>
<pre><code>const square = n =&gt; n * n;               <span class="c">// implicit return</span>
const clamp = (n, lo, hi) =&gt; Math.min(Math.max(n, lo), hi);
const noisy = n =&gt; {                       <span class="c">// block body: return is required</span>
  console.log("squaring", n);
  return n * n;
};
const point = (x, y) =&gt; ({ x, y });         <span class="c">// parentheses around an object literal</span></code></pre>
<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const a = () =&gt; { value: 1 };
const b = () =&gt; ({ value: 1 });
const c = () =&gt; { return { value: 1 }; };

console.log(typeof a(), b().value, c().value);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>object 1 1</code></li>
    <li data-choice="b"><code>undefined 1 1</code></li>
    <li data-choice="c"><code>undefined 1 undefined</code></li>
    <li data-choice="d">a <code>SyntaxError</code> on the first line</li>
  </ul>
  <div class="predict__why">
    <p>
      After <code>=&gt;</code>, a <code>{</code> always opens a block
      body. In <code>a</code>, <code>value: 1</code> inside that block is
      read as a statement label followed by the number 1, not as a
      property, and the block has no <code>return</code>, so the call
      gives <code>undefined</code>. The parentheses in <code>b</code>
      force the brace to mean an object, and <code>c</code> returns it
      explicitly. (With two properties, <code>() =&gt; { x: 1, y: 2 }</code>,
      the label trick fails and it really is a <code>SyntaxError</code>.)
    </p>
  </div>
</div>

<h3>What actually differs between them</h3>
<p>
  Under the syntax there are four real differences, all of them
  interview favourites; the fifth row follows from the fourth. The
  paragraphs below give the reason for each.
</p>
<table>
  <tr><th></th><th>Declaration</th><th>Function expression</th><th>Arrow</th></tr>
  <tr><th>Callable before its own line</th><td class="tone-yes">yes, hoisted whole</td><td class="tone-bad">no</td><td class="tone-bad">no</td></tr>
  <tr><th>Its own <code>this</code></th><td class="tone-yes">yes, set per call</td><td class="tone-yes">yes, set per call</td><td class="tone-bad">no, borrows the surrounding one</td></tr>
  <tr><th>Its own <code>arguments</code></th><td class="tone-yes">yes</td><td class="tone-yes">yes</td><td class="tone-bad">no, borrows the surrounding one</td></tr>
  <tr><th>Works with <code>new</code></th><td class="tone-yes">yes</td><td class="tone-yes">yes</td><td class="tone-bad">no: <code>TypeError</code></td></tr>
  <tr><th>Has a <code>prototype</code> property</th><td class="tone-yes">yes</td><td class="tone-yes">yes</td><td class="tone-bad">no</td></tr>
</table>
<p>
  <b>Hoisting.</b> <a href="/notes/execution-context">Execution
  context</a> traced the rule: a declaration is created whole before the
  first line runs, so you can call it from anywhere in its scope. An
  expression or arrow is just a value assigned to a variable, so it
  follows that variable: with <code>var</code> the name holds
  <code>undefined</code> and a call throws <code>TypeError: ... is not a
  function</code>; with <code>let</code> or <code>const</code> it is in
  its temporal dead zone and throws a <code>ReferenceError</code>.
</p>
<p>
  <b><code>this</code>.</b> Every non-arrow function gets its own hidden
  value called <code>this</code>; an arrow has none and reads the one
  around it, like an outer variable. What sets <code>this</code> is the
  subject of <a href="/notes/this-keyword">The this keyword</a>; here you
  only need to know that arrows borrow it.
</p>
<p>
  <b><code>arguments</code>.</b> The same borrowing applies to the old
  <code>arguments</code> object, covered with rest parameters below.
</p>
<p>
  <b><code>new</code>.</b> Before classes existed, any ordinary function
  could be used as a constructor with <code>new</code>, and declarations
  and expressions still can. Arrows cannot: <code>new arrow()</code>
  throws <code>TypeError: arrow is not a constructor</code>. Since
  nothing can construct with them, arrows also have no
  <code>prototype</code> property. The short method syntax inside
  objects, <code>{ save() {} }</code>, is not a constructor either.
</p>
<p>
  One smaller rule: in strict code, a function declaration written
  inside a block such as an <code>if</code> belongs to that block. It is
  callable anywhere inside the block and invisible outside it. Sloppy
  code has older, browser-specific rules for this case, so do not rely
  on them.
</p>
<div class="sticky mint">
  <span class="ttl">Which one to write</span> Use a declaration for a
  named, standalone function: it reads well, and because it is hoisted,
  helpers can live below the code that uses them. Use an arrow for short
  callbacks and anywhere you want the surrounding <code>this</code>.
  Reach for a function expression when you need a value and a name at
  the same time, such as a recursive callback.
</div>

<h3>Parameters and arguments</h3>
<p>
  A <b>parameter</b> is a name in the function's definition. An
  <b>argument</b> is the value placed there at a call. When the call
  starts, the arguments are matched to the parameters by position, left
  to right, and each parameter becomes a local variable of that call.
</p>
<pre><code>function greet(name, greeting) {
  return greeting + ", " + name;
}

greet("Ana", "Hi");          <span class="c">// "Hi, Ana"</span>
greet("Ana");                <span class="c">// "undefined, Ana": greeting was never given</span>
greet("Ana", "Hi", "extra"); <span class="c">// "Hi, Ana": the extra argument is ignored</span></code></pre>
<p>
  JavaScript never checks the count. A missing argument leaves its
  parameter <code>undefined</code>; an extra one has no name to land in.
  Many "cannot read properties of undefined" errors start here: a caller
  forgot an argument, and the function notices lines later.
</p>
<p>
  Parameters are ordinary local variables: assigning to one changes only
  this call's variable. The body cannot redeclare one with
  <code>let</code> or <code>const</code> at its top level
  (<code>function f(x) { let x = 1; }</code> is a
  <code>SyntaxError</code>), though a nested block may shadow it, as
  <a href="/notes/scope">Scope</a> describes.
</p>
<p>
  Each parameter receives a copy of what its argument holds. For an
  object, that copy is a reference: the function can change the
  caller's object through it, but assigning a new value to the parameter
  never changes the caller's variable. That rule, call by sharing, is
  traced step by step in <a href="/notes/types-values">Types and
  values</a>.
</p>

<h3>Default parameters</h3>
<p>
  A default gives a parameter a value to use when the caller leaves it
  out. Four rules describe it completely.
</p>
<pre><code>function greet(name, greeting = "Hello") {
  return greeting + ", " + name;
}

greet("Ana");              <span class="c">// "Hello, Ana"</span>
greet("Ana", undefined);   <span class="c">// "Hello, Ana": undefined counts as missing</span>
greet("Ana", null);        <span class="c">// "null, Ana": null is a real value</span>
greet("Ana", "");          <span class="c">// ", Ana": so is the empty string</span></code></pre>
<p>
  <b>1. Only <code>undefined</code> triggers it.</b> Leaving the
  argument out and passing <code>undefined</code> are the same thing.
  Every other value, including <code>null</code>, <code>0</code>,
  <code>""</code> and <code>false</code>, is a deliberate choice and is
  kept. That is narrower than <code>??</code> from
  <a href="/notes/operators-flow">Operators &amp; flow</a>, which also
  treats <code>null</code> as missing.
</p>
<p>
  <b>2. It is evaluated on every call that needs it.</b> The default is
  an expression, not a stored value. Each call that leaves the argument
  out runs the expression again, at that moment, and a call that passes
  a value never runs it at all. A default of <code>[]</code> therefore
  gives each call a brand-new empty list. Python programmers expect the
  opposite, because Python evaluates a default once, when the function
  is defined, so a default list there is shared between calls.
  JavaScript does not have that trap.
</p>
<div data-play="fn-default-per-call"></div>
<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let made = 0;
function tag(label, id = ++made) {
  return label + "#" + id;
}

console.log(tag("a"));
console.log(tag("b", 7));
console.log(tag("c", undefined));
console.log(tag("d", null));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a#1, b#7, c#1, d#1</code></li>
    <li data-choice="b"><code>a#1, b#7, c#2, d#null</code></li>
    <li data-choice="c"><code>a#1, b#7, c#3, d#4</code></li>
    <li data-choice="d"><code>a#1, b#7, c#undefined, d#null</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The default runs only on the calls that need it. <code>"a"</code>
      runs it (made becomes 1). <code>"b"</code> passes 7, so
      <code>++made</code> never runs. <code>"c"</code> passes
      <code>undefined</code>, which counts as missing, so it runs again
      and gets 2. <code>"d"</code> passes <code>null</code>, a real
      value, which is kept as it is.
    </p>
  </div>
</div>
<p>
  <b>3. Parameters are set up left to right.</b> A default can use any
  parameter to its left, because that one is already initialised. A
  parameter to its right is still in its temporal dead zone.
</p>
<pre><code>function box(width, height = width) { return width * height; }
box(4);                       <span class="c">// 16: height defaults to width</span>

function broken(a = b, b = 1) { return a; }
broken();                     <span class="c">// ReferenceError: Cannot access 'b' before initialization</span>
broken(5);                    <span class="c">// 5: a's default never ran, so nothing failed</span></code></pre>
<p>
  <b>4. The parameter list has its own scope.</b> When a function has
  any default, its parameters live in a scope of their own, between the
  outer scope and the body. A default expression can see the parameters
  and everything outside the function, but not the variables declared
  inside the body:
</p>
<div class="try">
  <pre><code>const x = "outer";

function read(get = () =&gt; x) {
  const x = "body";
  return get();
}

console.log(read());
console.log(read(() =&gt; "passed in"));</code></pre>
</div>
<p class="sub">
  It prints <code>outer</code>, then <code>passed in</code>. The arrow
  in the default was created in the parameter scope, so its lookup for
  <code>x</code> goes outward from there and never enters the body,
  where the second <code>x</code> lives. That is why a default cannot
  use a helper variable declared in the body.
</p>

<h3>Rest parameters and the arguments object</h3>
<p>
  Sometimes a function should accept any number of values:
  <code>Math.max(3, 9, 4)</code> works with two or twenty. A
  <b>rest parameter</b>, written with three dots, collects every
  argument from its position onward into a real array. Arrays get their
  own chapter next (<a href="/notes/objects-arrays-basics">Objects and
  arrays</a>); for now an array is an ordered list with a
  <code>length</code>, numbered positions and a <code>for...of</code>
  loop you already know.
</p>
<pre><code>function sum(...nums) {
  let total = 0;
  for (const n of nums) total += n;
  return total;
}
sum(1, 2, 3, 4);   <span class="c">// 10</span>
sum();             <span class="c">// 0: nums is an empty array, never undefined</span>

function log(level, ...parts) {     <span class="c">// named parameters first, rest last</span>
  return "[" + level + "] " + parts.join(" ");
}
log("warn", "disk", "almost", "full");   <span class="c">// "[warn] disk almost full"</span></code></pre>
<p>
  A rest parameter must be the last one, and there can only be one: it
  takes everything that is left, so nothing could come after it.
</p>
<p>
  Before rest parameters arrived in 2015, the only way to read every
  argument was <code>arguments</code>, an object that every non-arrow
  function receives automatically. It has a <code>length</code> and
  numbered entries, but it is not an array, so array methods such as
  <code>join</code> and <code>map</code> are missing until you convert
  it with <code>Array.from(arguments)</code>.
</p>
<div class="try">
  <pre><code>function oldStyle() {
  console.log(arguments.length, Array.isArray(arguments));
  return Array.from(arguments).join("+");
}

function newStyle(...parts) {
  console.log(parts.length, Array.isArray(parts));
  return parts.join("+");
}

console.log(oldStyle(1, 2, 3));
console.log(newStyle(1, 2, 3));

function outer(a, b) {
  const inner = (...rest) =&gt; arguments.length + " vs " + rest.length;
  return inner(1, 2, 3);
}
console.log(outer("x", "y"));</code></pre>
</div>
<p class="sub">
  The first two calls print <code>3 false</code> then
  <code>1+2+3</code>, and <code>3 true</code> then
  <code>1+2+3</code>. The last line prints <code>2 vs 3</code>: the arrow
  has no <code>arguments</code> of its own, so the name reaches out to
  <code>outer</code>'s, which holds two values. Its own three arguments
  are visible only through the rest parameter.
</p>
<p>
  One more oddity: in sloppy code, in a function with plain parameters
  only, <code>arguments[0]</code> and the first parameter are linked, so
  assigning to one changes the other. Strict code, defaults and rest
  parameters all break the link. Prefer rest parameters: a real array,
  with a name that says what it holds, that works in arrows too.
</p>

<h4>Dry run: how one call fills its parameters</h4>
<p>
  Defaults and rest together, traced for two calls. The parameters are
  filled strictly left to right, and each default is checked only when
  its turn comes.
</p>
<pre><code>function order(item, qty = 1, price = qty * 10, ...notes) {
  return item + " x" + qty + " at " + price + ", notes: " + notes.length;
}

order("tea", undefined, 25, "hot", "no sugar");
order("pen");</code></pre>
<table>
  <tr><th>Step</th><th>Parameter</th><th><code>order("tea", undefined, 25, "hot", "no sugar")</code></th><th><code>order("pen")</code></th></tr>
  <tr><td>1</td><td>(the call)</td><td>5 arguments arrive, in order</td><td>1 argument arrives</td></tr>
  <tr><td>2</td><td><code>item</code></td><td>argument 1: <code>"tea"</code></td><td>argument 1: <code>"pen"</code></td></tr>
  <tr><td>3</td><td><code>qty</code></td><td>argument 2 is <code>undefined</code>, so the default runs: <code>1</code></td><td>no argument 2 means <code>undefined</code>, so the default runs: <code>1</code></td></tr>
  <tr><td>4</td><td><code>price</code></td><td>argument 3 is <code>25</code>: kept, and <code>qty * 10</code> never runs</td><td>missing, so <code>qty * 10</code> runs; <code>qty</code> was set in step 3: <code>10</code></td></tr>
  <tr><td>5</td><td><code>notes</code></td><td>everything left: <code>["hot", "no sugar"]</code></td><td>nothing left: <code>[]</code></td></tr>
  <tr><td>6</td><td>(the body)</td><td><code>"tea x1 at 25, notes: 2"</code></td><td><code>"pen x1 at 10, notes: 0"</code></td></tr>
</table>
<p class="sub">
  Step 4 is rule 3 at work: <code>price</code>'s default can read
  <code>qty</code> only because <code>qty</code> sits to its left. Swap
  the two parameters and the second call throws a
  <code>ReferenceError</code>, because <code>qty</code> would still be in
  its temporal dead zone. Step 5 shows why <code>notes</code> is never
  <code>undefined</code>: a rest parameter with nothing to collect is an
  empty array.
</p>
<div class="try">
  <pre><code>function order(item, qty = 1, price = qty * 10, ...notes) {
  return item + " x" + qty + " at " + price + ", notes: " + notes.length;
}

console.log(order("tea", undefined, 25, "hot", "no sugar"));
console.log(order("pen"));
console.log(order("cup", 3));
console.log(order.length);         <span class="c">// explained under "name and length"</span></code></pre>
</div>

<h3>Return values</h3>
<p>
  <code>return</code> does two things at once: it chooses the call's
  result, and it ends the call immediately. Nothing after it in the
  function runs. That makes early returns a clean way to deal with odd
  cases first, a style called <b>guard clauses</b>:
</p>
<pre><code>function shippingCost(weightKg) {
  if (weightKg &lt;= 0) return 0;               <span class="c">// guard: nothing to ship</span>
  if (weightKg &lt;= 1) return 5;               <span class="c">// guard: the flat rate</span>
  return 5 + Math.ceil(weightKg - 1) * 2;     <span class="c">// the main case, unindented</span>
}</code></pre>
<p>
  Every call produces a value. A function that reaches its closing
  brace without a <code>return</code>, or that runs a bare
  <code>return;</code>, returns <code>undefined</code>. That is why
  <code>console.log(console.log("hi"))</code> prints <code>hi</code>
  and then <code>undefined</code>, and why the most common arrow bug is
  adding braces to a one-liner and forgetting that the braces turned off
  the automatic return:
</p>
<pre><code>const double = n =&gt; n * 2;          <span class="c">// returns n * 2</span>
const broken = n =&gt; { n * 2 };      <span class="c">// block body, no return: undefined</span></code></pre>
<p>
  A function returns exactly one value. To hand back several, return an
  object or an array: <code>return { min, max }</code>.
</p>
<h4>The line break that eats a return value</h4>
<pre><code>function makeUser() {
  return
  { name: "Ana" };
}
makeUser();   <span class="c">// undefined</span></code></pre>
<p>
  JavaScript inserts semicolons you left out, and one of its rules
  says: a line break right after <code>return</code> ends the
  statement. So this function is <code>return;</code> followed by a
  block that never runs. Start the value on the same line as
  <code>return</code>, and if it is long, open a parenthesis there and
  break inside it. Linters flag the dead code after such a
  <code>return</code>, which is one more reason to run one.
</p>

<h3>Functions as values</h3>
<p>
  Functions in JavaScript are <b>first-class</b>: anything you can do
  with a number, you can do with a function. You can store it, keep it
  in an object, pass it to a function and return it from one.
</p>
<pre><code>const ops = {
  add: (a, b) =&gt; a + b,
  sub: (a, b) =&gt; a - b,
};
const choice = "add";
ops[choice](2, 3);       <span class="c">// 5: look the function up, then call it</span></code></pre>
<h4>Callbacks</h4>
<p>
  A <b>callback</b> is a function you hand to other code so that code
  can call it. You decide <em>what</em> happens; the receiver decides
  <em>when</em>, how often and with which arguments.
</p>
<pre><code>function repeat(times, action) {
  for (let i = 0; i &lt; times; i++) action(i);
}

repeat(3, (i) =&gt; console.log("tick", i));   <span class="c">// tick 0, tick 1, tick 2</span></code></pre>
<p>
  Some callbacks run <b>right away</b>, before the next line:
  <code>repeat</code> above, and array methods such as
  <code>map</code> and <code>filter</code>. Others run <b>later</b>: a
  timer's callback or a click handler is called by the event loop once
  the current code has finished (<a href="/notes/single-thread">single
  thread</a>). Either way, the caller fills in the parameters, so the
  callback must expect exactly what the caller passes.
</p>
<div class="warn">
  <span class="ttl">&#9888; Passing the result instead of the function</span>
  <code>setTimeout(save(), 1000)</code> calls <code>save</code> now, and
  hands the timer whatever it returned, usually <code>undefined</code>.
  The callback is <code>save</code> without parentheses, or
  <code>() =&gt; save(draft)</code> when it needs arguments.
</div>
<h4>Higher-order functions</h4>
<p>
  A function that takes a function as an argument or returns one is
  called a <b>higher-order function</b>. <code>repeat</code> is one.
  Writing <code>map</code> by hand shows how ordinary they are:
</p>
<pre><code>function mapWith(list, fn) {
  const out = [];
  for (let i = 0; i &lt; list.length; i++) {
    out.push(fn(list[i], i, list));   <span class="c">// the item, its index, the whole list</span>
  }
  return out;
}

mapWith([1, 2, 3], (n) =&gt; n * 10);    <span class="c">// [10, 20, 30]</span></code></pre>
<p>
  The built-in <code>array.map(fn)</code> works the same way, and it
  too calls <code>fn</code> with three arguments: the item, the index and
  the array. A callback that only uses the first one never notices. A
  callback that accepts a second parameter for a different purpose
  does:
</p>
<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const parsed = ["1", "2", "3"].map(parseInt);
console.log(parsed.join(", "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1, 2, 3</code></li>
    <li data-choice="b"><code>1, 1, 1</code></li>
    <li data-choice="c"><code>NaN, NaN, NaN</code></li>
    <li data-choice="d"><code>1, NaN, NaN</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>map</code> calls <code>parseInt("1", 0)</code>,
      <code>parseInt("2", 1)</code> and <code>parseInt("3", 2)</code>,
      because the index arrives as <code>parseInt</code>'s second
      parameter, the radix. A radix of 0 means "work it out", so the
      first gives 1. Base 1 does not exist, and "3" is not a digit in base
      2, so both give <code>NaN</code>. The fix is to say which arguments
      you pass: <code>.map((s) =&gt; parseInt(s, 10))</code>, or
      <code>.map(Number)</code>.
    </p>
  </div>
</div>
<h4>Returning functions</h4>
<p>
  A function can also build and return a new function:
</p>
<div class="try">
  <pre><code>function multiplier(factor) {
  return (n) =&gt; n * factor;
}

const double = multiplier(2);
const triple = multiplier(3);
console.log(double(5), triple(5));

function twice(fn, x) {
  return fn(fn(x));
}
console.log(twice(double, 7));
console.log(twice((s) =&gt; s + "!", "hey"));</code></pre>
</div>
<p class="sub">
  It prints <code>10 15</code>, then <code>28</code> and
  <code>hey!!</code>. Notice something odd: <code>double</code> still
  knows that <code>factor</code> is 2, long after the call to
  <code>multiplier</code> returned and its frame was thrown away. How a
  returned function keeps the variables around it alive is called a
  <b>closure</b>, and it gets its own chapter,
  <a href="/notes/closures">Closures</a>. For now, it is enough that a
  function can make functions.
</p>

<h3>Pure functions and side effects</h3>
<p>
  A function is <b>pure</b> when two things hold. Given the same
  arguments it always returns the same result, and calling it changes
  nothing the rest of the program can observe. Anything else a function
  does besides computing its return value is a <b>side effect</b>.
</p>
<table>
  <tr><th>Function</th><th>Pure?</th><th>Why</th></tr>
  <tr><td><code>(a, b) =&gt; a + b</code></td><td class="tone-yes">yes</td><td>depends only on its arguments, touches nothing</td></tr>
  <tr><td><code>Math.max(...)</code></td><td class="tone-yes">yes</td><td>same inputs, same answer, every time</td></tr>
  <tr><td><code>Math.random()</code>, <code>Date.now()</code></td><td class="tone-bad">no</td><td>the result changes with no change in the arguments</td></tr>
  <tr><td><code>console.log(x)</code></td><td class="tone-bad">no</td><td>writes output: an effect the outside world sees</td></tr>
  <tr><td><code>list.push(x)</code> on a list it was given</td><td class="tone-bad">no</td><td>changes an object the caller shares</td></tr>
  <tr><td><code>() =&gt; count++</code> on an outer variable</td><td class="tone-bad">no</td><td>changes state outside the function</td></tr>
</table>
<p>
  Why bother? A pure function is the easiest code to <b>test</b>: call
  it, compare the output, no setup. It is easy to <b>reason about</b>,
  because calls can be reordered or repeated safely. And its results can
  be <b>cached</b>, since the same inputs always give the same answer.
  React, for example, expects components to render like pure functions
  of their inputs.
</p>
<p>
  Side effects are not bad; they are the point of most programs. Saving
  a file, showing a message and sending a request are all side effects.
  The habit to build is to keep the <b>calculations pure</b> and push the
  <b>effects to the edges</b>: one small function reads the input, pure
  functions decide what should happen, and one small function makes it
  happen. Here is the same discount written both ways:
</p>
<pre><code><span class="c">// Impure: changes the caller's cart through the shared reference</span>
function applyDiscount(cart, percent) {
  for (const item of cart) item.price = item.price * (1 - percent / 100);
  return cart;
}

<span class="c">// Pure: builds new items and leaves the caller's cart untouched</span>
function withDiscount(cart, percent) {
  const out = [];
  for (const item of cart) {
    out.push({ ...item, price: item.price * (1 - percent / 100) });
  }
  return out;
}</code></pre>
<p>
  With the impure version, a "preview the discount" button would
  quietly change the real prices, twice if pressed twice. The pure
  version can be called as often as you like.
</p>

<h3>Recursion: a function that calls itself</h3>
<p>
  Some problems contain a smaller copy of themselves. The sum of 1 to
  <i>n</i> is <i>n</i> plus the sum of 1 to <i>n</i> &minus; 1. A
  folder's size is its files plus the size of each folder inside it.
  A <b>recursive</b> function solves such a problem by calling itself on
  the smaller copy. It always has two parts:
</p>
<ul>
  <li>a <b>base case</b>, small enough to answer directly, with no
    further call;</li>
  <li>a <b>recursive case</b>, which calls the function on a smaller
    input and combines that answer with a little work of its own.</li>
</ul>
<pre><code>function sumTo(n) {
  if (n === 0) {
    return 0;                  <span class="c">// base case</span>
  }
  return n + sumTo(n - 1);     <span class="c">// recursive case: a smaller n each time</span>
}

sumTo(3);   <span class="c">// 3 + 2 + 1 + 0 = 6</span></code></pre>
<p>
  It works because every call gets its <b>own frame</b>, with its own
  <code>n</code>. When <code>sumTo(3)</code> reaches
  <code>n + sumTo(n - 1)</code>, it cannot finish the addition yet, so
  it waits with "3 + ?" while <code>sumTo(2)</code> runs in a new frame
  on top. The stack grows until the base case answers, then unwinds,
  each frame finishing its addition with the answer from above.
</p>
<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="The call stack at its deepest point for sumTo(3). From the bottom: the global code, then sumTo(3) waiting on 3 plus a missing value, sumTo(2) waiting on 2 plus, sumTo(1) waiting on 1 plus, and on top sumTo(0), the base case, returning 0. Calls push frames upward; returns pop them downward, giving 1, then 3, then 6.">
    <g class="rough">
      <rect class="box" x="60" y="236" width="300" height="44" rx="8" />
      <rect class="boxy" x="60" y="184" width="300" height="44" rx="8" />
      <rect class="boxy" x="60" y="132" width="300" height="44" rx="8" />
      <rect class="boxy" x="60" y="80" width="300" height="44" rx="8" />
      <rect class="boxg" x="60" y="28" width="300" height="44" rx="8" />
    </g>
    <text class="lbl" x="76" y="264">global code: sumTo(3)</text>
    <text class="lbl" x="76" y="212">sumTo(3): n = 3, waits on 3 + ?</text>
    <text class="lbl" x="76" y="160">sumTo(2): n = 2, waits on 2 + ?</text>
    <text class="lbl" x="76" y="108">sumTo(1): n = 1, waits on 1 + ?</text>
    <text class="lbl" x="76" y="56">sumTo(0): n = 0, the base case</text>
    <path class="ln" d="M36 270 L36 34" marker-end="url(#arrow)" />
    <text class="sm" x="30" y="150" text-anchor="middle" transform="rotate(-90 30 150)">calls push</text>
    <path class="lng" d="M384 50 L384 262" marker-end="url(#arrow)" />
    <text class="sm" x="404" y="56">returns 0</text>
    <text class="sm" x="404" y="108">returns 1 + 0 = 1</text>
    <text class="sm" x="404" y="160">returns 2 + 1 = 3</text>
    <text class="sm" x="404" y="212">returns 3 + 3 = 6</text>
    <text class="sm" x="404" y="264">receives 6</text>
  </svg>
  <figcaption>
    At the deepest point four frames of <code>sumTo</code> are alive at
    once, each with its own <code>n</code>. Returns flow back down the
    stack, one addition per frame.
  </figcaption>
</figure>
<p>Watch the frames appear and disappear:</p>
<div data-play="fn-recursion-stack"></div>
<p>
  The cost follows from the picture. <code>sumTo(n)</code> makes
  <i>n</i> + 1 calls, so it takes O(<i>n</i>) time, and at its deepest
  point it holds <i>n</i> + 1 frames, so it also takes O(<i>n</i>)
  memory. A loop that adds 1 to <i>n</i> takes the same time but needs
  only one frame. The stack is a fixed block, so a recursion that goes
  too deep, or never reaches its base case, throws instead of
  finishing; <a href="/notes/single-thread">Single thread</a> measured
  the limit, and explained why tail calls do not rescue you outside
  Safari.
</p>
<p>
  So when is recursion the right tool? When the data is nested and
  irregular but not very deep: folders inside folders, comments with
  replies, a parsed JSON document. Each nested piece is a smaller copy
  of the whole, so the function that handles the whole can handle the
  piece. A loop would have to keep its own list of places still to
  visit. For a long, flat sequence, a loop is simpler and safer.
</p>
<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function countPairs(n) {
  if (n === 0) return 0;              <span class="c">// base case</span>
  return 1 + countPairs(n - 2);       <span class="c">// two fewer each time</span>
}

console.log(countPairs(4));
try {
  console.log(countPairs(3));
} catch (err) {
  console.log(err.name);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>2</code>, then <code>1</code></li>
    <li data-choice="b"><code>2</code>, then <code>0</code></li>
    <li data-choice="c"><code>2</code>, then <code>RangeError</code></li>
    <li data-choice="d"><code>2</code>, then <code>2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      From 4 the calls go 4, 2, 0 and stop: 2 pairs. From 3 they go 3,
      1, -1, -3 and on, stepping over 0 forever, so the stack fills and
      the engine throws. Every input must be able to reach a base case.
      Testing <code>n &lt;= 0</code> instead of <code>n === 0</code>, or
      rejecting odd input up front, closes the gap.
    </p>
  </div>
</div>

<h3>Names, name and length</h3>
<p>
  A function's name is the first documentation anyone reads, so it
  should say what calling it does or returns. Start actions with a verb
  (<code>formatPrice</code>, <code>sendInvite</code>,
  <code>parseDate</code>). Start yes-or-no answers with
  <code>is</code>, <code>has</code> or <code>can</code>
  (<code>isEmpty</code>, <code>hasAccess</code>). Keep a function to
  one job; if its honest name needs an "and"
  (<code>validateAndSave</code>), it is two functions. And make side
  effects visible: a <code>getTotal</code> that also saves is a trap.
</p>
<p>
  The engine also records two properties on every function.
  <code>name</code> is used in stack traces and debugging tools. For a
  declaration it is the declared name. For an anonymous function it is
  <b>inferred</b> from where it was first assigned:
  <code>const save = () =&gt; {}</code> gets <code>"save"</code>, and a
  method gets its key. A function passed straight into a call, as most
  callbacks are, has nothing to infer from, so its name is the empty
  string and stack traces show its frame with no name, which makes them
  harder to read.
</p>
<p>
  <code>length</code> is the number of parameters the function
  <em>expects</em>: those before the first default or rest parameter.
  It does not count what any call actually passed. Libraries sometimes
  read it to decide how to treat a function; Express, for example,
  treats middleware with four parameters as an error handler.
</p>
<div class="try">
  <pre><code>function plain(a, b) {}
function withDefault(a, b = 1, c) {}
function withRest(a, ...more) {}
const arrow = (x) =&gt; x;
const obj = { method() {} };

console.log(plain.name, plain.length);
console.log(withDefault.name, withDefault.length);
console.log(withRest.name, withRest.length);
console.log(arrow.name, arrow.length);
console.log(obj.method.name);
console.log(JSON.stringify([(() =&gt; {})][0].name));</code></pre>
</div>
<p class="sub">
  The lines print <code>plain 2</code>, <code>withDefault 1</code>
  (counting stops at the first default, so <code>c</code> is not
  counted either), <code>withRest 1</code>, <code>arrow 1</code>,
  <code>method</code>, and <code>""</code> for the
  anonymous arrow that was never assigned to a name.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Calling an expression before its line</b>: a <code>var</code>
    function gives <code>TypeError: ... is not a function</code>, a
    <code>const</code> one a <code>ReferenceError</code>. Only
    declarations are hoisted whole.</li>
  <li><b>Braces around a one-line arrow</b>:
    <code>n =&gt; { n * 2 }</code> returns <code>undefined</code>, and
    <code>() =&gt; { name: "a" }</code> is a block with a label, not an
    object.</li>
  <li><b>A line break after <code>return</code></b>: the value on the
    next line is never returned.</li>
  <li><b>Expecting <code>null</code> to trigger a default</b>: only
    <code>undefined</code> does.</li>
  <li><b>Mutating an argument by accident</b>: a parameter shares the
    caller's object, so <code>push</code> and property writes leak out.</li>
  <li><b>Passing <code>fn()</code> where <code>fn</code> was meant</b>:
    the callback runs once, immediately, and the receiver gets its
    return value.</li>
  <li><b>A callback that accepts more parameters than you think</b>:
    <code>map(parseInt)</code> feeds the index in as the radix.</li>
  <li><b>Recursion with no reachable base case, or on deep input</b>:
    <code>RangeError: Maximum call stack size exceeded</code>.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. What is the difference between a function declaration, a function expression and an arrow function?</h4>
<p>
  <b>Model answer.</b> "A declaration is a statement, and it is hoisted
  whole, so it can be called before its line. An expression is a
  function used as a value, usually assigned to a variable, so it only
  exists once that line runs. Arrows are a shorter expression with
  three real differences: no <code>this</code> and no
  <code>arguments</code> of their own, since they borrow both from the
  surrounding code, and they cannot be used with <code>new</code>."
</p>
<p>
  <b>Follow-up: when would you not use an arrow?</b> "As a
  constructor, which it cannot be. As an object method that needs its
  own <code>this</code>, because an arrow borrows the outer one (the
  <code>this</code> chapter has the details). And for a named helper
  I want to call from anywhere in the file, where a hoisted declaration
  reads better. For short callbacks, arrows are usually the right
  choice."
</p>

<h4>2. When does a default parameter apply, and when is it evaluated?</h4>
<p>
  <b>Model answer.</b> "Only when the argument is <code>undefined</code>,
  whether it was left out or passed as <code>undefined</code>.
  <code>null</code>, <code>0</code>, <code>""</code> and
  <code>false</code> are kept. The default is an expression evaluated
  at call time, on each call that needs it, with the parameters to its
  left already set, so <code>(w, h = w) =&gt; w * h</code> works and a
  default of <code>[]</code> is a new array every time."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "the default is used when the argument is falsy". That is the
  rule for <code>x || fallback</code>, an older idiom that many
  candidates have in their heads. The interviewer then passes
  <code>0</code> or <code>null</code> and asks what happens. A default
  keeps both; <code>||</code> would replace both; <code>??</code>
  would replace only <code>null</code>. Naming all three shows you
  know which tool tests what.
</div>
<p>
  <b>Follow-up: why does a default of [] not leak between calls, as it
  does in Python?</b> "Python evaluates a default once, when the
  function is defined, and every call shares that one list. JavaScript
  evaluates the default expression at each call that needs it, so every
  such call gets a fresh array. A call that passes its own list never
  runs the default at all."
</p>

<h4>3. What does ["1", "2", "3"].map(parseInt) return, and why?</h4>
<p>
  <b>Model answer.</b> "<code>[1, NaN, NaN]</code>. <code>map</code>
  calls its callback with the item, the index and the array, and
  <code>parseInt</code>'s second parameter is the radix. So it runs
  <code>parseInt("2", 1)</code> and <code>parseInt("3", 2)</code>,
  which are not valid. The fix is to pass a callback that takes only
  what you mean: <code>s =&gt; parseInt(s, 10)</code>."
</p>
<p>
  <b>Follow-up: what is the general lesson?</b> "When I pass a function
  by name, the caller decides its arguments, not me. Before passing a
  function directly as a callback, I check both signatures: what the
  caller passes, and what the function accepts, including optional
  parameters. When in doubt, an arrow that names its arguments makes the
  contract explicit."
</p>

<h4>4. What is a pure function, and why does it matter?</h4>
<p>
  <b>Model answer.</b> "It returns the same result for the same
  arguments and has no side effects: it does not change its arguments,
  global state, the screen or the network. Pure functions are trivial
  to test, safe to call repeatedly or in any order, and their results
  can be cached."
</p>
<p>
  <b>Follow-up: is a function that only adds a
  <code>console.log</code> still pure?</b> "Strictly, no: writing output
  is a side effect the outside world can see. In practice a debug log
  rarely matters, but it shows the definition: anything observable
  besides the return value counts. The useful habit is to keep the
  logic pure and do the logging, saving and fetching at the edges."
</p>

<p><b>How to recognise a functions question in the wild:</b></p>
<ul>
  <li>A <code>TypeError: x is not a function</code> on a name declared with <code>var</code> further down.</li>
  <li>A <code>0</code> or <code>null</code> argument that did or did not get the default.</li>
  <li>A caller's object or list changed after it was passed to a helper.</li>
  <li><code>undefined</code> where a value was expected: a missing <code>return</code>, braces on an arrow, or a line break after <code>return</code>.</li>
  <li>A built-in function passed straight to <code>map</code>, <code>forEach</code> or a timer.</li>
  <li>"Maximum call stack size exceeded": recursion with no base case, or input deeper than the stack.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A function is a value
  I can call, store and pass around. Declarations are hoisted whole;
  expressions and arrows exist from their line. Arguments are copied
  into parameters, and for objects the copy is a reference, so I can
  change the object but not the caller's variable. I keep logic in pure
  functions and side effects at the edges."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain why a declaration can be called above its own line, and which error a <code>var</code> and a <code>const</code> function expression give instead.</li>
    <li>List what an arrow function lacks compared with an ordinary function, and write an arrow that returns an object literal.</li>
    <li>Say which values trigger a default parameter, and why a default of <code>[]</code> gives every call a new list.</li>
    <li>Trace, parameter by parameter, how a call with defaults and a rest parameter fills them, and say why a default can read only the parameters to its left.</li>
    <li>Explain why <code>["1", "2", "3"].map(parseInt)</code> is not <code>[1, 2, 3]</code>.</li>
    <li>Say whether a given function is pure, and rewrite an impure one so it returns a new value instead.</li>
    <li>Name the base case and the recursive case of a recursive function, check that every input reaches the base case, and draw its stack.</li>
    <li>Predict <code>name</code> and <code>length</code> for a function with a default or a rest parameter.</li>
  </ul>
</div>`,
};
