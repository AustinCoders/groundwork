import type { Chapter } from "../types";

export const setupMentalModel: Chapter = {
  id: "setup-mental-model",
  num: "B1",
  title: "Setup & mental model",
  short: "Setup & mental model",
  levels: ["beginner"],
  practice: ["ex-detect-runtime", "ex-sum-input-strings", "ex-tdz-order", "ex-strict-undeclared"],
  ready: true,
  subtitle: "What JavaScript is, where it runs, and the few rules every later chapter assumes.",
  body: `<h3>Start here: run your first line</h3>
<p>
  Welcome. This first chapter assumes only that you have written a few
  lines of code somewhere. By the end you will know what JavaScript is,
  where it runs, how the engine reads your file, and the few rules
  (<code>const</code>, <code>let</code>, strict mode, modules) that every
  later chapter builds on. Each claim comes with something you can run.
</p>
<p>
  Code here comes in two kinds of box. A <b>try box</b> has a Run button:
  run it, then press "Edit the code", change something and run it again. A
  <b>predict box</b> asks you to choose the output before you see it.
</p>

<div class="try">
  <pre><code>console.log("Hello from JavaScript");
console.log(2 + 3);
console.log("2" + "3");</code></pre>
</div>
<p>
  <code>console.log</code> prints whatever you give it. The second line
  prints <code>5</code>. The third prints <code>23</code>: the quotes make
  those two pieces of text, called <b>strings</b>, and adding two strings
  joins them. That line comes back under types.
</p>
<p class="sub">
  Two facts about these boxes matter later: your code runs in a
  <b>Web Worker</b>, a background thread with no page attached, so there is
  no <code>document</code> here, and in <b>strict mode</b>, the
  stricter rules every module follows. Both are explained below.
</p>

<h3>The language and the place it runs</h3>
<p>
  Ask "what is JavaScript?" and most people describe a mix of two different
  things. Run this to pull them apart:
</p>
<div class="try">
  <pre><code>console.log(typeof Math);        <span class="c">// object</span>
console.log(typeof JSON);        <span class="c">// object</span>
console.log(typeof Array);       <span class="c">// function</span>
console.log(typeof setTimeout);  <span class="c">// function</span>
console.log(typeof fetch);       <span class="c">// function</span>
console.log(typeof document);    <span class="c">// undefined</span></code></pre>
</div>
<p>
  <code>typeof</code> tells you what kind of value a name holds, and gives
  <code>"undefined"</code> when nothing by that name exists. So
  <code>document</code>, the object that represents a web page, does not
  exist here. Type the same lines into a browser's console (next section)
  and <code>document</code> is an object. Run them in Node and it is
  missing again, while a name the browser has never heard of,
  <code>process</code>, appears.
</p>
<p>
  So some names exist everywhere JavaScript runs, and some depend on where
  it runs. The language is defined by a document called <b>ECMAScript</b>
  (ECMA-262), kept by a committee called TC39. It describes
  <code>Math</code>, <code>JSON</code>, <code>Array</code>, variables,
  functions and operators, but not <code>setTimeout</code>,
  <code>fetch</code>, <code>document</code>, or even
  <code>console.log</code>. Its overview says ECMAScript "is not intended to
  be computationally self-sufficient": there are "no provisions in this
  specification for input of external data or output of computed results".
  On its own, the language cannot print, read a file, wait for a timer or
  use the network. Something around it has to.
</p>
<p>That gives two pieces of software with two jobs:</p>
<ul>
  <li>
    The <b>engine</b> implements the language: it reads your source, runs
    it, and frees memory you no longer use.
  </li>
  <li>
    The <b>runtime</b>, which the specification calls the <em>host</em>,
    wraps an engine and connects it to the world: a page, timers, the
    network, files, and the <b>event loop</b> that decides when waiting code
    gets to run.
  </li>
</ul>

<figure>
  <svg viewBox="0 0 720 360" class="dg" role="img" aria-label="Two runtimes side by side, a browser tab and Node. Each holds the same engine box with the language inside it. Around each engine, the host adds different APIs.">
    <g class="rough">
      <rect class="boxy" x="20" y="20" width="330" height="290" rx="10" />
      <rect class="boxy" x="370" y="20" width="330" height="290" rx="10" />
      <rect class="box" x="45" y="118" width="280" height="122" rx="8" />
      <rect class="box" x="395" y="118" width="280" height="122" rx="8" />
    </g>
    <text class="lbl" x="36" y="48">A BROWSER TAB (a runtime)</text>
    <text class="lbl" x="386" y="48">NODE (a runtime)</text>
    <text class="sm rd" x="36" y="76">document · window · localStorage</text>
    <text class="sm rd" x="36" y="98">setTimeout · fetch · console</text>
    <text class="sm rd" x="386" y="76">process · fs (files) · http</text>
    <text class="sm rd" x="386" y="98">setTimeout · fetch · console</text>
    <text class="lbl" x="61" y="144">THE ENGINE (V8 in Chrome)</text>
    <text class="lbl" x="411" y="144">THE ENGINE (V8)</text>
    <text class="sm" x="61" y="168">Array · Object · Math · JSON · Promise</text>
    <text class="sm" x="61" y="190">variables, functions, operators</text>
    <text class="sm" x="61" y="212">one call stack · garbage collector</text>
    <text class="sm" x="411" y="168">Array · Object · Math · JSON · Promise</text>
    <text class="sm" x="411" y="190">variables, functions, operators</text>
    <text class="sm" x="411" y="212">one call stack · garbage collector</text>
    <text class="sm rd" x="36" y="268">the event loop and its queues</text>
    <text class="sm rd" x="36" y="290">clicks, timers, network replies</text>
    <text class="sm rd" x="386" y="268">the event loop (libuv)</text>
    <text class="sm rd" x="386" y="290">timers, files, sockets</text>
    <text class="sm" x="20" y="340">Black: the engine and the language, the same in both. Red: added by the host, different in each.</text>
  </svg>
  <figcaption>
    Same engine, different hosts. The engine is the cook; the runtime is the
    whole restaurant, with its doors, waiters and clock.
  </figcaption>
</figure>

<table>
  <tr><th>Runtime</th><th>Engine inside</th><th>Adds, for example</th></tr>
  <tr><td>Chrome, Edge</td><td>V8</td><td><code>document</code>, <code>window</code>, <code>localStorage</code></td></tr>
  <tr><td>Firefox / Safari</td><td>SpiderMonkey / JavaScriptCore</td><td>the same web APIs</td></tr>
  <tr><td>Node</td><td>V8</td><td><code>process</code>, files, servers</td></tr>
  <tr><td>Deno / Bun</td><td>V8 / JavaScriptCore</td><td>their own APIs, plus many of Node's</td></tr>
</table>
<p>
  Two consequences matter from day one. When a name is missing, ask which
  box it belongs to: <code>document is not defined</code> in Node is browser
  code in a runtime with no page, not a mistake in your JavaScript. And the
  same name can behave differently in two runtimes, because each host wrote
  its own: <code>setTimeout</code> returns a number in a browser and a
  <code>Timeout</code> object in Node. Even the global object has different
  names (<code>window</code>, <code>self</code> in a worker,
  <code>global</code> in Node), which is why ES2020 added
  <code>globalThis</code>, one name for it in every runtime.
</p>
<p class="sub">
  The language gets a new edition every year. ECMAScript 2015, often called
  ES6, was the big one, adding <code>let</code>, <code>const</code>,
  classes and modules; the 2026 edition is the seventeenth. "Modern
  JavaScript" here means ES2015 and later. Every current browser and Node
  release runs all of ES2015; features from the newest editions reach each
  engine at its own pace.
</p>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The engine runs the
  language; the runtime provides the world around it. V8 has no idea what a
  timer or a web page is. The browser and Node each bring their own."
</div>

<h3>Where you can run JavaScript</h3>
<p>
  You will use three places, and they differ in ways that trip up
  beginners.
</p>

<h4>1. The browser console</h4>
<p>
  Every desktop browser has developer tools with a Console tab. Press
  <kbd>F12</kbd> (or <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>I</kbd> on a
  Mac) and choose Console; in Safari, first turn on "Show features for web
  developers" under Settings, Advanced. Type <code>2 + 3</code> and press
  Enter. The console is a <b>REPL</b>, short for read, evaluate, print,
  loop: it runs each line you enter and prints its value.
</p>
<p>
  That explains a puzzle everyone meets. Type <code>console.log("hi")</code>
  and you see <code>hi</code>, then <code>undefined</code>. The first is the
  printing you asked for; the second is the value of the whole expression,
  because <code>console.log</code> returns nothing, which JavaScript spells
  <code>undefined</code>. It is not an error. The console is ideal for
  experiments against a real page, but it runs your input without strict
  mode, so a few things behave differently there than in a module or in
  these boxes.
</p>

<h4>2. A page with a script</h4>
<p>Real programs live in files. Make a folder with two files:</p>
<pre><code>&lt;!doctype html&gt;
&lt;html&gt;
  &lt;body&gt;
    &lt;h1&gt;My first page&lt;/h1&gt;
    &lt;script src="app.js"&gt;&lt;/script&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code><span class="c">// app.js</span>
console.log("app.js is running");
document.querySelector("h1").textContent = "Changed by JavaScript";</code></pre>
<p>
  Save the first as <code>index.html</code> and open it in a browser: the
  heading changes, and the log line appears in that page's console. Any
  editor works; Visual Studio Code is free and most
  tutorials assume it. Notice the tag sits at the end of the body. A plain
  <code>&lt;script&gt;</code> stops the browser building the page until the
  script has downloaded and run, so at the top it would run before the
  <code>h1</code> existed. The modules section shows the modern fix.
</p>

<h4>3. Node, outside the browser</h4>
<p>
  Install the current LTS (long-term support) release from nodejs.org, open
  a terminal, and check it with <code>node --version</code>. Then:
</p>
<pre><code>node app.js      <span class="c"># runs a file</span>
node             <span class="c"># opens a REPL like the console; Ctrl+D leaves</span></code></pre>
<p>
  Node gives JavaScript files, processes and servers, and no page. Run the
  <code>app.js</code> above in Node and it prints its first line, then
  throws <code>ReferenceError: document is not defined</code>: the engine
  and runtime split, in one error.
</p>

<table>
  <tr><th></th><th>Browser console</th><th>Script in a page</th><th>Node</th><th>Boxes on this site</th></tr>
  <tr><th>Has <code>document</code></th><td>yes</td><td>yes</td><td>no</td><td>no</td></tr>
  <tr><th>Strict by default</th><td>no</td><td>only in a module</td><td>only in a module</td><td>yes</td></tr>
  <tr><th>Prints each line's value</th><td>yes</td><td>no</td><td>only in the REPL</td><td>no</td></tr>
</table>

<h3>The engine reads everything before it runs anything</h3>
<p>
  A common picture of an interpreter is a reader going down the file,
  running each line as it reaches it. Test that picture:
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log("line 1 ran");
let score = 10;
let score = 20;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>line 1 ran</code>, then a <code>SyntaxError</code></li>
    <li data-choice="b">A <code>SyntaxError</code>, and nothing prints at all</li>
    <li data-choice="c"><code>line 1 ran</code>, and <code>score</code> ends up as 20</li>
    <li data-choice="d"><code>line 1 ran</code>; the second <code>let</code> is ignored</li>
  </ul>
  <div class="predict__why">
    <p>
      Declaring the same <code>let</code> name twice in one scope breaks a
      rule the engine checks while parsing, before it runs a single
      statement, so the <code>console.log</code> on line 1 never happens.
    </p>
  </div>
</div>
<p>
  Nothing prints. Had the engine run each line as it reached it, line 1
  would have printed before anything noticed line 3. Instead the engine
  first <b>parses</b> the whole script: it reads all of the text, checks it
  against the grammar and the other rules that need no running (a duplicate
  <code>let</code> is one), and builds an internal structure of what the
  code means. Only a script that parses cleanly runs at all. So there are two
  kinds of error, and telling them apart is the first debugging skill:
</p>
<ul>
  <li>
    A <b>SyntaxError</b> is found while parsing. Nothing in that script
    runs, not even the lines above the mistake, so a missing bracket on
    line 300 can make line 1 look broken. (Each classic script file is
    parsed on its own, so other scripts on the page still run.)
  </li>
  <li>
    Every other error (<code>ReferenceError</code>,
    <code>TypeError</code> and the rest) is found <b>while running</b>.
    Everything before the failing line has happened; nothing after it does.
  </li>
</ul>

<h4>Interpreted or compiled? Both</h4>
<p>
  After parsing, the engine has to execute. Turning everything into fast
  machine code first would make every page wait, and most code runs only
  once, so the effort would be wasted; running slowly forever wastes time
  the other way. So engines work in stages. V8 compiles your code to compact
  <b>bytecode</b> and starts an <b>interpreter</b> running it at once,
  taking notes as it goes, such as "this <code>+</code> has only ever
  added two numbers". Code that runs often, a <em>hot</em> loop or function, is
  compiled again: Sparkplug turns bytecode into machine code almost
  instantly, and the optimising compilers Maglev and TurboFan use the notes
  to produce machine code specialised for what they saw. This is
  <b>just-in-time (JIT) compilation</b>.
</p>
<p>
  The notes are guesses. If the loop that always added numbers suddenly
  gets a string, the optimised code is no longer valid, and the engine has
  to <b>deoptimise</b>: drop that code and return to the bytecode. Your
  program still gives the right answer, just slower for a moment.
</p>

<figure>
  <svg viewBox="0 0 720 260" class="dg" role="img" aria-label="Your code is parsed. A grammar mistake stops everything with a SyntaxError. Otherwise it becomes bytecode run by an interpreter. Hot code goes to an optimising JIT compiler that makes machine code; if a guess fails, the engine drops back to bytecode.">
    <g class="rough">
      <rect class="box" x="20" y="30" width="140" height="64" rx="8" />
      <rect class="box" x="195" y="30" width="140" height="64" rx="8" />
      <rect class="box" x="370" y="30" width="140" height="64" rx="8" />
      <rect class="box" x="545" y="30" width="155" height="64" rx="8" />
      <rect class="boxr" x="180" y="180" width="170" height="64" rx="8" />
      <rect class="boxg" x="370" y="180" width="140" height="64" rx="8" />
      <rect class="boxg" x="545" y="180" width="155" height="64" rx="8" />
    </g>
    <line class="ln" x1="160" y1="62" x2="191" y2="62" marker-end="url(#arrow)" />
    <line class="ln" x1="335" y1="62" x2="366" y2="62" marker-end="url(#arrow)" />
    <line class="ln" x1="510" y1="62" x2="541" y2="62" marker-end="url(#arrow)" />
    <line class="lnr" x1="265" y1="94" x2="265" y2="176" marker-end="url(#arrow)" />
    <line class="ln" x1="622" y1="94" x2="622" y2="176" marker-end="url(#arrow)" />
    <line class="ln" x1="545" y1="212" x2="514" y2="212" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="440" y1="180" x2="440" y2="98" marker-end="url(#arrow)" />
    <text class="lbl" x="90" y="58" text-anchor="middle">your code</text>
    <text class="sm" x="90" y="80" text-anchor="middle">text in a file</text>
    <text class="lbl" x="265" y="58" text-anchor="middle">parse</text>
    <text class="sm" x="265" y="80" text-anchor="middle">check the grammar</text>
    <text class="lbl" x="440" y="58" text-anchor="middle">bytecode</text>
    <text class="sm" x="440" y="80" text-anchor="middle">small instructions</text>
    <text class="lbl" x="622" y="58" text-anchor="middle">interpreter</text>
    <text class="sm" x="622" y="80" text-anchor="middle">runs it, takes notes</text>
    <text class="lbl rd" x="265" y="208" text-anchor="middle">SyntaxError</text>
    <text class="sm" x="265" y="230" text-anchor="middle">nothing runs at all</text>
    <text class="lbl" x="440" y="208" text-anchor="middle">machine code</text>
    <text class="sm" x="440" y="230" text-anchor="middle">fast, specialised</text>
    <text class="lbl" x="622" y="208" text-anchor="middle">optimising JIT</text>
    <text class="sm" x="622" y="230" text-anchor="middle">uses the notes</text>
    <text class="sm rd" x="257" y="140" text-anchor="end">a grammar mistake</text>
    <text class="sm" x="632" y="140">hot code</text>
    <text class="sm rd" x="432" y="136" text-anchor="end">deoptimise</text>
    <text class="sm rd" x="432" y="154" text-anchor="end">if a guess fails</text>
  </svg>
  <figcaption>
    Parse everything first, then run. The red path is why one typo stops a
    whole file; the green path is why a loop gets faster after its first few
    thousand turns.
  </figcaption>
</figure>
<p>
  You never see these stages and never need to write code for them; clear
  code is fast enough. The <a href="/notes/engine-memory">engine and
  memory</a> chapter returns to them when performance matters.
</p>

<h3>Dynamic and weak: how JavaScript treats types</h3>
<p>
  Every value has a type: <code>42</code> is a number, <code>"hi"</code> is
  a string, <code>true</code> is a boolean. Languages answer two separate
  questions about types, and JavaScript's two answers explain much of its
  reputation.
</p>
<p><b>Question 1: does a variable have a type, or only its value?</b></p>
<div class="try">
  <pre><code>let thing = 42;
console.log(typeof thing);   <span class="c">// number</span>
thing = "forty-two";
console.log(typeof thing);   <span class="c">// string</span>
thing = true;
console.log(typeof thing);   <span class="c">// boolean</span></code></pre>
</div>
<p>
  One variable held three types in a row and nothing complained. The type
  belongs to the value, not the variable, and types are checked only when
  an operation runs. That is <b>dynamic typing</b>. Java and C# are
  <b>statically typed</b>: declare <code>int count</code>, and the compiler
  rejects a program that puts text in it before it ever runs.
</p>
<p><b>Question 2: when an operation gets the wrong types, does it refuse or convert?</b></p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log("5" + 2);
console.log("5" - 2);
console.log("5" * "2");
console.log(true + 1);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>7</code>, <code>3</code>, <code>10</code>, <code>2</code></li>
    <li data-choice="b"><code>52</code>, <code>3</code>, <code>10</code>, <code>2</code></li>
    <li data-choice="c"><code>52</code>, <code>52</code>, <code>52</code>, <code>true1</code></li>
    <li data-choice="d">A <code>TypeError</code> on the first line</li>
  </ul>
  <div class="predict__why">
    <p>
      When either side of <code>+</code> is a string, <code>+</code> joins
      strings, so <code>2</code> becomes <code>"2"</code> and the result is
      <code>"52"</code>. Minus and times only work on numbers, so they turn
      both sides into numbers: <code>3</code> and <code>10</code>.
      <code>true</code> becomes <code>1</code>, so <code>true + 1</code> is
      <code>2</code>. Nothing throws, because JavaScript converts instead of
      refusing.
    </p>
  </div>
</div>
<p>
  JavaScript converts. This is <b>weak typing</b>, or coercion: when types
  do not fit, the language picks a conversion and carries on: a string
  makes <code>+</code> join, and <code>-</code>, <code>*</code> and
  <code>/</code> turn both sides into numbers. A conversion that makes no sense gives <code>NaN</code>, a special number
  meaning "not a number": <code>"abc" * 2</code> is <code>NaN</code>, not an
  error. Python is dynamic too, but strong: <code>"5" + 2</code> raises a
  <code>TypeError</code> there. So "dynamic" and "weak" answer two
  different questions:
</p>
<table>
  <tr><th>Language</th><th>When are types checked?</th><th>What happens on a mismatch?</th></tr>
  <tr><td>JavaScript</td><td>while running (dynamic)</td><td>converts and carries on (weak)</td></tr>
  <tr><td>Python</td><td>while running (dynamic)</td><td>raises a <code>TypeError</code> (strong)</td></tr>
  <tr><td>Java</td><td>before running (static)</td><td>the compiler rejects the program</td></tr>
  <tr><td>TypeScript</td><td>a checker runs before, then it compiles to JavaScript</td><td>many mismatches are reported early; at run time, JavaScript's rules</td></tr>
</table>
<p>
  The conversions follow fixed rules, laid out in
  <a href="/notes/types-values">Types and values</a>, but two habits avoid
  nearly every surprise: convert on purpose when a value might be a string,
  as in <code>Number(input) + 2</code>, and compare with <code>===</code>,
  which never converts, rather than <code>==</code>, which does. Text read
  from a form field, a URL or a text file arrives as a string, so
  <code>"5" + 2</code> is a real bug in real forms; one of this chapter's
  exercises is exactly that.
</p>

<h3>One thread: one thing at a time</h3>
<p>
  The engine runs your code on a <b>call stack</b>: a pile of the functions
  currently running, where the top one is executing right now. Your page's
  JavaScript gets one thread and so one stack, which means only one piece of
  it runs at any moment. That is what <b>single-threaded</b> means. Test it
  with a timer that is due immediately and a loop that will not let go.
  (<code>() =&gt; console.log("timer")</code> is a small function written in
  the short arrow form, and <code>Date.now()</code> is the current time in
  milliseconds.)
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>setTimeout(() =&gt; console.log("timer"), 0);

const start = Date.now();
while (Date.now() - start &lt; 300) {
  <span class="c">// keep the thread busy for 300 ms</span>
}
console.log("loop done");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>timer</code>, then <code>loop done</code></li>
    <li data-choice="b"><code>loop done</code>, then <code>timer</code></li>
    <li data-choice="c"><code>loop done</code> only: a busy thread drops the timer</li>
    <li data-choice="d">It depends on how fast your computer is</li>
  </ul>
  <div class="predict__why">
    <p>
      The loop holds the only thread for 300 ms, and the timer's function
      can run only when the call stack is empty. It waits in a queue, is
      not dropped, and runs once the last line has finished.
    </p>
  </div>
</div>
<p>
  The timer was due at once, yet it waited the full 300 ms without
  interrupting the loop. When <code>setTimeout</code> is called, the
  runtime, not the engine, starts the clock elsewhere. When time is up, it
  puts the function in a <b>queue</b>, and the <b>event loop</b> takes the
  next function from the queue only when the call stack is empty. So a
  timer runs <em>no earlier</em> than its delay, and possibly much later.
  That is why a slow loop in a page freezes everything: clicks, scrolling
  and repainting all wait behind it. (This site runs your code in a worker,
  so your loop froze the worker's thread, not the page you are reading.)
</p>
<p>
  Why one thread? JavaScript was made to change a web page, and a page is
  shared. If two threads could edit the same element at once, every line
  touching the page would need locks, which are famously hard to get right.
  With one thread, a running function is never interrupted by other
  JavaScript halfway through. For real parallel work, a <b>Web Worker</b>
  (or a worker thread in Node) is a separate thread with its own stack and
  queues and, by default, no shared variables; the sides talk by messages.
</p>
<p>
  The queue has one more rule that surprises nearly everyone. Promises,
  which arrive in the <a href="/notes/basic-async">async basics</a>
  chapter, put their functions in a separate <b>microtask queue</b>, which
  is emptied completely before the event loop takes the next ordinary task,
  such as a timer. Step through it:
</p>

<div class="demo">
  <div class="demo__bar">Event loop, one step at a time</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="sm-code"></div>
        <div class="loop-bar"><i id="sm-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="sm-prev" type="button">&larr; Back</button>
          <button class="btn" id="sm-next" type="button">Next step &rarr;</button>
          <button class="btn" id="sm-play" type="button">Play</button>
          <button class="btn btn--ghost" id="sm-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Call stack</div>
          <div id="sm-stack"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Microtask queue: promises</div>
          <div id="sm-micro"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Task queue: timers, clicks</div>
          <div id="sm-macro"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Console</div>
          <div id="sm-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="sm-note"></p>
  </div>
</div>

<script>
(function () {
  var CODE = [
    'console.log("A");',
    'setTimeout(() => console.log("B"), 0);',
    'Promise.resolve().then(() => console.log("C"));',
    'console.log("D");'
  ];
  function step(line, stack, micro, macro, out, note) {
    return { line: line, stack: stack, micro: micro, macro: macro, out: out, note: note };
  }
  var STEPS = [
    step(null, [], [], [], [], "Nothing has run yet. Press Next to execute one step at a time."),
    step(1, ["main()"], [], [], [], "The script starts. One frame on the stack — this is the single thread."),
    step(1, ["main()", 'log("A")'], [], [], [], "console.log is called and pushed on top of main."),
    step(1, ["main()"], [], [], ["A"], "It prints and pops off. The stack is back to just main."),
    step(2, ["main()", "setTimeout(…)"], [], [], ["A"], "setTimeout is a host API, not part of the language. The runtime starts the timer outside the engine."),
    step(2, ["main()"], [], ['() => log("B")'], ["A"], "setTimeout returns at once. When the 0 ms timer fires, the runtime puts its callback in the task queue. It cannot run yet: the stack is still busy."),
    step(3, ["main()", ".then(…)"], [], ['() => log("B")'], ["A"], "The promise is already resolved, so its reaction is scheduled right away."),
    step(3, ["main()"], ['() => log("C")'], ['() => log("B")'], ["A"], "The promise callback goes to the microtask queue, a separate queue that is always emptied first."),
    step(4, ["main()", 'log("D")'], ['() => log("C")'], ['() => log("B")'], ["A"], "Back to synchronous code, which always finishes first."),
    step(4, ["main()"], ['() => log("C")'], ['() => log("B")'], ["A", "D"], "D prints. Both queued callbacks are still waiting."),
    step(null, [], ['() => log("C")'], ['() => log("B")'], ["A", "D"], "The script has finished and the stack is EMPTY. Only now can the event loop act."),
    step(null, ['() => log("C")'], [], ['() => log("B")'], ["A", "D"], "The event loop drains the microtask queue FIRST, completely, before touching anything else."),
    step(null, [], [], ['() => log("B")'], ["A", "D", "C"], "C prints. The microtask queue is empty, so now, finally, a task can run."),
    step(null, ['() => log("B")'], [], [], ["A", "D", "C"], "The timer's callback is pushed onto the stack."),
    step(null, [], [], [], ["A", "D", "C", "B"], "Final order: A, D, C, B. The 0 ms timer lost to the promise: that is the whole rule in one demo.")
  ];

  var i = 0;
  var timer = null;

  var codeEl = document.getElementById("sm-code");
  var barEl = document.getElementById("sm-bar");
  var noteEl = document.getElementById("sm-note");
  var stackEl = document.getElementById("sm-stack");
  var microEl = document.getElementById("sm-micro");
  var macroEl = document.getElementById("sm-macro");
  var outEl = document.getElementById("sm-out");
  var nextBtn = document.getElementById("sm-next");
  var prevBtn = document.getElementById("sm-prev");
  var playBtn = document.getElementById("sm-play");
  var resetBtn = document.getElementById("sm-reset");

  if (!codeEl) return; // this chapter isn't the one currently mounted
  // A direct page load runs this script twice — once when the browser
  // parses the server HTML, once when the reader re-activates it after
  // hydration. Without this guard the code listing renders twice and
  // every button ends up with two click handlers.
  if (codeEl.dataset.demoInit) return;
  codeEl.dataset.demoInit = "1";

  CODE.forEach(function (text, idx) {
    var row = document.createElement("div");
    row.dataset.n = String(idx + 1);
    row.textContent = text;
    codeEl.appendChild(row);
  });

  function fill(el, items, cls) {
    el.innerHTML = "";
    if (!items.length) {
      var empty = document.createElement("span");
      empty.className = "demo__term dim";
      empty.style.cssText = "display:inline-block;border:0;padding:0;margin:0;min-height:0";
      empty.textContent = "empty";
      el.appendChild(empty);
      return;
    }
    items.forEach(function (text) {
      var chip = document.createElement("span");
      chip.className = "loop-frame " + cls;
      chip.textContent = text;
      el.appendChild(chip);
    });
  }

  function render() {
    var s = STEPS[i];
    Array.prototype.forEach.call(codeEl.children, function (row) {
      row.classList.toggle("hot", Number(row.dataset.n) === s.line);
    });
    fill(stackEl, s.stack, "loop-frame--stack");
    fill(microEl, s.micro, "loop-frame--micro");
    fill(macroEl, s.macro, "loop-frame--macro");
    fill(outEl, s.out, "loop-frame--out");
    noteEl.textContent = s.note;
    barEl.style.width = (i / (STEPS.length - 1)) * 100 + "%";
    nextBtn.disabled = i === STEPS.length - 1;
    prevBtn.disabled = i === 0;
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = "Play";
  }

  nextBtn.addEventListener("click", function () {
    stop();
    if (i < STEPS.length - 1) { i++; render(); }
  });
  prevBtn.addEventListener("click", function () {
    stop();
    if (i > 0) { i--; render(); }
  });
  resetBtn.addEventListener("click", function () {
    stop();
    i = 0;
    render();
  });
  playBtn.addEventListener("click", function () {
    if (timer) { stop(); return; }
    if (i === STEPS.length - 1) i = 0;
    playBtn.textContent = "Pause";
    timer = setInterval(function () {
      if (i >= STEPS.length - 1) { stop(); return; }
      i++;
      render();
    }, 1300);
  });

  render();
})();
</script>

<p>
  The punchline: <code>C</code> prints before <code>B</code>, though the
  timer's delay was <code>0</code> ms. Synchronous code finishes first; then
  every microtask runs, including any added meanwhile; only then does a
  timer get its turn. (Tasks are often called "macrotasks"; the HTML
  standard just says tasks.) <a href="/notes/single-thread">One thread, one
  stack</a> builds this model properly.
</p>

<h4>Optional: where the code after await goes</h4>
<p>
  If you have not met <code>async</code> and <code>await</code>, skip this
  until after the async chapter. An <code>async</code> function runs
  normally until <code>await</code>, then pauses, and the rest of it is
  queued as a microtask.
</p>

<div class="demo">
  <div class="demo__bar">async / await: where the rest of the function goes</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="ao-code"></div>
        <div class="loop-bar"><i id="ao-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="ao-prev" type="button">&larr; Back</button>
          <button class="btn" id="ao-next" type="button">Next step &rarr;</button>
          <button class="btn" id="ao-play" type="button">Play</button>
          <button class="btn btn--ghost" id="ao-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Call stack</div>
          <div id="ao-p-stack"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Microtask queue</div>
          <div id="ao-p-micro"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Task queue</div>
          <div id="ao-p-macro"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Console</div>
          <div id="ao-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="ao-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "ao";
  var CODE = ["console.log(\\"1\\");","go();","async function go() { console.log(\\"2\\");","  await null;","  console.log(\\"A\\"); }","setTimeout(() => console.log(\\"5\\"), 0);","Promise.resolve().then(() => console.log(\\"4\\"));","console.log(\\"3\\");"];
  var STEPS = [{"line":null,"panels":{"stack":[],"micro":[],"macro":[],"out":[]},"note":"One step past the first demo: an async function, an await and a promise callback, all queued together."},{"line":1,"panels":{"stack":["main()"],"micro":[],"macro":[],"out":[]},"note":"Script starts."},{"line":1,"panels":{"stack":["main()","log(\\"1\\")"],"micro":[],"macro":[],"out":["1"]},"note":"Synchronous — prints immediately."},{"line":2,"panels":{"stack":["main()","go()"],"micro":[],"macro":[],"out":["1"]},"note":"go() is called. An async function body runs SYNCHRONOUSLY until its first await."},{"line":3,"panels":{"stack":["main()","go()","log(\\"2\\")"],"micro":[],"macro":[],"out":["1","2"]},"note":"Still synchronous, inside go()."},{"line":4,"panels":{"stack":["main()","go()"],"micro":["go() resumes"],"macro":[],"out":["1","2"]},"note":"await hits. go() suspends and its continuation is queued as a MICROTASK. Control returns to main."},{"line":6,"panels":{"stack":["main()","setTimeout(…)"],"micro":["go() resumes"],"macro":[],"out":["1","2"]},"note":"setTimeout hands the callback to the runtime."},{"line":6,"panels":{"stack":["main()"],"micro":["go() resumes"],"macro":["() => log(\\"5\\")"],"out":["1","2"]},"note":"When the 0 ms timer fires, its callback waits in the task queue."},{"line":7,"panels":{"stack":["main()",".then(…)"],"micro":["go() resumes"],"macro":["() => log(\\"5\\")"],"out":["1","2"]},"note":"The promise is already resolved, so its reaction is queued behind go()'s continuation."},{"line":7,"panels":{"stack":["main()"],"micro":["go() resumes","() => log(\\"4\\")"],"macro":["() => log(\\"5\\")"],"out":["1","2"]},"note":"Microtask queue now has TWO entries, in the order they were queued."},{"line":8,"panels":{"stack":["main()","log(\\"3\\")"],"micro":["go() resumes","() => log(\\"4\\")"],"macro":["() => log(\\"5\\")"],"out":["1","2"]},"note":"Last synchronous line."},{"line":8,"panels":{"stack":["main()"],"micro":["go() resumes","() => log(\\"4\\")"],"macro":["() => log(\\"5\\")"],"out":["1","2","3"]},"note":"3 prints. Synchronous code is finished."},{"line":null,"panels":{"stack":[],"micro":["go() resumes","() => log(\\"4\\")"],"macro":["() => log(\\"5\\")"],"out":["1","2","3"]},"note":"Stack is empty. The event loop can finally act — microtasks first."},{"line":null,"panels":{"stack":["go() resumes"],"micro":["() => log(\\"4\\")"],"macro":["() => log(\\"5\\")"],"out":["1","2","3"]},"note":"go() resumes exactly where it suspended."},{"line":5,"panels":{"stack":[],"micro":["() => log(\\"4\\")"],"macro":["() => log(\\"5\\")"],"out":["1","2","3","A"]},"note":"The line after await runs now, not earlier."},{"line":null,"panels":{"stack":["() => log(\\"4\\")"],"micro":[],"macro":["() => log(\\"5\\")"],"out":["1","2","3","A"]},"note":"Next microtask. The microtask queue empties completely before any task runs."},{"line":null,"panels":{"stack":[],"micro":[],"macro":["() => log(\\"5\\")"],"out":["1","2","3","A","4"]},"note":"Microtasks exhausted."},{"line":null,"panels":{"stack":["() => log(\\"5\\")"],"micro":[],"macro":[],"out":["1","2","3","A","4"]},"note":"Only now does the 0 ms timer get its turn."},{"line":null,"panels":{"stack":[],"micro":[],"macro":[],"out":["1","2","3","A","4","5"]},"note":"Final order: 1, 2, 3, A, 4, 5. The timer finishes last despite 0 ms."}];
  var codeEl = document.getElementById(ID + "-code");
  if (!codeEl) return;
  if (codeEl.dataset.demoInit) return;
  codeEl.dataset.demoInit = "1";

  var barEl = document.getElementById(ID + "-bar");
  var noteEl = document.getElementById(ID + "-note");
  var cellsEl = document.getElementById(ID + "-cells");
  var gridEl = document.getElementById(ID + "-grid");
  var nextBtn = document.getElementById(ID + "-next");
  var prevBtn = document.getElementById(ID + "-prev");
  var playBtn = document.getElementById(ID + "-play");
  var resetBtn = document.getElementById(ID + "-reset");
  var i = 0, timer = null;

  CODE.forEach(function (text, idx) {
    var row = document.createElement("div");
    row.dataset.n = String(idx + 1);
    row.textContent = text;
    codeEl.appendChild(row);
  });

  function fill(el, items) {
    if (!el) return;
    el.innerHTML = "";
    if (!items || !items.length) {
      var em = document.createElement("span");
      em.className = "demo__term dim";
      em.style.cssText = "display:inline-block;border:0;padding:0;margin:0;min-height:0";
      em.textContent = "empty";
      el.appendChild(em);
      return;
    }
    items.forEach(function (t) {
      var chip = document.createElement("span");
      chip.className = "loop-frame";
      chip.textContent = t;
      el.appendChild(chip);
    });
  }

  function render() {
    var s = STEPS[i];
    Array.prototype.forEach.call(codeEl.children, function (row) {
      row.classList.toggle("hot", Number(row.dataset.n) === s.line);
    });
    Object.keys(s.panels || {}).forEach(function (k) {
      fill(document.getElementById(ID + "-p-" + k), s.panels[k]);
    });
    if (cellsEl && s.cells) {
      cellsEl.innerHTML = "";
      s.cells.forEach(function (c) {
        var d0 = document.createElement("div");
        d0.className = "viz__cell" + (c.c ? " viz__cell--" + c.c : "");
        d0.appendChild(document.createTextNode(c.v));
        var lab = document.createElement("i");
        lab.textContent = c.p || "";
        d0.appendChild(lab);
        cellsEl.appendChild(d0);
      });
    }
    if (gridEl && s.grid) {
      gridEl.innerHTML = "";
      gridEl.style.gridTemplateColumns = "repeat(" + s.grid[0].length + ", minmax(36px, 1fr))";
      s.grid.forEach(function (row) {
        row.forEach(function (c) {
          var g = document.createElement("div");
          g.className = "viz__gcell" + (c.c ? " viz__gcell--" + c.c : "");
          g.textContent = c.v;
          gridEl.appendChild(g);
        });
      });
    }
    noteEl.textContent = s.note;
    barEl.style.width = (i / (STEPS.length - 1)) * 100 + "%";
    nextBtn.disabled = i === STEPS.length - 1;
    prevBtn.disabled = i === 0;
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = "Play"; }
  nextBtn.addEventListener("click", function () { stop(); if (i < STEPS.length - 1) { i++; render(); } });
  prevBtn.addEventListener("click", function () { stop(); if (i > 0) { i--; render(); } });
  resetBtn.addEventListener("click", function () { stop(); i = 0; render(); });
  playBtn.addEventListener("click", function () {
    if (timer) { stop(); return; }
    if (i === STEPS.length - 1) { i = 0; render(); }
    playBtn.textContent = "Pause";
    timer = setInterval(function () {
      if (i >= STEPS.length - 1) { stop(); return; }
      i++; render();
    }, 1100);
  });
  render();
})();
</script>

<h3>Variables: const, let and var</h3>
<p>
  A variable is a name for a value. JavaScript has three ways to make one,
  from two eras of the language:
</p>
<pre><code>const rate = 0.18;   <span class="c">// this name can never point at another value</span>
let count = 0;       <span class="c">// this name can be reassigned: count = count + 1</span>
var total = 0;       <span class="c">// the original keyword from 1995; avoid it in new code</span></code></pre>
<table>
  <tr><th></th><th><code>const</code></th><th><code>let</code></th><th><code>var</code></th></tr>
  <tr><th>Can be reassigned</th><td>no</td><td>yes</td><td>yes</td></tr>
  <tr><th>Exists inside</th><td>the nearest <code>{ }</code> block</td><td>the nearest <code>{ }</code> block</td><td>the whole function or script</td></tr>
  <tr><th>Read before its line</th><td><code>ReferenceError</code></td><td><code>ReferenceError</code></td><td><code>undefined</code></td></tr>
  <tr><th>Declared twice</th><td><code>SyntaxError</code></td><td><code>SyntaxError</code></td><td>allowed</td></tr>
</table>
<p>
  The "read before its line" row looks arbitrary until you connect it to
  parsing. The engine
  has read the whole script before running it, so it knows every name
  declared in it and creates them all <em>before</em> the first line runs.
  A <code>var</code> name is created holding <code>undefined</code>. A
  <code>let</code> or <code>const</code> name is created but left
  <em>uninitialised</em>, and touching it throws until its own line has run.
  Creating names early is called <b>hoisting</b>; the stretch in which a
  <code>let</code> name exists but cannot be touched is the <b>temporal
  dead zone</b> (TDZ).
</p>
<div class="try">
  <pre><code>console.log(a);   <span class="c">// undefined: var names start out as undefined</span>
console.log(b);   <span class="c">// ReferenceError: Cannot access 'b' before initialization</span>
var a = 1;
let b = 2;</code></pre>
</div>
<p>
  Why make <code>let</code> stricter? Reading a variable before giving it a
  value is almost always a bug, and <code>var</code> hides it behind a quiet
  <code>undefined</code> that surfaces later, far from its cause.
  <code>let</code> and <code>const</code> fail loudly on the wrong line.
</p>

<h4>Dry run: names first, then lines</h4>
<div class="try">
  <pre><code>console.log(a);
var a = 1;
let b = a + 1;
console.log(a, b);
a = "one";
console.log(a, b);</code></pre>
</div>
<table>
  <tr><th>Step</th><th>Line</th><th><code>a</code></th><th><code>b</code></th><th>Prints</th><th>What happens</th></tr>
  <tr><td>0</td><td>before line 1</td><td>undefined</td><td>uninitialised (TDZ)</td><td></td><td>the script parsed cleanly; both names are created before any line runs</td></tr>
  <tr><td>1</td><td><code>console.log(a)</code></td><td>undefined</td><td>TDZ</td><td><code>undefined</code></td><td><code>a</code> already exists, holding <code>undefined</code></td></tr>
  <tr><td>2</td><td><code>var a = 1</code></td><td>1</td><td>TDZ</td><td></td><td>the name was made in step 0, so this line only assigns</td></tr>
  <tr><td>3</td><td><code>let b = a + 1</code></td><td>1</td><td>2</td><td></td><td><code>b</code> leaves the TDZ the moment its own line runs</td></tr>
  <tr><td>4</td><td><code>console.log(a, b)</code></td><td>1</td><td>2</td><td><code>1 2</code></td><td>both names are ready</td></tr>
  <tr><td>5</td><td><code>a = "one"</code></td><td>"one"</td><td>2</td><td></td><td>dynamic typing: the same variable now holds a string</td></tr>
  <tr><td>6</td><td><code>console.log(a, b)</code></td><td>"one"</td><td>2</td><td><code>one 2</code></td><td>done; nothing threw</td></tr>
</table>
<p class="sub">
  Now change the first line to <code>console.log(b)</code> and run it again.
  Step 1 touches <code>b</code> inside its dead zone, so the script stops
  there with a <code>ReferenceError</code> and prints nothing.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>if (true) {
  var a = "var";
  let b = "let";
}
console.log(a);
console.log(b);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>var</code>, then <code>let</code></li>
    <li data-choice="b"><code>var</code>, then <code>ReferenceError: b is not defined</code></li>
    <li data-choice="c"><code>ReferenceError: a is not defined</code></li>
    <li data-choice="d"><code>undefined</code>, then <code>undefined</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>let</code> belongs to the nearest pair of braces, the
      <code>if</code> block, so outside it the name <code>b</code> does not
      exist at all. <code>var</code> ignores block braces and belongs to the
      whole function or script, so <code>a</code> is still there after the
      block, holding <code>"var"</code>.
    </p>
  </div>
</div>

<div class="try">
  <pre><code>const scores = [10, 20];
scores.push(30);                  <span class="c">// allowed: the array changed, the name did not</span>
console.log(scores.join(", "));   <span class="c">// 10, 20, 30</span>
scores = [];                      <span class="c">// TypeError: Assignment to constant variable.</span></code></pre>
</div>
<p>
  <code>const</code> locks the <em>name</em>, not the value.
  <code>scores</code> must always point at the same array, but that array can
  still change.
</p>
<p>
  The policy most teams use, and this course follows: <b><code>const</code>
  by default</b>, <code>let</code> only when you really reassign (a counter,
  a running total), and no <code>var</code> in new code. A
  <code>const</code> tells the reader the name will not change under them.
  You will still meet <code>var</code> in older code and interviews.
  <a href="/notes/execution-context">Execution context</a> and
  <a href="/notes/var-let-const">var, let and const</a> take hoisting and
  scope apart in detail.
</p>

<h3>Names, comments and semicolons</h3>
<p>
  A name, or <b>identifier</b>, may contain letters, digits, <code>$</code>
  and <code>_</code>, and may not start with a digit. Names are
  case-sensitive: <code>total</code> and <code>Total</code> are different
  variables, a classic source of "is not defined". Reserved words such as
  <code>if</code> and <code>return</code> cannot be names.
</p>
<pre><code>const userName = "ana";      <span class="c">// camelCase: variables and functions</span>
class UserAccount {}         <span class="c">// PascalCase: classes</span>
const MAX_RETRIES = 3;       <span class="c">// UPPER_SNAKE: fixed settings known before the program runs</span>
const _cache = {};           <span class="c">// a leading _ means "internal", by convention only</span>
class A { #secret = 1; }     <span class="c">// # makes a class field truly private (ES2022)</span></code></pre>
<p>
  Name for meaning: <code>isActive</code> reads as a yes-or-no question,
  <code>getUser</code> as an action; <code>data2</code> says nothing.
</p>
<pre><code><span class="c">// a single-line comment</span>

<span class="c">/* a multi-line comment;
   these do not nest */</span>

<span class="c">/**
 * A JSDoc comment: editors read it for hints and autocomplete.
 * @param {string} name
 */</span>
function greet(name) { return "Hi " + name; }</code></pre>
<p>
  Write comments that explain <em>why</em>; the code already says
  <em>what</em>. Semicolons end statements. Leave one out and JavaScript
  inserts it at a line break where the next line cannot continue the
  statement (automatic semicolon insertion). That usually matches what you
  meant, and occasionally does not: a line break straight after
  <code>return</code> ends the statement there, so the value on the next
  line is never returned. Let a formatter such as Prettier pick one style;
  this course writes the semicolons.
</p>

<h3>Strict mode: errors instead of silence</h3>
<p>
  JavaScript was built in 1995 to be forgiving, so the early language
  preferred guessing to stopping. The costliest guess is this one, which
  every browser still accepts in a script without strict mode:
</p>
<pre><code>let total = 0;
totl = total + 5;     <span class="c">// a typo: sloppy mode quietly creates a new global, totl</span>
console.log(total);   <span class="c">// 0, and no error to tell you why</span></code></pre>
<p>
  Assigning to a never-declared name creates a brand-new global variable on
  the spot. The variable you meant is never updated, and nothing tells you.
  ES5, in 2009, could not simply make this an error, because existing pages
  relied on it, so it added an opt-in: code that starts with
  <code>"use strict";</code> gets fixed rules, called <b>strict mode</b>.
  Code without it is informally called <b>sloppy mode</b>.
</p>
<div class="try">
  <pre><code>let total = 0;
total = total + 5;
console.log(total);           <span class="c">// 5</span>
totl = total + 5;             <span class="c">// ReferenceError: totl is not defined</span>
console.log("never printed");</code></pre>
</div>
<p>
  This box is strict already, so the typo throws on the very line where it
  happens. Strict mode adds no features; it removes silence. The main
  changes:
</p>
<ul>
  <li>Assigning to an undeclared name throws a <code>ReferenceError</code> instead of creating a global.</li>
  <li>An assignment that cannot work throws a <code>TypeError</code> instead of being ignored: <code>"abc".length = 1</code> does nothing in sloppy mode and throws in strict mode.</li>
  <li>In a function called plainly, as <code>f()</code>, <code>this</code> is <code>undefined</code> instead of the global object (<a href="/notes/this-keyword">The this keyword</a> shows why that matters).</li>
  <li>Some old syntax becomes a <code>SyntaxError</code>: the <code>with</code> statement, whole numbers written with a leading zero, like <code>010</code>, and two parameters with the same name.</li>
  <li>More words are reserved for the language's future, among them <code>let</code>, <code>static</code>, <code>private</code> and <code>public</code>.</li>
</ul>
<p>
  The directive must be the first statement of a file or a function;
  anywhere else it is an ordinary string. You will rarely type it, because
  <b>modules and class bodies are strict automatically</b>. Sloppy mode
  survives in classic scripts, the browser console, and Node files that are
  not modules, which is why a line that "works" in the console can throw
  once it is in a module.
</p>

<h3>Classic scripts and modules</h3>
<p>A browser can load a JavaScript file in two ways, and the choice changes how the whole file runs:</p>
<pre><code>&lt;script src="app.js"&gt;&lt;/script&gt;                 <span class="c">&lt;!-- a classic script --&gt;</span>
&lt;script type="module" src="app.js"&gt;&lt;/script&gt;   <span class="c">&lt;!-- a module --&gt;</span></code></pre>
<p>
  Modules, added in ES2015, fix a real problem. Classic scripts share
  every top-level name with each other, so two files that both define
  <code>init</code> collide. A module has its own scope: nothing leaks out
  unless you <code>export</code> it, and nothing comes in unless you
  <code>import</code> it.
</p>
<table>
  <tr><th></th><th>Classic script</th><th>Module</th></tr>
  <tr><th>Strict mode</th><td>only with <code>"use strict"</code></td><td>always</td></tr>
  <tr><th>Top-level <code>var</code> and functions</th><td>become properties of <code>window</code></td><td>stay inside the module</td></tr>
  <tr><th>Top-level <code>let</code>, <code>const</code>, <code>class</code></th><td>shared with other classic scripts, but not on <code>window</code></td><td>stay inside the module</td></tr>
  <tr><th>Top-level <code>this</code></th><td><code>window</code></td><td><code>undefined</code></td></tr>
  <tr><th><code>import</code> and <code>export</code> statements</th><td><code>SyntaxError</code></td><td>the whole point</td></tr>
  <tr><th>Loading</th><td>stops the page while it downloads and runs, unless marked <code>defer</code> or <code>async</code></td><td>waits until the page is parsed, as if marked <code>defer</code></td></tr>
  <tr><th>Same file included twice</th><td>runs twice</td><td>runs once</td></tr>
  <tr><th>Opened from <code>file://</code></th><td>works</td><td>blocked</td></tr>
</table>

<div class="warn">
  <span class="ttl">&#9888; file:// is not a server</span>
  Double-clicking <code>index.html</code> opens it from a
  <code>file://</code> address, which is fine for classic scripts. Switch
  to <code>type="module"</code> and nothing runs; the console shows a CORS
  error. A browser loads a module only from the page's own <b>origin</b>
  (scheme, host and port, as in <code>http://localhost:3000</code>) or
  from a server that allows it (the CORS rules), and a
  <code>file://</code> address is never the same origin as anything, not
  even a file in its own folder. Serve the
  folder instead: run <code>npx serve</code> or <code>python3 -m
  http.server</code> in it, or use your editor's "Live Server" extension,
  and open the <code>http://localhost</code> address it prints.
</div>

<p>
  Node has the same two kinds of file. A <code>.mjs</code> file is a
  module, and so is a <code>.js</code> file when the nearest
  <code>package.json</code> says <code>"type": "module"</code>. Otherwise a
  <code>.js</code> file is <b>CommonJS</b>, Node's older format with
  <code>require()</code> and <code>module.exports</code>, sloppy unless it
  says <code>"use strict"</code>. Current Node versions load an untyped
  <code>.js</code> file that uses <code>import</code> or
  <code>export</code> as a module anyway, but only after a failed first
  attempt as CommonJS, which costs time on every start, so set the type
  yourself. <a href="/notes/modules-tooling">Modules and
  tooling</a> goes further.
</p>

<div class="sticky mint">
  <span class="ttl">Script vs module</span> A classic script is sloppy,
  shares its top-level names and holds up the page.<br />
  A module is strict, keeps its names to itself, waits for the page, runs
  once and can <code>import</code>. For new code, use modules.
</div>

<h3>First-week traps, collected</h3>
<ul>
  <li><b>Testing in the console, shipping in a module.</b> The console is sloppy and has a page; a module is strict, and Node has no page.</li>
  <li><b>A syntax error far away.</b> When a script does nothing at all, look for a <code>SyntaxError</code> first; it can be hundreds of lines from where you are looking.</li>
  <li><b>Strings from the outside world.</b> Form fields, URLs and files give you strings, and <code>+</code> joins strings. Convert with <code>Number()</code> first.</li>
  <li><b>Typos in names.</b> Names are case-sensitive, and strict mode turns a misspelled assignment into a <code>ReferenceError</code>. Read the name in the error letter by letter.</li>
  <li><b>Module pages opened from disk.</b> A CORS error on a <code>file://</code> page means "start a local server".</li>
  <li><b>Expecting a 0 ms timer to run at once.</b> It runs after the current code and every waiting microtask. The delay is a minimum.</li>
</ul>

<h3>Interview questions</h3>
<p>
  These open many JavaScript screens. Each has a model answer and the
  follow-up that tends to come next.
</p>

<h4>1. Is JavaScript interpreted or compiled?</h4>
<p>
  <b>Model answer.</b> "Both, at different moments. The engine first parses
  the whole script, which is why a syntax error anywhere stops all of it.
  V8 then compiles it to bytecode and interprets that, collecting feedback
  about the types it sees. Hot functions are compiled again by JIT
  compilers into machine code specialised for those types, and if an
  assumption breaks, the engine has to deoptimise, falling back to bytecode. It starts fast
  like an interpreter and gets fast like a compiler."
</p>
<p>
  <b>Follow-up: why not compile everything to optimised machine code before
  running?</b> "Because the optimiser needs facts that only exist at run
  time, such as which types really flow through a function; without them it
  could only make slow, general code. Optimising is also expensive, and most
  code runs only a few times, so the engine spends that effort only on code
  that has proved it is hot."
</p>

<h4>2. Is setTimeout part of JavaScript?</h4>
<p>
  <b>Model answer.</b> "No. ECMAScript defines the language: syntax, types,
  and built-ins like Array, Promise and JSON, with no input or output at
  all. setTimeout, fetch, the DOM and even console come from the host, the
  runtime around the engine; browsers define setTimeout in the HTML
  standard, and Node implements its own."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying <code>console.log</code> is "built into JavaScript". Every runtime
  provides one, so it feels like part of the language, but it is a host API
  with its own standard. Interviewers use exactly this to see whether you
  know where the line between engine and runtime falls.
</div>
<p>
  <b>Follow-up: give an API that behaves differently in two runtimes.</b>
  "setTimeout returns a number in a browser and a Timeout object in Node.
  The global object is window in a page, self in a worker and global in
  Node, which is why globalThis was added. Code meant for several runtimes
  checks for a feature, such as <code>typeof document</code>, instead of
  assuming it."
</p>

<h4>3. If JavaScript is single-threaded, how does it do anything asynchronously?</h4>
<p>
  <b>Model answer.</b> "The engine runs one call stack, so one piece of
  JavaScript runs at a time and nothing interrupts it. The waiting happens
  outside: the runtime handles timers, network requests and file reads in
  the background. When one finishes, its callback is queued, and the event
  loop runs the next one whenever the stack is empty. Promise callbacks go
  in a microtask queue that is emptied completely before the next task,
  which is why a resolved promise beats a 0 ms timer."
</p>
<p>
  <b>Follow-up: can JavaScript use more than one thread?</b> "Yes, through
  workers: Web Workers in the browser, worker threads in Node. Each worker
  is a separate thread with its own stack, queues and global object. By
  default they share nothing and talk by posting messages, which copies the
  data. Shared memory exists through SharedArrayBuffer and Atomics, but it
  is opt-in, so ordinary code never needs locks."
</p>

<h4>4. What does "use strict" do, and do you still need it?</h4>
<p>
  <b>Model answer.</b> "It opts a script or a function into strict mode,
  added in ES5, which turns silent mistakes into errors: assigning to an
  undeclared variable, writing to a read-only property, duplicate parameter
  names. A plain function call gets undefined as this instead of the global
  object. I rarely write it, because modules and class bodies are strict
  automatically. It still matters in classic scripts and CommonJS files."
</p>
<p>
  <b>Follow-up: what else changes when a script becomes a module?</b> "It
  gets its own top-level scope, so its variables stay off window, and
  top-level this is undefined. It can use import and export. In a browser
  it is deferred by default, runs once however often it is imported, and is
  fetched with CORS, so it will not load from a <code>file://</code>
  page."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li><code>document is not defined</code> or <code>window is not defined</code>: browser code in a runtime without a page.</li>
  <li>A script that does nothing, with one <code>SyntaxError</code> in the console: the parser stopped it before line 1.</li>
  <li><code>"57"</code> where you expected <code>12</code>: a string met <code>+</code>.</li>
  <li><code>Cannot access 'x' before initialization</code>: the temporal dead zone.</li>
  <li>A page that freezes while a loop runs, or a timer that fires late: one thread, busy.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "JavaScript is
  single-threaded, dynamically and weakly typed. The engine parses a whole
  script, then interprets and JIT-compiles it; the runtime around it
  supplies the outside world and the event loop, so the language does one
  thing at a time while the host does the waiting."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain the difference between the engine and the runtime, and name three APIs that exist only because a runtime provides them.</li>
    <li>Say why a <code>SyntaxError</code> on line 300 stops line 1, while a <code>ReferenceError</code> on line 300 does not.</li>
    <li>Describe how a JIT engine starts fast yet runs hot code quickly, and what deoptimising means.</li>
    <li>Explain why "dynamic" and "weak" answer different questions, and predict <code>"5" + 2</code> and <code>"5" - 2</code>.</li>
    <li>Explain why a 0 ms timer waited for a 300 ms loop, and why <code>C</code> printed before <code>B</code> in the demo.</li>
    <li>Trace, line by line, why reading a <code>var</code> early gives <code>undefined</code> but reading a <code>let</code> early throws.</li>
    <li>Say what strict mode changes, and where your code is strict without your asking.</li>
    <li>List the differences between a classic script and a module, including why a module page fails from <code>file://</code>.</li>
  </ul>
</div>`,
};
