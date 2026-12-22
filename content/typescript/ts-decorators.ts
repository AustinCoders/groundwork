import type { Chapter } from "../types";

export const tsDecorators: Chapter = {
  id: "ts-decorators",
  num: "A4",
  title: "Decorators & metadata",
  short: "Decorators & metadata",
  levels: ["advanced"],
  prerequisites: ["ts-classes", "ts-generics", "ts-narrowing", "ts-tsconfig-real-projects", "closures", "this-keyword"],
  practice: ["ex-tsdeco-memoize", "ex-tsdeco-bound", "ex-tsdeco-range", "ex-tsdeco-decorate", "ex-tsdeco-container"],
  ready: true,
  subtitle:
    "Functions that run while a class is defined: the standard (value, context) decorators, the legacy experimentalDecorators that frameworks use, and the metadata both systems keep.",
  body: `<h3>A decorator is a function the class calls on itself</h3>
<p>
  You have already met the idea behind decorators without the syntax. In
  <a href="/notes/closures">Closures</a> a function such as
  <code>once(fn)</code> took a function and returned a new one that
  wrapped it. A <b>decorator</b> is that same wrapping move, aimed at a
  class or one of its members, and written with an <code>@</code> in
  front of the member instead of a call around it. (JavaScript's
  <a href="/notes/metaprogramming">Metaprogramming</a> chapter showed one
  briefly; this chapter assumes <a href="/typescript/ts-classes">Classes in
  TypeScript</a>.)
</p>
<pre><code>class Cart {
  items: string[] = [];

  @log
  add(item: string) {
    this.items.push(item);
    return this.items.length;
  }
}</code></pre>
<p>
  <code>log</code> is an ordinary function. The <code>@log</code> line
  says: when this class is being defined, call <code>log</code> with the
  method <code>add</code> and a description of it, and if
  <code>log</code> returns a new function, install that one as
  <code>add</code> instead. Two words in that sentence carry most of the
  chapter.
</p>
<ul>
  <li>
    <b>When this class is being defined.</b> The decorator runs once, while
    the <code>class</code> statement itself executes, before any instance
    exists. It does not run on every call to <code>add</code>. Only the
    function it returns does.
  </li>
  <li>
    <b>A description of it.</b> The decorator receives the thing being
    decorated plus a <b>context</b> object saying what kind of member it is,
    its name, whether it is static or private, and a few hooks. Everything a
    decorator can do, it does through those two arguments.
  </li>
</ul>
<p>
  The clearest way to see that nothing magic happens is to do the
  decorator's job by hand. The block below has no <code>@</code> at all. It
  defines the class, then replaces the method with what
  <code>log</code> returns, which is roughly what the compiler's output
  does for <code>@log</code>.
</p>
<div class="try">
  <pre><code>function log(method, context) {
  return function (...args) {
    console.log("calling " + context.name + "(" + args.join(", ") + ")");
    return method.call(this, ...args);
  };
}

class Cart {
  items = [];
  add(item) {
    this.items.push(item);
    return this.items.length;
  }
}

<span class="c">// What "@log add(item) { ... }" does, written out by hand:</span>
Cart.prototype.add = log(Cart.prototype.add, {
  kind: "method", name: "add", static: false, private: false,
});

const cart = new Cart();
console.log(cart.add("pen"));
console.log(cart.add("ink"));</code></pre>
</div>
<p>
  It prints <code>calling add(pen)</code>, <code>1</code>,
  <code>calling add(ink)</code>, <code>2</code>. The wrapper is a regular
  <code>function</code>, not an arrow, because it must receive the
  instance and pass it on with <code>method.call(this, ...args)</code>,
  by the rules of <a href="/notes/this-keyword">The this keyword</a>. The
  real output also keeps the method non-enumerable, but the idea is the
  same: a decorator gets the original and hands back its replacement.
</p>
<p>
  Why have syntax for it? The hand-written version names
  <code>add</code> three times, sits far from the method, and cannot reach
  <code>#private</code> members at all.
</p>

<h3>Two decorator systems share one @</h3>
<p>
  Before you write a decorator in TypeScript you have to know which of two
  incompatible systems your project uses, because the same
  <code>@log</code> line means different things in each.
</p>
<ul>
  <li>
    <b>Standard decorators.</b> The TC39 decorators proposal, the version
    being added to JavaScript itself. TypeScript 5.0 implemented it, and it
    is what you get when the <code>experimentalDecorators</code> option is
    off. The decorator receives <code>(value, context)</code>.
  </li>
  <li>
    <b>Legacy decorators.</b> An earlier draft of the proposal that
    TypeScript shipped years before the standard settled, switched on by
    <code>"experimentalDecorators": true</code>. The decorator receives
    <code>(target, propertyKey, descriptor)</code>, there are parameter
    decorators, and the companion option
    <code>emitDecoratorMetadata</code> can record type information at run
    time. Angular, NestJS and TypeORM are built on this form, which is why
    their projects turn the flag on.
  </li>
</ul>
<table>
  <tr><th></th><th>Standard (flag off)</th><th>Legacy (<code>experimentalDecorators</code>)</th></tr>
  <tr><td>Method decorator receives</td><td>the function, a context object</td><td>the prototype, the name, the property descriptor</td></tr>
  <tr><td>Parameter decorators</td><td>not allowed (error TS1206)</td><td>allowed</td></tr>
  <tr><td>Fields</td><td>can replace the initial value</td><td>see only the prototype and the name</td></tr>
  <tr><td><code>accessor</code> keyword</td><td>yes</td><td>no</td></tr>
  <tr><td>Type metadata</td><td><code>context.metadata</code> objects you fill yourself</td><td><code>emitDecoratorMetadata</code> writes design-time types</td></tr>
  <tr><td>Future</td><td>headed for the language</td><td>a TypeScript-only dialect kept for compatibility</td></tr>
</table>
<p>
  A decorator library is written for one system and does not work in the
  other, so when a framework decorator fails with an error about its
  arguments, check <code>experimentalDecorators</code> first. This
  chapter teaches the standard form first, then the legacy form you will
  read in framework code.
</p>

<h3>The standard signature: value and context</h3>
<p>
  A standard decorator is a function of two arguments. The first,
  <code>value</code>, is the thing being decorated, or
  <code>undefined</code> for a field, which has no value until an instance
  exists. The second is the context. What you may return depends on
  <code>context.kind</code>:
</p>
<table>
  <tr><th><code>context.kind</code></th><th>Written as</th><th><code>value</code> is</th><th>Return to replace it</th></tr>
  <tr><td><code>"class"</code></td><td><code>@d class A {}</code></td><td>the class</td><td>a new class</td></tr>
  <tr><td><code>"method"</code></td><td><code>@d m() {}</code></td><td>the method</td><td>a new function</td></tr>
  <tr><td><code>"getter"</code> / <code>"setter"</code></td><td><code>@d get x() {}</code></td><td>the getter or setter function</td><td>a new function</td></tr>
  <tr><td><code>"field"</code></td><td><code>@d x = 1;</code></td><td><code>undefined</code></td><td>an initializer: <code>(initial) =&gt; newInitial</code></td></tr>
  <tr><td><code>"accessor"</code></td><td><code>@d accessor x = 1;</code></td><td><code>{ get, set }</code></td><td><code>{ get?, set?, init? }</code></td></tr>
</table>
<p>
  Returning <code>undefined</code> means "keep what was there". Member
  contexts carry these fields; a class context has a subset:
</p>
<ul>
  <li><code>kind</code> and <code>name</code>: which sort of member, and its name (a string, a symbol, or <code>"#name"</code> for a private member).</li>
  <li><code>static</code> and <code>private</code>: two booleans, not present for class decorators.</li>
  <li><code>access</code>: an object with <code>has(obj)</code>, plus <code>get(obj)</code> and <code>set(obj, value)</code> where they make sense, that checks, reads or writes this member on any instance, including private members the decorator could not otherwise name.</li>
  <li><code>addInitializer(fn)</code>: registers code to run later, per instance or per class, covered below.</li>
  <li><code>metadata</code>: a shared object for the whole class, covered in the metadata section.</li>
</ul>
<p>
  The block below puts one decorator on six kinds of member and prints
  what each one receives. TypeScript compiles the <code>@</code> syntax for
  the runner, so this is real decorator code. Notice the order the lines
  come out in; a later section explains it.
</p>
<div class="try" data-lang="ts">
  <pre><code>function show(value: unknown, context: DecoratorContext) {
  const where = context.kind === "class" ? "" :
    (context.static ? "static " : "") + (context.private ? "private " : "");
  console.log(context.kind + ": " + where + String(context.name) + ", value is " + typeof value);
}

@show
class Thermostat {
  @show target = 21;
  @show accessor mode = "auto";
  @show static create() { return new Thermostat(); }
  @show get label() { return this.mode + " " + this.target; }
  @show set label(text: string) { this.mode = text; }
  @show #calibrate() {}
}</code></pre>
</div>
<p>
  <code>DecoratorContext</code> is the union of the context types, tagged
  by <code>kind</code>, so the <code>context.kind === "class"</code> check
  narrows it as <a href="/typescript/ts-narrowing">Narrowing</a> showed.
  The output lists <code>create</code> first and the class last, though
  the class decorator is written first.
</p>

<h3>Method decorators: wrap and return</h3>
<p>
  Most decorators you write will be method decorators, and most of them
  have the same shape: take the original, return a wrapper that does
  something before or after calling it. The one rule you cannot break is
  passing <code>this</code> through. The decorator below measures how long
  a method takes. Read it closely before answering.
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function timed(method: Function, context: ClassMethodDecoratorContext) {
  return function (...args: unknown[]) {
    const start = Date.now();
    const result = method(...args);
    console.log(String(context.name) + " took " + (Date.now() - start) + "ms");
    return result;
  };
}

class Invoice {
  rate = 0.2;
  @timed tax(amount: number) { return amount * this.rate; }
}

console.log(new Invoice().tax(100));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>tax took 0ms / 20</code></li>
    <li data-choice="b"><code>tax took 0ms / NaN</code></li>
    <li data-choice="c"><code>TypeError: Cannot read properties of undefined (reading 'rate')</code></li>
    <li data-choice="d"><code>20</code></li>
  </ul>
  <div class="predict__why"><p>
    The wrapper is called as <code>invoice.tax(100)</code>, so the wrapper
    gets the invoice as <code>this</code>. But it then calls
    <code>method(...args)</code>, a plain call with no dot, which passes
    <code>undefined</code> as <code>this</code> in strict code (and all
    class code is strict). <code>this.rate</code> inside the original
    throws before the timing line is reached. The fix is
    <code>method.call(this, ...args)</code>.
  </p></div>
</div>

<h4>Typing a method decorator generically</h4>
<p>
  The <code>timed</code> above typed <code>method</code> as
  <code>Function</code>, which accepts anything and checks nothing.
  TypeScript ships a context type per kind, such as
  <code>ClassMethodDecoratorContext</code>, and each takes two type
  parameters: the type of <code>this</code> and the type of the member.
  Using the generics from <a href="/typescript/ts-generics">Generics</a>, a
  decorator can capture the method's exact shape and promise to return a
  function of the same shape:
</p>
<pre><code>function log&lt;This, Args extends unknown[], Return&gt;(
  target: (this: This, ...args: Args) =&gt; Return,
  context: ClassMethodDecoratorContext&lt;This, (this: This, ...args: Args) =&gt; Return&gt;
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): Return {
    console.log("enter " + name);
    return target.call(this, ...args);
  };
}</code></pre>
<p>
  Here is something that surprises people: a decorator cannot change the
  type TypeScript gives the member. After <code>@log</code>,
  the method still has exactly the type its declaration gives it.
  What the checker does instead is verify the decorator call. It checks
  that the original fits the first parameter, and that what the decorator
  returns is assignable back to the member's declared type. So the
  generics are not there to "keep" the signature; the declaration keeps it
  regardless. They are there for three other jobs:
</p>
<ul>
  <li><b>Type-safe wrapper code.</b> Inside the wrapper, <code>args</code> and the return value have real types instead of <code>any</code>.</li>
  <li><b>Restricting where it applies.</b> A decorator typed for methods that return a <code>Promise</code> refuses to sit on a method that does not.</li>
  <li><b>Catching a wrong replacement.</b> A wrapper that would change the return type is reported.</li>
</ul>
<p>
  Put a <code>retry</code> decorator, typed for promise-returning methods,
  on a method that returns a number, and <code>tsc</code> reports both
  checks:
</p>
<pre><code>error TS1241: Unable to resolve signature of method decorator when called as an expression.
  Argument of type '() =&gt; number' is not assignable to parameter of type '(this: Feed) =&gt; Promise&lt;unknown&gt;'.
    Type 'number' is not assignable to type 'Promise&lt;unknown&gt;'.
error TS1270: Decorator function return type '(this: Feed) =&gt; Promise&lt;unknown&gt;' is not assignable to type 'void | (() =&gt; number)'.</code></pre>
<p>
  The danger is the opposite case. A wrapper typed
  <code>(...args: any[]) =&gt; any</code> passes every check, because
  <code>any</code> is assignable to everything. If it returns a string for
  a method declared to return a number, the compiler stays silent. Loose
  decorator types do not lose the signature; they stop it from being
  checked against what really runs.
</p>

<h3>Decorator factories</h3>
<p>
  The thing after <code>@</code> is an expression, evaluated once when
  the class is defined, and its result must be the decorator function. A
  bare name like <code>@log</code> evaluates to the function itself. A call
  like <code>@retry(3)</code> evaluates <code>retry(3)</code> first, and
  whatever that returns is the decorator. A function that returns a
  decorator is called a <b>decorator factory</b>, and it is how decorators
  take settings. The closure keeps <code>times</code> alive for the
  wrapper, long after <code>retry</code> returned.
</p>
<div class="try" data-lang="ts">
  <pre><code>function retry(times: number) {
  return function &lt;This, Args extends unknown[], R&gt;(
    target: (this: This, ...args: Args) =&gt; Promise&lt;R&gt;,
    context: ClassMethodDecoratorContext&lt;This, (this: This, ...args: Args) =&gt; Promise&lt;R&gt;&gt;
  ) {
    return async function (this: This, ...args: Args): Promise&lt;R&gt; {
      let lastError: unknown;
      for (let attempt = 1; attempt &lt;= times; attempt++) {
        try {
          return await target.call(this, ...args);
        } catch (err) {
          lastError = err;
          console.log(String(context.name) + ": attempt " + attempt + " failed");
        }
      }
      throw lastError;
    };
  };
}

class Feed {
  calls = 0;

  @retry(3)
  async load() {
    this.calls++;
    if (this.calls &lt; 3) throw new Error("network down");
    return "posts, after " + this.calls + " calls";
  }
}

new Feed().load().then((text) =&gt; console.log(text));</code></pre>
</div>
<p>
  Two attempts fail and the third succeeds. Change <code>3</code> to
  <code>2</code> and the rejection escapes instead. Mixing the forms up is
  a classic slip: <code>@retry</code> without the call hands the method to
  <code>retry</code> as <code>times</code>, and <code>@log()</code> calls
  a plain decorator with no arguments. TypeScript reports both.
</p>

<h3>Fields, auto-accessors and addInitializer</h3>
<p>
  A method lives on the prototype, so there is one function to wrap. A
  field is created on each instance during construction, so at definition
  time there is nothing to wrap yet. Fields get their own rules.
</p>

<h4>Field decorators: initial values only</h4>
<p>
  A field decorator receives <code>undefined</code> as its value and may
  return an <b>initializer</b>: a function that takes the field's initial
  value and returns the value to store instead. It runs once per instance,
  as the field is created.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function upper(_value: undefined, context: ClassFieldDecoratorContext&lt;unknown, string&gt;) {
  return function (initial: string) {
    return initial.toUpperCase();
  };
}

class Badge {
  @upper name = "ana";
}

const b = new Badge();
console.log(b.name);
b.name = "bob";
console.log(b.name);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>ANA / BOB</code></li>
    <li data-choice="b"><code>ANA / bob</code></li>
    <li data-choice="c"><code>ana / bob</code></li>
    <li data-choice="d"><code>ANA / TypeError: Cannot assign to read only property 'name'</code></li>
  </ul>
  <div class="predict__why"><p>
    The initializer runs once, when the instance is built, and turns
    <code>"ana"</code> into <code>"ANA"</code>. After that,
    <code>name</code> is an ordinary data property, and
    <code>b.name = "bob"</code> is a plain write that no decorator sees.
    A field decorator cannot watch later assignments; to do that you need
    a getter and setter, which is what <code>accessor</code> gives you.
  </p></div>
</div>

<h4>Auto-accessors: a field with a getter and setter</h4>
<p>
  Writing <code>accessor</code> before a field asks the class to build a
  getter and setter for it, backed by a hidden private slot. Roughly,
  <code>accessor volume = 5</code> becomes:
</p>
<pre><code>class Speaker {
  #volume = 5;
  get volume() { return this.#volume; }
  set volume(value) { this.#volume = value; }
}</code></pre>
<p>
  From outside it reads and writes like a field. Its point is decorators:
  an accessor decorator receives <code>{ get, set }</code> and can return
  replacements for either, plus an <code>init</code> function that
  transforms the initial value. That is enough to validate every write,
  including the first one:
</p>
<div class="try" data-lang="ts">
  <pre><code>function range(min: number, max: number) {
  return function &lt;This&gt;(
    target: ClassAccessorDecoratorTarget&lt;This, number&gt;,
    context: ClassAccessorDecoratorContext&lt;This, number&gt;
  ): ClassAccessorDecoratorResult&lt;This, number&gt; {
    const name = String(context.name);
    function check(value: number) {
      if (value &lt; min || value &gt; max) {
        throw new RangeError(name + " must be " + min + " to " + max + ", got " + value);
      }
      return value;
    }
    return {
      set(value) { target.set.call(this, check(value)); },
      init(value) { return check(value); },
    };
  };
}

class Speaker {
  @range(0, 10) accessor volume = 5;
}

const s = new Speaker();
s.volume = 8;
console.log(s.volume);
try { s.volume = 11; } catch (e) { console.log((e as Error).message); }
console.log(s.volume);
try { new (class { @range(0, 10) accessor level = 40; })(); } catch (e) { console.log((e as Error).message); }</code></pre>
</div>
<p>
  The bad write throws before <code>target.set</code> runs, so the value
  stays <code>8</code>, and the last line shows <code>init</code> rejecting
  an initial value. Leaving out <code>get</code> keeps the original getter.
  The <code>accessor</code> keyword exists only in the standard system.
</p>

<h4>addInitializer: work per instance or per class</h4>
<p>
  Some decorators need to run code later, not just replace a value.
  <code>context.addInitializer(fn)</code> registers <code>fn</code> to run
  with <code>this</code> set to the right object. For an instance member,
  initializers run once per new instance; for a method they run as
  construction starts, before any field is initialized. For a static member
  or a class, they run once, with the class as <code>this</code>, while
  the class definition finishes.
</p>
<p>
  The classic use is the <b>bound method</b>: binding a method to each
  instance so it survives being passed as a callback. Before decorators,
  that meant a <code>this.handle = this.handle.bind(this)</code> line in
  every constructor.
</p>
<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function bound(method: Function, context: ClassMethodDecoratorContext) {
  context.addInitializer(function (this: any) {
    this[context.name] = this[context.name].bind(this);
  });
}

class Counter {
  count = 0;
  @bound increment() { this.count++; return this.count; }
  decrement() { this.count--; return this.count; }
}

const c = new Counter();
const inc = c.increment;
const dec = c.decrement;
console.log(inc());
console.log(inc());
try { dec(); } catch { console.log("dec lost this"); }
console.log(c.count);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 / 2 / dec lost this / 2</code></li>
    <li data-choice="b"><code>1 / 2 / dec lost this / 0</code></li>
    <li data-choice="c"><code>1 / 2 / 1</code></li>
    <li data-choice="d"><code>TypeError: Cannot read properties of undefined (reading 'count')</code></li>
  </ul>
  <div class="predict__why"><p>
    The initializer runs inside <code>new Counter()</code> and stores a
    bound copy of <code>increment</code> as an own property of
    <code>c</code>, so the detached <code>inc</code> still updates
    <code>c.count</code> twice. <code>decrement</code> was never bound:
    calling it detached passes <code>undefined</code> as
    <code>this</code>, and <code>this.count--</code> throws, which the
    catch reports. Nothing changed the count after the second
    <code>inc()</code>, so it ends at <code>2</code>.
  </p></div>
</div>
<p>
  <code>bound</code> returns nothing, so the prototype method is untouched
  and each instance gets an own property that shadows it: the same
  per-instance cost as an arrow-function field, but a subclass can still
  override the method and call <code>super.increment()</code>.
</p>

<h3>Class decorators</h3>
<p>
  A class decorator receives the class itself, after all its members are
  decorated. It can return a replacement, usually a subclass, but then
  the class name in your code points at a constructor you did not write.
  The common job is the quieter one: recording the class, so a framework
  learns which classes exist without you listing them by hand.
</p>
<div class="try" data-lang="ts">
  <pre><code>type Ctor = new () =&gt; object;
const registry = new Map&lt;string, Ctor&gt;();

function service(token: string) {
  return function &lt;C extends Ctor&gt;(value: C, context: ClassDecoratorContext&lt;C&gt;) {
    context.addInitializer(function () {
      registry.set(token, this);
      console.log("registered " + token + " as " + this.name);
    });
  };
}

@service("mailer")
class SmtpMailer {
  send(to: string) { return "mail to " + to; }
}

const Mailer = registry.get("mailer")!;
const mailer = new Mailer() as SmtpMailer;
console.log(mailer.send("ana@example.com"));</code></pre>
</div>
<p>
  Registration happens inside <code>addInitializer</code> because another
  class decorator could still replace the class. Class initializers run
  after all of them, with <code>this</code> set to the final class, so the
  registry stores what the program will actually use. This is the skeleton
  of dependency injection, which the last exercise builds out.
</p>

<h3>Evaluation and application order</h3>
<p>
  Order matters once decorators have side effects or stack. Two passes
  happen when a class is defined, and a third on every <code>new</code>.
</p>
<ol>
  <li><b>Evaluate</b> every expression after an <code>@</code>, top to bottom in the source. This is when factories like <code>retry(3)</code> run.</li>
  <li><b>Apply</b> the resulting functions. Within one stack, the decorator nearest the member goes first, so <code>@a @b m()</code> becomes <code>a(b(m))</code>, like nested function calls. Across members, TypeScript's output applies static methods and accessors first, then instance methods and accessors, then static fields, then instance fields, and the class decorators last.</li>
  <li><b>Initialize.</b> Static and class initializers run as the definition finishes. Instance initializers wait for each <code>new</code>.</li>
</ol>

<figure>
  <svg viewBox="0 0 680 320" class="dg" role="img" aria-label="Timeline of decorators. While the class is defined: evaluate decorator expressions top to bottom, apply member decorators, apply class decorators, run static and class initializers. Later, on every new: method initializers, then fields with their initializers, then the constructor body.">
    <g class="rough">
      <rect class="box" x="20" y="50" width="148" height="78" rx="8" />
      <rect class="box" x="184" y="50" width="148" height="78" rx="8" />
      <rect class="box" x="348" y="50" width="148" height="78" rx="8" />
      <rect class="boxg" x="512" y="50" width="148" height="78" rx="8" />
      <rect class="boxy" x="102" y="210" width="148" height="78" rx="8" />
      <rect class="boxy" x="266" y="210" width="148" height="78" rx="8" />
      <rect class="boxy" x="430" y="210" width="148" height="78" rx="8" />
    </g>
    <text class="lbl" x="20" y="32">While the class statement runs (once)</text>
    <text class="lbl" x="270" y="198">On every new (per instance)</text>
    <line class="ln" x1="168" y1="89" x2="181" y2="89" marker-end="url(#arrow)" />
    <line class="ln" x1="332" y1="89" x2="345" y2="89" marker-end="url(#arrow)" />
    <line class="ln" x1="496" y1="89" x2="509" y2="89" marker-end="url(#arrow)" />
    <line class="ln" x1="250" y1="249" x2="263" y2="249" marker-end="url(#arrow)" />
    <line class="ln" x1="414" y1="249" x2="427" y2="249" marker-end="url(#arrow)" />
    <path class="ln dash" d="M586 128 C586 170 176 160 176 206" fill="none" marker-end="url(#arrow)" />
    <text class="lbl" x="94" y="80" text-anchor="middle">1. Evaluate</text>
    <text class="sm" x="94" y="100" text-anchor="middle">every @ expression,</text>
    <text class="sm" x="94" y="116" text-anchor="middle">top to bottom</text>
    <text class="lbl" x="258" y="80" text-anchor="middle">2. Apply members</text>
    <text class="sm" x="258" y="100" text-anchor="middle">methods, then fields;</text>
    <text class="sm" x="258" y="116" text-anchor="middle">each stack bottom-up</text>
    <text class="lbl" x="422" y="80" text-anchor="middle">3. Apply class</text>
    <text class="sm" x="422" y="100" text-anchor="middle">class decorators,</text>
    <text class="sm" x="422" y="116" text-anchor="middle">bottom-up</text>
    <text class="lbl" x="586" y="80" text-anchor="middle">4. Static init</text>
    <text class="sm" x="586" y="100" text-anchor="middle">static, then class</text>
    <text class="sm" x="586" y="116" text-anchor="middle">addInitializer calls</text>
    <text class="sm" x="380" y="152" text-anchor="middle">later, each time</text>
    <text class="lbl" x="176" y="240" text-anchor="middle">a. Methods</text>
    <text class="sm" x="176" y="260" text-anchor="middle">method</text>
    <text class="sm" x="176" y="276" text-anchor="middle">initializers</text>
    <text class="lbl" x="340" y="240" text-anchor="middle">b. Fields</text>
    <text class="sm" x="340" y="260" text-anchor="middle">value, then each</text>
    <text class="sm" x="340" y="276" text-anchor="middle">field's initializers</text>
    <text class="lbl" x="504" y="240" text-anchor="middle">c. Constructor</text>
    <text class="sm" x="504" y="260" text-anchor="middle">the body you</text>
    <text class="sm" x="504" y="276" text-anchor="middle">wrote runs last</text>
  </svg>
  <figcaption>Decorators run once, while the class is defined. Only the functions they returned, and the initializers they registered, run again for each instance.</figcaption>
</figure>

<h4>Dry run: one class, five decorators</h4>
<p>
  Each <code>tag(label)</code> below is a factory that logs when it is
  evaluated, logs again when the decorator it returns is applied, and
  registers an initializer that logs when it runs.
</p>
<pre><code>function tag(label: string) {
  console.log("evaluate " + label);
  return function (value: unknown, context: DecoratorContext) {
    console.log("apply " + label);
    context.addInitializer(function () {
      console.log("init " + label);
    });
  };
}

@tag("C")
class Box {
  @tag("f") size = 1;
  @tag("m1") @tag("m2") open() {}
  @tag("s") static make() {}
  constructor() { console.log("constructor body"); }
}
console.log("class defined");
new Box();</code></pre>
<table>
  <tr><th>Step</th><th>Phase</th><th>Why this comes next</th><th>Printed</th></tr>
  <tr><td>1 to 5</td><td>evaluate</td><td>source order: the class line, then <code>f</code>, <code>m1</code>, <code>m2</code>, <code>s</code></td><td><code>evaluate C</code>, <code>evaluate f</code>, <code>evaluate m1</code>, <code>evaluate m2</code>, <code>evaluate s</code></td></tr>
  <tr><td>6</td><td>apply</td><td>static methods come first, though <code>make</code> is written last</td><td><code>apply s</code></td></tr>
  <tr><td>7, 8</td><td>apply</td><td>instance method; nearest decorator first</td><td><code>apply m2</code>, <code>apply m1</code></td></tr>
  <tr><td>9</td><td>apply</td><td>fields after all methods</td><td><code>apply f</code></td></tr>
  <tr><td>10</td><td>apply</td><td>class decorators last</td><td><code>apply C</code></td></tr>
  <tr><td>11, 12</td><td>static init</td><td>static member initializers, then class initializers</td><td><code>init s</code>, <code>init C</code></td></tr>
  <tr><td>13</td><td>(program)</td><td>the class statement is finished</td><td><code>class defined</code></td></tr>
  <tr><td>14, 15</td><td>construct</td><td>method initializers run first, in the order they were registered</td><td><code>init m2</code>, <code>init m1</code></td></tr>
  <tr><td>16</td><td>construct</td><td><code>size</code> is set to <code>1</code>, then that field's initializers run</td><td><code>init f</code></td></tr>
  <tr><td>17</td><td>construct</td><td>only now does the body you wrote run</td><td><code>constructor body</code></td></tr>
</table>
<p class="sub">
  Seventeen lines, and fifteen of them print before any instance exists.
  Two details catch people out: <code>init m2</code> comes before
  <code>init m1</code> because <code>m2</code> was applied first and so
  registered first, and the constructor body runs after every decorator
  initializer, so a decorator's per-instance setup cannot rely on anything
  the constructor assigns.
</p>
<div class="predict" data-answer="d" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function tag(label: string) {
  console.log("evaluate " + label);
  return function (method: Function, context: ClassMethodDecoratorContext) {
    console.log("apply " + label);
  };
}

class Ledger {
  @tag("A") @tag("B") print() {}
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>evaluate A / apply A / evaluate B / apply B</code></li>
    <li data-choice="b"><code>evaluate A / evaluate B / apply A / apply B</code></li>
    <li data-choice="c"><code>evaluate B / evaluate A / apply B / apply A</code></li>
    <li data-choice="d"><code>evaluate A / evaluate B / apply B / apply A</code></li>
  </ul>
  <div class="predict__why"><p>
    Expressions are evaluated in reading order, so the factories run A
    then B. The decorators they return are applied nearest-first, so B
    wraps <code>print</code> and A wraps the result:
    <code>A(B(print))</code>. When the method is later called, A's wrapper
    runs on the outside, first.
  </p></div>
</div>

<h3>What the compiler emits</h3>
<p>
  No JavaScript engine you can count on today parses decorators natively
  (the section after next covers this), so TypeScript rewrites them unless
  <code>target</code> is <code>ESNext</code>. With a target such as
  <code>ES2022</code>, a class <code>A</code> with one <code>@log</code> method
  <code>add(a, b)</code> compiles to something like this, trimmed:
</p>
<pre><code>let A = (() =&gt; {
  let _instanceExtraInitializers = [];
  let _add_decorators;
  return class A {
    static {
      const _metadata = typeof Symbol === "function" &amp;&amp; Symbol.metadata ? Object.create(null) : void 0;
      _add_decorators = [log];
      __esDecorate(this, null, _add_decorators, { kind: "method", name: "add", static: false,
        private: false, access: { has: obj =&gt; "add" in obj, get: obj =&gt; obj.add },
        metadata: _metadata }, null, _instanceExtraInitializers);
      if (_metadata) Object.defineProperty(this, Symbol.metadata, { /* ... */ value: _metadata });
    }
    add(a, b) { return a + b; }
    constructor() {
      __runInitializers(this, _instanceExtraInitializers);
    }
  };
})();</code></pre>
<p>
  Read it against what you already know. The decorator expressions are
  collected into an array during a static block. <code>__esDecorate</code>,
  a helper the compiler adds to the file, builds the context object, calls
  each decorator from last to first, checks that each result is a function
  or <code>undefined</code> (anything else throws a
  <code>TypeError</code>), and writes the final method back with
  <code>Object.defineProperty</code>. The constructor gains a
  <code>__runInitializers</code> call for the per-instance initializers.
  And the metadata object is created only if <code>Symbol.metadata</code>
  exists at run time, a detail that matters later. With
  <code>importHelpers</code> on, the helpers come from the
  <code>tslib</code> package instead of being pasted into each file.
</p>
<p>
  This also shows the cost: decorating happens once per class, at load
  time, and afterwards each call pays for whatever the wrapper does,
  usually one extra function call. And it is why decorators are not
  erasable syntax. Node's built-in type stripping, which runs
  <code>.ts</code> files directly (see
  <a href="/typescript/ts-setup-compiler">Setup and the compiler</a>),
  leaves the <code>@</code> in place, and Node 24, used to check this
  chapter, fails on it with <code>SyntaxError: Invalid or unexpected
  token</code>. Projects with decorators keep a real compile step.
</p>

<h3>Legacy decorators and emitDecoratorMetadata</h3>
<p>
  With <code>"experimentalDecorators": true</code>, a method decorator
  has a different shape. It receives the prototype (or the constructor,
  for a static member), the member's name, and its <b>property
  descriptor</b>, the object with <code>value</code>,
  <code>writable</code>, <code>enumerable</code> and
  <code>configurable</code> from
  <a href="/notes/objects-deep">Objects deeply</a>. It can change that
  descriptor in place or return a new one. The compiler emits one
  <code>__decorate</code> call per member, and the core of that helper is
  a loop you can write yourself:
</p>
<div class="try">
  <pre><code>function decorateLegacy(decorators, target, key) {
  let descriptor = Object.getOwnPropertyDescriptor(target, key);
  for (let i = decorators.length - 1; i &gt;= 0; i--) {
    descriptor = decorators[i](target, key, descriptor) || descriptor;
  }
  Object.defineProperty(target, key, descriptor);
}

function Log(target, key, descriptor) {
  const original = descriptor.value;
  descriptor.value = function (...args) {
    console.log("call " + key + " on " + target.constructor.name);
    return original.apply(this, args);
  };
}

function ReadOnly(target, key, descriptor) {
  return { ...descriptor, writable: false };
}

class Repo {
  find(id) { return "row " + id; }
}

<span class="c">// What "@Log @ReadOnly find(id) { ... }" compiles to under experimentalDecorators:</span>
decorateLegacy([Log, ReadOnly], Repo.prototype, "find");

const repo = new Repo();
console.log(repo.find(7));
try { repo.find = null; } catch (err) { console.log(err.name); }</code></pre>
</div>
<p>
  The same bottom-up rule holds, so <code>ReadOnly</code> runs first and
  <code>Log</code> wraps its result. Because the prototype's
  <code>find</code> is no longer writable, assigning
  <code>repo.find</code> fails in strict code with a
  <code>TypeError</code>, even though the write targets the instance.
  Legacy decorators get descriptors, so they can change flags like this;
  standard method decorators only return a function and cannot.
</p>
<p>
  The legacy system has two more pieces that frameworks lean on.
  <b>Parameter decorators</b>, as in
  <code>constructor(@Inject("CONFIG") cfg: string)</code>, receive the
  target, the method name (<code>undefined</code> for a constructor
  parameter) and the parameter's index; they cannot change anything, only record that the parameter was marked. And
  <b><code>emitDecoratorMetadata</code></b> makes the compiler write the
  declared types of a decorated member into the output, under three
  well-known keys. For a decorated <code>find(id: number): string</code>
  and a decorated class whose constructor takes <code>(db: Db, cfg:
  string)</code>, <code>tsc</code> emits:
</p>
<pre><code>__decorate([
    Log,
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", String)
], UserService.prototype, "find", null);
UserService = __decorate([
    Injectable(),
    __param(1, Inject("CONFIG")),
    __metadata("design:paramtypes", [Db, String])
], UserService);</code></pre>
<p>
  These are the only places TypeScript turns types into run-time values,
  and it can do so only for types that have a value with the same meaning:
  <code>number</code> becomes the <code>Number</code> constructor, a class
  becomes the class itself. An interface has no run-time value, so a
  parameter typed with one is recorded as plain <code>Object</code>.
  <code>emitDecoratorMetadata</code> requires the legacy system; turning
  it on alone is error TS5052, "Option 'emitDecoratorMetadata' cannot be
  specified without specifying option 'experimentalDecorators'".
</p>

<h4>reflect-metadata and dependency injection</h4>
<p>
  The emitted <code>__metadata</code> calls only do something when a
  global <code>Reflect.metadata</code> function exists. The
  <code>reflect-metadata</code> package provides it, along with
  <code>Reflect.defineMetadata</code> and
  <code>Reflect.getMetadata</code>, a key-value store attached to classes
  and their members. This is why NestJS and TypeORM projects import
  <code>reflect-metadata</code> once at startup. The container then reads
  <code>design:paramtypes</code> from a class to learn what to pass to its
  constructor. Strip away the framework and the mechanism is small:
</p>
<div class="try">
  <pre><code>const store = new WeakMap();
function defineMetadata(key, value, target) {
  const entries = store.get(target) ?? {};
  entries[key] = value;
  store.set(target, entries);
}
function getMetadata(key, target) {
  return store.get(target)?.[key];
}

class Db { query() { return ["ana", "bo"]; } }
class Logger { info(message) { console.log("[info] " + message); } }
class UserService {
  constructor(db, log) { this.db = db; this.log = log; }
  list() { this.log.info("listing users"); return this.db.query(); }
}

<span class="c">// emitDecoratorMetadata writes this for "constructor(db: Db, log: Logger)":</span>
defineMetadata("design:paramtypes", [Db, Logger], UserService);

const instances = new Map();
function resolve(Cls) {
  if (instances.has(Cls)) return instances.get(Cls);
  const deps = (getMetadata("design:paramtypes", Cls) ?? []).map(resolve);
  const instance = new Cls(...deps);
  instances.set(Cls, instance);
  return instance;
}

const users = resolve(UserService);
console.log(users.list().join(", "));
console.log(resolve(UserService) === users);</code></pre>
</div>
<p>
  That is constructor injection: the container reads the recorded types
  and builds the graph, reusing one instance of each. It also explains
  three failures you will meet in NestJS code. A dependency typed as an
  interface arrives as <code>Object</code>, so the container cannot know
  what to build; those frameworks ask for an explicit token, as in
  <code>@Inject("CONFIG")</code>. A class
  imported with <code>import type</code> has no run-time value to record,
  so the compiler writes <code>Function</code> in its place.
  And two classes that import each other in a cycle can be
  <code>undefined</code> at the moment the metadata array is built, because
  one module has not finished loading.
</p>

<h3>Symbol.metadata: metadata in the standard</h3>
<p>
  Standard decorators cannot emit TypeScript types; JavaScript has none.
  Instead, the separate decorator metadata proposal, which TypeScript
  implemented in 5.2, gives every decorator on a class the same object as
  <code>context.metadata</code>, attached to the finished class as
  <code>MyClass[Symbol.metadata]</code>. You fill it yourself.
</p>
<p>
  Two details make it useful. First, the object of a subclass is created
  with the parent's object as its prototype, so a subclass sees the
  parent's metadata through ordinary property lookup, the chain from
  <a href="/notes/prototypes-oop">Prototypes &amp; OOP</a>. Second, it only
  exists if <code>Symbol.metadata</code> exists at run time, which the
  compiled output checks. Engines without decorator support do not define
  it, so code that uses metadata installs the symbol once, before any
  decorated class is defined. The first line below does that; TypeScript's
  release notes suggest the same line.
</p>
<div class="try" data-lang="ts">
  <pre><code>(Symbol as any).metadata ??= Symbol("Symbol.metadata");

function required(_value: undefined, context: ClassFieldDecoratorContext) {
  const list = (context.metadata.required as string[] | undefined) ?? [];
  context.metadata.required = [...list, String(context.name)];
}

function missing(form: object): string[] {
  const meta = (form.constructor as any)[(Symbol as any).metadata];
  const fields: string[] = meta?.required ?? [];
  return fields.filter((field) =&gt; !(form as any)[field]);
}

class Signup {
  @required email = "";
  @required password = "";
  referral = "";
}

class TeamSignup extends Signup {
  @required team = "";
}

const form = new TeamSignup();
form.email = "ana@example.com";
console.log(missing(new Signup()).join(", "));
console.log(missing(form).join(", "));</code></pre>
</div>
<p>
  <code>Signup</code> lists two required fields. <code>TeamSignup</code>
  reads the inherited list through the prototype chain, then writes a new
  array onto its own metadata object, so it lists three while the parent
  keeps two. Write it with <code>push</code> instead, as
  <code>(context.metadata.required ??= []).push(name)</code>, and the
  inherited array is found, not replaced, so <code>team</code> is pushed
  into the parent's list: every plain <code>Signup</code> would then
  demand a team. Treat inherited metadata as read-only and copy before you
  add.
</p>
<p>
  The <code>as any</code> casts are there because the runner's type
  library lacks <code>Symbol.metadata</code>. In a project, add
  <code>"esnext.decorators"</code> (or <code>"esnext"</code>) to
  <code>lib</code> and the plain <code>Symbol.metadata</code> type-checks;
  without it, <code>tsc</code> reports TS2550, "Property 'metadata' does
  not exist on type 'SymbolConstructor'".
</p>

<h3>Where decorators run today</h3>
<p>
  "Do decorators work?" has three separate answers.
</p>
<ul>
  <li>
    <b>The type checker.</b> TypeScript checks both systems;
    <code>experimentalDecorators</code> alone decides which applies.
  </li>
  <li>
    <b>The compiler or bundler.</b> TypeScript, and Babel with its
    decorators plugin, rewrite decorators into plain JavaScript that runs
    on any modern engine. If another tool compiles your TypeScript, check
    which system it implements and whether it reads your
    <code>experimentalDecorators</code> setting; a wrong guess produces
    code that calls decorators with the wrong arguments.
  </li>
  <li>
    <b>The engine.</b> Node 24 does not parse <code>@</code> and leaves
    <code>Symbol.metadata</code> undefined. Browser engines have been
    implementing the proposal, so check current support tables before
    shipping untranspiled decorators.
  </li>
</ul>


<h3>When a plain higher-order function is simpler</h3>
<p>
  Decorators only attach to classes and class members. A standalone
  function, an object literal's method, or an arrow function in a module
  cannot be decorated; for those the tool is the higher-order function you
  already know, <code>const cachedFetch = memoize(fetchUser)</code>. And
  even inside classes, a wrapper call is sometimes the better choice.
</p>
<table>
  <tr><th>Reach for a decorator when</th><th>Reach for a wrapper function when</th></tr>
  <tr><td>the same behaviour goes on many methods across many classes</td><td>it applies to one or two functions</td></tr>
  <tr><td>a framework reads the decorators (routes, DI, ORM columns)</td><td>the code is not in a class at all</td></tr>
  <tr><td>the behaviour is part of the member's meaning, like <code>@bound</code> or validation</td><td>you want to choose the behaviour at run time, per caller or per test</td></tr>
  <tr><td>it needs class-level hooks: <code>addInitializer</code>, metadata, private access</td><td>the build cannot compile decorators, or runs <code>.ts</code> by type stripping</td></tr>
</table>
<p>
  The honest cost of decorators is indirection: a reader who sees
  <code>@cache</code> must go and find out whether it is per instance and
  whether it expires. Use decorators for behaviour that is the same
  everywhere it appears, not for something written once.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Dropping this:</b> <code>method(...args)</code>, or an arrow wrapper, instead of a regular function calling <code>method.call(this, ...args)</code>.</li>
  <li><b>Shared state:</b> a cache made in the decorator body is shared by every instance; key it by instance with a <code>WeakMap</code>.</li>
  <li><b>Field decorators and later writes:</b> they only shape the initial value; use <code>accessor</code>.</li>
  <li><b>Mixed systems:</b> a <code>(target, key, descriptor)</code> decorator under standard settings, or the reverse.</li>
  <li><b>Interfaces in injected constructors:</b> recorded as <code>Object</code>; use a class or a token.</li>
  <li><b>Inherited metadata:</b> pushing into an array read through <code>context.metadata</code> changes the parent's list.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Decorators come up in Angular and NestJS interviews, and in TypeScript
  screens as a test of what the syntax turns into.
</p>

<h4>1. What is a decorator, and when does it run?</h4>
<p>
  <b>Model answer.</b> "A decorator is a function applied to a class or
  a class member with <code>@</code>. It runs once, while the class is
  being defined, and receives the member plus a context object describing
  it. It can return a replacement, such as a wrapped method or a new
  initial value, or register initializers. The code it returns runs later,
  on each call or each new instance, but the decorator itself does not."
</p>
<p>
  <b>Follow-up: in what order do stacked decorators run?</b> "The
  expressions after each <code>@</code> are evaluated top to bottom, so
  factories run in reading order. The decorators are then applied
  bottom-up, nearest the member first, so <code>@a @b m()</code> becomes
  <code>a(b(m))</code> and a's wrapper is the outermost one at call time.
  Across a class, member decorators are applied before class
  decorators."
</p>

<h4>2. What is the difference between experimentalDecorators and the standard decorators?</h4>
<p>
  <b>Model answer.</b> "They are two different systems. The legacy one,
  behind <code>experimentalDecorators</code>, follows an old draft: method
  decorators get the prototype, the name and the property descriptor, there
  are parameter decorators, and <code>emitDecoratorMetadata</code> can
  record design-time types. Angular, NestJS and TypeORM use it. The
  standard one, which TypeScript supports since 5.0 when the flag is off,
  passes <code>(value, context)</code>, has no parameter decorators, adds
  <code>accessor</code> fields and <code>addInitializer</code>, and offers
  <code>context.metadata</code> instead of emitted types. A decorator
  written for one does not work in the other."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying the standard version is "just the stable release" of the
  experimental one. It is not a superset: parameter decorators and
  emitted type metadata are missing on purpose, which is why frameworks
  built on constructor-parameter injection could not simply switch. If you
  claim a NestJS app can drop the flag, the interviewer will ask how its
  injection would then find constructor types.
</div>
<p>
  <b>Follow-up: why can't the standard emit type metadata?</b> "Because
  it is a JavaScript feature, and JavaScript has no types to emit. Type
  metadata was a TypeScript compiler trick layered on the legacy system.
  The standard gives each class a metadata object that decorators fill in
  themselves, so a framework has to ask for information explicitly, for
  example with a token or a decorator argument, instead of reading it
  from the type annotations."
</p>

<h4>3. Write a memoize decorator. What goes wrong with the obvious version?</h4>
<p>
  <b>Model answer.</b> "It returns a regular function that builds a key
  from the arguments, checks a <code>Map</code>, and otherwise calls
  <code>method.call(this, ...args)</code> and stores the result. The
  obvious bug is creating one <code>Map</code> in the decorator body: the
  decorator runs once per class, so every instance shares that cache and
  one object's results leak into another's. Keep a <code>WeakMap</code>
  from instance to cache, so each instance has its own and it can be
  garbage-collected with the instance."
</p>
<p>
  <b>Follow-up: how would you type it so it keeps the method's
  signature?</b> "Make it generic over <code>This</code>,
  <code>Args</code> and <code>Return</code>, take
  <code>(this: This, ...args: Args) =&gt; Return</code> and a
  <code>ClassMethodDecoratorContext</code> with the same parameters, and
  return a function of that same type. The member's type never changes
  anyway; the generics make the wrapper's own code type-safe and make the
  compiler reject a replacement that does not match."
</p>

<h4>4. How does NestJS know what to inject into a constructor?</h4>
<p>
  <b>Model answer.</b> "With <code>emitDecoratorMetadata</code>, the
  compiler records the constructor's parameter types as
  <code>design:paramtypes</code> on every decorated class, using
  <code>Reflect.metadata</code> from <code>reflect-metadata</code>. The
  container reads that array, resolves each class in it, usually as a
  singleton, and calls the constructor with the results. Classes have
  run-time values; interfaces do not, so an interface dependency is
  recorded as <code>Object</code> and needs an explicit
  <code>@Inject</code> token."
</p>
<p>
  <b>Follow-up: what happens with a circular import?</b> "If two
  providers' files import each other, one module may not have finished
  evaluating when the other's metadata is written, so the class reference
  there is <code>undefined</code>. NestJS offers <code>forwardRef</code>,
  which wraps the reference in a function read later, but the better fix
  is usually to break the cycle."
</p>

<p><b>How to recognise a decorator question in the wild:</b></p>
<ul>
  <li>An error mentioning TS1241, TS1270 or "Unable to resolve signature of ... decorator": a decorator's types do not match the member, or the wrong decorator system is on.</li>
  <li>TS1206 "Decorators are not valid here" on a constructor parameter: parameter decorators with <code>experimentalDecorators</code> off.</li>
  <li>A NestJS "can't resolve dependencies" error with <code>Object</code> or <code>undefined</code> in the list: an interface type, a type-only import, or a circular import.</li>
  <li>A method that works when called as <code>obj.m()</code> but not when passed as a callback, in a class with a custom wrapper: the decorator dropped <code>this</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A decorator is a
  function the class calls on its own members while it is being defined.
  It gets the member and a context, and can return a replacement or
  register initializers. Expressions evaluate top-down, decorators apply
  bottom-up. TypeScript has two incompatible systems: the standard one
  with <code>(value, context)</code>, and the legacy
  <code>experimentalDecorators</code> one that Angular and NestJS use,
  which adds parameter decorators and emitted type metadata."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Rewrite a decorated method as a hand-written assignment to the prototype, and say what the compiler does that your version does not.</li>
    <li>For each <code>context.kind</code>, say what the decorator receives and what it may return.</li>
    <li>Write a method decorator that passes <code>this</code> correctly, and say what breaks if it does not.</li>
    <li>Type a method decorator generically, and explain why the member's type cannot change but the generics still matter.</li>
    <li>Explain why a field decorator cannot validate later writes, and how <code>accessor</code> fixes that.</li>
    <li>Trace the evaluation, application and initializer order for a class with stacked member and class decorators.</li>
    <li>Say which tsconfig option picks the decorator system, which frameworks need the legacy one, and what <code>emitDecoratorMetadata</code> writes.</li>
    <li>Use <code>context.metadata</code> in a subclass without changing the parent's metadata.</li>
    <li>Name two situations where a plain higher-order function is the better tool.</li>
  </ul>
</div>`,
};
