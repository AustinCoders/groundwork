import type { Chapter } from "../types";

export const htmlEmbeddedContent: Chapter = {
  id: "html-embedded-content",
  num: "I4",
  title: "Embedded content",
  short: "Embedded content",
  levels: ["intermediate"],
  prerequisites: ["html-links-images-media", "html-attributes", "dom-events", "objects-arrays-basics"],
  practice: [
    "ex-htmlembed-sandbox-report",
    "ex-htmlembed-message-guard",
    "ex-htmlembed-allow-policy",
    "ex-htmlembed-youtube-facade",
  ],
  ready: true,
  subtitle:
    "An <iframe> is a whole page inside yours, behind a wall of origins; sandbox, allow and postMessage decide what crosses it.",
  body: `<h3>Three kinds of embedded content</h3>
<p>
  <a href="/html/html-links-images-media">Links, images &amp; media</a>
  covered <code>img</code>, <code>audio</code> and <code>video</code>:
  each paints one file, and the file cannot act on your page. The rest
  of HTML's embedded content falls into three groups:
</p>
<ul>
  <li><b>Nested documents.</b> An <code>&lt;iframe&gt;</code> holds a
  second complete page: a video player, a map, a payment form. The
  older <code>&lt;object&gt;</code> and <code>&lt;embed&gt;</code>
  belong here too, mostly as history.</li>
  <li><b>Vector graphics.</b> SVG as an image file or as markup in the
  page, which changes what CSS and screen readers can do with it.</li>
  <li><b>Drawing surfaces and formulas.</b> <code>&lt;canvas&gt;</code>
  is a bitmap a script paints; MathML is markup for maths.</li>
</ul>
<p>
  Most of the chapter is about the first group, because a nested
  document raises a question images never do: if the other page runs
  scripts, what may they touch? The answer has three pieces, origins,
  <code>sandbox</code> and <code>postMessage</code>, built in that
  order.
</p>

<h3>The iframe: a page inside a page</h3>
<p>
  An <code>iframe</code> (inline frame) reserves a rectangle in your
  page and loads another document into it:
</p>
<pre><code>&lt;iframe src="https://maps.example/embed?place=kettle-and-co"
        title="Map: Kettle &amp;amp; Co, 14 Station Road"
        width="600" height="400"&gt;&lt;/iframe&gt;</code></pre>
<p>
  The browser fetches the <code>src</code> URL as if it were opened in
  a tab and shows the result in the box. The framed page runs its own
  scripts, keeps its own history and gets its own <code>window</code>
  (the spec calls what holds it a <b>navigable</b>; older texts say
  browsing context). <code>frame.contentWindow</code> is the inner
  page's <code>window</code>, and inside it <code>window.parent</code>
  points back at yours. Three attributes belong on almost every iframe:
</p>
<ul>
  <li><b><code>title</code></b> is the frame's accessible name. A
  screen reader announces "Map: Kettle &amp; Co, frame" and lists
  frames by it; without it users hear just "frame", which is why
  accessibility audits flag untitled frames.</li>
  <li><b><code>width</code> and <code>height</code></b>, in CSS
  pixels. Without them the box is 300 by 150 whatever the inner page
  holds.</li>
  <li><b><code>src</code></b> or <b><code>srcdoc</code></b>: what to
  load.</li>
</ul>

<h4>A frame does not grow to fit its content</h4>
<p>
  An image has a natural size from its file; a frame has none, because
  the inner page could be any length and, across sites, the outer page
  may not measure it. So the box is set entirely from outside, and two
  things catch people:
</p>
<ul>
  <li><code>width: 100%; height: auto</code> does not keep the shape
  of <code>width="560" height="315"</code>: <code>height: auto</code>
  falls back to 150 pixels. Say the shape in CSS:
  <code>width: 100%; height: auto; aspect-ratio: 16 / 9</code>.</li>
  <li>A frame cannot grow to fit its content. The inner page must
  report its height with <code>postMessage</code>, and the outer page
  sets it.</li>
</ul>
<p>
  <code>frameborder</code>, <code>scrolling</code> and
  <code>marginwidth</code>, still found in copied embed codes, are
  obsolete; borders and overflow are CSS.
</p>

<h3>srcdoc: a whole document in one attribute</h3>
<p>
  Instead of a URL, <code>srcdoc</code> holds the HTML of the inner
  page itself:
</p>
<pre><code>&lt;iframe title="Preview" srcdoc="&lt;p&gt;Hello from &amp;quot;inside&amp;quot; the frame&lt;/p&gt;"&gt;&lt;/iframe&gt;</code></pre>
<p>
  No request is made: the value is parsed as a document whose URL is
  <code>about:srcdoc</code>. Four rules follow:
</p>
<ul>
  <li><b>It is escaped like any attribute value:</b> a double quote
  inside is <code>&amp;quot;</code> and an ampersand
  <code>&amp;amp;</code>. Setting <code>frame.srcdoc = html</code> from
  a script needs no escaping.</li>
  <li><b>srcdoc wins</b> when both <code>src</code> and
  <code>srcdoc</code> are present.</li>
  <li><b>Relative URLs resolve against your page.</b>
  <code>about:srcdoc</code> has no folder, so the inner document
  borrows the outer one's base URL, <code>&lt;base&gt;</code>
  included.</li>
  <li><b>It inherits your origin.</b> Unless sandboxed, its scripts can
  reach everything yours can. That is why the next two sections
  exist.</li>
</ul>
<p>
  Code playgrounds, email previews and this site's HTML previews all
  use <code>srcdoc</code> for markup that never lived at a URL.
</p>

<h3>Origins: the wall between frames</h3>
<p>
  The browser decides what one page may do to another by comparing
  <b>origins</b>: the scheme, host and port of a URL. Two URLs share an
  origin only when all three match; path, query and fragment do not
  count, and a default port written out equals one left off.
</p>
<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const page = new URL("https://shop.example/cart");
const others = [
  "https://shop.example:443/help?x=1",
  "http://shop.example/help",
  "https://api.shop.example/",
  "https://shop.example:8443/",
];
console.log(others.map((u) =&gt; new URL(u).origin === page.origin));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>[false,false,false,false]</code></li>
    <li data-choice="b"><code>[true,false,true,false]</code></li>
    <li data-choice="c"><code>[true,false,false,false]</code></li>
    <li data-choice="d"><code>[true,true,false,false]</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Port 443 is the default for <code>https</code>, so the first URL's
      origin is written <code>https://shop.example</code>, the same as
      the page's. The second changes the scheme, the third the host (a
      subdomain is a different host), and the fourth the port. Any one
      change makes a different origin.
    </p>
  </div>
</div>
<p>
  The <b>same-origin policy</b> then rules frames. With one origin,
  each side reaches straight into the other:
  <code>frame.contentDocument</code> is the inner document, and the
  inner page can change <code>parent.document</code>. With different
  origins, a wall goes up:
</p>
<ul>
  <li><code>frame.contentDocument</code> is <code>null</code>.</li>
  <li><code>frame.contentWindow</code> exposes only a short list:
  <code>postMessage()</code>, setting <code>location</code>,
  <code>close()</code>, <code>focus()</code>, <code>blur()</code> and
  frame links such as <code>parent</code> and <code>top</code>. Reading
  anything else, such as <code>contentWindow.document</code>, throws a
  <code>SecurityError</code>.</li>
  <li>Each side keeps its own cookies and storage.</li>
</ul>
<p>
  That wall is what makes embedding safe: the map cannot read the form
  beside it, and your page cannot read the card details inside a
  payment frame.
</p>

<figure>
  <svg viewBox="0 0 700 330" class="dg" role="img" aria-label="A page at https://shop.example holds three frames. A srcdoc frame with no sandbox shares the page's origin, so both sides can read each other's DOM. A frame from https://maps.example has a different origin, and only postMessage crosses the wall. A sandboxed srcdoc frame has an opaque origin, serialised as null, and only postMessage crosses the wall.">
    <g class="rough">
      <rect class="box" x="10" y="10" width="680" height="310" rx="10" />
      <rect class="boxg" x="30" y="150" width="190" height="150" rx="8" />
      <rect class="boxy" x="255" y="150" width="190" height="150" rx="8" />
      <rect class="boxr" x="480" y="150" width="190" height="150" rx="8" />
    </g>
    <text class="lbl" x="30" y="40">Your page: https://shop.example</text>
    <text class="sm" x="30" y="62">frame.contentDocument, frame.contentWindow, addEventListener("message")</text>
    <text class="lbl" x="125" y="176" text-anchor="middle">srcdoc, no sandbox</text>
    <text class="sm" x="125" y="198" text-anchor="middle">origin: https://shop.example</text>
    <text class="sm gr" x="125" y="240" text-anchor="middle">same origin:</text>
    <text class="sm gr" x="125" y="258" text-anchor="middle">full DOM access both ways</text>
    <text class="lbl" x="350" y="176" text-anchor="middle">src from another site</text>
    <text class="sm" x="350" y="198" text-anchor="middle">origin: https://maps.example</text>
    <text class="sm" x="350" y="240" text-anchor="middle">contentDocument is null</text>
    <text class="sm" x="350" y="258" text-anchor="middle">only postMessage crosses</text>
    <text class="lbl" x="575" y="176" text-anchor="middle">srcdoc + sandbox</text>
    <text class="sm" x="575" y="198" text-anchor="middle">origin: opaque ("null")</text>
    <text class="sm rd" x="575" y="240" text-anchor="middle">not even its own page's origin:</text>
    <text class="sm rd" x="575" y="258" text-anchor="middle">only postMessage crosses</text>
    <line class="lng" x1="110" y1="80" x2="110" y2="146" marker-end="url(#arrow)" />
    <line class="lng" x1="140" y1="146" x2="140" y2="80" marker-end="url(#arrow)" />
    <line class="ln dash" x1="350" y1="80" x2="350" y2="146" marker-end="url(#arrow)" />
    <line class="ln dash" x1="575" y1="80" x2="575" y2="146" marker-end="url(#arrow)" />
    <text class="sm" x="360" y="118">postMessage</text>
    <text class="sm" x="585" y="118">postMessage</text>
    <text class="sm gr" x="150" y="118">DOM, storage, cookies</text>
  </svg>
  <figcaption>The origin of each frame decides what crosses its border. A sandbox without allow-same-origin puts even your own markup on the far side of the wall.</figcaption>
</figure>

<h3>sandbox: start with nothing, add back what you need</h3>
<p>
  The wall protects you from other sites, not from content on
  <em>your</em> origin that you did not write: a user's profile HTML, a
  newsletter preview, a learner's code. In a plain <code>srcdoc</code>
  frame its scripts run as your site, with your cookies. The
  <code>sandbox</code> attribute takes powers away; with no value, it
  removes them all. The framed document:
</p>
<ul>
  <li>runs no scripts at all;</li>
  <li>cannot submit forms;</li>
  <li>gets an <b>opaque origin</b>, equal to no other origin, not even
  yours (next section);</li>
  <li>cannot open popups, or navigate the top page (so it cannot send
  your user to a fake login screen);</li>
  <li>cannot show <code>alert()</code>, <code>confirm()</code>,
  <code>prompt()</code> or the print dialog;</li>
  <li>cannot start downloads or lock the pointer or orientation.</li>
</ul>
<p>
  Each <b>token</b> in the value gives one power back. The value is a
  space-separated list, case does not matter, and unknown tokens are
  ignored:
</p>
<table>
  <tr><th>Token</th><th>What it gives back</th></tr>
  <tr><td><code>allow-scripts</code></td><td>Running scripts (still with an opaque origin)</td></tr>
  <tr><td><code>allow-forms</code></td><td>Submitting forms</td></tr>
  <tr><td><code>allow-same-origin</code></td><td>The document's real origin, with its cookies and storage</td></tr>
  <tr><td><code>allow-popups</code></td><td>New windows and <code>target="_blank"</code> links; the popups stay sandboxed</td></tr>
  <tr><td><code>allow-popups-to-escape-sandbox</code></td><td>Popups open as normal, unsandboxed pages</td></tr>
  <tr><td><code>allow-modals</code></td><td><code>alert</code>, <code>confirm</code>, <code>prompt</code>, <code>print</code></td></tr>
  <tr><td><code>allow-top-navigation-by-user-activation</code></td><td>Navigating the top page, only during a click or key press</td></tr>
  <tr><td><code>allow-top-navigation</code></td><td>Navigating the top page at any time (rarely wise)</td></tr>
  <tr><td><code>allow-downloads</code></td><td>Starting downloads</td></tr>
</table>
<p>
  A few more (<code>allow-pointer-lock</code>,
  <code>allow-orientation-lock</code>, <code>allow-presentation</code>,
  <code>allow-top-navigation-to-custom-protocols</code>) each undo one
  narrow restriction. The attribute is read when the frame loads a
  document, so a change applies from the next load.
</p>

<h4>Why the sandboxed frame's origin is "null"</h4>
<p>
  Without <code>allow-same-origin</code>, the document gets a fresh
  <b>opaque origin</b>: no scheme, host or port, equal to nothing
  else. As a string (<code>origin</code>, <code>event.origin</code>) it
  reads <code>"null"</code>. Why not keep the real origin? Because the
  origin is the key to everything the same-origin policy guards: with
  your origin and scripts, the frame could read
  <code>parent.document</code>, cookies and storage. An origin that
  matches nothing puts it beyond the wall, as if from a site nobody
  owns. So:
</p>
<ul>
  <li>the parent's <code>frame.contentDocument</code> is
  <code>null</code>, and the frame cannot touch <code>parent.document</code>;</li>
  <li><code>localStorage</code>, <code>indexedDB</code> and
  <code>document.cookie</code> throw a <code>SecurityError</code>,
  because there is no origin to store anything under;</li>
  <li>its <code>fetch</code> to your server is cross-origin, sent with
  <code>Origin: null</code>.</li>
</ul>
<p>
  The same holds for a frame from another site: under a bare
  <code>sandbox</code>, a player loses its own cookies and storage,
  which is why many third-party embeds break.
</p>

<h4>The one pair never to combine on your own content</h4>
<p>
  <code>sandbox="allow-scripts allow-same-origin"</code> on content from
  your own origin is no sandbox: the script has your origin, so it can
  reach its own <code>&lt;iframe&gt;</code> in
  <code>parent.document</code>, remove <code>sandbox</code> and reload
  itself free. Browsers warn about this pair in the console. On content
  from <em>another</em> origin the pair is fine and common: the
  same-origin policy still separates you, and the sandbox still blocks
  popups, top navigation and modals.
</p>

<h4>Sandboxes nest</h4>
<p>
  A frame inside a sandboxed document inherits all its restrictions,
  and its own tokens can only add more. This matters here: each HTML
  preview on this site is a <code>srcdoc</code> frame with
  <code>sandbox="allow-scripts allow-forms"</code> and nothing else,
  and every iframe a demo creates inherits that.
</p>

<h4>Dry run: what the preview frame can do</h4>
<p>
  Trace seven things a preview's code might try: find the restriction
  that decides each, then the result (each row checked in a browser).
</p>
<table>
  <tr><th>Step</th><th>The code tries</th><th>What decides it</th><th>Result in the preview</th></tr>
  <tr><td>1</td><td><code>console.log(origin)</code></td><td>No <code>allow-same-origin</code>: opaque origin</td><td>Logs <code>null</code></td></tr>
  <tr><td>2</td><td><code>localStorage.getItem("x")</code></td><td>Opaque origin: nothing to store under</td><td>Throws <code>SecurityError</code></td></tr>
  <tr><td>3</td><td><code>alert("hi")</code></td><td>No <code>allow-modals</code></td><td>Ignored (DevTools notes it); the next line runs</td></tr>
  <tr><td>4</td><td><code>window.open("/x")</code></td><td>No <code>allow-popups</code></td><td>Returns <code>null</code>, no window</td></tr>
  <tr><td>5</td><td><code>top.location.href = "/x"</code></td><td>No top-navigation token</td><td>Throws <code>SecurityError</code></td></tr>
  <tr><td>6</td><td>Submitting a form</td><td><code>allow-forms</code> is present</td><td>Allowed; the site's own script cancels it and logs a note</td></tr>
  <tr><td>7</td><td>A nested frame with <code>sandbox="allow-scripts allow-modals allow-same-origin"</code> calls <code>alert()</code> and logs its origin</td><td>The container's restrictions are inherited</td><td>Alert ignored, origin <code>"null"</code></td></tr>
</table>
<p>
  Row 7 surprises people: the nested frame asked for modals and its
  real origin and got neither. So in a preview, log with
  <code>console.log</code>, not <code>alert</code>, and expect nested
  frames to be opaque.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict what this logs when it runs in the site's preview</p>
  <pre><code>&lt;iframe id="kid" title="Child" srcdoc="&lt;p&gt;Hello&lt;/p&gt;"&gt;&lt;/iframe&gt;
&lt;script&gt;
  const kid = document.getElementById("kid");
  kid.addEventListener("load", () =&gt; {
    const doc = kid.contentDocument;
    console.log(doc ? "readable: " + doc.body.textContent : "walled off");
  });
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>readable: Hello</code></li>
    <li data-choice="b"><code>walled off</code></li>
    <li data-choice="c">A <code>SecurityError</code> thrown when <code>contentDocument</code> is read</li>
  </ul>
  <div class="predict__why">
    <p>
      On an ordinary page it would be <code>readable: Hello</code>: an
      unsandboxed <code>srcdoc</code> frame shares its parent's origin.
      But the preview is sandboxed without
      <code>allow-same-origin</code>, the child inherits that, and gets
      its own fresh opaque origin, different from the preview's.
      Across origins <code>contentDocument</code> returns
      <code>null</code> rather than throwing.
    </p>
  </div>
</div>

<h3>allow: which browser features a frame may use</h3>
<p>
  <code>allow</code> answers a different question from
  <code>sandbox</code>: which powerful browser <b>features</b> (camera,
  microphone, geolocation, fullscreen, autoplay, payment) the frame may
  ask for. It is the frame's side of the <b>Permissions Policy</b>.
</p>
<pre><code>&lt;iframe src="https://meet.example/room/42"
        title="Video call"
        allow="camera; microphone; fullscreen; display-capture 'src'"&gt;&lt;/iframe&gt;</code></pre>
<p>
  Features are separated by semicolons, each optionally followed by an
  <b>allowlist</b>: <code>*</code>, <code>'self'</code> (your page's
  origin), <code>'src'</code> (the origin of the frame's
  <code>src</code>), <code>'none'</code>, or origins written out. No
  allowlist means <code>'src'</code>: <code>allow="camera"</code>
  covers the site the frame was pointed at, not a site it later
  navigates to. Three rules decide the outcome:
</p>
<ul>
  <li><b>Defaults keep powerful features at home.</b> Most default to
  <code>'self'</code>: your page and same-origin frames have them, a
  cross-origin frame only if <code>allow</code> names them.</li>
  <li><b>A frame cannot get more than its parent has.</b> A page
  served with <code>Permissions-Policy: camera=()</code> gives no frame
  the camera.</li>
  <li><b>The user still decides.</b> The policy only lets the frame
  ask; the permission prompt still appears.</li>
</ul>
<p>
  The older <code>allowfullscreen</code> attribute means
  <code>allow="fullscreen *"</code>. When pasting a vendor's code, cut
  its <code>allow</code> list to what the embed needs: a video player
  has no use for geolocation.
</p>

<h3>loading and referrerpolicy</h3>
<p>
  <code>loading="lazy"</code> works on iframes as on images: the frame
  loads only when the user scrolls near it, so readers who never get
  there pay nothing. Keep frames visible on arrival eager (the
  default). <a href="/html/html-performance">Performance</a> goes
  deeper.
</p>
<p>
  <code>referrerpolicy</code> sets how much of your URL the frame's
  request sends in <code>Referer</code>. The default,
  <code>strict-origin-when-cross-origin</code>, sends only your origin
  to other sites; <code>no-referrer</code> sends nothing, for pages
  whose URL is private. Some players check the referrer to see who
  embeds them, so test before turning it off.
</p>

<h3>postMessage: talking across the wall</h3>
<p>
  Frames on different origins often need to talk: a widget reports its
  height, a payment frame says "paid". <code>postMessage</code> is the
  cross-origin method built for it: one side sends, the other receives
  an event.
</p>
<pre><code><span class="c">// sending: on the window you want to reach</span>
frame.contentWindow.postMessage({ type: "theme", value: "dark" }, "https://widgets.example");
parent.postMessage({ type: "resize", height: 640 }, "https://shop.example");

<span class="c">// receiving: on your own window</span>
addEventListener("message", (event) =&gt; {
  event.origin;   <span class="c">// the sender's origin, as a string: "https://widgets.example" or "null"</span>
  event.source;   <span class="c">// the sender's window, usable for a reply</span>
  event.data;     <span class="c">// a copy of what was sent</span>
});</code></pre>
<ul>
  <li><b>The data is copied</b> by structured clone, as
  <code>structuredClone()</code> does: objects, arrays, dates and maps
  survive; functions and DOM nodes throw a
  <code>DataCloneError</code>.</li>
  <li><b>The second argument is the target origin.</b> The message is
  delivered only if the receiver's document has that origin at that
  moment; otherwise it is dropped with no exception, at most a DevTools
  warning. <code>"*"</code> means any origin, <code>"/"</code> the
  sender's own.</li>
  <li><b>Delivery is asynchronous</b>, as a later task.</li>
</ul>

<h4>Checking a message: origin, source, shape</h4>
<p>
  Any page holding a reference to your window can post to it: a frame
  you embed, a page that framed you, a popup, an opener. A
  <code>message</code> event means "from somewhere", so a receiver
  checks three things:
</p>
<ol>
  <li><b>Who sent it.</b> <code>event.origin</code> must equal an
  origin on your list, as a whole string:
  <code>origin.endsWith("example.com")</code> also accepts
  <code>https://evilexample.com</code>. Where you can, also check
  <code>event.source === frame.contentWindow</code>.</li>
  <li><b>Its shape.</b> <code>event.data</code> can be anything.
  Confirm an object with a known <code>type</code> and correctly typed
  fields.</li>
  <li><b>Only then act</b>, still treating values as untrusted: no
  message text into <code>innerHTML</code>.</li>
</ol>
<p>
  When sending, name the origin; <code>"*"</code> hands the message to
  whatever document is in that window now. The exception is a frame
  with an opaque origin, which you cannot name: send it nothing secret,
  and identify its replies by <code>event.source</code>, because every
  opaque origin reads <code>"null"</code>.
  <a href="/notes/security">Security</a> in the JavaScript notes traces
  the origin check against hostile messages.
</p>

<h4>A worked example: a widget that talks to its page</h4>
<p>
  A rating widget in a <code>srcdoc</code> frame says
  <code>ready</code>; the page answers with a <code>theme</code>; the
  widget replies <code>ack</code>; a click sends <code>rate</code>. The
  page also posts a fake <code>rate</code> to itself. Two details: the
  child's string writes <code>&lt;\\/script&gt;</code>, because the
  parser ends a script at the first <code>&lt;/script&gt;</code>, even
  inside a string; and in the preview the child's origin is
  <code>"null"</code>, so the page checks <code>event.source</code>.
  With the widget on a real origin, you would check both.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;p id="status"&gt;Waiting for the widget&lt;/p&gt;
&lt;iframe id="widget" title="Rating widget" width="300" height="70"&gt;&lt;/iframe&gt;
&lt;script&gt;
  const frame = document.getElementById("widget");
  const status = document.getElementById("status");

  frame.srcdoc = [
    "&lt;button id='rate' type='button'&gt;Rate 5 stars&lt;/button&gt;",
    "&lt;script&gt;",
    "  addEventListener('message', (event) =&gt; {",
    "    if (event.source !== parent) return;",
    "    if (event.data &amp;&amp; event.data.type === 'theme') {",
    "      document.body.style.background = event.data.value;",
    "      parent.postMessage({ type: 'ack', theme: event.data.value }, '*');",
    "    }",
    "  });",
    "  document.getElementById('rate').onclick = () =&gt;",
    "    parent.postMessage({ type: 'rate', stars: 5 }, '*');",
    "  parent.postMessage({ type: 'ready' }, '*');",
    "&lt;\\/script&gt;",
  ].join("\\n");

  const SHAPES = { ready: {}, ack: { theme: "string" }, rate: { stars: "number" } };

  addEventListener("message", (event) =&gt; {
    if (event.source !== frame.contentWindow) {
      console.log("ignored, not from the widget: " + JSON.stringify(event.data));
      return;
    }
    const data = event.data;
    if (typeof data !== "object" || data === null || !Object.hasOwn(SHAPES, data.type)) {
      console.log("ignored, unknown shape");
      return;
    }
    for (const [field, type] of Object.entries(SHAPES[data.type])) {
      if (typeof data[field] !== type) return console.log("ignored, bad " + field);
    }
    console.log("from the widget (origin " + event.origin + "): " + data.type);
    if (data.type === "ready") frame.contentWindow.postMessage({ type: "theme", value: "lightyellow" }, "*");
    if (data.type === "ack") status.textContent = "Widget ready, theme " + data.theme;
    if (data.type === "rate") status.textContent = "You rated it " + data.stars + " stars";
  });

  postMessage({ type: "rate", stars: 1000 }, "*");
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  It logs the ignored fake first, then <code>ready</code> and
  <code>ack</code> from the widget with origin <code>null</code>.
  Press the button for <code>rate</code>. Then change
  <code>stars: 5</code> to <code>stars: '5'</code> in the child and run
  it again: the shape check turns the string away.
</p>
<p>
  <code>Object.hasOwn</code> matters: a plain
  <code>SHAPES[data.type]</code> would accept <code>"toString"</code>,
  which every object inherits.
</p>

<h3>Embedding third-party content</h3>
<p>
  Most real iframes are someone else's product: a video player, a map,
  a social post, a payment form. The vendor's snippet usually looks
  like this:
</p>
<pre><code>&lt;iframe width="560" height="315"
        src="https://www.youtube-nocookie.com/embed/VIDEO_ID"
        title="How to make poha"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerpolicy="strict-origin-when-cross-origin"
        loading="lazy"&gt;&lt;/iframe&gt;</code></pre>
<p>
  Review a snippet like any code you paste:
</p>
<ul>
  <li><b>A real title.</b> Snippets often say "YouTube video player"
  for every video; name the content.</li>
  <li><b>A trimmed <code>allow</code> list.</b></li>
  <li><b>The privacy option.</b> YouTube describes its
  <code>youtube-nocookie.com</code> host as not storing visitor
  information until the video is played. Privacy law may still require
  consent before any third-party frame loads, one more reason for a
  facade.</li>
  <li><b>A responsive shape</b> with <code>aspect-ratio</code>.</li>
  <li><b>A sandbox, if the vendor allows.</b>
  <code>sandbox="allow-scripts allow-same-origin allow-popups
  allow-popups-to-escape-sandbox"</code> keeps a cross-origin player
  working but stops it navigating your page or opening dialogs. Test
  it.</li>
</ul>

<h4>What an embed costs</h4>
<p>
  The snippet is one line; the frame is a whole web app: HTML, styles,
  fonts, often hundreds of kilobytes of script, tracking requests, all
  on the user's connection and processor whether or not anyone presses
  play. Lighthouse, Chrome's audit tool, flags such third-party cost
  and suggests <b>facades</b>.
</p>

<h4>Facades: load the heavy embed on demand</h4>
<p>
  A facade is a light stand-in that looks like the embed: a thumbnail
  and a play button. Nothing from the vendor loads until it is pressed;
  then a script swaps in the real iframe with autoplay on. Open-source
  ones such as <code>lite-youtube-embed</code> exist, and the pattern
  is small enough to write yourself.
</p>
<figure>
  <svg viewBox="0 0 700 220" class="dg" role="img" aria-label="A timeline. Without a facade, the player iframe loads with the page and its scripts and trackers load before anyone presses play. With a facade, the page loads one thumbnail image and a button; the player iframe loads only after the user presses play.">
    <g class="rough">
      <rect class="boxr" x="150" y="30" width="400" height="44" rx="8" />
      <rect class="boxg" x="150" y="130" width="90" height="44" rx="8" />
      <rect class="box" x="380" y="130" width="300" height="44" rx="8" />
    </g>
    <text class="lbl" x="10" y="57">Plain embed</text>
    <text class="sm" x="350" y="50" text-anchor="middle">player page, scripts, fonts, trackers</text>
    <text class="sm" x="350" y="66" text-anchor="middle">all loaded with your page</text>
    <text class="lbl" x="10" y="157">Facade</text>
    <text class="sm" x="195" y="150" text-anchor="middle">thumbnail</text>
    <text class="sm" x="195" y="166" text-anchor="middle">+ button</text>
    <line class="ln dash" x1="320" y1="120" x2="320" y2="190" />
    <text class="sm" x="320" y="206" text-anchor="middle">user presses play</text>
    <text class="sm" x="530" y="150" text-anchor="middle">player iframe loads now,</text>
    <text class="sm" x="530" y="166" text-anchor="middle">only for people who want it</text>
    <line class="ln" x1="150" y1="100" x2="680" y2="100" marker-end="url(#arrow)" />
    <text class="sm" x="560" y="94">time</text>
  </svg>
  <figcaption>A facade moves the cost of a third-party embed from every visitor to the visitors who use it.</figcaption>
</figure>
<p>
  In a real facade the new frame's <code>src</code> is the embed URL
  with <code>autoplay=1</code>. A real player inside the preview would
  inherit an opaque origin and no storage, so a stand-in
  <code>srcdoc</code> plays the part:
</p>
<div class="try" data-run="html">
  <pre><code>&lt;style&gt;
  .facade, .player { width: 320px; aspect-ratio: 16 / 9; border: 0; }
  .facade { position: relative; padding: 0; color: #fff; font: inherit; cursor: pointer;
            background: linear-gradient(135deg, #3b6ea5, #1f2430); }
  .facade span { position: absolute; left: 0; right: 0; bottom: 0; padding: 8px;
                 background: rgba(0, 0, 0, 0.6); }
&lt;/style&gt;
&lt;button class="facade" type="button" data-title="How to make poha"&gt;
  &lt;span&gt;▶ Play video: How to make poha&lt;/span&gt;
&lt;/button&gt;
&lt;script&gt;
  const facade = document.querySelector(".facade");
  console.log("iframes on the page: " + document.querySelectorAll("iframe").length);

  facade.addEventListener("click", () =&gt; {
    const frame = document.createElement("iframe");
    frame.className = "player";
    frame.title = "Video: " + facade.dataset.title;
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    <span class="c">// Real facade: frame.src = "https://www.youtube-nocookie.com/embed/ID?autoplay=1";</span>
    frame.srcdoc = "&lt;p style='font:16px sans-serif'&gt;Playing: " + facade.dataset.title + "&lt;/p&gt;";
    facade.replaceWith(frame);
    frame.focus();
    console.log("iframes on the page: " + document.querySelectorAll("iframe").length);
  });
&lt;/script&gt;</code></pre>
</div>
<p>
  Three details make it usable, not just fast: a real
  <code>&lt;button&gt;</code>, so keyboards reach it; words that name
  the video, since three "Play" buttons are indistinguishable by ear;
  and focus moved to the new frame, or it is lost with the removed
  button. The costs: the video starts a moment later; some mobile
  browsers will not let the new frame autoplay with sound, so a second
  tap may be needed; and vendor analytics only see people who press
  play.
</p>
<p>
  <b>Maps</b> get the same treatment. Most visitors want the address
  and directions: put the address in text with a link to the map site
  and perhaps a static image, and load the interactive frame behind a
  button. The text address is also the accessible core, since live maps
  are hard to use by keyboard or screen reader.
</p>

<h3>object and embed: the plugin era</h3>
<p>
  Two older elements embed content the browser could not show by
  itself:
</p>
<pre><code>&lt;object data="/menu.pdf" type="application/pdf" width="600" height="800"&gt;
  &lt;p&gt;&lt;a href="/menu.pdf"&gt;Download the menu (PDF, 240 KB)&lt;/a&gt;&lt;/p&gt;
&lt;/object&gt;

&lt;embed src="/menu.pdf" type="application/pdf" width="600" height="800"&gt;</code></pre>
<p>
  They were built for <b>plugins</b> such as Flash and Java applets,
  which browsers have since removed (Flash reached end of life at the
  end of 2020). What is left: <code>&lt;object&gt;</code> shows its
  <b>children as fallback</b> when it cannot display the resource, and
  can show an image, SVG or HTML page; <code>&lt;embed&gt;</code> is a
  void element with no fallback. Neither has <code>sandbox</code>,
  <code>allow</code>, <code>srcdoc</code> or <code>loading</code>, so
  for a nested document an iframe is better in every way.
</p>
<p>
  Their main remaining use is an inline PDF. Desktop browsers have PDF
  viewers; many mobile browsers do not show a PDF inside the page. So
  the dependable pattern is a link that says what the file is and how
  big, with an inline viewer as an extra. Strict Content Security
  Policies add <code>object-src 'none'</code> to switch both elements
  off; see <a href="/html/html-security">Security</a>.
</p>

<h3>SVG: an image file or part of the page</h3>
<p>
  SVG describes a picture as shapes, so it is sharp at any size. The
  two common ways to use it behave very differently:
</p>
<pre><code><span class="c">&lt;!-- 1. As an image file --&gt;</span>
&lt;img src="/icons/cart.svg" alt="Cart" width="24" height="24"&gt;

<span class="c">&lt;!-- 2. Inline: the SVG markup is part of the page's DOM --&gt;</span>
&lt;svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"&gt;
  &lt;path d="M3 4h2l2 11h11l2-8H6" fill="none" stroke="currentColor" stroke-width="2" /&gt;
&lt;/svg&gt;</code></pre>
<p>
  Through <code>&lt;img&gt;</code> (or a CSS background), SVG is a
  sealed picture: a separate document whose scripts do not run, which
  loads no external files, whose links do nothing and which your CSS
  cannot reach. Inline SVG sits in your DOM like any
  <code>div</code>: CSS selects it, scripts change it, and inherited
  properties such as <code>color</code> flow in.
</p>
<table>
  <tr><th></th><th><code>&lt;img src="x.svg"&gt;</code></th><th>Inline <code>&lt;svg&gt;</code></th></tr>
  <tr><td>Page CSS styles the shapes</td><td>No</td><td>Yes, including <code>currentColor</code> and hover states</td></tr>
  <tr><td>Scripts inside it run</td><td>No</td><td>It is part of the page; page scripts can change it</td></tr>
  <tr><td>Cached as its own file</td><td>Yes, and can be lazy-loaded</td><td>No: repeated in every page's HTML</td></tr>
  <tr><td>Accessible name</td><td><code>alt</code></td><td><code>role="img"</code> with <code>&lt;title&gt;</code> or <code>aria-label</code></td></tr>
  <tr><td>Needs <code>xmlns</code></td><td>Yes, in the file</td><td>No: the HTML parser puts it in the SVG namespace</td></tr>
  <tr><td>Best for</td><td>Illustrations, logos, large or shared images</td><td>Icons that follow text colour, charts, animation</td></tr>
</table>
<p>
  The <code>xmlns</code> row surprises people: a <code>.svg</code> file
  is parsed as XML, and without
  <code>xmlns="http://www.w3.org/2000/svg"</code> nothing shows.
</p>
<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the colours of the two circles</p>
  <pre><code>&lt;style&gt;
  .brand { color: rebeccapurple; }
&lt;/style&gt;
&lt;p class="brand"&gt;
  &lt;svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"&gt;
    &lt;circle cx="20" cy="20" r="18" fill="currentColor" /&gt;
  &lt;/svg&gt;
  &lt;img width="40" height="40" alt=""
       src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='18' fill='currentColor'/%3E%3C/svg%3E"&gt;
&lt;/p&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a">Both purple</li>
    <li data-choice="b">The inline one purple, the image black</li>
    <li data-choice="c">Both black</li>
    <li data-choice="d">The inline one purple, the image invisible</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>currentColor</code> is the <code>color</code> where the
      shape sits. The inline circle inherits purple from
      <code>.brand</code>. The image's circle lives in a sealed
      document where nothing sets <code>color</code>, so it is the
      default, black. Icons that follow text colour must be inline.
    </p>
  </div>
</div>

<h4>Reusing inline icons with a sprite</h4>
<p>
  Twenty inline cart icons are twenty copies of the path. A
  <b>sprite</b> defines each icon once as a <code>&lt;symbol&gt;</code>
  and draws it with <code>&lt;use&gt;</code>:
</p>
<pre><code>&lt;svg style="display: none"&gt;
  &lt;symbol id="i-cart" viewBox="0 0 24 24"&gt;
    &lt;path d="M3 4h2l2 11h11l2-8H6" fill="none" stroke="currentColor" stroke-width="2" /&gt;
  &lt;/symbol&gt;
&lt;/svg&gt;

&lt;button type="button"&gt;
  &lt;svg class="icon" width="20" height="20" aria-hidden="true"&gt;&lt;use href="#i-cart" /&gt;&lt;/svg&gt;
  Add to cart
&lt;/button&gt;</code></pre>
<p>
  The drawn copy lives in a shadow tree: page CSS cannot select its
  shapes, but inherited <code>color</code> still flows in. Hide the
  sprite with CSS, not the <code>hidden</code> attribute: on an
  <code>svg</code> element, Chrome at least ignores <code>hidden</code>
  and leaves an empty 300 by 150 box.
</p>

<h4>Making inline SVG accessible</h4>
<p>
  Screen readers treat inline SVG inconsistently unless told what it
  is:
</p>
<ul>
  <li><b>It carries meaning</b> (a rating, a logo alone): give the root
  <code>role="img"</code>, so it is one image rather than a heap of
  shapes, and a name: <code>aria-labelledby</code> pointing at a
  <code>&lt;title&gt;</code> first child, or
  <code>aria-label</code>.</li>
  <li><b>It is decoration, or text beside it says the same:</b>
  <code>aria-hidden="true"</code>. An icon-only button takes its
  <code>aria-label</code> on the button.</li>
</ul>
<pre><code>&lt;svg role="img" aria-labelledby="stars-t" viewBox="0 0 120 24" width="120" height="24"&gt;
  &lt;title id="stars-t"&gt;Rated 4 out of 5&lt;/title&gt;
  <span class="c">&lt;!-- five star shapes --&gt;</span>
&lt;/svg&gt;</code></pre>
<p>
  An inline <code>svg</code> with a <code>viewBox</code> but no
  <code>width</code> stretches to its container's full width, so a tiny
  icon can fill the screen. Set <code>width</code> and
  <code>height</code> on every inline icon. And an uploaded SVG can
  contain <code>&lt;script&gt;</code>: harmless in
  <code>&lt;img&gt;</code>, but opened directly from your origin it
  runs as your site. Serve uploads from a separate domain (see
  <a href="/html/html-security">Security</a>).
</p>

<h3>canvas: a bitmap that scripts paint</h3>
<p>
  A <code>&lt;canvas&gt;</code> is the opposite of SVG: a transparent
  grid of pixels (300 by 150 by default) that a script draws on through
  a context. A drawn shape is only pixels; there is no element to
  style or click (immediate mode, where SVG is retained mode). The
  <code>width</code> and <code>height</code> attributes set the
  <b>bitmap</b>; CSS sets the <b>box</b>. A small bitmap in a big box
  is blurry, so on a high-density screen the bitmap is made
  <code>devicePixelRatio</code> times the box and the drawing scaled
  to match:
</p>
<div class="try" data-run="html">
  <pre><code>&lt;canvas id="chart" role="img"
        aria-label="Orders per day: Monday 12, Tuesday 19, Wednesday 7"&gt;
  Orders per day: Monday 12, Tuesday 19, Wednesday 7.
&lt;/canvas&gt;
&lt;script&gt;
  const canvas = document.getElementById("chart");
  const cssWidth = 300, cssHeight = 150;
  const ratio = window.devicePixelRatio || 1;

  canvas.style.width = cssWidth + "px";           <span class="c">// the box</span>
  canvas.style.height = cssHeight + "px";
  canvas.width = Math.round(cssWidth * ratio);    <span class="c">// the bitmap</span>
  canvas.height = Math.round(cssHeight * ratio);

  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);                        <span class="c">// draw in CSS pixels from now on</span>
  ctx.font = "13px sans-serif";
  [["Mon", 12], ["Tue", 19], ["Wed", 7]].forEach(([day, orders], i) =&gt; {
    const h = orders * 6;
    ctx.fillStyle = "#3b6ea5";
    ctx.fillRect(30 + i * 90, 130 - h, 50, h);
    ctx.fillStyle = "#1f2430";
    ctx.fillText(day + " " + orders, 30 + i * 90, 146);
  });
  console.log("bitmap " + canvas.width + "x" + canvas.height + ", box " + cssWidth + "x" + cssHeight);
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  With a ratio of 2 it logs <code>bitmap 600x300, box 300x150</code>.
  On such a screen, delete the <code>ctx.scale</code> line: the bars
  shrink into the top-left quarter, because coordinates now count
  bitmap pixels.
</p>
<p>
  The text between the tags is <b>fallback content</b>, shown when
  canvas is unsupported or scripts are off. A working canvas needs its
  own name, as above: <code>role="img"</code> and an
  <code>aria-label</code>. For a real data chart, also give the numbers
  in a table nearby.
</p>
<p>
  Canvas has an origin rule too. Drawing a cross-origin image
  <b>taints</b> the canvas: <code>getImageData()</code>,
  <code>toDataURL()</code> and <code>toBlob()</code> then throw a
  <code>SecurityError</code>, so canvas cannot read pixels the page
  was not allowed to fetch. The fix is CORS: the server sends
  <code>Access-Control-Allow-Origin</code> and the image is requested
  with <code>crossorigin="anonymous"</code>.
</p>
<p>
  <b>Canvas or SVG?</b> SVG keeps each shape as an element: sharp,
  styleable, clickable, accessible, but tens of thousands of elements
  get slow. Canvas costs the same however much is drawn, which suits
  games, image editing and huge charts, but hit testing, text
  alternatives and redrawing are your code's job. A dozen bars is
  usually better as SVG.
</p>

<h3>MathML: formulas as markup</h3>
<p>
  MathML is markup for mathematics, written straight into HTML:
  <code>mi</code> an identifier, <code>mn</code> a number,
  <code>mo</code> an operator, <code>mrow</code> a group, plus layout
  elements such as <code>mfrac</code>, <code>msqrt</code> and
  <code>msup</code>:
</p>
<pre><code>&lt;math display="block"&gt;
  &lt;mi&gt;x&lt;/mi&gt;&lt;mo&gt;=&lt;/mo&gt;
  &lt;mfrac&gt;
    &lt;mrow&gt;&lt;mo&gt;&amp;minus;&lt;/mo&gt;&lt;mi&gt;b&lt;/mi&gt;&lt;mo&gt;&amp;pm;&lt;/mo&gt;
      &lt;msqrt&gt;&lt;msup&gt;&lt;mi&gt;b&lt;/mi&gt;&lt;mn&gt;2&lt;/mn&gt;&lt;/msup&gt;&lt;mo&gt;&amp;minus;&lt;/mo&gt;&lt;mn&gt;4&lt;/mn&gt;&lt;mi&gt;a&lt;/mi&gt;&lt;mi&gt;c&lt;/mi&gt;&lt;/msqrt&gt;
    &lt;/mrow&gt;
    &lt;mrow&gt;&lt;mn&gt;2&lt;/mn&gt;&lt;mi&gt;a&lt;/mi&gt;&lt;/mrow&gt;
  &lt;/mfrac&gt;
&lt;/math&gt;</code></pre>
<p>
  Current browser engines render this core set, specified as
  <b>MathML Core</b>. Unlike an image of a formula, it scales with the
  text, can be copied, and gives screen readers the structure. Few
  write it by hand: tools such as MathJax, KaTeX and Temml convert TeX
  notation to MathML.
</p>

<h3>Mistakes collected</h3>
<ul>
  <li>An iframe with no <code>title</code>, or with
  <code>height: auto</code> (150 pixels).</li>
  <li>Untrusted HTML in an unsandboxed <code>srcdoc</code>, or
  <code>allow-scripts allow-same-origin</code> on your own content.</li>
  <li>A <code>message</code> listener with no origin or source check,
  or one using <code>endsWith</code> on the origin.</li>
  <li>Private data sent with target origin <code>"*"</code>, or trust
  in <code>event.origin === "null"</code>.</li>
  <li>Vendor snippets pasted unread: generic titles, every feature in
  <code>allow</code>.</li>
  <li>A facade made from a clickable <code>div</code>.</li>
  <li>An SVG file without <code>xmlns</code>; an inline icon without
  <code>width</code>; a canvas sized only by CSS.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Embedding questions at this level are usually security questions in
  disguise: what crosses the frame border, and who decides.
</p>

<h4>1. Users can write their own HTML for a profile page. How would you show it on your site safely?</h4>
<p>
  <b>Model answer.</b> "In a sandboxed iframe, without
  <code>allow-same-origin</code>. Ideally the HTML is served from a
  separate domain that holds no cookies, so even a mistake does not
  expose the main site; if it has to be inline, a
  <code>srcdoc</code> frame with <code>sandbox</code> gives the
  content an opaque origin, so it cannot read our DOM, cookies or
  storage. I would add <code>allow-scripts</code> only if scripts are a
  feature, and leave out popups, modals and top navigation, so it cannot
  send users to a fake login page. I would still sanitize on the
  server; the sandbox is the second line."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Adding <code>allow-same-origin</code> "so their scripts can use
  localStorage". Together with <code>allow-scripts</code>, on content
  from your own origin, it lets the frame reach
  <code>parent.document</code>, delete its own <code>sandbox</code>
  attribute and reload itself with full access. If they need storage,
  serve the content from its own origin.
</div>
<p>
  <b>Follow-up: how would the profile frame tell the page its
  height?</b> "With <code>parent.postMessage({ type: 'resize', height
  }, targetOrigin)</code>, where the target is our page's origin. The
  page checks <code>event.source === frame.contentWindow</code>, since
  an opaque origin arrives as the string <code>"null"</code>, checks
  that <code>height</code> is a number in a sane range, and sets the
  frame's height. It never uses any other field of the message."
</p>

<h4>2. A widget on another origin is embedded in your page and needs to exchange messages with it. How do you build that?</h4>
<p>
  <b>Model answer.</b> "With <code>postMessage</code> both ways. When
  sending, I name the exact target origin, never <code>"*"</code> for
  anything private, so the message is dropped if the frame has
  navigated elsewhere. When receiving, I compare
  <code>event.origin</code> to an exact allowlist, check
  <code>event.source</code> is the window I expect, and validate the
  data's shape: an object, a known <code>type</code>, the right field
  types. Then I treat the values as input, never as HTML."
</p>
<p>
  <b>Follow-up: why not just check
  <code>event.origin.includes("widgets.example")</code>?</b> "Because
  an attacker can register <code>widgets.example.evil.test</code>, and
  the check passes. Origins are compared as whole strings: scheme, host
  and port. If several origins are valid, I keep them in a list or a
  <code>Set</code> and test membership."
</p>

<h4>3. A YouTube embed is making our landing page slow. What would you do?</h4>
<p>
  <b>Model answer.</b> "First confirm it in the performance trace: an
  embed loads a full player app, often hundreds of kilobytes of script,
  before anyone presses play. Then replace it with a facade: a
  thumbnail and a real <code>button</code> naming the video, swapped for
  the iframe with <code>autoplay=1</code> on press. If it sits below
  the fold and must stay a real frame, <code>loading="lazy"</code>
  helps. I would also use the <code>youtube-nocookie</code> host and a
  trimmed <code>allow</code> list."
</p>
<p>
  <b>Follow-up: what does the facade cost you?</b> "A short delay
  after the press while the player loads, and on some mobile browsers
  a second tap, because autoplay with sound may not be allowed in the
  new frame. Accessibility needs care: the facade must be a focusable
  button with a specific label, and focus should move to the frame
  after the swap. Vendor analytics also only see people who press
  play."
</p>

<h4>4. Inline SVG or an img pointing at an SVG file: how do you choose?</h4>
<p>
  <b>Model answer.</b> "It depends on whether the page needs to reach
  inside. An <code>img</code> is a sealed picture: cached, lazy-loadable,
  no scripts, named by <code>alt</code>, but page CSS cannot colour it.
  Inline SVG is part of the DOM: it can follow
  <code>currentColor</code>, react to hover and be animated, but it is
  repeated in every page's HTML. So illustrations and logos are files,
  and icons that follow the text colour are inline, usually from a
  sprite with <code>use</code>."
</p>
<p>
  <b>Follow-up: how do you make the inline one accessible?</b> "If it
  carries meaning, <code>role="img"</code> on the root plus a name, from
  a <code>title</code> referenced by <code>aria-labelledby</code> or an
  <code>aria-label</code>. If text beside it says the same thing, or it
  is decoration, <code>aria-hidden="true"</code>. An icon-only button
  takes its label on the button itself."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>"Show user-supplied HTML, ads or code": sandbox, opaque origin, and the allow-scripts plus allow-same-origin trap.</li>
  <li>"Two frames, or a page and a popup, need to talk": postMessage with a target origin, and origin, source and shape checks.</li>
  <li>"Third-party scripts or embeds hurt performance": facades and lazy loading.</li>
  <li>"The camera or fullscreen does not work in the embed": the <code>allow</code> attribute and the parent's Permissions Policy.</li>
  <li>"Icons do not change colour" or "the icon is huge": inline versus image SVG, and missing width and height.</li>
  <li>"getImageData throws": a cross-origin image tainted the canvas.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "An iframe is a whole
  page with its own origin. Different origins see each other only
  through <code>postMessage</code>, which I send to a named origin and
  check on arrival by origin, source and shape. <code>sandbox</code>
  starts from no powers and gives an opaque origin; tokens add powers
  back, but never scripts plus same-origin on my own content.
  <code>allow</code> is separate: it decides which browser features the
  frame may ask for."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Write an iframe for a third-party map with a useful title, a responsive 4 by 3 shape and lazy loading.</li>
    <li>Say what an empty <code>sandbox</code> takes away, and which token gives back each power.</li>
    <li>Explain why a sandboxed frame without <code>allow-same-origin</code> logs <code>null</code> for its origin, and what breaks because of it.</li>
    <li>Explain why <code>allow-scripts allow-same-origin</code> is safe on another site's content and unsafe on yours.</li>
    <li>Say what happens to an <code>alert()</code> inside a frame nested in this site's preview, and why.</li>
    <li>Write a <code>message</code> listener that checks origin, source and shape, and say when you must use <code>event.source</code> instead of the origin.</li>
    <li>Build a video facade that works with a keyboard, and list two things it costs.</li>
    <li>Choose between inline SVG, an SVG file and canvas for an icon, a logo and a chart with 50,000 points.</li>
    <li>Make a canvas sharp on a high-density screen, and say why a cross-origin image can stop <code>toDataURL()</code> working.</li>
  </ul>
</div>`,
};
