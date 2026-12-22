import type { Chapter } from "../types";

export const scopeFunctions: Chapter = {
  id: "scope-functions",
  num: "I1",
  title: "Scope & functions, properly",
  short: "Scope & functions, properly",
  levels: ["intermediate"],
  prerequisites: ["functions-basics", "closures", "this-keyword", "basic-async"],
  practice: ["ex-curry-multiply", "ex-loop-fix", "ex-debounce-clock", "ex-throttle-clock", "ex-memo-bounded"],
  ready: true,
  subtitle:
    "Writing the higher-order functions everyone else calls: wrappers, curry, pipelines, debounce, throttle, memoize, and recursion that survives deep data.",
  body: `<h3>Writing the higher-order function yourself</h3>
<p>
  The beginner level gave you every piece used here:
  <a href="/notes/functions-basics">Functions</a> (functions are values),
  <a href="/notes/closures">Closures</a> (a returned function keeps its
  call's variables; <code>once</code>, a first <code>memoize</code>,
  <code>partial</code>, a plain debounce) and
  <a href="/notes/this-keyword">this</a> (the call site decides it).
  None of that is repeated.
</p>
<p>
  This chapter writes the higher-order functions other people call, the
  ones in every utility library and every machine-coding interview. Each
  starts from a real problem, gets built, then gets pushed until it
  breaks, because the edge cases are what an interviewer is testing.
</p>
<p>
  Start with the smallest real problem. A function called
  <code>total</code> is giving wrong answers somewhere in a large app,
  and you want to log every call to it, its arguments and its result,
  without editing its body. The answer is a <b>wrapper</b> (libraries
  say decorator): a function that takes <code>total</code> and returns a
  new function doing a little extra work around the real call.
</p>
<p>
  A wrapper is only safe if the code calling it cannot tell the
  difference. That gives it a contract with four parts: pass every
  argument through, pass <code>this</code> through, return what the
  original returned, and let what the original threw reach the caller.
</p>
<div class="try">
  <pre><code>function traced(fn, log = console.log) {
  return function (...args) {                <span class="c">// not an arrow: it needs its own this</span>
    log("call " + fn.name + "(" + args.join(", ") + ")");
    try {
      const result = fn.apply(this, args);   <span class="c">// forward this and every argument</span>
      log("  returned " + result);
      return result;                         <span class="c">// forward the result</span>
    } catch (err) {
      log("  threw " + err.message);
      throw err;                             <span class="c">// forward the failure</span>
    }
  };
}

const cart = {
  tax: 0.25,
  total(price, qty) {
    if (qty &lt; 0) throw new RangeError("negative quantity");
    return price * qty * (1 + this.tax);
  },
};

cart.total = traced(cart.total);
console.log(cart.total(8, 2));
try {
  cart.total(8, -1);
} catch (err) {
  console.log("caller caught:", err.name);
}</code></pre>
</div>
<p class="sub">
  <code>total</code> reads <code>this.tax</code>, so the wrapper must be
  a <code>function</code> expression: it receives <code>cart</code> as
  its own <code>this</code> from the call <code>cart.total(8, 2)</code>
  and hands it on with <code>apply</code>. Rethrowing matters just as
  much: swallowing the error would turn a loud failure into a quiet
  <code>undefined</code>.
</p>
<p>
  Every pattern below is this skeleton with different extra work:
  debounce delays the call, throttle drops some, memoize skips repeats,
  curry collects arguments first. When one goes wrong, the bug is
  usually one of the four parts of the contract.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const traceArrow = (fn) =&gt; (...args) =&gt; fn.apply(this, args);
function traceFn(fn) {
  return function (...args) { return fn.apply(this, args); };
}

const shop = {
  name: "shop",
  label(suffix) { return (this === undefined ? "lost" : this.name) + suffix; },
};
shop.a = traceArrow(shop.label);
shop.b = traceFn(shop.label);

console.log(shop.a("!"), shop.b("!"), shop.b.length, shop.b.name === "");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>shop! shop! 1 false</code></li>
    <li data-choice="b"><code>lost! shop! 0 true</code></li>
    <li data-choice="c"><code>lost! shop! 1 true</code></li>
    <li data-choice="d"><code>shop! lost! 0 false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The arrow wrapper has no <code>this</code> of its own, so it uses
      the one where it was written, the top level, which is
      <code>undefined</code> here. The dot in <code>shop.a("!")</code>
      offers <code>shop</code> and the arrow ignores it. The function
      wrapper receives <code>shop</code> and forwards it. Both wrappers
      also lose two properties: a rest parameter does not count towards
      <code>length</code>, so it is <code>0</code> instead of
      <code>1</code>, and an anonymous function returned directly has
      nothing to infer a name from, so its name is the empty string.
    </p>
  </div>
</div>

<h3>What a wrapper loses: name, length and identity</h3>
<p>
  A wrapper is a different function object from the one it wraps, and
  three things about the original do not come along by themselves.
</p>
<p>
  <b>The name.</b> Stack traces and profilers show <code>name</code>, and
  an anonymous wrapper often shows up with no name at all. Assignment
  cannot fix it: <code>name</code> is a read-only property, and in strict
  code <code>wrapper.name = "x"</code> throws a <code>TypeError</code>.
  It is configurable, though, so <code>Object.defineProperty</code> can
  replace it. The built-in <code>bind</code> does exactly this when it
  names its result <code>"bound total"</code>.
</p>
<pre><code>function copyIdentity(wrapper, fn, prefix) {
  Object.defineProperty(wrapper, "name", { value: prefix + " " + fn.name });
  Object.defineProperty(wrapper, "length", { value: fn.length });
  return wrapper;
}
<span class="c">// copyIdentity(traced-wrapper, total, "traced") gives name "traced total", length 2</span></code></pre>
<p>
  <b>The length.</b> You met <code>fn.length</code> in
  <a href="/notes/functions-basics">Functions</a>: the number of
  parameters before the first default or rest parameter. A wrapper
  written as <code>(...args)</code> always reports <code>0</code>. That
  matters as soon as other code reads <code>length</code>, as the next
  section does.
</p>
<p>
  <b>The identity.</b> Every call to <code>traced(total)</code> makes a
  new function, so <code>removeEventListener("scroll",
  throttle(onScroll, 100))</code> removes nothing: that fresh wrapper was
  never added. Keep the wrapper in a variable and pass it to both calls.
</p>
<p>
  Functions are objects, so a wrapper can also carry extra properties:
  the debounce and memoize below hang a <code>cancel</code> method or a
  <code>cache</code> on the function they return, a small control
  surface without a class.
</p>

<h3>Currying, built on fn.length</h3>
<p>
  A logging helper takes three arguments, <code>log(level, area,
  message)</code>, and one module calls it two hundred times, always with
  <code>"warn"</code> and <code>"billing"</code> first.
  <code>partial(log, "warn", "billing")</code> from
  <a href="/notes/closures">Closures</a> fixes that, but another module
  wants only the level fixed, and a third supplies all three at different
  times. One partial per combination does not scale.
</p>
<p>
  <b>Currying</b> answers every split at once: the curried function takes
  arguments one or several per call, and runs the original once it has as
  many as the original needs. "As many as it needs" is the design
  problem, and <code>fn.length</code> is the obvious answer.
</p>
<div class="try">
  <pre><code>function curry(fn, arity = fn.length) {
  return function curried(...args) {
    if (args.length &gt;= arity) return fn.apply(this, args);   <span class="c">// enough: run it</span>
    return function (...more) {                             <span class="c">// not enough: wait for more</span>
      return curried.apply(this, [...args, ...more]);
    };
  };
}

const log = curry((level, area, message) =&gt; "[" + level + "] " + area + ": " + message);

const warn = log("warn");
const billingWarn = warn("billing");

console.log(billingWarn("card declined"));
console.log(log("info", "auth")("signed in"));
console.log(log("error", "db", "timeout"));</code></pre>
</div>
<p>
  Each call that is short of arguments returns a new closure holding the
  arguments so far. Building a fresh array with
  <code>[...args, ...more]</code> matters: the same <code>warn</code> can
  be extended in two directions, <code>warn("billing")</code> and
  <code>warn("auth")</code>, and neither may see the other's argument.
  Pushing into a shared array would leak one into the other.
</p>
<p>
  The second parameter, <code>arity</code>, is not decoration. Three
  kinds of function report a <code>length</code> that is not the number
  of arguments they want:
</p>
<ul>
  <li>
    a function with a default, <code>(a, b = 2) =&gt; a + b</code>, has
    length 1, so the curried version runs after one argument and never
    waits for <code>b</code>;
  </li>
  <li>
    a function with a rest parameter, <code>(...nums) =&gt; ...</code>,
    has length 0, so it runs at once on whatever it gets;
  </li>
  <li>
    a wrapper from the previous section has length 0 for the same
    reason.
  </li>
</ul>
<p>
  For all three, pass the arity yourself: <code>curry(sum, 3)</code>.
  There is also a trap on the other side. A curried function runs as soon
  as it has <em>at least</em> enough arguments, and callbacks are often
  given more than you think:
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function curry(fn, arity = fn.length) {
  return function curried(...args) {
    if (args.length &gt;= arity) return fn.apply(this, args);
    return function (...more) { return curried.apply(this, [...args, ...more]); };
  };
}

const add3 = curry((a, b, c) =&gt; a + b + c);
const add10 = add3(10);

console.log(add10(1)(2), [1, 2].map(add10).join("|"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>13 11|13</code></li>
    <li data-choice="b"><code>13 NaN|NaN</code></li>
    <li data-choice="c"><code>13 12|13</code></li>
    <li data-choice="d"><code>13</code>, then the source text of two functions still waiting for <code>c</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>map</code> calls its callback with three arguments: the item,
      the index and the array. So the first call is
      <code>add10(1, 0, [1, 2])</code>, which brings the total to four
      arguments, enough to run: <code>10 + 1 + 0</code> is 11. The second
      is <code>10 + 2 + 1</code>, 13. The extra array argument is ignored.
      Wrap the callback to control what it receives:
      <code>map((x) =&gt; add10(x)(0))</code>.
    </p>
  </div>
</div>

<p>
  <b>Currying or partial application?</b> Partial application fixes a
  known set of arguments once; currying lets every caller choose its own
  split. In application code, partial application (an arrow, or
  <code>fn.bind(null, a, b)</code>) is usually clearer. Currying pays off
  in libraries built from small one-argument functions, which is exactly
  what the next section needs.
</p>
<p>
  <b>The cost.</b> Every call that falls short allocates a closure and a
  new array, which a direct call to the original never does. For
  configuration done once, that is nothing. Inside a loop that runs a
  million times, write the direct call.
</p>

<h3>Composition: pipelines of one-argument functions</h3>
<p>
  Turning a blog title into a URL slug takes four steps: trim it, lower
  the case, drop punctuation, and turn runs of spaces into dashes. Written
  as nested calls it reads inside out:
  <code>dashes(stripPunct(lower(trim(title))))</code>. The first step to
  run is the last word you read, and inserting a fifth step means
  counting brackets.
</p>
<p>
  A <b>pipeline</b> lists the steps in the order they run and feeds each
  result into the next. If every step takes one value and returns one
  value, the whole thing is a <code>reduce</code> over the list of
  functions, with the input as the starting value:
</p>
<div class="try">
  <pre><code>const pipe = (...fns) =&gt; (input) =&gt; fns.reduce((value, fn) =&gt; fn(value), input);
const tap = (label) =&gt; (value) =&gt; { console.log(label, JSON.stringify(value)); return value; };

const slugify = pipe(
  (s) =&gt; s.trim(),
  (s) =&gt; s.toLowerCase(),
  tap("after lower:"),                     <span class="c">// look inside the pipe without changing it</span>
  (s) =&gt; s.replace(/[^a-z0-9\\s-]/g, ""),
  (s) =&gt; s.replace(/\\s+/g, "-"),
);

console.log(slugify("  Hello, World &amp; JS  "));
console.log(pipe()("no steps"));           <span class="c">// an empty pipe returns its input</span></code></pre>
</div>
<p>
  <code>compose</code> is the same idea written the other way round,
  <code>compose(f, g)(x) === f(g(x))</code>, which matches how the
  nested call is spelled. It uses <code>reduceRight</code> so the
  rightmost function touches the input first. The two are
  interchangeable; <code>pipe</code> is the more common choice in
  JavaScript because it reads in running order, and many functional
  libraries offer both.
</p>
<p>
  The details that decide whether a pipeline is pleasant to use:
</p>
<ul>
  <li>
    <b>An empty pipe is the identity.</b> Because the input is the
    starting value of <code>reduce</code>, <code>pipe()</code> returns
    its input unchanged instead of throwing. A pipeline built from a
    config list that happens to be empty still works.
  </li>
  <li>
    <b>Every step must take one value.</b> That is why currying and
    pipelines travel together: <code>replace</code> needs a pattern and a
    replacement, so it goes in as <code>(s) =&gt; s.replace(...)</code>
    or as a curried <code>replaceAll(pattern)(with)</code>.
  </li>
  <li>
    <b>Debugging needs a tap.</b> A stack trace inside a pipeline shows
    frames for <code>reduce</code> and anonymous arrows, not your step
    names. A <code>tap</code> step that logs and returns its input lets
    you look between any two steps.
  </li>
  <li>
    <b>Async steps need an async pipe.</b> If a step returns a promise,
    the next step receives the promise, not the value. Chain them
    instead: start from <code>Promise.resolve(input)</code> and reduce
    with <code>(p, fn) =&gt; p.then(fn)</code>. Any rejected step then
    skips the rest and rejects the whole pipeline, which is usually what
    you want.
  </li>
</ul>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const pipe = (...fns) =&gt; (x) =&gt; fns.reduce((v, fn) =&gt; fn(v), x);
const compose = (...fns) =&gt; (x) =&gt; fns.reduceRight((v, fn) =&gt; fn(v), x);

const add1 = (n) =&gt; n + 1;
const double = (n) =&gt; n * 2;

console.log(pipe(add1, double)(3), compose(add1, double)(3), pipe(double)(compose()(5)));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>7 8 10</code></li>
    <li data-choice="b"><code>8 8 10</code></li>
    <li data-choice="c"><code>8 7 10</code></li>
    <li data-choice="d"><code>8 7</code>, then a <code>TypeError</code> from the empty compose</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>pipe</code> runs left to right: <code>add1</code> gives 4,
      <code>double</code> gives 8. <code>compose</code> runs right to
      left: <code>double</code> gives 6, <code>add1</code> gives 7. An
      empty <code>compose</code> has nothing to run, so
      <code>reduceRight</code> returns its starting value, 5, and doubling
      that gives 10.
    </p>
  </div>
</div>

<p>
  <b>Trade-offs.</b> Tiny steps are easy to reorder and test one at a
  time, and harder to step through in a debugger. The array version,
  <code>.map(a).filter(b).map(c)</code>, builds an intermediate array per
  step where one loop builds one: invisible for a hundred items, real for
  a million. A <code>|&gt;</code> operator has been proposed to TC39 for
  years but is not in the language, so <code>pipe</code> stays a function.
</p>

<h3>Debounce: wait until the burst is over</h3>
<p>
  A search box sends a request on every keystroke. Typing "javascript"
  sends ten requests, nine of them for words the user never wanted, and
  if the response for "java" arrives after the one for "javascript" the
  page shows the wrong results. What you want is one request, sent once
  the typing <em>pauses</em>.
</p>
<p>
  That is <b>debounce</b>: delay the call, and restart the delay on
  every new call, so only a call followed by <code>wait</code> ms of
  silence goes through. The closures chapter built the short version;
  this one is what a library ships, with options, cancel and a way to
  test it.
</p>

<figure>
  <svg viewBox="0 0 680 330" class="dg" role="img" aria-label="Timeline from 0 to 400 milliseconds. Five events arrive at 0, 30, 60, 250 and 280 ms. Trailing debounce with a 100 ms wait runs at 160 with the event from 60 and at 380 with the event from 280. Leading-only debounce runs at 0 and at 250. Throttle with a 100 ms interval runs at 0, 100, 250 and 350.">
    <g class="rough">
      <rect class="boxy" x="120" y="112" width="200" height="16" rx="3" />
      <rect class="boxy" x="432" y="112" width="163" height="16" rx="3" />
      <circle class="box" cx="120" cy="60" r="8" />
      <circle class="box" cx="158" cy="60" r="8" />
      <circle class="box" cx="195" cy="60" r="8" />
      <circle class="box" cx="432" cy="60" r="8" />
      <circle class="box" cx="470" cy="60" r="8" />
      <circle class="boxg" cx="320" cy="120" r="9" />
      <circle class="boxg" cx="595" cy="120" r="9" />
      <circle class="boxg" cx="120" cy="185" r="9" />
      <circle class="boxg" cx="432" cy="185" r="9" />
      <circle class="boxg" cx="120" cy="250" r="9" />
      <circle class="boxg" cx="245" cy="250" r="9" />
      <circle class="boxg" cx="432" cy="250" r="9" />
      <circle class="boxg" cx="557" cy="250" r="9" />
    </g>
    <line class="ln" x1="110" y1="295" x2="640" y2="295" marker-end="url(#arrow)" />
    <line class="dash" x1="120" y1="72" x2="120" y2="290" />
    <line class="dash" x1="432" y1="72" x2="432" y2="290" />
    <text class="lbl" x="16" y="65">events</text>
    <text class="lbl" x="16" y="118">debounce</text>
    <text class="sm" x="16" y="134">trailing</text>
    <text class="lbl" x="16" y="183">debounce</text>
    <text class="sm" x="16" y="199">leading only</text>
    <text class="lbl" x="16" y="255">throttle</text>
    <text class="sm" x="120" y="40" text-anchor="middle">0</text>
    <text class="sm" x="158" y="40" text-anchor="middle">30</text>
    <text class="sm" x="195" y="40" text-anchor="middle">60</text>
    <text class="sm" x="432" y="40" text-anchor="middle">250</text>
    <text class="sm" x="470" y="40" text-anchor="middle">280</text>
    <text class="sm" x="320" y="150" text-anchor="middle">160: runs with 60's args</text>
    <text class="sm" x="595" y="150" text-anchor="middle">380: 280's args</text>
    <text class="sm" x="245" y="275" text-anchor="middle">100: 60's args</text>
    <text class="sm" x="557" y="275" text-anchor="middle">350: 280's args</text>
    <text class="sm" x="120" y="318" text-anchor="middle">0 ms</text>
    <text class="sm" x="370" y="318" text-anchor="middle">200 ms</text>
    <text class="sm" x="620" y="318" text-anchor="middle">400 ms</text>
  </svg>
  <figcaption>
    The same five events through three wrappers, with a 100 ms wait or
    interval. Each yellow bar spans a burst plus trailing debounce's quiet
    window, which restarts at every event, so the run lands 100 ms after
    the burst's last event. Debounce runs once per burst, at its end or
    its start; throttle keeps a steady beat while the burst lasts.
  </figcaption>
</figure>

<h4>Making time testable</h4>
<p>
  A test that really waits 100 ms is slow, and one that waits "about"
  100 ms fails at random on a busy machine. So pass time in, like any
  dependency you want to control: the debounce below calls
  <code>clock.setTimeout</code>, with <code>clock</code> defaulting to
  <code>globalThis</code>. Production is unchanged; a test passes a fake
  clock whose time moves only when told, so 1,000 ms of events run in
  microseconds, identically every time. Test libraries call this "fake
  timers".
</p>
<div class="try">
  <pre><code>function makeClock() {
  let now = 0;
  let nextId = 1;
  const timers = new Map();
  return {
    now: () =&gt; now,
    setTimeout(fn, ms) { timers.set(nextId, { at: now + ms, fn }); return nextId++; },
    clearTimeout(id) { timers.delete(id); },
    advanceTo(time) {                          <span class="c">// run every timer due by then, earliest first</span>
      for (;;) {
        let due = null;
        for (const [id, t] of timers) if (t.at &lt;= time &amp;&amp; (due === null || t.at &lt; timers.get(due).at)) due = id;
        if (due === null) break;
        const { at, fn } = timers.get(due);
        timers.delete(due);
        now = at;
        fn();
      }
      now = time;
    },
  };
}

function debounce(fn, wait, { leading = false, trailing = true } = {}, clock = globalThis) {
  let timer = null;
  let pendingArgs = null;
  let pendingThis;
  let result;

  function onTimer() {
    timer = null;
    if (trailing &amp;&amp; pendingArgs) result = fn.apply(pendingThis, pendingArgs);
    pendingArgs = null;
  }

  function debounced(...args) {
    if (timer === null &amp;&amp; leading) {
      result = fn.apply(this, args);          <span class="c">// first call of a burst runs now</span>
    } else {
      pendingArgs = args;                      <span class="c">// remember the latest call for the trailing run</span>
      pendingThis = this;
    }
    if (timer !== null) clock.clearTimeout(timer);
    timer = clock.setTimeout(onTimer, wait);  <span class="c">// every call restarts the quiet window</span>
    return result;
  }

  debounced.cancel = () =&gt; {
    if (timer !== null) clock.clearTimeout(timer);
    timer = null;
    pendingArgs = null;
  };
  debounced.flush = () =&gt; {
    if (timer !== null) { clock.clearTimeout(timer); onTimer(); }
    return result;
  };
  return debounced;
}

const clock = makeClock();
const trailingRuns = [];
const leadingRuns = [];
const onTrailing = debounce((t) =&gt; trailingRuns.push(clock.now() + "&lt;-" + t), 100, {}, clock);
const onLeading = debounce((t) =&gt; leadingRuns.push(clock.now() + "&lt;-" + t), 100, { leading: true, trailing: false }, clock);

for (const t of [0, 30, 60, 250, 280]) {
  clock.advanceTo(t);
  onTrailing(t);
  onLeading(t);
}
clock.advanceTo(1000);
console.log("trailing:", trailingRuns.join("  "));
console.log("leading: ", leadingRuns.join("  "));</code></pre>
</div>
<p class="sub">
  It prints <code>trailing: 160&lt;-60  380&lt;-280</code> and
  <code>leading:  0&lt;-0  250&lt;-250</code>: the run time, then the
  event whose arguments it used. Those are the green dots in the first
  two rows of the figure.
</p>

<h4>Dry run: trailing debounce over five events</h4>
<p>
  Here is the trailing row traced by hand, with <code>wait</code> =
  100. "Due" is when the pending timer will fire.
</p>
<table>
  <tr><th>Time (ms)</th><th>What happens</th><th>Timer before</th><th>pendingArgs after</th><th>Timer after</th><th>fn runs?</th></tr>
  <tr><td>0</td><td>call with 0</td><td>none</td><td><code>[0]</code></td><td>due 100</td><td>no</td></tr>
  <tr><td>30</td><td>call with 30</td><td>due 100, cleared</td><td><code>[30]</code></td><td>due 130</td><td>no</td></tr>
  <tr><td>60</td><td>call with 60</td><td>due 130, cleared</td><td><code>[60]</code></td><td>due 160</td><td>no</td></tr>
  <tr><td>160</td><td>timer fires</td><td>due 160</td><td><code>null</code></td><td>none</td><td><b>yes, with 60</b></td></tr>
  <tr><td>250</td><td>call with 250</td><td>none</td><td><code>[250]</code></td><td>due 350</td><td>no</td></tr>
  <tr><td>280</td><td>call with 280</td><td>due 350, cleared</td><td><code>[280]</code></td><td>due 380</td><td>no</td></tr>
  <tr><td>380</td><td>timer fires</td><td>due 380</td><td><code>null</code></td><td>none</td><td><b>yes, with 280</b></td></tr>
</table>
<p class="sub">
  Five calls, two runs. Each run happens exactly <code>wait</code> after
  the <em>last</em> call of its burst, and uses that call's arguments.
  The calls at 0 and 30 never reach <code>fn</code> at all: their
  arguments were overwritten before any timer fired. Each call costs
  O(1) time, one clear and one set, and the wrapper holds O(1) memory:
  one timer and the latest arguments.
</p>

<h4>Leading, trailing, cancel and flush</h4>
<p>
  <b>Trailing</b> (the default) runs at the end of a burst: right for
  search-as-you-type and for autosave, where only the final value
  matters. <b>Leading</b> runs on the first call and ignores the rest of
  the burst: right for a submit button that people double-click, where
  the first click should act at once and the second should do nothing.
  With both turned on, a burst runs at its start and again at its end,
  but a single isolated call runs only once, because no later call left
  arguments behind for the trailing run.
</p>
<p>
  Four details separate a correct debounce from the short version:
</p>
<ul>
  <li>
    <b>The latest <code>this</code> and arguments win</b>: a search box
    wants the full word, not the first letter.
  </li>
  <li>
    <b>The return value is stale.</b> A trailing run happens later, so
    the wrapper can only return the result of the last run that already
    happened, often <code>undefined</code>. If callers need the eventual
    result, return a promise instead.
  </li>
  <li>
    <b><code>cancel</code> is for teardown</b>, so a pending run does not
    fire into a page that is gone and keep its arguments alive meanwhile.
  </li>
  <li>
    <b><code>flush</code> is for "now, please"</b>: an autosave should
    still save when the user closes the tab.
  </li>
</ul>
<div class="warn">
  <span class="ttl">&#9888; A debounce can starve</span>
  If events never pause, a trailing debounce never runs. Someone typing
  for a full minute without a 500 ms gap gets no autosave for that minute.
  Libraries add a <code>maxWait</code> option: a pending call never waits
  more than <code>maxWait</code> ms, even if the burst continues. A
  debounce with <code>leading</code> on and <code>maxWait</code> equal to
  <code>wait</code> behaves like the next pattern, and lodash builds its
  <code>throttle</code> exactly that way. The debounce exercise adds
  <code>maxWait</code> to the version above.
</div>

<h3>Throttle: a steady rate during the burst</h3>
<p>
  A reading-progress bar listens to <code>scroll</code>, which fires
  dozens of times a second. Debouncing it is no good: while the user keeps scrolling, the bar
  freezes, and it jumps only when they stop. The bar needs updates
  <em>during</em> the burst, just fewer of them.
</p>
<p>
  That is <b>throttle</b>: run at most once per <code>interval</code>.
  The first call runs at once. Calls inside the interval are not lost;
  the latest one is remembered and runs when the interval ends, so the
  final position is never dropped. That last part is the trailing run,
  and it is what most throttle bugs get wrong.
</p>
<div class="try">
  <pre><code>function makeClock() {
  let now = 0, nextId = 1;
  const timers = new Map();
  return {
    now: () =&gt; now,
    setTimeout(fn, ms) { timers.set(nextId, { at: now + ms, fn }); return nextId++; },
    clearTimeout(id) { timers.delete(id); },
    advanceTo(time) {
      for (;;) {
        let due = null;
        for (const [id, t] of timers) if (t.at &lt;= time &amp;&amp; (due === null || t.at &lt; timers.get(due).at)) due = id;
        if (due === null) break;
        const { at, fn } = timers.get(due);
        timers.delete(due);
        now = at;
        fn();
      }
      now = time;
    },
  };
}

function throttle(fn, interval, clock) {
  let last = -Infinity;                 <span class="c">// when fn last ran</span>
  let timer = null;
  let pendingArgs = null;
  let pendingThis;

  function run(ctx, args) {
    last = clock.now();
    fn.apply(ctx, args);
  }

  return function throttled(...args) {
    const now = clock.now();
    if (timer === null &amp;&amp; now - last &gt;= interval) {
      run(this, args);                  <span class="c">// the interval has passed: run now</span>
      return;
    }
    pendingArgs = args;                 <span class="c">// too soon: keep only the latest call</span>
    pendingThis = this;
    if (timer === null) {
      timer = clock.setTimeout(() =&gt; {
        timer = null;
        const args = pendingArgs;
        pendingArgs = null;
        run(pendingThis, args);
      }, interval - (now - last));      <span class="c">// fire exactly when the interval ends</span>
    }
  };
}

const clock = makeClock();
const runs = [];
const onScroll = throttle((t) =&gt; runs.push(clock.now() + "&lt;-" + t), 100, clock);

for (const t of [0, 30, 60, 250, 280]) {
  clock.advanceTo(t);
  onScroll(t);
}
clock.advanceTo(1000);
console.log("throttle:", runs.join("  "));</code></pre>
</div>
<p class="sub">
  It prints <code>throttle: 0&lt;-0  100&lt;-60  250&lt;-250  350&lt;-280</code>,
  the figure's bottom row. The call at 30 schedules a run for 100; the
  call at 60 replaces its arguments. At 250 the interval has passed, so
  it runs at once; 280 waits until 350.
</p>
<p>
  The timeout is <code>interval - (now - last)</code>, not
  <code>interval</code>. A call 30 ms after a run should wait 70 ms more,
  not a fresh 100, or the gaps between runs drift longer than the
  interval you asked for. A throttle without the trailing timer is
  simpler, just "run if enough time has passed", and it silently drops
  the last event of every burst: the progress bar stops at 96%.
</p>
<p>
  For work that draws, a browser offers a better clock:
  <code>requestAnimationFrame</code> runs a callback just before the next
  paint. Keep the latest event and schedule one frame callback if none
  is pending, and the handler never runs more often than the screen can
  show.
</p>

<h4>Which one, when</h4>
<table>
  <tr><th>Situation</th><th>Use</th><th>Why</th></tr>
  <tr><td>Search as you type</td><td>debounce, trailing</td><td>only the finished word matters</td></tr>
  <tr><td>Autosave a long form</td><td>debounce with <code>maxWait</code>, plus <code>flush</code> on leave</td><td>save after a pause, but never go too long without one</td></tr>
  <tr><td>Submit button, double clicks</td><td>debounce, leading only</td><td>act on the first click, ignore the echo</td></tr>
  <tr><td>Scroll progress, drag position</td><td>throttle, or once per animation frame</td><td>needs updates during the motion</td></tr>
  <tr><td>Recompute layout on window resize</td><td>debounce or throttle</td><td>debounce if only the final size matters, throttle if the page must follow along</td></tr>
  <tr><td>Analytics for "user scrolled"</td><td>throttle with a long interval</td><td>a sample is enough; every event is noise</td></tr>
</table>
<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Debounce waits for
  silence: one run per burst. Throttle sets a speed limit: one run per
  interval while the burst lasts. I pick by asking whether the user needs
  feedback during the burst or only after it."
</div>

<h3>Memoization beyond one Map</h3>
<p>
  The closures chapter built <code>memoize</code> with a
  <code>Map</code> keyed by <code>JSON.stringify(args)</code>, and named
  its limits: the cache never shrinks, the key can lie, and it only suits
  pure functions. Each limit has a standard fix, and choosing between them
  is the real skill.
</p>

<h4>Choosing the key</h4>
<p>
  The key decides which calls count as "the same". There are three
  reasonable choices, and each fails differently:
</p>
<ul>
  <li>
    <b>The first argument.</b> Cheap and exact for one-argument
    functions. lodash's <code>memoize</code> does this by default, so a
    memoized <code>area(w, h)</code> returns the first result computed
    for <code>w</code>, whatever <code>h</code> is.
  </li>
  <li>
    <b>A resolver you write.</b> <code>(w, h) =&gt; w + "x" + h</code> is
    exact for numbers and cheap. You know which arguments matter; the
    memoizer does not.
  </li>
  <li>
    <b>Object identity.</b> To cache per object, such as a value derived
    from a state object, key a <code>WeakMap</code> by the object itself.
    It does not keep its keys alive, so once nothing else references the
    object, its entry can be collected with it. The price: no listing,
    no size, and keys must be objects (or symbols not made with
    <code>Symbol.for</code>).
  </li>
</ul>

<h4>Bounding the cache: least recently used</h4>
<p>
  A memoized function that sees endless distinct inputs, such as user
  IDs or search strings, grows without limit. The usual cap is
  <b>least recently used</b> (LRU) eviction: keep at most
  <code>max</code> entries, and when a new one arrives, drop the entry
  that has gone longest without being used.
</p>
<p>
  JavaScript's <code>Map</code> makes this short, because it iterates
  its keys in insertion order. Treat that order as "least recent first".
  On a hit, delete the key and set it again, which moves it to the end.
  On overflow, delete the first key, <code>map.keys().next().value</code>.
  Every step is an average O(1) <code>Map</code> operation, so the cache
  stays O(1) per call and O(max) in memory.
</p>
<div class="try">
  <pre><code>function memoize(fn, { key = (...args) =&gt; args[0], max = Infinity } = {}) {
  const cache = new Map();
  function memoized(...args) {
    const k = key(...args);
    if (cache.has(k)) {
      const value = cache.get(k);
      cache.delete(k);                 <span class="c">// move to the most-recent end</span>
      cache.set(k, value);
      return value;
    }
    const value = fn.apply(this, args);
    cache.set(k, value);
    if (cache.size &gt; max) cache.delete(cache.keys().next().value);   <span class="c">// evict the oldest</span>
    return value;
  }
  memoized.cache = cache;              <span class="c">// a function is an object: expose the cache</span>
  return memoized;
}

let calls = 0;
const area = memoize((w, h) =&gt; { calls++; return w * h; }, { key: (w, h) =&gt; w + "x" + h, max: 2 });

area(2, 3);
area(4, 5);
area(2, 3);                            <span class="c">// a hit: 2x3 becomes the most recent</span>
area(6, 7);                            <span class="c">// a third key: 4x5 is evicted, not 2x3</span>
console.log([...area.cache.keys()].join(" "), "calls:", calls);
area(4, 5);                            <span class="c">// computed again</span>
console.log("calls:", calls);</code></pre>
</div>
<p class="sub">
  It prints <code>2x3 6x7 calls: 3</code>, then <code>calls: 4</code>.
  Without the delete-and-set on a hit, the cache would evict by age of
  insertion instead (first in, first out), and a key used on every call
  would still be thrown out regularly.
</p>

<h4>Recursive functions must call the memoized version</h4>
<p>
  Memoization famously rescues naive Fibonacci, whose call tree repeats
  subproblems exponentially often. Wrapping it from the outside rescues
  nothing:
</p>
<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function memoize(fn) {
  const cache = new Map();
  return (n) =&gt; {
    if (!cache.has(n)) cache.set(n, fn(n));
    return cache.get(n);
  };
}

let outsideCalls = 0;
const slowFib = (n) =&gt; { outsideCalls++; return n &lt; 2 ? n : slowFib(n - 1) + slowFib(n - 2); };
const wrappedFib = memoize(slowFib);
wrappedFib(20);
wrappedFib(20);

let insideCalls = 0;
const fib = memoize((n) =&gt; { insideCalls++; return n &lt; 2 ? n : fib(n - 1) + fib(n - 2); });
fib(20);

console.log(outsideCalls, insideCalls);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>21 21</code></li>
    <li data-choice="b"><code>43782 21</code></li>
    <li data-choice="c"><code>21891 21891</code></li>
    <li data-choice="d"><code>21891 21</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>slowFib</code> calls <code>slowFib</code>, the raw function,
      so the cache only sees the outermost call. The first
      <code>wrappedFib(20)</code> does the full exponential work, 21,891
      calls; the second is a cache hit and adds none. In
      <code>fib</code>, the recursive calls go through the memoized
      <code>fib</code>, so each <code>n</code> from 0 to 20 is computed
      once: 21 calls. That turns O(&phi;<sup>n</sup>) time, about
      1.6<sup>n</sup>, into O(n) time and O(n) cache memory.
    </p>
  </div>
</div>

<h4>Caching promises</h4>
<p>
  Memoizing an async function brings two new problems. Two components
  that ask for user 1 in the same tick should share one request, not
  send two; and a failed request must not be cached, or one network
  blip poisons that key until the page reloads. Both are solved by
  caching the <em>promise</em>, not the value, and removing it if it
  rejects:
</p>
<div class="try">
  <pre><code>function memoizeAsync(fn) {
  const cache = new Map();
  return function (key) {
    if (cache.has(key)) return cache.get(key);
    const promise = fn(key).catch((err) =&gt; {
      cache.delete(key);                 <span class="c">// a failure is not remembered</span>
      throw err;
    });
    cache.set(key, promise);             <span class="c">// stored before it settles</span>
    return promise;
  };
}

let requests = 0;
let failNext = true;
const loadUser = memoizeAsync(async (id) =&gt; {
  requests++;
  await new Promise((r) =&gt; setTimeout(r, 10));
  if (failNext) { failNext = false; throw new Error("network"); }
  return { id };
});

const [a, b] = await Promise.allSettled([loadUser(1), loadUser(1)]);
console.log(a.status, b.status, "requests:", requests);
const user = await loadUser(1);
await loadUser(1);
console.log(user.id, "requests:", requests);</code></pre>
</div>
<p class="sub">
  It prints <code>rejected rejected requests: 1</code>: two callers,
  one request, one shared failure. Then <code>1 requests: 2</code>: the
  failure was evicted, so the next call retried, and the call after that
  was served from the cache. A production version adds an expiry time,
  because user data that was right ten minutes ago may not be now.
</p>

<h3>Recursion over data you do not control</h3>
<p>
  <a href="/notes/single-thread">Single thread</a> measured how deep the
  stack goes, built the explicit-stack fix and explained why tail calls
  do not rescue you outside Safari. Here those tools meet nested data
  (menus, comment threads, parsed JSON), whose depth is set by whoever
  produced it. The new wrinkle is order: a flatten must return values in
  reading order, so the iterative version pushes each array's items in
  reverse.
</p>
<div class="try">
  <pre><code>function flattenRecursive(value) {
  return Array.isArray(value) ? value.flatMap(flattenRecursive) : [value];
}

function flattenIterative(input) {
  const out = [];
  const stack = [input];                 <span class="c">// our own stack, on the heap</span>
  while (stack.length &gt; 0) {
    const item = stack.pop();
    if (Array.isArray(item)) {
      for (let i = item.length - 1; i &gt;= 0; i--) stack.push(item[i]);   <span class="c">// reversed, so pops come out in order</span>
    } else {
      out.push(item);
    }
  }
  return out;
}

const small = [1, [2, [3, [4]]], 5];
console.log(flattenRecursive(small).join(","), flattenIterative(small).join(","));

let deep = [42];
for (let i = 0; i &lt; 100000; i++) deep = [deep];   <span class="c">// nested 100,000 levels</span>
try {
  flattenRecursive(deep);
} catch (err) {
  console.log("recursive:", err.name);
}
console.log("iterative:", flattenIterative(deep).join(","));</code></pre>
</div>
<p class="sub">
  Both agree on the small input, <code>1,2,3,4,5</code>. On the deep one
  the recursive version overflows the stack (a <code>RangeError</code>
  in V8; Firefox reports an <code>InternalError: too much
  recursion</code>), while the iterative one, whose stack is an array on
  the heap, returns <code>42</code>. Both take O(n) time for n values and
  arrays; the iterative one swaps O(depth) stack frames for up to O(n)
  heap memory. Recurse when you control the depth; use the explicit stack
  when someone else does.
</p>

<h4>Trampolines</h4>
<p>
  Flatten branches, so it needs an explicit stack. A
  <b>tail-recursive</b> function, where the recursive call is the very
  last thing it does, has a cheaper escape. Instead of making the call,
  it returns a small function, a <b>thunk</b>, that would make it. A loop
  called a trampoline keeps calling thunks until it gets a value that is
  not a function, so the stack never grows past the loop and one thunk:
</p>
<div class="try">
  <pre><code>function trampoline(fn) {
  return function (...args) {
    let result = fn(...args);
    while (typeof result === "function") result = result();
    return result;
  };
}

const sumBelow = trampoline(function step(n, total = 0) {
  return n === 0 ? total : () =&gt; step(n - 1, total + n);   <span class="c">// return the next call, do not make it</span>
});

console.log(sumBelow(100000));   <span class="c">// 100,000 steps, no stack growth</span></code></pre>
</div>
<p>
  Three limits: the final result must not itself be a function, the
  recursion must be in tail form, often with an accumulator such as
  <code>total</code>, and every step allocates a closure, so a plain loop
  is faster. A trampoline earns its place when you want to keep a
  recursive definition and make it safe on deep input.
</p>

<h3>Function declarations inside blocks</h3>
<p>
  One rule <a href="/notes/scope">Scope</a> left for here. In strict
  code (every module, class body and code box on this site), a
  <code>function</code> declared in a block belongs to that block, like a
  <code>let</code>. In a sloppy classic script, engines kept an older
  behaviour that the specification records as a legacy special case: the
  name is <em>also</em> declared in the enclosing function, like a
  <code>var</code>, holding <code>undefined</code> until the block runs
  (unless that would clash with a <code>let</code> or
  <code>const</code> of the same name).
</p>
<pre><code><span class="c">// a sloppy classic script</span>
f();                                <span class="c">// TypeError: f is not a function (f exists, holds undefined)</span>
{ function f() { return "ok"; } }
f();                                <span class="c">// "ok": running the block copied f out</span>

<span class="c">// strict code or a module</span>
{ function g() { return "ok"; } }
g();                                <span class="c">// ReferenceError: g never left its block</span></code></pre>
<p>
  Same source, two behaviours, decided by a mode you may not have chosen.
  The rule that avoids the question: if a function must be visible
  outside a block, declare it outside the block.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>An arrow as a wrapper's returned function</b>: it ignores the caller's <code>this</code>, so wrapping a method breaks it.</li>
  <li><b>A wrapper that catches and does not rethrow</b>: failures turn into <code>undefined</code>.</li>
  <li><b>Making the wrapper inside the call</b>: <code>removeEventListener("scroll", throttle(fn, 100))</code>, or <code>debounce(save, 300)</code> inside a render, makes a new wrapper with a new timer each time. Create it once and keep it.</li>
  <li><b>Currying by <code>length</code></b> with defaults, rest parameters or a wrapper in front, or passing a curried function straight to <code>map</code>.</li>
  <li><b>A pipe step that returns a promise</b>: the next step gets the promise.</li>
  <li><b>A throttle with no trailing run</b> loses the last event; <b>a debounce with no <code>maxWait</code></b> never runs on continuous input.</li>
  <li><b>Memoizing by the first argument</b> when the result depends on more, <b>memoizing a recursive function from the outside</b>, and <b>caching a rejected promise</b>.</li>
  <li><b>Recursing over data someone else controls</b>: its depth is their choice.</li>
</ul>

<h3>Interview questions</h3>
<p>
  The classic machine-coding questions. Expect to write the code, then
  defend its edge cases; each model answer is what to say while writing.
</p>

<h4>1. Implement debounce. Then add leading and cancel.</h4>
<p>
  <b>Model answer.</b> "One timer in the closure. Every call clears it,
  starts a new one for <code>wait</code> ms and saves the latest
  <code>this</code> and arguments; when it fires I call
  <code>fn.apply(savedThis, savedArgs)</code>. For leading, a call that
  finds no timer runs at once and still starts the timer; with trailing
  off, that window swallows the rest of the burst. <code>cancel</code> clears the timer and the
  saved arguments." Write this chapter's version, and say you would
  inject the clock to test it.
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Writing the returned function as an arrow, or calling
  <code>fn(...args)</code> instead of <code>fn.apply(this, args)</code>.
  Both work in the interviewer's first test, a plain function, and both
  break the moment the debounced function is a method that reads
  <code>this</code>. Saying "I forward <code>this</code> so it can wrap
  methods" before they ask is worth more than any option you add.
</div>
<p>
  <b>Follow-up: what does your debounced function return?</b> "The
  result of the last run that already happened, since the trailing run
  has not happened yet; the first call returns <code>undefined</code>.
  If callers need the eventual value, I return a promise: keep the
  burst's resolve functions and resolve them all with the trailing run's
  result, or reject them on cancel."
</p>

<h4>2. Implement throttle. How is it different from debounce?</h4>
<p>
  <b>Model answer.</b> "Throttle runs at most once per interval. I keep
  the time of the last run. If a call arrives after the interval has
  passed, it runs now. Otherwise I save its arguments and, if no timer is
  pending, schedule one for the remaining time,
  <code>interval - (now - last)</code>, which runs the saved call. So
  during a continuous burst it runs at a steady rate, where debounce
  would run once at the end."
</p>
<p>
  <b>Follow-up: why the trailing timer at all?</b> "Without it, a call
  that arrives inside the interval is simply dropped, and if it was the
  last one, the final state never reaches the handler. For a scroll
  handler that means the UI stops a little short of where the user
  actually stopped. The trailing timer guarantees the last call runs, at
  most one interval late."
</p>

<h4>3. Implement curry.</h4>
<p>
  <b>Model answer.</b> "<code>curry(fn)</code> returns a function that
  collects arguments. If it has at least <code>fn.length</code>, it calls
  <code>fn</code> with them; otherwise it returns a new function that
  concatenates the next arguments onto a fresh copy and checks again. I
  take an optional arity because <code>length</code> stops at the first
  default or rest parameter."
</p>
<p>
  <b>Follow-up: make <code>add(1)(2)(3)()</code> return 6, for any
  number of calls.</b> "Length cannot help, because there is no fixed
  arity, so the empty call is the signal to stop. Each call with an
  argument returns a new function closing over the running total; the
  call with no arguments returns the total:
  <code>const add = (a) =&gt; (b) =&gt; b === undefined ? a : add(a + b);</code>.
  Some interviewers want it without the final <code>()</code>; that needs
  a <code>valueOf</code> or <code>Symbol.toPrimitive</code> on the
  returned function, which I would mention but not recommend in real
  code."
</p>

<h4>4. Write compose and pipe. What happens with async steps?</h4>
<p>
  <b>Model answer.</b> "<code>pipe(...fns)</code> returns
  <code>(x) =&gt; fns.reduce((v, fn) =&gt; fn(v), x)</code>; it runs left
  to right. <code>compose</code> is the same with
  <code>reduceRight</code>, so <code>compose(f, g)(x)</code> is
  <code>f(g(x))</code>. With no functions both return the input, because
  the input is the starting value."
</p>
<p>
  <b>Follow-up: make it work when steps return promises.</b> "Reduce
  over a promise instead of a value:
  <code>fns.reduce((p, fn) =&gt; p.then(fn), Promise.resolve(x))</code>.
  Each <code>then</code> waits for the previous step and passes the
  resolved value, plain and async steps can be mixed, and a rejection in
  any step skips the rest and rejects the pipeline, so the caller has one
  place to catch."
</p>

<h4>5. Implement memoize. Then make it safe for production.</h4>
<p>
  <b>Model answer.</b> "A closure over a <code>Map</code>: compute a key,
  return the cached value on a hit, otherwise call
  <code>fn.apply(this, args)</code> and store the result. I test with
  <code>has</code> so a cached <code>0</code> or <code>undefined</code>
  counts. The key is the hard part: the first argument, a resolver the
  caller passes, or a <code>WeakMap</code> when an object's lifetime
  should bound the entry."
</p>
<p>
  <b>Follow-up: what would you change before shipping it?</b> "Bound the
  size with LRU, using the <code>Map</code>'s insertion order: delete and
  re-set on a hit, delete the first key on overflow, all O(1). For async
  functions, cache the promise so concurrent callers share a request, and
  delete it on rejection so failures are retried. Add an expiry if the
  data can change. And only memoize pure functions: a cache cannot know
  that the database behind <code>fn</code> changed."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>An input, scroll, resize or mousemove handler doing real work, or a server getting a request per keystroke: debounce or throttle.</li>
  <li>The same arguments passed to an expensive pure function many times, or the same request sent twice at once: memoize, perhaps of a promise.</li>
  <li>Long chains of nested calls, or a list of transformations read from config: pipe.</li>
  <li>A function called everywhere with the same leading arguments: partial application or curry.</li>
  <li>A <code>RangeError: Maximum call stack size exceeded</code> on large input that works on small: recursion over data you do not control.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Every one of these
  is a wrapper: a closure that forwards <code>this</code>, the
  arguments, the result and the errors, and adds one behaviour. Debounce
  delays, throttle rate-limits, memoize skips repeats, curry collects
  arguments. I get the forwarding right first, then the edge cases:
  stale returns, trailing runs, cache bounds and failures."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Write a wrapper that forwards <code>this</code>, arguments, the result and thrown errors, and say what breaks if it is an arrow.</li>
    <li>Explain why a wrapper's <code>name</code> and <code>length</code> change, and restore them with <code>Object.defineProperty</code>.</li>
    <li>Build <code>curry</code> with an arity parameter, and name three kinds of function whose <code>length</code> would mislead it.</li>
    <li>Write <code>pipe</code> and <code>compose</code>, an async pipe, and say what an empty pipe returns.</li>
    <li>Trace a trailing debounce over a list of event times by hand, and say when each run happens and with whose arguments.</li>
    <li>Build a throttle with a trailing run, and explain why its timeout is <code>interval - (now - last)</code>.</li>
    <li>Choose between debounce and throttle for a given UI problem, and say why.</li>
    <li>Add LRU eviction to <code>memoize</code> with a <code>Map</code>, and explain why memoizing a recursive function from the outside does not help.</li>
    <li>Memoize an async function so concurrent calls share one request and failures are retried.</li>
    <li>Flatten deep data in order with an explicit stack, and trampoline a tail-recursive function.</li>
  </ul>
</div>`,
};
