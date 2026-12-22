import type { Chapter } from "../types";

export const errorsTools: Chapter = {
  id: "errors-tools",
  num: "B16",
  title: "Errors & tools",
  short: "Errors & tools",
  levels: ["beginner"],
  prerequisites: ["single-thread", "functions-basics", "this-keyword", "basic-async"],
  practice: ["ex-safe-parse", "ex-custom-error", "ex-with-cleanup", "ex-parse-stack-frame"],
  ready: true,
  subtitle: "An error is a message from the engine. Learn to read it, raise it, catch it, and hunt down its cause.",
  body: `<h3>An error is an object that stops the line</h3>
<p>
  Something goes wrong in the middle of a function: you read a property
  of <code>undefined</code>, or a value fails a check. The engine cannot
  carry on as if nothing happened, so it does three things. It builds an
  <b>error object</b> that describes the problem. It stops running the
  current line. Then it leaves the current function, and the one that
  called it, and the one that called that, going down the call stack you
  met in <a href="/notes/single-thread">B5</a>, until it finds a
  <code>catch</code> that will take the error.
</p>
<p>
  That search is called <b>unwinding</b>. A thrown error is a jump:
  every line between the throw and the catch is skipped. If no
  <code>catch</code> is found, the error is <b>uncaught</b>: the browser
  prints it in red with <code>Uncaught</code> in front and ends the
  current task, but the page stays alive and the next click or timer
  runs on a fresh stack. Node, by default, prints it and exits.
</p>
<div class="try">
  <pre><code>try {
  const user = undefined;
  console.log(user.name);          <span class="c">// throws here</span>
  console.log("skipped");          <span class="c">// never runs</span>
} catch (err) {
  console.log(err.name);
  console.log(err.message);
  console.log(String(err));
  console.log(err instanceof TypeError, err instanceof Error);
}
console.log("the program carries on");</code></pre>
</div>
<p class="sub">
  Run it. <code>"skipped"</code> never prints: the throw jumped straight
  to <code>catch</code>. The error object has a <code>name</code>
  (<code>TypeError</code>), a <code>message</code>
  (<code>Cannot read properties of undefined (reading 'name')</code>),
  and turning it into a string joins them with a colon. It is an instance
  of <code>TypeError</code> and of <code>Error</code>, because every
  built-in error type extends <code>Error</code>. It also has a
  <code>stack</code> property: the text of the stack trace.
</p>
<p>
  <code>name</code> says what kind of failure it is,
  <code>message</code> what exactly went wrong, and <code>stack</code>
  where. The next two sections read all three.
</p>

<h3>Reading an error message</h3>
<p>
  Every word of an engine's message is there for a reason. Take the
  most common one in JavaScript:
</p>
<pre><code>Uncaught TypeError: Cannot read properties of undefined (reading 'price')</code></pre>
<p>Read it in four parts, left to right:</p>
<ul>
  <li><b>Uncaught</b>: nobody caught it (a rejected promise nobody handled says <code>Uncaught (in promise)</code>).</li>
  <li><b>TypeError</b>: the kind. A value was the wrong type for what you did to it.</li>
  <li><b>Cannot read properties of undefined</b>: what you did (read a property) and the value you did it to.</li>
  <li><b>(reading 'price')</b>: which property. Somewhere an expression ends in <code>.price</code>, and the thing left of that dot was <code>undefined</code>.</li>
</ul>
<p>
  That last part is the one that matters. The message does not say
  "price is broken". It says the value <em>before</em> the dot was
  missing. If the line is <code>item.price * item.qty</code>, then
  <code>item</code> was <code>undefined</code>, and the real question
  is where <code>item</code> came from. The usual answers: an index one
  past the end, a key spelled differently from the data, a missing
  argument, or data not loaded yet.
</p>
<p>
  The same reading works for the other messages you will see every
  week. The wording below is Chrome's and Node's (both use the V8
  engine); Firefox and Safari word them differently, and Firefox even
  names the variable that was <code>undefined</code>.
</p>
<table>
  <tr><th>Message</th><th>What it really says</th><th>Look for</th></tr>
  <tr><td><code>Cannot read properties of undefined (reading 'x')</code></td><td>the value left of <code>.x</code> was <code>undefined</code> (or <code>null</code>)</td><td>where that value came from</td></tr>
  <tr><td><code>cart.save is not a function</code></td><td>you put <code>()</code> after something that is not a function</td><td>a typo in the method name, or the wrong object</td></tr>
  <tr><td><code>total is not defined</code></td><td>no variable with that name is in scope</td><td>a typo, or a variable declared in another block or function</td></tr>
  <tr><td><code>Unexpected token '&lt;', "&lt;!DOCTYPE "... is not valid JSON</code></td><td><code>JSON.parse</code> was handed HTML</td><td>the Network tab: the server sent an error page</td></tr>
  <tr><td><code>Maximum call stack size exceeded</code></td><td>the stack ran out of room (a <code>RangeError</code>)</td><td>a recursion with no base case (<a href="/notes/single-thread">B5</a>)</td></tr>
</table>
<p>
  <code>Cannot access 'x' before initialization</code> and
  <code>Assignment to constant variable.</code> are the two from
  <a href="/notes/var-let-const">B3</a>. The "look for" column never
  says "the line the error points at": the message tells you
  <em>what</em> failed, the stack trace <em>where</em>, and the cause is
  often somewhere else again.
</p>

<h3>Reading a stack trace</h3>
<p>
  Here is a small file with a bug (the numbers on the left are line
  numbers, not part of the file), and the error it produces.
</p>
<pre><code><span class="c">// cart.js</span>
1  function priceOf(item) {
2    return item.price * item.qty;
3  }
4  function total(items) {
5    let sum = 0;
6    for (let i = 0; i &lt;= items.length; i++) {
7      sum += priceOf(items[i]);
8    }
9    return sum;
10 }
11 console.log(total([{ price: 5, qty: 2 }]));</code></pre>
<pre><code>Uncaught TypeError: Cannot read properties of undefined (reading 'price')
    at priceOf (cart.js:2:15)
    at total (cart.js:7:12)
    at cart.js:11:13</code></pre>
<p>
  Each line under the message is a <b>frame</b>, newest first, in the
  format you met in <a href="/notes/single-thread">B5</a>. Here is how
  to use it.
</p>
<ol>
  <li><b>Top frame: where it threw.</b> <code>priceOf</code>, line 2, column 15. Column 15 is the <code>p</code> of <code>price</code>, so the failing expression is <code>item.price</code>, and the message said <code>item</code> was <code>undefined</code>.</li>
  <li><b>Next frame: who called it.</b> <code>total</code>, line 7, column 12: the call <code>priceOf(items[i])</code>. So <code>items[i]</code> was <code>undefined</code>.</li>
  <li><b>Next: who called that.</b> A frame with no function name is the file's top level: line 11, which passed one item.</li>
  <li><b>Now reason.</b> With one item only index 0 is valid, so <code>i</code> was 1: line 6 says <code>&lt;=</code>, letting <code>i</code> reach <code>items.length</code>. The bug is in the second frame's function, not on line 2 where it threw.</li>
</ol>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Each line of the stack trace maps to a frame on the call stack at the moment of the throw: priceOf with item undefined on top, total with i equal to 1 below it, the top level at the bottom. The bug is in total.">
    <g class="rough">
      <rect class="boxr" x="20" y="14" width="640" height="38" rx="8" />
      <rect class="box" x="20" y="80" width="290" height="46" rx="8" />
      <rect class="box" x="20" y="146" width="290" height="46" rx="8" />
      <rect class="box" x="20" y="212" width="290" height="46" rx="8" />
      <rect class="boxr" x="390" y="80" width="270" height="46" rx="8" />
      <rect class="boxy" x="390" y="146" width="270" height="46" rx="8" />
      <rect class="box" x="390" y="212" width="270" height="46" rx="8" />
    </g>
    <text class="lbl" x="340" y="38" text-anchor="middle" style="font-size:14px">TypeError: Cannot read properties of undefined (reading 'price')</text>
    <text class="lbl" x="165" y="108" text-anchor="middle" style="font-size:14px">at priceOf (cart.js:2:15)</text>
    <text class="lbl" x="165" y="174" text-anchor="middle" style="font-size:14px">at total (cart.js:7:12)</text>
    <text class="lbl" x="165" y="240" text-anchor="middle" style="font-size:14px">at cart.js:11:13</text>
    <text class="lbl" x="525" y="102" text-anchor="middle" style="font-size:14px">priceOf: item = undefined</text>
    <text class="sm rd" x="525" y="119" text-anchor="middle">threw here: item.price</text>
    <text class="lbl" x="525" y="168" text-anchor="middle" style="font-size:14px">total: i = 1, items.length = 1</text>
    <text class="sm" x="525" y="185" text-anchor="middle">the bug: i &lt;= items.length</text>
    <text class="lbl" x="525" y="240" text-anchor="middle" style="font-size:14px">top level: total([one item])</text>
    <line class="ln" x1="310" y1="103" x2="386" y2="103" marker-end="url(#arrow)" />
    <line class="ln" x1="310" y1="169" x2="386" y2="169" marker-end="url(#arrow)" />
    <line class="ln" x1="310" y1="235" x2="386" y2="235" marker-end="url(#arrow)" />
    <text class="sm" x="165" y="72" text-anchor="middle">the trace, newest first</text>
    <text class="sm" x="525" y="72" text-anchor="middle">the call stack when it threw</text>
    <text class="sm" x="340" y="286" text-anchor="middle">each frame was called by the frame under it</text>
  </svg>
  <figcaption>A stack trace is a printout of the call stack at the moment the error was created. The throw happened in the top frame; the wrong value was made one frame down.</figcaption>
</figure>

<p>
  That is the shape of most bugs you will chase: the error is thrown
  where a bad value is <em>used</em>, and the bug is where it was
  <em>made</em>. The trace is the path between the two.
</p>
<h4>Frames that are not yours</h4>
<p>
  Real traces are longer: Node adds its own frames from
  <code>node:internal/...</code>, and a framework adds dozens more. Skip
  to the first frame in a file you wrote, the first place you can
  change. When your code is bundled and
  minified, frames point into one long file such as
  <code>main.3f9a.js:1:48213</code>; DevTools uses a <b>source map</b>,
  a file the build tool writes, to show the original file and line.
</p>

<h3>The built-in error types</h3>
<p>
  The engine throws one of a handful of types, all extending
  <code>Error</code>; the name gives the category before the message.
</p>
<table>
  <tr><th>Type</th><th>Thrown when</th><th>Example that throws it</th></tr>
  <tr><td><code>TypeError</code></td><td>a value is the wrong type for the operation: a property of <code>undefined</code>, calling a non-function, assigning to a <code>const</code></td><td><code>null.length</code>, <code>(5)()</code></td></tr>
  <tr><td><code>ReferenceError</code></td><td>a name is not in scope, or a <code>let</code>/<code>const</code> is used before its declaration runs</td><td><code>totl + 1</code>, no <code>totl</code> declared</td></tr>
  <tr><td><code>SyntaxError</code></td><td>text that should be code or JSON does not follow the grammar</td><td><code>JSON.parse("{'a': 1}")</code></td></tr>
  <tr><td><code>RangeError</code></td><td>a number is outside the allowed range, or (in V8 and Safari) the stack is exhausted</td><td><code>new Array(-1)</code>, <code>(1).toFixed(101)</code>, <code>"ab".repeat(-1)</code></td></tr>
  <tr><td><code>URIError</code></td><td>a URI function gets a malformed escape</td><td><code>decodeURIComponent("%")</code></td></tr>
  <tr><td><code>AggregateError</code></td><td>several errors are reported together</td><td><code>Promise.any</code> when every promise rejects (<a href="/notes/error-handling-debugging">I7</a>)</td></tr>
  <tr><td><code>EvalError</code></td><td>the language no longer throws it; browsers still use it when a page's security policy blocks <code>eval</code></td><td>rare in your own code</td></tr>
</table>
<p>
  <code>SyntaxError</code> comes in two situations. Bad JSON handed to
  <code>JSON.parse</code> throws while your program runs, so you can
  catch it. A syntax mistake in your <em>own file</em>, such as a
  missing bracket, is found while the file is read
  (<a href="/notes/execution-context">B2</a>), so none of it runs and no
  <code>try</code> in it can catch the error.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const tests = [
  () =&gt; null.length,
  () =&gt; totl + 1,
  () =&gt; JSON.parse("{'a': 1}"),
  () =&gt; "ab".repeat(-1),
];
const names = [];
for (const run of tests) {
  try { run(); } catch (err) { names.push(err.name); }
}
console.log(names.join(", "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>TypeError, TypeError, SyntaxError, RangeError</code></li>
    <li data-choice="b"><code>ReferenceError, ReferenceError, SyntaxError, TypeError</code></li>
    <li data-choice="c"><code>TypeError, ReferenceError, SyntaxError, RangeError</code></li>
    <li data-choice="d"><code>TypeError, ReferenceError, TypeError, RangeError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>null</code> is the wrong type of value to read from:
      <code>TypeError</code>. <code>totl</code> was never declared:
      <code>ReferenceError</code>. Single quotes are not valid JSON:
      <code>SyntaxError</code>, thrown at run time, so catchable. A
      negative repeat count is out of range: <code>RangeError</code>.
    </p>
  </div>
</div>

<p>
  Branch on the type, never on the message: <code>err instanceof
  SyntaxError</code> is stable, while message text differs between
  browsers and versions. Browser APIs also throw a
  <code>DOMException</code>, whose <code>name</code> carries the kind:
  <code>document.querySelector("[")</code> throws one named
  <code>"SyntaxError"</code> that is <em>not</em> an instance of
  <code>SyntaxError</code>, so check its <code>name</code>.
</p>

<h3>throw: raising your own errors</h3>
<p>
  When your function is given something it cannot work with,
  <code>throw</code> stops it the same way the engine does:
</p>
<pre><code>function setQuantity(cart, qty) {
  if (!Number.isInteger(qty) || qty &lt; 1 || qty &gt; 99) {
    throw new RangeError("quantity must be a whole number from 1 to 99, got " + qty);
  }
  cart.qty = qty;
}</code></pre>
<p>
  Without the check, <code>qty = -3</code> would be saved and a total
  several screens away would come out negative. Fail early, near the
  cause. Pick a type that matches the meaning (<code>TypeError</code>,
  <code>RangeError</code>, plain <code>Error</code> or your own class),
  and say in the message what was expected and what arrived.
</p>
<h4>Throw Error objects, not strings</h4>
<p>
  <code>throw</code> accepts any value at all, and that freedom is a
  trap. Compare what a <code>catch</code> receives:
</p>
<div class="try">
  <pre><code>function fail(kind) {
  if (kind === "string") throw "price must be positive";
  throw new RangeError("price must be positive");
}

for (const kind of ["string", "error"]) {
  try {
    fail(kind);
  } catch (err) {
    console.log(typeof err + " | name: " + err.name + " | message: " + err.message + " | stack: " + typeof err.stack);
  }
}</code></pre>
</div>
<p class="sub">
  The string arrives bare: no <code>name</code>, no
  <code>message</code>, and no <code>stack</code>, so nothing records
  where it was thrown. Handlers that read <code>err.message</code> get
  <code>undefined</code>, and <code>instanceof</code> checks fail. The
  stack is recorded when an <code>Error</code> object is
  <em>created</em>, which is why you write <code>throw new
  Error(...)</code> every time.
</p>

<h3>try, catch and finally</h3>
<p>
  A <code>try</code> statement has a <code>try</code> block and at least
  one of <code>catch</code> and <code>finally</code>.
</p>
<pre><code>try {
  <span class="c">// code that might throw</span>
} catch (err) {
  <span class="c">// runs only if something in try threw; err is the thrown value</span>
} finally {
  <span class="c">// runs last, whatever happened above</span>
}</code></pre>
<p>
  <code>err</code> exists only inside the <code>catch</code> block, like
  a parameter; if you do not need it, write <code>catch { ... }</code>
  (ES2019). A <code>catch</code> catches anything thrown <em>while its
  try block is on the stack</em>, however many calls deep.
</p>

<figure>
  <svg viewBox="0 0 680 340" class="dg" role="img" aria-label="Paths through try, catch and finally. If try finishes or returns, finally runs, then the code continues or the pending return happens. If try throws, catch runs, then finally. With no catch, finally runs and the error keeps travelling up the stack.">
    <g class="rough">
      <rect class="box" x="250" y="16" width="180" height="46" rx="8" />
      <rect class="boxy" x="30" y="128" width="200" height="46" rx="8" />
      <rect class="box" x="250" y="210" width="180" height="46" rx="8" />
      <rect class="boxg" x="20" y="286" width="300" height="42" rx="8" />
      <rect class="boxr" x="370" y="286" width="290" height="42" rx="8" />
    </g>
    <text class="lbl" x="340" y="44" text-anchor="middle" style="font-size:15px">try { ... }</text>
    <text class="lbl" x="130" y="156" text-anchor="middle" style="font-size:15px">catch (err) { ... }</text>
    <text class="lbl" x="340" y="238" text-anchor="middle" style="font-size:15px">finally { ... }</text>
    <text class="lbl" x="170" y="312" text-anchor="middle" style="font-size:14px">carry on, or do the pending return</text>
    <text class="lbl" x="515" y="312" text-anchor="middle" style="font-size:14px">error keeps going up the stack</text>
    <line class="lnr" x1="280" y1="62" x2="170" y2="124" marker-end="url(#arrow)" />
    <text class="sm rd" x="168" y="90">throws</text>
    <line class="lng" x1="340" y1="62" x2="340" y2="206" marker-end="url(#arrow)" />
    <text class="sm gr" x="332" y="124" text-anchor="end">finishes</text>
    <text class="sm gr" x="332" y="140" text-anchor="end">or returns</text>
    <line class="lnr dash" x1="410" y1="62" x2="410" y2="206" marker-end="url(#arrow)" />
    <text class="sm rd" x="418" y="110">throws, and</text>
    <text class="sm rd" x="418" y="126">there is no catch</text>
    <line class="ln" x1="150" y1="174" x2="262" y2="208" marker-end="url(#arrow)" />
    <text class="sm" x="36" y="228">catch ends (or throws again)</text>
    <line class="lng" x1="290" y1="256" x2="200" y2="284" marker-end="url(#arrow)" />
    <line class="lnr" x1="400" y1="256" x2="490" y2="284" marker-end="url(#arrow)" />
  </svg>
  <figcaption>Every path goes through finally. What happens after finally depends on what was pending when it started: nothing, a return, or an uncaught error.</figcaption>
</figure>

<p>
  <code>finally</code> is for cleanup that must happen however the block
  ends: hiding a spinner, re-enabling a button. Without a
  <code>catch</code>, it does not stop the error; it runs, and the error
  carries on up the stack:
</p>
<div class="try">
  <pre><code>function risky() {
  try {
    throw new Error("inner");
  } finally {
    console.log("finally ran");
  }
}
risky();
console.log("never printed");</code></pre>
</div>
<p class="sub">
  You see <code>finally ran</code>, then the uncaught error; the last
  line never runs.
</p>
<h4>What try cannot catch</h4>
<ul>
  <li><b>A syntax error in the same file</b>: the file never starts running.</li>
  <li><b>An error thrown later, from a callback</b> such as a <code>setTimeout</code> or event handler: the <code>try</code> that scheduled it has already finished. <a href="/notes/basic-async">B15</a> showed this and the fix, <code>try</code> around an <code>await</code>; async errors in depth are in <a href="/notes/error-handling-debugging">I7</a>.</li>
</ul>

<h3>The control-flow rules of finally</h3>
<p>
  Most people learn <code>finally</code> as "always runs" and stop
  there. The details follow from one idea: when <code>try</code> or
  <code>catch</code> ends, the engine holds on to <b>how</b> it ended
  (normally, with a return value, or with an error), runs
  <code>finally</code>, then finishes that held ending. Four rules:
</p>
<ol>
  <li><code>finally</code> runs on every way out: falling off the end, <code>return</code>, <code>throw</code>, <code>break</code> and <code>continue</code>.</li>
  <li>A <code>return</code> value is worked out <em>before</em> <code>finally</code> runs, and held.</li>
  <li>If <code>finally</code> ends normally, the held ending happens: the value is returned or the error keeps unwinding.</li>
  <li>If <code>finally</code> itself does a <code>return</code>, <code>throw</code>, <code>break</code> or <code>continue</code>, that replaces the held ending, which is thrown away.</li>
</ol>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function save() {
  try {
    console.log("saving");
    return "saved";
  } finally {
    console.log("cleanup");
  }
}
console.log(save());
console.log("next");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>saving, saved, cleanup, next</code></li>
    <li data-choice="b"><code>saving, cleanup, saved, next</code></li>
    <li data-choice="c"><code>saving, saved, next</code></li>
    <li data-choice="d"><code>cleanup, saving, saved, next</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>return "saved"</code> does not leave the function at once.
      The value is held (rule 2), <code>finally</code> runs and prints
      <code>cleanup</code> (rule 1), and only then does the held return
      complete (rule 3), so <code>console.log(save())</code> prints
      <code>saved</code> after <code>cleanup</code>.
    </p>
  </div>
</div>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function count() {
  let n = 1;
  try {
    return n;
  } finally {
    n = 99;
  }
}
function load() {
  try {
    throw new Error("disk full");
  } finally {
    return "ok";
  }
}
console.log(count());
try {
  console.log(load());
} catch (err) {
  console.log("caught: " + err.message);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>99, caught: disk full</code></li>
    <li data-choice="b"><code>1, caught: disk full</code></li>
    <li data-choice="c"><code>99, ok</code></li>
    <li data-choice="d"><code>1, ok</code></li>
  </ul>
  <div class="predict__why">
    <p>
      In <code>count</code>, <code>return n</code> reads <code>n</code>
      (1) and holds that value; changing the variable in
      <code>finally</code> afterwards cannot reach the held copy. (If
      <code>n</code> held an object and <code>finally</code> changed a
      property, the caller would see the change: the held value is the
      same object.) In <code>load</code>, the held ending is a thrown
      error, but <code>finally</code> returns, and rule 4 says that
      replaces it. The error vanishes without a trace, so the outer
      <code>catch</code> never runs.
    </p>
  </div>
</div>

<p>
  That second function is why you should never put
  <code>return</code>, <code>throw</code>, <code>break</code> or
  <code>continue</code> in a <code>finally</code> block: it swallows
  errors nobody chose to swallow. ESLint's
  <code>no-unsafe-finally</code> rule flags it. Keep
  <code>finally</code> to cleanup.
</p>

<h4>Dry run: nested try, catch and finally with a return</h4>
<div class="try">
  <pre><code>function run() {
  try {
    try {
      throw new Error("inner");
    } finally {
      console.log("inner finally");
    }
  } catch (err) {
    console.log("outer catch: " + err.message);
    return "from catch";
  } finally {
    console.log("outer finally");
  }
  return "end";
}
console.log(run());</code></pre>
</div>
<table>
  <tr><th>Step</th><th>What runs</th><th>Held ending</th><th>Printed</th></tr>
  <tr><td>1</td><td><code>throw new Error("inner")</code></td><td>throw "inner"</td><td></td></tr>
  <tr><td>2</td><td>inner <code>try</code> has no <code>catch</code>, so its <code>finally</code> runs</td><td>throw "inner", still held</td><td><code>inner finally</code></td></tr>
  <tr><td>3</td><td>inner <code>finally</code> ends normally, so the held throw resumes (rule 3) and reaches the outer <code>catch</code></td><td>none: caught</td><td></td></tr>
  <tr><td>4</td><td>outer <code>catch</code> body</td><td>none</td><td><code>outer catch: inner</code></td></tr>
  <tr><td>5</td><td><code>return "from catch"</code>: value worked out and held</td><td>return "from catch"</td><td></td></tr>
  <tr><td>6</td><td>outer <code>finally</code> runs</td><td>return "from catch", still held</td><td><code>outer finally</code></td></tr>
  <tr><td>7</td><td>finally ends normally, held return completes; <code>return "end"</code> is never reached</td><td></td><td></td></tr>
  <tr><td>8</td><td><code>console.log(run())</code></td><td></td><td><code>from catch</code></td></tr>
</table>
<p class="sub">
  The column to watch is "held ending": each <code>finally</code>
  carries it through untouched, because neither one returns or throws.
</p>

<h3>Adding context with cause</h3>
<p>
  Low-level errors are precise but say nothing about intent.
  <code>Expected property name or '}' in JSON at position 1</code> is
  true, but which JSON, and what was the program doing? A higher-level
  function knows: it was loading settings. So it catches the low-level
  error, throws a new one in the program's own terms, and attaches the
  original as its <code>cause</code>:
</p>
<div class="try">
  <pre><code>function readSettings(text) {
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error("Could not read settings", { cause: err });
  }
}

try {
  readSettings("{theme: dark}");
} catch (err) {
  let e = err;
  while (e) {
    console.log(e.name + ": " + e.message);
    e = e.cause;
  }
}</code></pre>
</div>
<p class="sub">
  Two lines print: <code>Error: Could not read settings</code>, then the
  original <code>SyntaxError</code>. The loop walks the chain, which
  grows a link each time a layer adds context. The options argument with
  <code>cause</code> is ES2022 and works in every current browser and
  Node; Node prints the chain of an uncaught error under a
  <code>[cause]</code> label. Gluing <code>err.message</code> onto the
  new message would keep the words but lose the original's type and
  stack; with <code>cause</code> you keep both stacks, where you
  re-threw and where it actually broke.
</p>

<h3>Custom error classes</h3>
<p>
  Some failures are expected outcomes your program handles in its own
  way: an invalid form field, a missing item, a logged-out user. Code
  that catches errors must tell these apart from real bugs. A custom
  class gives each kind its own type, and <code>instanceof</code> does
  the sorting. You met <code>class</code> and <code>extends</code> in
  <a href="/notes/this-keyword">B12</a>; in a subclass's constructor,
  <code>super(...)</code> runs the parent's constructor:
</p>
<div class="try">
  <pre><code>class ValidationError extends Error {
  constructor(message, field, options) {
    super(message, options);         <span class="c">// sets message, records the stack, keeps cause</span>
    this.name = "ValidationError";   <span class="c">// otherwise it would print as "Error"</span>
    this.field = field;              <span class="c">// your own data</span>
  }
}

function parseAge(text) {
  const age = Number(text);
  if (!Number.isInteger(age) || age &lt; 0) {
    throw new ValidationError("age must be a whole number, 0 or more", "age");
  }
  return age;
}

function handle(text) {
  try {
    return "age " + parseAge(text);
  } catch (err) {
    if (err instanceof ValidationError) return "please fix " + err.field + ": " + err.message;
    throw err;                       <span class="c">// not ours: let it fly</span>
  }
}

console.log(handle("31"));
console.log(handle("-4"));
console.log(handle("abc"));
const e = new ValidationError("x", "email");
console.log(e instanceof ValidationError, e instanceof Error, e.name);</code></pre>
</div>
<p class="sub">
  <code>"-4"</code> and <code>"abc"</code> (which becomes
  <code>NaN</code>) turn into a friendly message. The last line prints
  <code>true true ValidationError</code>: one object is both kinds, so
  code can catch broadly or narrowly. Three details carry the pattern:
</p>
<ul>
  <li><b>Call <code>super(message, options)</code> first.</b> <code>this</code> does not exist until it has run, and it stores the message and cause and records the stack.</li>
  <li><b>Set <code>name</code>.</b> Without it, your error prints as plain <code>Error</code>.</li>
  <li><b>Rethrow what you do not recognise.</b> If <code>parseAge</code> had a typo causing a <code>ReferenceError</code>, it still surfaces as a bug instead of turning into "please fix age".</li>
</ul>
<p>
  One class per kind of failure that some caller handles differently is
  plenty. Node's own errors take a lighter route: a <code>code</code>
  string such as <code>"ENOENT"</code> (missing file). Older tutorials
  also call <code>Error.captureStackTrace(this, ...)</code> in the
  constructor; that is a non-standard extra from V8, and with
  <code>class</code> you do not need it, because <code>super</code>
  already records the stack.
</p>

<h3>When to catch, and when to let it fly</h3>
<p>
  Wrapping everything in <code>try</code> feels safe and is the
  opposite: an error caught by code that cannot fix it becomes a silent
  wrong answer, far harder to find than a red console line. Ask
  at every <code>catch</code>: <b>can this code do something useful
  about the failure?</b>
</p>
<table>
  <tr><th>Situation</th><th>Do this</th></tr>
  <tr><td>You can recover: saved settings are corrupt, so use defaults</td><td>Catch narrowly around the one risky call</td></tr>
  <tr><td>You can add meaning: "could not load settings"</td><td>Catch, wrap with <code>cause</code>, rethrow</td></tr>
  <tr><td>You are at the edge: a click handler, the page's main function</td><td>Catch what arrives, show the user a message, report it</td></tr>
  <tr><td>You cannot do anything sensible here</td><td>Do not catch; a caller may know better</td></tr>
  <tr><td>It is a bug in your own code</td><td>Do not hide it; fix the code</td></tr>
</table>
<div class="warn">
  <span class="ttl">&#9888; The swallowed error</span>
  An empty <code>catch (err) {}</code>, or
  <code>catch { return null; }</code> around a large block, turns every
  failure, typos included, into "nothing happened". The program fails
  later, somewhere unrelated, with no trace pointing back. If you must
  ignore an error, ignore only that type, with a comment saying why.
</div>
<p>
  There is also a choice before <code>throw</code>: is this failure
  exceptional, or a normal answer? A search that finds no user is
  normal: return <code>null</code>, the way <code>find</code> returns
  <code>undefined</code>. A missing configuration file at startup is
  exceptional: nothing can work, so throw.
</p>

<h3>console beyond log</h3>
<p>
  Errors say that something broke; the tools show why. Open DevTools
  with F12 or Ctrl+Shift+I (Cmd+Option+I on a Mac) and pick the
  Console panel. <code>console.log</code> is only the start:
</p>
<table>
  <tr><th>Call</th><th>What it does</th></tr>
  <tr><td><code>console.log({ total, items })</code></td><td>each value printed with its name: labels for free</td></tr>
  <tr><td><code>console.warn(...)</code>, <code>console.error(...)</code></td><td>yellow and red messages you can filter by level; DevTools lets you expand them to see the calls that led there</td></tr>
  <tr><td><code>console.debug(...)</code></td><td>like <code>log</code>, but Chrome hides it until you turn on the most detailed log level: good for noisy detail</td></tr>
  <tr><td><code>console.table(rows)</code></td><td>an array of objects drawn as a table, one row per object</td></tr>
  <tr><td><code>console.group("label")</code> … <code>console.groupEnd()</code></td><td>indents everything between, collapsible</td></tr>
  <tr><td><code>console.count("label")</code></td><td>prints <code>label: 1</code>, <code>label: 2</code>, …: how many times does this run?</td></tr>
  <tr><td><code>console.time("x")</code> … <code>console.timeEnd("x")</code></td><td>how long the code between took, in milliseconds</td></tr>
  <tr><td><code>console.assert(cond, "msg")</code></td><td>prints <code>Assertion failed: msg</code> only when <code>cond</code> is falsy; never throws</td></tr>
  <tr><td><code>console.trace("msg")</code></td><td>prints the current call stack without throwing: who is calling this?</td></tr>
  <tr><td><code>console.dir(el)</code></td><td>shows an element as an object with properties, not as HTML</td></tr>
</table>
<p>
  The run boxes on this site support <code>log</code>,
  <code>warn</code>, <code>error</code>, <code>table</code>,
  <code>count</code>, <code>assert</code> and <code>time</code>; try
  <code>group</code>, <code>trace</code> and <code>dir</code> in the
  browser's console.
</p>
<div class="warn">
  <span class="ttl">&#9888; A logged object is live</span>
  <code>console.log(cart)</code> prints a one-line preview made when the
  line ran, but expanding it reads the object <em>as it is now</em>. If
  the code changed the cart since, the two disagree. To freeze a copy,
  log <code>JSON.stringify(cart)</code>, or use a breakpoint, which
  really does stop time.
</div>

<h3>Pausing the program: breakpoints and debugger</h3>
<p>
  <code>console.log</code> shows only what you thought to ask for. A
  <b>breakpoint</b> pauses the program at a line so you can look at
  everything. To set one in Chrome:
</p>
<ol>
  <li>Open DevTools and pick the <b>Sources</b> panel.</li>
  <li>Open your file: Ctrl+P (Cmd+P on a Mac) and type part of its name.</li>
  <li>Click the line number. A marker appears on it.</li>
  <li>Make the code run again: reload, or click the button that triggers it.</li>
</ol>
<p>
  The program stops with that line highlighted, and that line has
  <b>not run yet</b>. While paused, three panes matter:
</p>
<ul>
  <li><b>Scope</b>: every variable the paused code can see, grouped by where it lives: Local, Closure (<a href="/notes/closures">B13</a>), Global and so on.</li>
  <li><b>Call Stack</b>: a live stack trace. Click a frame and Scope switches to that function's variables.</li>
  <li><b>Watch</b>: expressions you pin, re-evaluated at every pause.</li>
</ul>
<p>
  The Console runs in the paused frame too: type <code>items[i]</code>.
</p>
<h4>The debugger statement</h4>
<pre><code>function total(items) {
  let sum = 0;
  for (let i = 0; i &lt;= items.length; i++) {
    debugger;                        <span class="c">// pauses here, but only while DevTools is open</span>
    sum += priceOf(items[i]);
  }
  return sum;
}</code></pre>
<p>
  <code>debugger;</code> is a breakpoint written in the code: with
  DevTools open it pauses, with DevTools closed it does nothing. Being
  code, it must be deleted before you commit (ESLint's
  <code>no-debugger</code> rule reminds you).
</p>
<h4>Better breakpoints</h4>
<ul>
  <li>
    <b>Conditional breakpoint</b>: right-click the line number, choose
    the conditional option, and type an expression such as
    <code>i === items.length</code>. It pauses only when that is true,
    which saves clicking through 999 good loop passes to reach the bad
    one.
  </li>
  <li>
    <b>Logpoint</b>: from the same menu, type what to print. It is a
    <code>console.log</code> that lives in DevTools, not in your file,
    so there is nothing to clean up.
  </li>
  <li>
    <b>Pause on exceptions</b>: in the Breakpoints pane, turn on pausing
    on uncaught exceptions (and on caught ones too, when hunting a
    swallowed error). The debugger then stops at the throw itself, with
    every variable in place: for a "Cannot read properties of
    undefined", the fastest route there is.
  </li>
</ul>
<p>
  DevTools can also pause when an element changes, when an event fires
  or when a request goes out, for bugs with no obvious line to break on.
</p>

<h3>Stepping through code</h3>
<p>
  Once paused, you move forward a piece at a time, with buttons or
  keys (Chrome's keys on Windows and Linux are shown).
</p>
<table>
  <tr><th>Button</th><th>Key</th><th>What it does</th></tr>
  <tr><td>Resume</td><td>F8</td><td>run on until the next breakpoint, or to the end</td></tr>
  <tr><td>Step over</td><td>F10</td><td>run the current line, including any function it calls, and pause on the next line of this function</td></tr>
  <tr><td>Step into</td><td>F11</td><td>if the current line calls a function, pause on that function's first line</td></tr>
  <tr><td>Step out</td><td>Shift+F11</td><td>run the rest of the current function and pause back in its caller</td></tr>
</table>
<p>
  Walk the cart bug with them: a breakpoint on line 7,
  <code>sum += priceOf(items[i]);</code>, then run.
</p>
<ol>
  <li>In Watch, add <code>i</code>, <code>items[i]</code> and <code>i &lt;= items.length</code>.</li>
  <li>First pause: <code>i</code> is 0 and <code>items[i]</code> is the object. Step over: <code>priceOf</code> runs completely and <code>sum</code> becomes 10.</li>
  <li>Resume. Now <code>i</code> is 1, <code>items[i]</code> is <code>undefined</code>, and the condition is still <code>true</code>: the loop has gone one step too far, and you saw it <em>before</em> anything threw.</li>
  <li>Step into lands in <code>priceOf</code> with <code>item</code> <code>undefined</code> in Scope, one step before the throw.</li>
</ol>
<p>
  Step over is the one you will use most; if you step into a library by
  accident, Step out gets you back.
</p>

<h3>The Network tab at a glance</h3>
<p>
  Many "my code is broken" bugs are really "the server sent something
  else". The <b>Network</b> panel tells you in seconds. Open it
  <em>before</em> the request happens (or reload), then:
</p>
<ul>
  <li>Filter by type to keep only the requests your code made with <code>fetch</code>, hiding images, styles and scripts.</li>
  <li>Read the row: the URL, the <b>Status</b>, the type, size and time. Failed requests are red.</li>
  <li>Click the row. <b>Headers</b> shows the URL, method and status; another tab shows the body you sent; <b>Preview</b> and <b>Response</b> show what came back.</li>
</ul>
<table>
  <tr><th>Status</th><th>Means</th><th>Look at</th></tr>
  <tr><td>2xx</td><td>success</td><td>the Response: is it the shape your code expects?</td></tr>
  <tr><td>400, 422</td><td>the server rejected what you sent</td><td>the body you sent: a missing field, the wrong format</td></tr>
  <tr><td>401, 403</td><td>not logged in, or not allowed</td><td>a missing or expired token</td></tr>
  <tr><td>404</td><td>nothing at that URL</td><td>the URL in Headers</td></tr>
  <tr><td>5xx</td><td>the server itself failed</td><td>not your front-end code; tell whoever owns the server</td></tr>
  <tr><td>no number, marked failed</td><td>no usable response arrived</td><td>offline, blocked, or CORS: a server that does not allow your site</td></tr>
</table>
<p>
  This is where the "Unexpected token '&lt;'" message from earlier gets
  solved: the row shows 404, and the Response tab shows an HTML "not
  found" page. As <a href="/notes/basic-async">B15</a> showed,
  <code>fetch</code> does not reject on a 404 or a 500; check
  <code>response.ok</code> before parsing. Two switches help:
  <b>Preserve log</b> keeps requests when the page navigates, and
  throttling makes the network slow or offline.
</p>

<h3>A repeatable debugging method</h3>
<p>
  Tools find facts; a method decides which facts to look for. Without
  one, debugging becomes changing things at random until the symptom
  goes away, which often hides the bug. Four steps work on every bug:
</p>
<ol>
  <li><b>Reproduce.</b> Find steps that make it happen every time, and shrink them. A bug you cannot trigger on purpose is one you cannot confirm you fixed.</li>
  <li><b>Narrow.</b> Find the first place where the state is wrong. Check a point halfway along: right values there put the bug after it, wrong ones before it. Each check halves the search.</li>
  <li><b>Hypothesise.</b> Say in one sentence what is wrong and why, in a form one observation could prove false.</li>
  <li><b>Check.</b> Make that observation. Confirmed: fix it and rerun the reproduction. Not confirmed: cross it off and narrow again. Change one thing at a time.</li>
</ol>
<p>
  Here it is on a real symptom: the cart total shows <code>NaN</code>
  for a three-item cart. To narrow, print each line total instead of
  only the sum:
</p>
<div class="try">
  <pre><code>const cart = [
  { name: "pen", price: 2, qty: 3 },
  { name: "ink", price: 4, qty: "2" },
  { name: "pad", price: 5 },
];
function lineTotal(item) {
  return item.price * item.qty;
}
let sum = 0;
for (const item of cart) {
  const line = lineTotal(item);
  console.log(item.name + ": " + line + " (qty is " + typeof item.qty + ")");
  sum += line;
}
console.log("total: " + sum);</code></pre>
</div>
<p class="sub">
  <code>ink</code> is 8 even though its <code>qty</code> is the string
  <code>"2"</code>: <code>*</code> turns strings into numbers
  (<a href="/notes/types-values">B7</a>). The first line that goes wrong
  is <code>pad</code>: its <code>qty</code> is <code>undefined</code>,
  <code>5 * undefined</code> is <code>NaN</code>, and <code>NaN</code>
  plus anything stays <code>NaN</code>.
</p>
<p>
  The hypothesis "<code>pad</code> has no <code>qty</code>" is one check
  away, and confirmed. The method saved a wasted fix: the
  <code>"2"</code> looked guilty, and "fixing" it with
  <code>Number(item.qty)</code> would have changed nothing. The real fix
  is a decision: should a missing quantity mean 1, or should
  <code>lineTotal</code> throw a <code>TypeError</code> naming the item?
  Either way, keep the three-item cart as a test. When you are stuck,
  explain the code out loud, line by line ("rubber duck debugging"):
  where your words and the code disagree is usually the bug.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Fixing the line that threw.</b> Read down the trace to where the bad value was made.</li>
  <li><b>Throwing strings.</b> No stack, no <code>name</code>, no <code>message</code>.</li>
  <li><b>Matching on <code>err.message</code>.</b> Check <code>instanceof</code>, <code>name</code> or <code>code</code>.</li>
  <li><b><code>return</code> in <code>finally</code>.</b> It replaces the held ending and swallows any error in flight.</li>
  <li><b>Expecting <code>finally</code> to change a returned number.</b> The value was held before it ran.</li>
  <li><b>Empty <code>catch</code> blocks.</b> Catch narrowly and rethrow the rest.</li>
  <li><b>Wrapping without <code>cause</code>; a custom error without <code>this.name</code>.</b></li>
  <li><b><code>try</code> around <code>setTimeout</code>.</b> The callback runs after the <code>try</code> has finished.</li>
  <li><b>Trusting an expanded console object.</b> It shows the current state, not the logged one.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Errors and debugging come up in most junior interviews, usually as
  one of these four.
</p>

<h4>1. Why throw an Error object instead of a string?</h4>
<p>
  <b>Model answer.</b> "An <code>Error</code> records the stack trace
  when it is created, so whoever catches it can see where it came from.
  It has the <code>name</code> and <code>message</code> that logging
  tools and handlers expect, and its type can be checked with
  <code>instanceof</code>. A thrown string has none of that."
</p>
<p>
  <b>Follow-up: you catch an error and throw a more meaningful one. What
  do you lose, and how do you keep it?</b> "The new error's stack points
  at my rethrow, not at the original failure, and the original type and
  message are gone. Passing <code>{ cause: err }</code> as the second
  argument keeps the whole original error attached, so a logger or a
  developer can walk <code>err.cause</code> down to the real failure.
  It has been standard since ES2022."
</p>

<h4>2. What does this function return?</h4>
<pre><code>function f() {
  try {
    throw new Error("boom");
  } catch (err) {
    return "catch";
  } finally {
    return "finally";
  }
}</code></pre>
<p>
  <b>Model answer.</b> "<code>"finally"</code>. The catch starts to
  return <code>"catch"</code>; that value is held while
  <code>finally</code> runs, and a <code>return</code> inside
  <code>finally</code> replaces whatever was held. Had
  <code>catch</code> rethrown, the error would have been swallowed the
  same way, which is why a return in <code>finally</code> is treated as
  a bug."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Candidates say <code>"catch"</code> because "finally is just for
  cleanup", or say <code>finally</code> runs <em>after</em> the function
  returns. It runs before, and a control-flow statement inside it wins.
  Describing the held ending shows you understand the rule rather than
  a memorised answer.
</div>
<p>
  <b>Follow-up: if <code>try</code> does <code>return x</code> and
  <code>finally</code> sets <code>x = 2</code>, what is returned?</b>
  "The old value. The return expression is evaluated before
  <code>finally</code> runs, and reassigning the variable does not touch
  the held value. If <code>x</code> holds an object and
  <code>finally</code> changes one of its properties, the caller does see
  that, because the held value is a reference to the same object."
</p>

<h4>3. How would you create a custom error type and handle only that type?</h4>
<p>
  <b>Model answer.</b> "Extend <code>Error</code>: call
  <code>super(message, options)</code> first, set <code>this.name</code>
  to the class name, and add any data the handler needs, like the field
  that failed. In the <code>catch</code>, check <code>err instanceof
  ValidationError</code>, handle it, and rethrow everything else so real
  bugs still surface."
</p>
<p>
  <b>Follow-up: when can <code>instanceof</code> give the wrong answer
  for errors?</b> "When the error was created in another realm, such as
  an iframe, which has its own <code>Error</code> class, so
  <code>instanceof Error</code> in the parent page is
  <code>false</code>. Old code compiled down to ES5 also broke the
  prototype chain of <code>Error</code> subclasses. Checking
  <code>err.name</code> or a <code>code</code> property is a fallback
  that works across both."
</p>

<h4>4. A user reports a bug you cannot see. How do you find it?</h4>
<p>
  <b>Model answer.</b> "First I reproduce it: exact steps, browser and
  input, shrunk until it happens every time. Then I narrow to the first
  point where the state is wrong, checking halfway points with
  breakpoints or logs. Then I state a hypothesis one observation can
  disprove, check it, and fix only once it is confirmed. I keep the
  reproduction as a test."
</p>
<p>
  <b>Follow-up: console.log or breakpoints?</b> "Both. Logs are quick,
  work anywhere including production, and show a sequence over time.
  Breakpoints show every variable and the whole call stack at one
  moment without editing code, and a conditional breakpoint or pausing
  on exceptions takes me straight to the bad case."
</p>

<p><b>How to recognise an errors question in the wild:</b></p>
<ul>
  <li>A function with both <code>try</code> or <code>catch</code> and a <code>finally</code> that contains a <code>return</code>.</li>
  <li>"What gets logged, and in what order?" around a <code>try</code> statement.</li>
  <li>A pasted stack trace and "where is the bug?": often not the top frame.</li>
  <li><code>throw "..."</code>, an empty <code>catch</code>, or <code>if (err.message === ...)</code> in a code review exercise.</li>
  <li>"How do you debug ...?", which is asking for a method, not a tool list.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "An error unwinds the
  stack until something catches it. The message says what failed, the
  stack trace says where, and the cause is usually where the bad value
  was made, a frame or two down. I throw <code>Error</code> objects, wrap
  with <code>cause</code>, catch only where I can do something useful,
  and keep <code>finally</code> for cleanup."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Read "Cannot read properties of undefined (reading 'x')" and say which value was <code>undefined</code>.</li>
    <li>Read a stack trace frame by frame, and say why the bug is often below the top frame.</li>
    <li>Give one line that throws each of <code>TypeError</code>, <code>ReferenceError</code>, <code>SyntaxError</code> and <code>RangeError</code>.</li>
    <li>State the four rules of <code>finally</code> and predict a return overridden by it.</li>
    <li>Throw <code>Error</code> objects, wrap with <code>cause</code>, and write a custom class you catch by type.</li>
    <li>Decide whether to recover, wrap, report at the edge, or let an error fly.</li>
    <li>Set a conditional breakpoint, step over and into, and add a watch expression.</li>
    <li>Use the Network tab, and debug with reproduce, narrow, hypothesise, check.</li>
  </ul>
</div>`,
};
