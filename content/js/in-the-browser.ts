import type { Chapter } from "../types";

export const inTheBrowser: Chapter = {
  id: "in-the-browser",
  num: "B6",
  title: "Inside the browser",
  short: "In the browser",
  levels: ["beginner"],
  prerequisites: ["setup-mental-model", "single-thread"],
  practice: ["ex-script-order", "ex-open-elements", "ex-frame-budget", "ex-layout-thrash"],
  ready: true,
  subtitle: "From the first byte of HTML to pixels on screen, and where your code waits its turn.",
  body: `<h3>From bytes to pixels, in one picture</h3>
<p>
  Between the server sending your HTML, CSS and JavaScript and a button
  appearing on screen, the browser runs a pipeline, and most "browser
  mysteries" are one of its stages showing through. Why does
  <code>querySelector</code> return <code>null</code> at the top of the
  page? Why does <code>defer</code> exist? Why is animating
  <code>transform</code> smooth when <code>left</code> stutters? Each
  answer is a stage. Here is the whole route:
</p>
<ol>
  <li><b>Parse the HTML</b> into the <b>DOM</b>, a tree of objects, one per element and piece of text.</li>
  <li><b>Parse the CSS</b> into the <b>CSSOM</b>, the rules in a form the browser can match quickly.</li>
  <li><b>Style</b>: work out every element's final value for every CSS property.</li>
  <li><b>Layout</b>: work out the size and position of every box.</li>
  <li><b>Paint</b>: record the drawing instructions, such as "background, then border, then text".</li>
  <li><b>Raster and composite</b>: turn those instructions into pixels, and stack the layers in order.</li>
</ol>

<figure>
  <svg viewBox="0 0 720 320" class="dg" role="img" aria-label="HTML bytes become the DOM and CSS bytes become the CSSOM; both feed style, then layout, then paint, then raster and composite which make pixels off the main thread. Your JavaScript edits the DOM and styles, and reading geometry can force layout early.">
    <g class="rough">
      <rect class="box" x="20" y="24" width="120" height="46" rx="8" />
      <rect class="boxg" x="180" y="24" width="120" height="46" rx="8" />
      <rect class="box" x="20" y="100" width="120" height="46" rx="8" />
      <rect class="boxg" x="180" y="100" width="120" height="46" rx="8" />
      <rect class="box" x="340" y="62" width="110" height="46" rx="8" />
      <rect class="box" x="480" y="62" width="100" height="46" rx="8" />
      <rect class="box" x="610" y="62" width="95" height="46" rx="8" />
      <rect class="boxg" x="530" y="190" width="180" height="50" rx="8" />
      <rect class="boxy" x="20" y="190" width="280" height="50" rx="8" />
    </g>
    <text class="lbl" x="32" y="52">HTML bytes</text>
    <text class="lbl" x="192" y="45">DOM</text>
    <text class="sm" x="192" y="62">tree of nodes</text>
    <text class="lbl" x="32" y="128">CSS bytes</text>
    <text class="lbl" x="192" y="121">CSSOM</text>
    <text class="sm" x="192" y="138">the rules</text>
    <text class="lbl" x="352" y="83">Style</text>
    <text class="sm" x="352" y="100">final values</text>
    <text class="lbl" x="492" y="83">Layout</text>
    <text class="sm" x="492" y="100">geometry</text>
    <text class="lbl" x="622" y="83">Paint</text>
    <text class="sm" x="622" y="100">draw list</text>
    <text class="lbl" x="540" y="212">Raster + composite</text>
    <text class="sm" x="540" y="230">off the main thread</text>
    <text class="lbl" x="32" y="212">Your JavaScript</text>
    <text class="sm" x="32" y="230">run by the engine (chapter B1)</text>
    <line class="ln" x1="140" y1="47" x2="176" y2="47" marker-end="url(#arrow)" />
    <line class="ln" x1="140" y1="123" x2="176" y2="123" marker-end="url(#arrow)" />
    <path class="ln" d="M300 47 L336 76" marker-end="url(#arrow)" />
    <path class="ln" d="M300 123 L336 96" marker-end="url(#arrow)" />
    <line class="ln" x1="450" y1="85" x2="476" y2="85" marker-end="url(#arrow)" />
    <line class="ln" x1="580" y1="85" x2="606" y2="85" marker-end="url(#arrow)" />
    <path class="ln" d="M657 108 L657 186" marker-end="url(#arrow)" />
    <path class="lnr dash" d="M160 190 L232 150" marker-end="url(#arrow-red)" />
    <text class="sm rd" x="240" y="172">edits the DOM and styles</text>
    <path class="ln dash" d="M510 108 L510 215 L304 215" marker-end="url(#arrow)" />
    <text class="sm" x="318" y="207">a read can force layout now</text>
    <text class="sm" x="20" y="282">Everything except raster and composite takes turns with your JavaScript on the main thread.</text>
    <text class="sm" x="20" y="302">After the first frame, a change re-runs the pipeline from the first stage it affects.</text>
  </svg>
  <figcaption>
    The pipeline from bytes to pixels. Your code joins it in two places:
    it changes the inputs, and it can ask for results before they are due.
  </figcaption>
</figure>

<p>
  Stages 1 to 5 run on the <b>main thread</b>, the one thread your
  JavaScript gets (<a href="/notes/single-thread">One thread, one
  stack</a>), so while a script runs, nothing is parsed, styled, laid out
  or painted. In Chromium, raster and compositing run on other threads.
  The engine appears only when a script runs, and
  <a href="/notes/setup-mental-model">the first chapter</a> covered what
  it does then. This chapter is about everything around that moment.
</p>

<h3>The parser builds the DOM while the bytes arrive</h3>
<p>
  A browser starts parsing the first packets of HTML while the rest is
  still on the network, which is why a long article can show its first
  paragraphs before the last ones arrive. Parsing has two steps:
</p>
<ul>
  <li>
    A <b>tokenizer</b> reads characters and emits tokens: a start tag
    such as <code>&lt;ul&gt;</code>, an end tag such as
    <code>&lt;/ul&gt;</code>, a run of text, a comment.
  </li>
  <li>
    A <b>tree builder</b> turns tokens into DOM nodes. Its central tool is
    a <b>stack of open elements</b>. A start tag creates a node, appends
    it to whatever is on top of the stack, and pushes it. Text is appended
    to the top of the stack. An end tag pops the stack back to the
    matching element.
  </li>
</ul>
<pre><code>&lt;ul&gt;&lt;li&gt;tea&lt;/li&gt;&lt;li&gt;milk&lt;/li&gt;&lt;/ul&gt;

<span class="c">token        stack after it        what happened</span>
<span class="c">&lt;ul&gt;         body, ul              ul appended to body, pushed</span>
<span class="c">&lt;li&gt;         body, ul, li          li appended to ul, pushed</span>
<span class="c">"tea"        body, ul, li          text appended to li</span>
<span class="c">&lt;/li&gt;        body, ul              popped back to ul</span>
<span class="c">&lt;li&gt; "milk" &lt;/li&gt;   ...         the same again</span>
<span class="c">&lt;/ul&gt;        body                  popped back to body</span></code></pre>
<p>
  Each token is handled once, and pushing or popping is constant work, so
  parsing takes time roughly proportional to the size of the document.
  The only extra cost is an end tag that has to search the stack for its
  partner, and that search is bounded by how deeply the page is nested.
</p>

<h4>HTML never throws a syntax error</h4>
<p>
  In JavaScript, one stray brace stops the whole file before a line runs.
  HTML is the opposite: <b>no input makes the parser give up</b>. The
  HTML standard does name parse errors, but for each one it also spells
  out the repair, and browsers apply it and carry on, so every browser
  builds the same tree from the same broken markup. A
  <code>&lt;tr&gt;</code> written straight inside a
  <code>&lt;table&gt;</code> gets a <code>&lt;tbody&gt;</code> wrapped
  around it. A <code>&lt;div&gt;</code> inside a <code>&lt;p&gt;</code>
  closes the paragraph first. An end tag that matches nothing open is
  dropped.
</p>
<p>
  Why so forgiving? When the rules were written down, the web already
  held millions of broken pages, each browser repaired them its own way,
  and a browser that rejected them would have looked broken itself. So
  the standard recorded one repair algorithm matching what browsers
  already did. Try the real parser in your browser:
</p>

<div class="demo">
  <div class="demo__bar">What the parser builds from imperfect HTML</div>
  <div class="demo__body">
    <div class="demo__ctl">
      <button class="btn" id="hp-0" type="button">A row with no tbody</button>
      <button class="btn" id="hp-1" type="button">A div inside a p</button>
      <button class="btn" id="hp-2" type="button">Tags closed in the wrong order</button>
      <button class="btn" id="hp-3" type="button">Unclosed li and p</button>
      <button class="btn" id="hp-4" type="button">A stray end tag</button>
    </div>
    <div class="dom-sandbox">
      <form id="hp-form">
        <input id="hp-input" type="text" aria-label="HTML to parse" spellcheck="false" />
        <button class="btn" type="submit">Parse</button>
      </form>
    </div>
    <div class="demo__term" id="hp-tree"></div>
    <p class="demo__note" id="hp-note"></p>
  </div>
</div>

<script>
(function () {
  var form = document.getElementById("hp-form");
  if (!form) return;
  if (form.dataset.demoInit) return;
  form.dataset.demoInit = "1";

  var input = document.getElementById("hp-input");
  var treeEl = document.getElementById("hp-tree");
  var noteEl = document.getElementById("hp-note");
  var CASES = [
    { html: "<table><tr><td>1</td><td>2</td></tr></table>", note: "There is no tbody in the source, but the DOM has one. A selector like 'table > tr' matches nothing here." },
    { html: "<p>one<div>two</div>three</p>", note: "A p cannot contain a div, so the parser closes the p first. The final </p> then matches nothing open, and the standard says to make an empty p for it." },
    { html: "<b>bold <i>both</b> italic</i>", note: "The tags overlap instead of nesting. The parser closes the i inside the b, then opens a fresh i so the last word stays italic." },
    { html: "<ul><li>tea<li>milk</ul><p>one<p>two", note: "A new li closes the previous one, a new p closes the open p, and everything still open at the end is closed for you." },
    { html: "<div>text</span> more</div>", note: "No span is open, so the </span> token is simply dropped." }
  ];

  function outline(node, depth, lines) {
    for (var child = node.firstChild; child; child = child.nextSibling) {
      var pad = new Array(depth + 1).join("    ");
      if (child.nodeType === 1) {
        lines.push(pad + "<" + child.nodeName.toLowerCase() + ">");
        outline(child, depth + 1, lines);
      } else if (child.nodeType === 3) {
        var text = child.nodeValue.replace(/\\s+/g, " ");
        if (text.trim()) lines.push(pad + JSON.stringify(text));
      } else if (child.nodeType === 8) {
        lines.push(pad + "<!--" + child.nodeValue + "-->");
      }
    }
  }

  function show(html, note) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    var lines = [];
    outline(doc.body, 1, lines);
    treeEl.innerHTML = "";
    ["<body>"].concat(lines.length ? lines : ["    (empty)"]).forEach(function (line) {
      var row = document.createElement("div");
      row.textContent = line;
      treeEl.appendChild(row);
    });
    noteEl.textContent = note || "This is the tree your browser's own parser built from the text in the box.";
  }

  CASES.forEach(function (c, idx) {
    var btn = document.getElementById("hp-" + idx);
    if (!btn) return;
    btn.addEventListener("click", function () {
      input.value = c.html;
      show(c.html, c.note);
    });
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    show(input.value, "");
  });
  input.value = CASES[0].html;
  show(CASES[0].html, CASES[0].note);
})();
</script>

<p>
  The lesson: <b>the DOM is not your HTML</b>. The source is a recipe the
  parser follows once; the DOM is the result, a live tree that scripts
  change afterwards. "View source" shows the recipe and the Elements
  panel shows the DOM, so compare the two when a selector matches
  nothing. <a href="/notes/dom-events">DOM and events</a> covers working
  with the tree.
</p>

<h3>Why a script stops the parser</h3>
<p>The parser, walking down the page, meets this:</p>
<pre><code>&lt;script src="a.js"&gt;&lt;/script&gt;</code></pre>
<p>
  It has three options: keep parsing and run <code>a.js</code> later,
  run it in parallel, or stop and run it now. Parallel is out, because
  there is one thread. To choose between the other two, ask what
  <code>a.js</code> might do:
</p>
<ul>
  <li>
    It might call <code>document.write("&lt;p&gt;...")</code>, which
    pushes new markup into the parser's input, right after the script
    tag. If the parser had moved on, that markup would land in the wrong
    place.
  </li>
  <li>
    It might read the DOM: <code>document.querySelector("h1")</code>
    finds an <code>h1</code> only if the parser has already built it.
    Pages written since the 1990s rely on a script seeing exactly the
    elements above it.
  </li>
  <li>It might change or remove elements the parser has already built.</li>
</ul>
<p>
  The browser cannot know which of these a script does without running
  it, so the only default safe for every page ever written is: <b>stop,
  download the script, run it, then resume parsing</b>. Such a script is
  <b>parser-blocking</b>, and an inline one blocks too: nothing to
  download, but it runs before the parser takes another step.
</p>
<p>
  The cost: a script in <code>&lt;head&gt;</code> runs before the parser
  has reached <code>&lt;body&gt;</code>, so the user stares at a blank
  page for its whole download. At the end of <code>&lt;body&gt;</code>,
  the content above it can be shown while it loads.
</p>

<h4>The preload scanner: downloads overlap, parsing does not</h4>
<p>
  Browsers soften the cost with a second, lightweight parser called the
  <b>preload scanner</b>. While the main parser is stopped, it reads
  ahead in the raw HTML only to find URLs (scripts, stylesheets, images,
  fonts) and starts downloading them. It builds no DOM, because a
  <code>document.write</code> could still change everything after the
  script tag. So three scripts in a row download at the same time, but
  their nodes are still built one stop at a time. The HTML standard
  calls this speculative parsing and leaves it optional; every major
  browser does it.
</p>

<h4>CSS does not stop the parser, but it stops scripts</h4>
<p>
  A stylesheet cannot add markup, so the parser does not wait for one.
  But a script <em>can</em> ask about styles, such as
  <code>getComputedStyle(el).color</code> or an element's height, and
  would get a wrong answer if the stylesheets above it had not arrived.
  So a classic script, inline or not, waits for the stylesheets before
  it, and the parser waits with it: a slow stylesheet delays parsing
  through the first script after it.
</p>
<p>
  Stylesheets in <code>&lt;head&gt;</code> also hold back the first
  paint, because drawing the page unstyled and then restyling it would
  make it flash and jump. CSS is <b>render-blocking</b> but not
  <b>parser-blocking</b>; a plain script is the reverse.
</p>

<div class="warn">
  <span class="ttl">&#9888; The classic "it's null!" bug</span>
  A plain script in <code>&lt;head&gt;</code> runs
  <code>document.querySelector("#app")</code> and gets
  <code>null</code>. The selector is fine; the parser has not reached
  <code>#app</code> yet, so it does not exist. Fix it with
  <code>defer</code> or <code>type="module"</code> (next section), or by
  moving the tag to the end of <code>&lt;body&gt;</code>. Waiting for
  <code>DOMContentLoaded</code> also works, but is only needed when you
  cannot change how the script is loaded.
</div>

<h3>Four ways to load a script</h3>
<p>
  The parser stops because a script <em>might</em> need its position in
  the page. The loading attributes are promises that it does not, and
  they differ in what else you promise:
</p>
<ul>
  <li>
    <b><code>defer</code></b>: "I don't need my position, but I need the
    whole DOM, and the deferred scripts before me." The browser downloads
    it in parallel and runs it after parsing ends, in document order,
    before <code>DOMContentLoaded</code>.
  </li>
  <li>
    <b><code>async</code></b>: "I need nothing: not my position, not the
    DOM, not any other script." The browser downloads it in parallel and
    runs it the moment it arrives, wherever the parser happens to be.
  </li>
  <li>
    <b><code>type="module"</code></b>: modules are deferred automatically,
    and <code>defer</code> on them changes nothing. Add
    <code>async</code> to a module and it runs as soon as it and
    everything it imports have arrived.
  </li>
  <li>
    <b>Added by JavaScript</b>: a script you create with
    <code>document.createElement("script")</code> and insert never blocks
    the parser, and is async by default. Set <code>script.async =
    false</code> before inserting several of them and they still run in
    the order you inserted them.
  </li>
</ul>
<p>
  <code>defer</code> and <code>async</code> only mean something on a
  script with a <code>src</code>. On an inline classic script there is no
  download to overlap, so both are ignored and the script blocks like any
  other.
</p>

<table>
  <tr>
    <th></th>
    <th>plain</th>
    <th><code>defer</code></th>
    <th><code>async</code></th>
    <th><code>type="module"</code></th>
  </tr>
  <tr>
    <th>Stops the parser</th>
    <td class="tone-bad">yes, until downloaded and run</td>
    <td class="tone-yes">no</td>
    <td class="tone-warn">only while it runs</td>
    <td class="tone-yes">no</td>
  </tr>
  <tr>
    <th>Runs</th>
    <td>at once, after earlier stylesheets</td>
    <td>after parsing, before <code>DOMContentLoaded</code></td>
    <td>the moment it arrives</td>
    <td>like <code>defer</code></td>
  </tr>
  <tr>
    <th>Keeps document order</th>
    <td class="tone-yes">yes</td>
    <td class="tone-yes">yes</td>
    <td class="tone-bad">no: first to arrive runs first</td>
    <td class="tone-yes">yes, together with <code>defer</code></td>
  </tr>
  <tr>
    <th>Sees the whole DOM</th>
    <td>only what is above it</td>
    <td class="tone-yes">yes</td>
    <td class="tone-bad">no guarantee</td>
    <td class="tone-yes">yes</td>
  </tr>
  <tr>
    <th><code>DOMContentLoaded</code> waits for it</th>
    <td>yes</td>
    <td>yes</td>
    <td>no</td>
    <td>yes</td>
  </tr>
  <tr>
    <th>Use it for</th>
    <td>a tiny inline script that must run before the first paint</td>
    <td>classic app code</td>
    <td>independent scripts: analytics, ads</td>
    <td>app code: the modern default</td>
  </tr>
</table>
<p class="sub">
  The one good use of a blocking script is a few inline lines that must
  run before anything is drawn, such as setting a dark-theme class so the
  page never flashes the wrong colours. Step through a page with all
  three kinds of classic script:
</p>

<div class="demo">
  <div class="demo__bar">Page load: plain, defer and async</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="pl-code"></div>
        <div class="loop-bar"><i id="pl-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="pl-prev" type="button">&larr; Back</button>
          <button class="btn" id="pl-next" type="button">Next step &rarr;</button>
          <button class="btn" id="pl-play" type="button">Play</button>
          <button class="btn btn--ghost" id="pl-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">HTML parser</div>
          <div id="pl-p-parser"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Downloading in the background</div>
          <div id="pl-p-net"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Running on the main thread</div>
          <div id="pl-p-run"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">What the user sees</div>
          <div id="pl-p-seen"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="pl-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "pl";
  var CODE = [
    "<head>",
    "  <script src='a.js'></" + "script>",
    "  <script src='b.js' defer></" + "script>",
    "  <script src='c.js' async></" + "script>",
    "</head>",
    "<body>",
    "  <h1>Hello</h1> ... 400 more lines ...",
    "</body>"
  ];
  var STEPS = [
    {"line":1,"panels":{"parser":["reading <head>"],"net":[],"run":[],"seen":["blank page"]},"note":"Parsing starts with the first bytes. Nothing is on screen yet, and document.readyState is 'loading'."},
    {"line":2,"panels":{"parser":["STOPPED at a.js"],"net":["a.js","b.js","c.js"],"run":[],"seen":["blank page"]},"note":"A plain script stops the parser until it has downloaded and run. The preload scanner reads ahead anyway and starts b.js and c.js downloading too. It builds no DOM."},
    {"line":2,"panels":{"parser":["STOPPED at a.js"],"net":["b.js","c.js"],"run":["a.js running"],"seen":["blank page"]},"note":"a.js has arrived and runs. It can see only the elements above its own tag: there is no body yet."},
    {"line":3,"panels":{"parser":["reading <head>"],"net":["b.js","c.js"],"run":[],"seen":["blank page"]},"note":"a.js is done, so parsing resumes. defer: b.js keeps downloading and is put on the list to run after parsing."},
    {"line":4,"panels":{"parser":["reading <head>"],"net":["b.js","c.js"],"run":[],"seen":["blank page"]},"note":"async: c.js will run the moment its download finishes, whatever the parser is doing then. The parser does not stop for either tag."},
    {"line":7,"panels":{"parser":["building <body>"],"net":["b.js","c.js"],"run":[],"seen":["Hello + text appearing"]},"note":"The parser is building the body, and the browser can paint what exists so far."},
    {"line":7,"panels":{"parser":["PAUSED: c.js arrived"],"net":["b.js"],"run":["c.js running"],"seen":["Hello + text"]},"note":"c.js lands in the middle of the body and runs at once, pausing the parser. It could just as well have landed earlier or after parsing: async gives no promise about what exists when it runs."},
    {"line":8,"panels":{"parser":["done"],"net":[],"run":[],"seen":["whole page"]},"note":"The document is parsed. document.readyState becomes 'interactive'. b.js finished downloading a while ago and has been waiting."},
    {"line":null,"panels":{"parser":["done"],"net":[],"run":["b.js running"],"seen":["whole page"]},"note":"Only now does the deferred script run. Several deferred scripts run in the order they were written, however their downloads finished."},
    {"line":null,"panels":{"parser":["done"],"net":[],"run":["DOMContentLoaded"],"seen":["whole page, interactive"]},"note":"DOMContentLoaded fires after the deferred scripts. It does not wait for async scripts or images; the load event, later, waits for those."}
  ];
  var codeEl = document.getElementById(ID + "-code");
  if (!codeEl) return;
  if (codeEl.dataset.demoInit) return;
  codeEl.dataset.demoInit = "1";

  var barEl = document.getElementById(ID + "-bar");
  var noteEl = document.getElementById(ID + "-note");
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
      em.textContent = "idle";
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
    }, 1600);
  });
  render();
})();
</script>

<p>
  The rule people miss: an <code>async</code> script waits for nothing.
  While the parser is stopped at a plain script, the event loop keeps
  turning, and an <code>async</code> script that lands then runs at once.
  Below is a miniature browser built from timers: each "download" is a
  <code>setTimeout</code>, and the parser <code>await</code>s a plain
  script, as in the last chapter's yielding examples.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const start = Date.now();
const wait = (ms) =&gt; new Promise((done) =&gt; setTimeout(done, ms));
const arrived = (s) =&gt; wait(Math.max(0, s.ms - (Date.now() - start)));

const page = [
  { name: "polyfill.js", mode: "plain", ms: 60 },
  { name: "app.js", mode: "defer", ms: 10 },
  { name: "ads.js", mode: "async", ms: 30 },
];

<span class="c">// Every download starts now; an async script runs the moment it lands</span>
for (const s of page) {
  if (s.mode === "async") setTimeout(() =&gt; console.log(s.name), s.ms);
}
<span class="c">// The parser walks the page in order and stops at each plain script</span>
for (const s of page) {
  if (s.mode === "plain") { await arrived(s); console.log(s.name); }
}
console.log("(parsing done)");
<span class="c">// Deferred scripts: in document order, each once it has arrived</span>
for (const s of page) {
  if (s.mode === "defer") { await arrived(s); console.log(s.name); }
}
console.log("DOMContentLoaded");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>polyfill.js, app.js, ads.js, (parsing done), DOMContentLoaded</code></li>
    <li data-choice="b"><code>polyfill.js, ads.js, (parsing done), app.js, DOMContentLoaded</code></li>
    <li data-choice="c"><code>ads.js, polyfill.js, (parsing done), app.js, DOMContentLoaded</code></li>
    <li data-choice="d"><code>app.js, ads.js, polyfill.js, (parsing done), DOMContentLoaded</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The parser stops at <code>polyfill.js</code> until 60 ms. At 30 ms
      <code>ads.js</code> arrives, and nothing makes an async script wait,
      so it runs first even though it is written last.
      <code>app.js</code> arrived at 10 ms but is deferred, so it waits
      for parsing to end, then runs before
      <code>DOMContentLoaded</code>. Download speed decides only the
      async script's turn.
    </p>
  </div>
</div>

<h4>Dry run: one page, from first byte to DOMContentLoaded</h4>
<p>
  A real page adds a stylesheet, and with it the rule that a classic
  script waits for the CSS above it. Trace this head by hand:
</p>
<pre><code>&lt;head&gt;
  &lt;link rel="stylesheet" href="site.css"&gt;  <span class="c">&lt;!-- arrives at 40 ms --&gt;</span>
  &lt;script src="config.js"&gt;&lt;/script&gt;         <span class="c">&lt;!-- arrives at 30 ms --&gt;</span>
  &lt;script src="app.js" defer&gt;&lt;/script&gt;      <span class="c">&lt;!-- arrives at 20 ms --&gt;</span>
  &lt;script src="ads.js" async&gt;&lt;/script&gt;      <span class="c">&lt;!-- arrives at 60 ms --&gt;</span>
&lt;/head&gt;
&lt;body&gt; ... an article that takes 40 ms to parse ... &lt;/body&gt;</code></pre>
<p>
  Assume the preload scanner starts all four downloads at 0 ms, each
  script takes 10 ms to run, and parsing the head takes no time worth
  counting.
</p>
<table>
  <tr><th>Time (ms)</th><th>Network</th><th>Main thread</th><th>Screen, readyState</th></tr>
  <tr><td>0</td><td>all four requested</td><td>parser passes the <code>&lt;link&gt;</code>, stops at <code>config.js</code></td><td>blank; <code>"loading"</code></td></tr>
  <tr><td>20</td><td><code>app.js</code> arrives</td><td>still stopped; <code>app.js</code> is deferred anyway</td><td>blank</td></tr>
  <tr><td>30</td><td><code>config.js</code> arrives</td><td>still stopped: <code>site.css</code> is above it and not here yet</td><td>blank</td></tr>
  <tr><td>40</td><td><code>site.css</code> arrives</td><td><code>config.js</code> runs, 40 to 50</td><td>blank: no body parsed yet</td></tr>
  <tr><td>50</td><td></td><td>parser resumes and starts the body</td><td>content starts to paint</td></tr>
  <tr><td>60</td><td><code>ads.js</code> arrives</td><td>parser pauses; <code>ads.js</code> runs, 60 to 70</td><td>the first part of the article</td></tr>
  <tr><td>70</td><td></td><td>parser resumes; 30 ms of body left</td><td>more article</td></tr>
  <tr><td>100</td><td></td><td>parsing done; <code>app.js</code> runs, 100 to 110</td><td>whole article; <code>"interactive"</code></td></tr>
  <tr><td>110</td><td></td><td><code>DOMContentLoaded</code> fires</td><td>whole article, handlers attached</td></tr>
</table>

<figure>
  <svg viewBox="0 0 720 290" class="dg" role="img" aria-label="Timeline of the dry run. Network: site.css 0 to 40 ms, config.js 0 to 30, app.js 0 to 20, ads.js 0 to 60. Main thread: parser stopped 0 to 40, config.js runs 40 to 50, parsing 50 to 60, ads.js 60 to 70, parsing 70 to 100, app.js 100 to 110, then DOMContentLoaded at 110 ms.">
    <text class="lbl" x="10" y="64">Network</text>
    <text class="lbl" x="10" y="164">Main thread</text>
    <g class="rough">
      <rect class="box" x="110" y="24" width="200" height="18" rx="4" />
      <rect class="box" x="110" y="48" width="150" height="18" rx="4" />
      <rect class="box" x="110" y="72" width="100" height="18" rx="4" />
      <rect class="box" x="110" y="96" width="300" height="18" rx="4" />
      <rect class="boxr" x="110" y="140" width="200" height="36" rx="6" />
      <rect class="boxy" x="310" y="140" width="50" height="36" rx="6" />
      <rect class="boxg" x="360" y="140" width="50" height="36" rx="6" />
      <rect class="boxy" x="410" y="140" width="50" height="36" rx="6" />
      <rect class="boxg" x="460" y="140" width="150" height="36" rx="6" />
      <rect class="boxy" x="610" y="140" width="50" height="36" rx="6" />
    </g>
    <text class="sm" x="116" y="38">site.css</text>
    <text class="sm" x="116" y="62">config.js</text>
    <text class="sm" x="116" y="86">app.js</text>
    <text class="sm" x="116" y="110">ads.js</text>
    <text class="sm" x="118" y="163">stopped at config.js</text>
    <text class="sm" x="314" y="163">config</text>
    <text class="sm" x="364" y="163">parse</text>
    <text class="sm" x="418" y="163">ads</text>
    <text class="sm" x="470" y="163">parse the body</text>
    <text class="sm" x="618" y="163">app</text>
    <line class="lnr dash" x1="660" y1="128" x2="660" y2="190" />
    <text class="sm rd" x="660" y="205" text-anchor="middle">DOMContentLoaded</text>
    <line class="ln dash" x1="610" y1="122" x2="610" y2="140" />
    <text class="sm" x="604" y="130" text-anchor="end">interactive</text>
    <text class="sm" x="362" y="205">first paint possible</text>
    <line class="ln" x1="110" y1="225" x2="710" y2="225" />
    <text class="sm" x="110" y="243" text-anchor="middle">0 ms</text>
    <text class="sm" x="210" y="243" text-anchor="middle">20</text>
    <text class="sm" x="310" y="243" text-anchor="middle">40</text>
    <text class="sm" x="410" y="243" text-anchor="middle">60</text>
    <text class="sm" x="510" y="243" text-anchor="middle">80</text>
    <text class="sm" x="610" y="243" text-anchor="middle">100</text>
    <text class="sm" x="710" y="243" text-anchor="middle">120</text>
    <g class="rough">
      <rect class="boxg" x="110" y="262" width="16" height="14" rx="3" />
      <rect class="boxy" x="250" y="262" width="16" height="14" rx="3" />
      <rect class="boxr" x="440" y="262" width="16" height="14" rx="3" />
    </g>
    <text class="sm" x="132" y="274">parsing HTML</text>
    <text class="sm" x="272" y="274">running a script</text>
    <text class="sm" x="462" y="274">parser stopped</text>
  </svg>
  <figcaption>
    The dry run as a timeline. The first script to arrive runs last, and
    the one that arrived at 30 ms waits for the stylesheet.
  </figcaption>
</figure>

<p>
  <code>config.js</code> was ready at 30 ms but ran at 40, held up by a
  stylesheet it never asked for. <code>app.js</code> arrived first and
  ran last: <code>defer</code> trades speed for the whole DOM, in order.
  And <code>ads.js</code> cut into the body, harmless for an ad and a bug
  for a script that expects an element to exist.
</p>
<p>
  Now give <code>config.js</code> a <code>defer</code>. The parser never
  stops, so the body is parsed from 0 to 40 ms and painted when
  <code>site.css</code> arrives at 40; <code>config.js</code> and
  <code>app.js</code> run from 40 to 60, and
  <code>DOMContentLoaded</code> fires at 60 ms instead of 110. Same
  files, same network; only the promise changed. Edit the page below,
  for example making <code>vendor.js</code> plain, and predict the order
  before you run it.
</p>
<div class="try">
  <pre><code>const start = Date.now();
const wait = (ms) =&gt; new Promise((done) =&gt; setTimeout(done, ms));
const arrived = (s) =&gt; wait(Math.max(0, s.ms - (Date.now() - start)));
const run = (name) =&gt; console.log("~" + Math.round((Date.now() - start) / 10) * 10 + " ms  " + name);

const page = [
  { name: "theme.js", mode: "plain", ms: 20 },
  { name: "vendor.js", mode: "defer", ms: 80 },
  { name: "app.js", mode: "defer", ms: 30 },
  { name: "chat.js", mode: "async", ms: 50 },
  { name: "ads.js", mode: "async", ms: 120 },
];

for (const s of page) {
  if (s.mode === "async") setTimeout(() =&gt; run(s.name), s.ms);
}
for (const s of page) {
  if (s.mode === "plain") { await arrived(s); run(s.name); }
}
run("(parsing done)");
for (const s of page) {
  if (s.mode === "defer" || s.mode === "module") { await arrived(s); run(s.name); }
}
run("DOMContentLoaded");
await wait(150);   <span class="c">// stay around for late async scripts</span></code></pre>
</div>
<p class="sub">
  <code>app.js</code> lands at 30 ms but waits for
  <code>vendor.js</code>, written before it; <code>chat.js</code> slips
  in after parsing; <code>ads.js</code> runs after
  <code>DOMContentLoaded</code>. The model leaves out stylesheets and run
  time, which the dry run traced by hand.
</p>

<h3>From DOM to pixels: style, layout, paint, composite</h3>
<p>
  A DOM and a CSSOM do not say where anything goes on screen. Four more
  stages get from there to pixels, for the first frame and again after
  every change.
</p>
<ul>
  <li>
    <b>Style</b> works out which rules match each element and the final
    value of every property. Its cost grows with the number of elements
    and the rules each must be checked against.
  </li>
  <li>
    <b>Layout</b> builds a tree of the boxes that will be drawn, often
    called the render tree, and works out each box's size and position.
    Boxes depend on each other: a paragraph's height depends on its
    width, its width on its parent, and everything below it moves when it
    grows. So a layout pass starts from the root of the document; browsers
    skip the subtrees that nothing marked as changed, but one change can
    still move boxes far from where it happened.
  </li>
  <li>
    <b>Paint</b> records drawing instructions per layer: fill this
    rectangle, draw this text. A list, not pixels yet.
  </li>
  <li>
    <b>Raster and composite</b> turn the lists into pixels and stack the
    layers. A <b>layer</b> is a part of the page painted into its own
    bitmap, so it can be moved or faded later without being painted
    again. In Chromium this stage runs on compositor and raster threads.
  </li>
</ul>
<p>
  The layout tree is not the DOM. <code>display: none</code> elements and
  everything in <code>&lt;head&gt;</code> get no box.
  <code>visibility: hidden</code> keeps its box, because it still takes
  up space; it is just not painted. And a <code>::before</code>
  pseudo-element gets a box although it is not in the DOM at all.
</p>

<h4>Three paths through the pipeline</h4>
<p>
  After the first frame, a change does not restart from scratch. It
  enters the pipeline at the first stage it affects and runs every stage
  after that:
</p>
<table>
  <tr><th>You change</th><th>For example</th><th>Stages that run</th></tr>
  <tr><td>geometry</td><td><code>width</code>, <code>height</code>, <code>top</code>, <code>left</code>, <code>margin</code>, <code>font-size</code>, text content</td><td>style, layout, paint, composite</td></tr>
  <tr><td>looks, not geometry</td><td><code>color</code>, <code>background-color</code>, <code>box-shadow</code></td><td>style, paint, composite</td></tr>
  <tr><td>neither</td><td><code>transform</code>, <code>opacity</code></td><td>style, composite (when the element has its own layer; otherwise paint as well)</td></tr>
</table>
<p>
  This is the reason behind "animate <code>transform</code>, not
  <code>left</code>". <code>left</code> changes geometry, so every frame
  of the animation can lay out the page and repaint.
  <code>transform: translateX()</code> leaves geometry alone: the browser
  draws the layer it already painted at an offset. When the element has
  its own layer, as during a CSS <code>transform</code> or
  <code>opacity</code> animation, that needs no layout and no paint, and
  in Chromium the compositor thread can do it while your JavaScript is
  busy. The trade-off is memory: each layer is a separate bitmap on the
  GPU, so <code>will-change: transform</code> on every card in a long
  list can cost more than it saves.
</p>

<h3>Where your code fits in a frame</h3>
<p>
  <a href="/notes/single-thread">The last chapter</a> built the event
  loop: run one task to completion, then every microtask it queued.
  Rendering joins at one place. After a task and its microtasks, the
  browser checks for a <b>rendering opportunity</b>: is a new frame due?
  At 60 Hz that is about every 16.7 ms, at 120 Hz every 8.3 ms, and a
  browser may drop to 30 a second when it cannot keep up, or pause in a
  hidden tab. If no frame is due, the loop takes the next task. If one
  is, it updates the rendering. Leaving out steps such as firing
  <code>resize</code> and <code>scroll</code> events, which come first,
  the order is:
</p>
<ol>
  <li>run <code>requestAnimationFrame</code> callbacks (with their microtasks after each);</li>
  <li>recalculate style and update layout;</li>
  <li>paint, and hand the result to the compositor.</li>
</ol>

<figure>
  <svg viewBox="0 0 720 250" class="dg" role="img" aria-label="One frame on a 60 Hz screen: a click handler task with its microtasks, a timer task, an idle gap, then the rendering update: requestAnimationFrame callbacks, style, layout and paint, handed to the compositor before the next frame is due.">
    <line class="ln" x1="40" y1="40" x2="40" y2="150" />
    <line class="ln dash" x1="680" y1="40" x2="680" y2="150" />
    <text class="sm" x="40" y="30" text-anchor="middle">frame shown</text>
    <text class="sm" x="690" y="30" text-anchor="end">next frame due (16.7 ms)</text>
    <g class="rough">
      <rect class="boxy" x="56" y="70" width="150" height="44" rx="6" />
      <rect class="box" x="206" y="70" width="44" height="44" rx="6" />
      <rect class="boxy" x="280" y="70" width="90" height="44" rx="6" />
      <rect class="boxg" x="460" y="70" width="44" height="44" rx="6" />
      <rect class="box" x="504" y="70" width="50" height="44" rx="6" />
      <rect class="box" x="554" y="70" width="60" height="44" rx="6" />
      <rect class="box" x="614" y="70" width="56" height="44" rx="6" />
      <rect class="boxg" x="470" y="180" width="230" height="40" rx="6" />
    </g>
    <text class="sm" x="64" y="97">click handler (task)</text>
    <text class="sm" x="210" y="97">micro</text>
    <text class="sm" x="290" y="97">timer (task)</text>
    <text class="sm" x="390" y="97">idle</text>
    <text class="sm" x="468" y="97">rAF</text>
    <text class="sm" x="510" y="97">style</text>
    <text class="sm" x="560" y="97">layout</text>
    <text class="sm" x="621" y="97">paint</text>
    <text class="sm" x="56" y="134">tasks, each followed by its microtasks</text>
    <text class="sm" x="460" y="134">update the rendering</text>
    <path class="ln" d="M642 114 L642 176" marker-end="url(#arrow)" />
    <text class="sm" x="480" y="205">compositor thread: raster, show</text>
    <text class="sm" x="40" y="186">Nothing is painted in the middle of a task.</text>
    <text class="sm" x="40" y="206">The screen only ever sees the state</text>
    <text class="sm" x="40" y="226">at the end of one.</text>
  </svg>
  <figcaption>
    One frame on a 60 Hz screen. Tasks and microtasks first, then, once a
    frame is due, animation callbacks, style, layout and paint.
  </figcaption>
</figure>

<p>
  Two consequences show up in real bugs. The first: <b>nothing inside a
  task is ever shown halfway</b>. Below, an interval stands in for the
  screen: like the real one, it can only draw between tasks.
</p>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let label = "Ready";
const frames = [];
<span class="c">// A stand-in for the screen: every 16 ms it draws label, if it changed</span>
const screen = setInterval(() =&gt; {
  if (frames[frames.length - 1] !== label) frames.push(label);
}, 16);

<span class="c">// The click handler: one task</span>
label = "Saving...";
const end = Date.now() + 100;
while (Date.now() &lt; end) {}      <span class="c">// 100 ms of work</span>
label = "Saved";

await new Promise((done) =&gt; setTimeout(done, 50));
clearInterval(screen);
console.log(frames.join(" then "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Saving... then Saved</code></li>
    <li data-choice="b"><code>Saving...</code></li>
    <li data-choice="c"><code>Ready then Saving... then Saved</code></li>
    <li data-choice="d"><code>Saved</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The interval was due after 16 ms, but its callback is a task, and a
      task cannot start while another is running. By the time the loop
      ends, <code>label</code> is already "Saved", so the first frame
      drawn after the click shows "Saved" and the later ones see no
      change. "Saving..." existed for 100 ms and was never drawn. A real
      browser behaves the same: it renders between tasks, never inside
      one.
    </p>
  </div>
</div>
<p>
  To show "Saving..." first, the task has to end and a frame be drawn
  before the work starts. <code>requestAnimationFrame(() =&gt;
  setTimeout(save, 0))</code> does that: the animation callback runs
  just before the frame is painted, and the timer it schedules is a new
  task, which can only run after that frame. Making the work itself
  shorter is <a href="/notes/single-thread">the last chapter's</a> job.
</p>
<p>
  The second: <b><code>requestAnimationFrame</code> is where visual
  updates belong</b>. Its callback runs once per frame, right before
  style and layout, generally at the screen's refresh rate, and most
  browsers pause it in background tabs. An animation driven by <code>setTimeout(step,
  16)</code> updates every other frame on a 120 Hz screen and drifts
  against the display. Because the rate varies, move an animation by the
  time that has passed (the callback receives a timestamp), not by a
  fixed step per call.
</p>

<h3>Forced layout: when reading is the slow part</h3>
<p>
  Layout is the expensive stage, so browsers are lazy about it. Setting
  <code>box.style.height</code> only marks layout <b>stale</b>; the real
  layout waits for the next frame, so twenty writes in one task cost one
  layout.
</p>
<p>
  Laziness breaks when your code needs an answer now.
  <code>box.offsetHeight</code> must return the height after your
  writes. If layout is stale, the only honest option is to run style and
  layout immediately, in the middle of your function: a <b>forced
  synchronous layout</b>, or forced reflow. One is usually fine. The
  damage comes from a loop that alternates, the natural way to write
  "make every box 10 pixels taller":
</p>
<pre><code><span class="c">// Thrashing: read, write, read, write. Every read after a write forces a layout.</span>
for (const box of boxes) {
  box.style.height = box.offsetHeight + 10 + "px";
}

<span class="c">// Batched: all reads first, then all writes. One layout, in the next frame.</span>
const heights = boxes.map((box) =&gt; box.offsetHeight);
boxes.forEach((box, i) =&gt; {
  box.style.height = heights[i] + 10 + "px";
});</code></pre>
<p>
  The first loop is called <b>layout thrashing</b>. To see why the two
  differ, model the browser with one flag: a write sets it, and a read or
  a frame that finds it set runs a layout and clears it.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let stale = false;
let layouts = 0;

function write() { stale = true; }     <span class="c">// box.style.height = ...</span>
function read() {                       <span class="c">// box.offsetHeight</span>
  if (stale) { layouts++; stale = false; }
}
function frame() {                      <span class="c">// the browser renders</span>
  if (stale) { layouts++; stale = false; }
}

for (let i = 0; i &lt; 4; i++) { read(); write(); }
frame();
console.log("interleaved:", layouts);

layouts = 0;
for (let i = 0; i &lt; 4; i++) read();
for (let i = 0; i &lt; 4; i++) write();
frame();
console.log("batched:", layouts);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>interleaved: 4, batched: 4</code></li>
    <li data-choice="b"><code>interleaved: 4, batched: 1</code></li>
    <li data-choice="c"><code>interleaved: 8, batched: 1</code></li>
    <li data-choice="d"><code>interleaved: 1, batched: 1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Interleaved: the first read finds a fresh layout, but each of the
      next three reads follows a write, so each forces a layout, and the
      last write leaves one for the frame: 3 forced plus 1. Batched: all
      four reads see a fresh layout, the four writes only set the flag,
      and the frame lays out once.
    </p>
  </div>
</div>

<p>
  Four boxes is cheap either way. The cost shows when you count what
  each layout touches: when heights change in a column of boxes, every
  box below moves, so one layout can visit all n boxes. Run this and
  change the sizes:
</p>
<div class="try">
  <pre><code>function cost(n, batched) {
  let stale = false;
  let layouts = 0;
  let boxesVisited = 0;
  const layout = () =&gt; { layouts++; boxesVisited += n; stale = false; };
  const read = () =&gt; { if (stale) layout(); };
  const write = () =&gt; { stale = true; };

  if (batched) {
    for (let i = 0; i &lt; n; i++) read();
    for (let i = 0; i &lt; n; i++) write();
  } else {
    for (let i = 0; i &lt; n; i++) { read(); write(); }
  }
  if (stale) layout();                <span class="c">// the frame's own layout</span>
  return layouts + " layouts, " + boxesVisited + " box visits";
}

for (const n of [10, 100, 1000]) {
  console.log(n + " boxes");
  console.log("  interleaved: " + cost(n, false));
  console.log("  batched:     " + cost(n, true));
}</code></pre>
</div>
<p>
  Interleaved, n boxes cost n layouts of n boxes: n<sup>2</sup> visits, a
  million for 1,000 rows. Batched, one layout of n. Ten times more rows
  makes the thrashing loop about a hundred times slower, which is why it
  is invisible with 20 items and freezes the page with 2,000.
</p>

<h4>Which reads force layout</h4>
<p>
  Anything that reports geometry or computed values can force style and
  layout, if they are stale when you ask:
</p>
<table>
  <tr><th>Can force layout</th><th>Does not need layout</th></tr>
  <tr><td><code>offsetWidth</code>, <code>offsetHeight</code>, <code>offsetTop</code>, <code>offsetLeft</code></td><td><code>el.style.width</code>: the inline value you wrote, not the result</td></tr>
  <tr><td><code>clientWidth</code>, <code>clientHeight</code>, <code>scrollTop</code>, <code>scrollHeight</code></td><td><code>textContent</code>, <code>dataset</code>, attributes</td></tr>
  <tr><td><code>getBoundingClientRect()</code>, <code>getClientRects()</code></td><td><code>classList.contains()</code></td></tr>
  <tr><td><code>getComputedStyle(el)</code> values (style, and layout for properties such as <code>width</code> or <code>top</code>)</td><td>reading a variable you saved earlier</td></tr>
  <tr><td><code>innerText</code> (it depends on what is rendered), <code>el.focus()</code>, <code>scrollIntoView()</code></td><td></td></tr>
</table>
<p>The fixes, in the order to try them:</p>
<ol>
  <li><b>Batch</b>: do all the reads, then all the writes, as above.</li>
  <li>
    <b>Read early in the frame</b>: at the start of a
    <code>requestAnimationFrame</code> callback, before any write, the
    last frame's layout is still valid, unless an event handler has
    written since that frame.
  </li>
  <li>
    <b>Do not measure</b>: CSS (flexbox, grid,
    <code>aspect-ratio</code>) can often do the sizing, and a
    <code>ResizeObserver</code> tells you when a size changes.
  </li>
</ol>

<h3>Knowing when the page is ready</h3>
<p>
  The page reports its progress through <code>document.readyState</code>
  and two events. In order:
</p>
<table>
  <tr><th>Moment</th><th>What has happened</th><th>Use it for</th></tr>
  <tr><td><code>readyState</code> is <code>"loading"</code></td><td>the parser is still running</td><td>nothing yet: the DOM is incomplete</td></tr>
  <tr><td><code>readyState</code> becomes <code>"interactive"</code></td><td>parsing has finished; deferred and module scripts are about to run</td><td>the moment the whole DOM exists</td></tr>
  <tr><td><code>DOMContentLoaded</code></td><td>deferred and module scripts have run; images, iframes and async scripts may still be loading</td><td>wiring up the page, if your script is not already deferred</td></tr>
  <tr><td><code>readyState</code> becomes <code>"complete"</code>, then <code>load</code></td><td>images, stylesheets, iframes and async scripts have all loaded</td><td>work that needs final image sizes</td></tr>
</table>
<p>
  <code>DOMContentLoaded</code> does not wait for stylesheets as such,
  but deferred and module scripts do, and it waits for them. It fires
  <em>once</em>: a listener added afterwards, as in an async or injected
  script, never runs. Check the state first:
</p>
<pre><code>function onReady(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn);
  } else {
    fn();   <span class="c">// the DOM is already complete</span>
  }
}</code></pre>
<p class="sub">
  A deferred or module script needs none of this: by the time it runs,
  the DOM is complete.
</p>

<h4>Leaving the page</h4>
<ul>
  <li>
    <b><code>visibilitychange</code></b>, when
    <code>document.visibilityState</code> becomes
    <code>"hidden"</code>, is the last event that fires reliably,
    including on phones when the user switches apps. Save state and send
    analytics here, with <code>navigator.sendBeacon</code>, which hands a
    small POST request to the browser to finish even if the page closes.
  </li>
  <li>
    <b><code>pagehide</code></b> fires on navigating away, but is not
    reliable on mobile.
  </li>
  <li>
    <b><code>unload</code></b>: avoid it. Chrome is phasing it out and
    may not fire it at all, and Firefox keeps pages with an <code>unload</code> listener
    out of the back/forward cache, which makes the Back button slower.
  </li>
  <li>
    <b><code>beforeunload</code></b> is only for "you have unsaved
    changes". Browsers show their own generic message, and only if the
    user has interacted with the page. Add the listener only while there
    are unsaved changes.
  </li>
</ul>

<h3>Seeing it for yourself</h3>
<p>
  Every stage here is visible in DevTools. "View page source" against
  the Elements panel shows the parser's repairs. The Network waterfall
  shows which downloads started together and which request held up the
  rest. A Performance recording of a reload shows the main thread doing
  the pipeline in order: parse HTML, evaluate script, recalculate style,
  layout, paint. A forced layout shows up there as a layout block inside
  a script's own task, and the Rendering drawer's paint flashing makes a
  <code>left</code> animation and a <code>transform</code> one look very
  different.
</p>

<h3>The traps, collected</h3>
<ul>
  <li>
    <b>A plain script in <code>&lt;head&gt;</code></b>: a blank page for
    its whole download, and <code>null</code> from any query for an
    element below it.
  </li>
  <li>
    <b>Assuming <code>async</code> means "after the page"</b>: it means
    "whenever it arrives", in any order, before the body exists or after
    <code>DOMContentLoaded</code>.
  </li>
  <li>
    <b><code>defer</code> or <code>async</code> on an inline script</b>:
    ignored. Only a module script can be inline and still deferred.
  </li>
  <li>
    <b>A slow stylesheet above a script</b>: the script and the parser
    wait for it.
  </li>
  <li>
    <b>Selectors written against the source</b>: <code>table &gt;
    tr</code> matches nothing, because the parser added a
    <code>tbody</code>.
  </li>
  <li>
    <b>A loading message set and cleared in one task</b>: it is never
    drawn. End the task and let a frame happen first.
  </li>
  <li>
    <b>Reading geometry inside a loop that writes styles</b>: one forced
    layout per pass, n<sup>2</sup> work overall.
  </li>
  <li>
    <b>Animating <code>top</code>, <code>left</code> or
    <code>width</code></b> where <code>transform</code> would do.
  </li>
  <li>
    <b>Saving state in <code>unload</code></b>: it may never fire. Use
    <code>visibilitychange</code>.
  </li>
</ul>

<h3>Interview questions</h3>
<p>
  Browser questions in interviews test whether you hold a model of the
  pipeline or a list of tips. These four come up most, in some wording.
</p>

<h4>1. What is the difference between async and defer?</h4>
<p>
  <b>Model answer.</b> "Both download the script without stopping the
  HTML parser; they differ in when it runs. A deferred script runs after
  the whole document is parsed, in document order, before
  <code>DOMContentLoaded</code>, so it can use the complete DOM and rely
  on the deferred scripts before it. An async script runs the moment it
  has downloaded, in whatever order downloads finish, possibly in the
  middle of parsing, and <code>DOMContentLoaded</code> does not wait for
  it. I use <code>defer</code>, or <code>type="module"</code>, which is
  deferred by default, for app code, and <code>async</code> for
  independent scripts such as analytics."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying that <code>async</code> scripts "run after the page has
  loaded". They run whenever their download finishes: possibly before
  the body exists, possibly while the parser is stopped at another
  script, possibly after <code>DOMContentLoaded</code>. And neither
  attribute does anything on an inline classic script.
</div>
<p>
  <b>Follow-up: what about a script added with
  <code>document.createElement</code>?</b> "A script inserted by
  JavaScript never blocks the parser and is async by default: it runs
  when it arrives, in no particular order. If several must run in order,
  I set <code>script.async = false</code> on each before inserting them.
  They still download in parallel and still do not block parsing, but
  they run in the order I inserted them."
</p>

<h4>2. Walk me through how the browser turns HTML into pixels.</h4>
<p>
  <b>Model answer.</b> "The HTML is parsed as it streams in: a tokenizer
  makes tokens and a tree builder turns them into the DOM, using a stack
  of open elements. CSS is parsed into the CSSOM. A plain script stops
  the parser, because it might write markup or read the DOM, and it also
  waits for the stylesheets above it. Then style computes each element's
  values, layout computes the boxes, and paint records drawing
  instructions, all on the main thread, taking turns with JavaScript.
  Raster and compositing turn that into pixels, in Chromium on other
  threads. After that, a change re-runs the pipeline from the first stage
  it affects."
</p>
<p>
  <b>Follow-up: why is CSS render-blocking but not parser-blocking?</b>
  "A stylesheet cannot add markup, so the parser has no reason to stop
  for it. But painting before it arrives would show unstyled content
  that then jumps, so browsers hold the first paint until the stylesheets
  in the head have loaded. Scripts wait for it too, because a script
  might read computed styles, so a slow stylesheet can stall the parser
  indirectly, through the first script after it."
</p>

<h4>3. What is layout thrashing, and how do you fix it?</h4>
<p>
  <b>Model answer.</b> "Style writes only mark layout stale; normally
  layout runs once, before the next frame. Reading geometry such as
  <code>offsetHeight</code> or <code>getBoundingClientRect()</code> while
  layout is stale forces the browser to lay out right then, inside my
  code. A loop that writes and reads on every pass forces a layout per
  iteration, n layouts that can each touch n boxes, so the cost grows
  quadratically. I fix it by reading everything first and writing
  everything after, by reading at the start of a
  <code>requestAnimationFrame</code> callback, or by letting CSS do the
  sizing."
</p>
<p>
  <b>Follow-up: does reading <code>el.style.width</code> force
  layout?</b> "No. <code>el.style</code> is the element's inline style:
  it returns the value written in the <code>style</code> attribute, or an
  empty string, and needs no layout. <code>offsetWidth</code> and
  <code>getComputedStyle(el).width</code> report the value the browser
  actually uses, which depends on layout, so they can force it. That also
  means <code>el.style.width</code> is the wrong tool for measuring: it
  is empty for any width that came from a stylesheet."
</p>

<h4>4. Why does a DOMContentLoaded handler sometimes never run?</h4>
<p>
  <b>Model answer.</b> "<code>DOMContentLoaded</code> fires once, after
  parsing and after deferred and module scripts have run. A listener
  added later never fires, and an async script or one injected by another
  script can easily run after that moment. The fix is to check
  <code>document.readyState</code>: if it is <code>"loading"</code>, add
  the listener; otherwise the DOM is already there, so run the code now.
  <code>load</code> is different: it waits for images, stylesheets,
  iframes and async scripts too."
</p>
<p>
  <b>Follow-up: where do you save state when the user leaves?</b> "In a
  <code>visibilitychange</code> handler, when the page becomes hidden.
  It is the last event that fires reliably, including on phones when the
  user switches apps, and <code>navigator.sendBeacon</code> can send data
  from there. Not in <code>unload</code>: Chrome is phasing it out and
  may skip it, and in Firefox an <code>unload</code> listener keeps the page
  out of the back/forward cache."
</p>

<p><b>How to recognise a browser-pipeline question in the wild:</b></p>
<ul>
  <li><code>null</code> from <code>querySelector</code>, or "cannot read properties of null", in a script near the top of the page.</li>
  <li>A white page that waits for a third-party script, or a waterfall where everything queues behind one request.</li>
  <li>A loop that mixes <code>offsetHeight</code> or <code>getBoundingClientRect()</code> with style writes, or a "forced reflow" warning.</li>
  <li>A spinner or "loading" text that never appears, or a <code>setTimeout(fn, 0)</code> added "so the DOM updates".</li>
  <li>An animation of <code>left</code>, <code>top</code> or <code>width</code> that stutters on a busy page.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The parser builds the
  DOM as bytes arrive and stops at every plain script, because the script
  might need its place in the page; <code>defer</code>,
  <code>async</code> and modules are promises that it does not. Then
  style, layout and paint take turns with my code on one thread, once per
  frame, so I keep tasks short, batch my reads before my writes, and
  animate what the compositor can move on its own."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain, from what a script might do, why a plain script stops the parser, and what the preload scanner still does meanwhile.</li>
    <li>Compare plain, <code>defer</code>, <code>async</code> and module scripts on parsing, timing, order and <code>DOMContentLoaded</code>.</li>
    <li>Trace a page with a stylesheet and three scripts, including why a classic script waits for the CSS above it.</li>
    <li>Name the stages a <code>width</code>, a <code>color</code> and a <code>transform</code> change each run.</li>
    <li>Explain why "Saving..." set and replaced within one task is never drawn, and how to make it appear.</li>
    <li>Show why an interleaved read-write loop costs n<sup>2</sup> and a batched one costs n.</li>
    <li>Say when <code>DOMContentLoaded</code> and <code>load</code> fire, and where to save state when the user leaves.</li>
  </ul>
</div>`,
};
