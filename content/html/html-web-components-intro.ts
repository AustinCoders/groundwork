import type { Chapter } from "../types";

export const htmlWebComponentsIntro: Chapter = {
  id: "html-web-components-intro",
  num: "I5",
  title: "Web components (intro)",
  short: "Web components intro",
  levels: ["intermediate"],
  prerequisites: ["html-attributes", "prototypes-oop", "dom-events"],
  practice: ["ex-htmlwc-valid-name", "ex-htmlwc-lifecycle-log", "ex-htmlwc-assign-slots", "ex-htmlwc-event-reach"],
  ready: true,
  subtitle:
    "Your own HTML tags: a class for the behaviour, a shadow root for private markup and styles, slots for the page's content.",
  body: `<h3>What a web component is</h3>
<p>
  Say you have built a note card: a bordered box with a title, some
  text and a close button. Another team wants it in a page built with a
  different framework, and the marketing site wants it in a CMS page.
  Copying the HTML, CSS and JavaScript across goes wrong in predictable
  ways: your <code>.title</code> class collides with theirs, their
  global <code>p { margin: 2rem }</code> pushes your card apart, and
  your script has to find and wire up every card, including ones that
  arrive later.
</p>
<p>
  Web components are the browser's own answer. The name covers three
  features that are used together, not one API:
</p>
<ul>
  <li><b>Custom elements</b> teach the browser a new tag name and attach a
  JavaScript class to it.</li>
  <li><b>Shadow DOM</b> gives an element a private subtree with its own
  styles. Page CSS cannot reach in, and the component's CSS cannot leak
  out. <b>Slots</b> are holes in that private tree where the page's own
  content is shown.</li>
  <li><b>Templates</b>, the <code>&lt;template&gt;</code> element, hold
  inert markup that is parsed once and cloned for each instance.</li>
</ul>
<p>
  The person using the component writes plain HTML:
</p>
<pre><code>&lt;note-card tone="warn"&gt;
  &lt;span slot="title"&gt;Lunch&lt;/span&gt;
  &lt;p&gt;Back at 2.&lt;/p&gt;
&lt;/note-card&gt;</code></pre>
<p>
  To them it is just another element, and it behaves the same whether
  it came from markup, <code>createElement</code> or a framework,
  because the browser itself runs it. This chapter builds that card
  piece by piece, leaning on classes from
  <a href="/notes/prototypes-oop">Prototypes and OOP</a> and on
  attributes, properties and events from
  <a href="/notes/dom-events">DOM and events</a>.
</p>

<h3>Defining a custom element</h3>
<p>
  A custom element is a class that extends <code>HTMLElement</code>,
  registered under a name:
</p>
<pre><code>class HelloTag extends HTMLElement {
  constructor() {
    super();                <span class="c">// always first: lets the browser build the element</span>
  }
  connectedCallback() {
    this.textContent = "Hello from " + this.localName;
  }
}

customElements.define("hello-tag", HelloTag);</code></pre>
<p>
  <code>customElements</code> is the page's registry, an object of type
  <code>CustomElementRegistry</code>. After <code>define</code> runs,
  three ways of making the element all produce an instance of
  <code>HelloTag</code>: the parser meeting
  <code>&lt;hello-tag&gt;</code> in markup,
  <code>document.createElement("hello-tag")</code>, and
  <code>new HelloTag()</code>. Before <code>define</code>,
  <code>new HelloTag()</code> throws <code>TypeError: Illegal
  constructor</code>, because the browser does not yet know which tag
  the class belongs to.
</p>

<h4>The name rules</h4>
<p>
  A name is accepted when it:
</p>
<ul>
  <li><b>contains a hyphen.</b> The HTML standard promises never to add a
  built-in element whose name has a hyphen, so <code>note-card</code>
  can never clash with a future element.</li>
  <li><b>starts with a lowercase ASCII letter</b>, a to z.</li>
  <li><b>has no uppercase ASCII letters.</b> The HTML parser lowercases
  tag names, so a name with capitals could never match anything written
  in markup.</li>
  <li><b>is not one of eight reserved names</b> that SVG and MathML
  already use: <code>annotation-xml</code>, <code>color-profile</code>,
  <code>font-face</code>, <code>font-face-src</code>,
  <code>font-face-uri</code>, <code>font-face-format</code>,
  <code>font-face-name</code> and <code>missing-glyph</code>.</li>
  <li><b>has no whitespace, <code>/</code>, <code>&gt;</code> or NUL
  character</b>, which would end the tag in markup.</li>
</ul>
<p>
  A name that breaks a rule makes <code>define</code> throw a
  <code>SyntaxError</code>. Current browsers accept far more characters
  (dots, letters such as <code>é</code>, even <code>=</code>) and older
  engines accepted fewer, so stick to lowercase letters, digits and
  hyphens, ideally with a short prefix such as
  <code>acme-button</code> so two libraries do not pick the same name.
</p>

<h4>One name, one class</h4>
<p>
  Each name and each class can be registered once. Defining
  <code>note-card</code> again, or the same class under a second name,
  throws <code>NotSupportedError</code>. You meet this when hot
  reloading re-runs a module, or when two copies of a library end up on
  one page. A guard avoids the crash:
</p>
<pre><code>if (!customElements.get("note-card")) {
  customElements.define("note-card", NoteCard);
}</code></pre>

<h4>What the constructor may do</h4>
<p>
  The constructor runs when the element object is created, and the
  standard asks it to leave the element looking freshly made: call
  <code>super()</code> first, and do not add attributes or children.
  The reason is <code>document.createElement("note-card")</code>, which
  must return an empty element exactly as
  <code>createElement("div")</code> does. If your constructor adds an
  attribute, the browser reports a <code>NotSupportedError</code> and
  hands back a plain <code>HTMLUnknownElement</code> instead of your
  component.
</p>
<p>
  So the constructor attaches the shadow root, sets up private fields
  and adds listeners to <code>this</code>. Reading attributes and
  rendering belong in the lifecycle callbacks. And a custom element is
  <code>display: inline</code> until you say otherwise.
</p>

<h3>Lifecycle callbacks</h3>
<p>
  The browser calls up to four methods you may define:
</p>
<table>
  <tr><th>Callback</th><th>Runs when</th><th>Typical use</th></tr>
  <tr><td><code>connectedCallback()</code></td><td>the element is inserted into a document, every time</td><td>first render, start timers, listen on <code>window</code> or <code>document</code></td></tr>
  <tr><td><code>disconnectedCallback()</code></td><td>the element is removed from a document, every time</td><td>stop timers, remove those global listeners, abort fetches</td></tr>
  <tr><td><code>attributeChangedCallback(name, oldValue, newValue)</code></td><td>an attribute listed in <code>observedAttributes</code> is added, changed or removed</td><td>update the rendering from the new value</td></tr>
  <tr><td><code>adoptedCallback(oldDocument, newDocument)</code></td><td>the element moves to a different document, such as an iframe's</td><td>rarely needed</td></tr>
</table>
<p>
  <code>attributeChangedCallback</code> is opt-in per attribute: the
  class lists names in a static <code>observedAttributes</code> array,
  which the browser reads once, when <code>define</code> runs. An
  attribute missing from it never triggers the callback. Values arrive
  as strings, with <code>null</code> meaning "absent".
</p>
<pre><code>class NoteCard extends HTMLElement {
  static observedAttributes = ["tone"];

  attributeChangedCallback(name, oldValue, newValue) {
    <span class="c">// "tone", null, "warn" the first time; "tone", "warn", null when removed</span>
  }
}</code></pre>
<p>
  Three details shape the callbacks:
</p>
<ul>
  <li><b>Connected is not "created".</b> Moving an element with
  <code>append</code> removes and re-inserts it, so it gets disconnected
  and then connected again. Once-only work goes in the constructor or
  behind a flag.</li>
  <li><b>Setting an attribute to the value it already has still calls
  the callback</b>, with <code>oldValue === newValue</code>. Removing an
  attribute that is not there calls nothing.</li>
  <li><b>The callbacks run before the line that caused them
  returns:</b> after <code>el.setAttribute("tone", "info")</code>, your
  callback has already run.</li>
</ul>
<p>
  The pairing matters. A component that adds a <code>resize</code>
  listener to <code>window</code> on connect and never removes it is
  kept alive by that listener after removal, and its handler keeps
  running. Whatever connected sets up outside the element, disconnected
  takes down.
</p>

<h4>Dry run: the card is already in the page when its class arrives</h4>
<p>
  A common order: the markup is parsed first and the defining script,
  perhaps a module, runs later. The class observes only
  <code>tone</code> and logs from each callback.
</p>
<pre><code>&lt;note-card id="n" tone="warn" data-id="7"&gt;&lt;p&gt;Back at 2.&lt;/p&gt;&lt;/note-card&gt;

&lt;script type="module"&gt;
  customElements.define("note-card", NoteCard);   <span class="c">// step 1</span>
  const n = document.getElementById("n");
  n.setAttribute("tone", "info");                    <span class="c">// step 2</span>
  n.setAttribute("tone", "info");                    <span class="c">// step 3</span>
  n.setAttribute("data-id", "8");                    <span class="c">// step 4</span>
  n.remove();                                        <span class="c">// step 5</span>
  document.body.append(n);                           <span class="c">// step 6</span>
&lt;/script&gt;</code></pre>
<table>
  <tr><th>Step</th><th>What happens</th><th>Callback, with arguments</th><th>What the element looks like then</th></tr>
  <tr><td>before 1</td><td>The parser builds <code>&lt;note-card&gt;</code>; the name is valid but not defined</td><td>none</td><td>a plain <code>HTMLElement</code>, already in the page, with 3 attributes and 1 child</td></tr>
  <tr><td>1a</td><td><code>define</code> upgrades the existing element: the constructor runs on it</td><td><code>constructor()</code></td><td>attributes and children are already there, and <code>isConnected</code> is <code>true</code></td></tr>
  <tr><td>1b</td><td>one call per observed attribute that is present</td><td><code>attributeChangedCallback("tone", null, "warn")</code></td><td><code>data-id</code> is ignored: it is not observed</td></tr>
  <tr><td>1c</td><td>it is in a document</td><td><code>connectedCallback()</code></td><td>now an instance of <code>NoteCard</code></td></tr>
  <tr><td>2</td><td>tone changes</td><td><code>attributeChangedCallback("tone", "warn", "info")</code></td><td>tone is <code>"info"</code></td></tr>
  <tr><td>3</td><td>same value again</td><td><code>attributeChangedCallback("tone", "info", "info")</code></td><td>nothing changed, but the callback still ran</td></tr>
  <tr><td>4</td><td>an unobserved attribute changes</td><td>none</td><td><code>data-id</code> is <code>"8"</code></td></tr>
  <tr><td>5</td><td>removed from the document</td><td><code>disconnectedCallback()</code></td><td><code>isConnected</code> is <code>false</code>; the object lives on</td></tr>
  <tr><td>6</td><td>inserted again</td><td><code>connectedCallback()</code></td><td>connected for the second time</td></tr>
</table>
<p class="sub">
  Six callbacks after the constructor, two of them
  <code>connectedCallback</code>. Step 3 is
  why render code should compare <code>oldValue</code> and
  <code>newValue</code> before doing expensive work, and step 6 is why
  connected must be safe to run twice.
</p>
<p>
  Steps 1a to 1c are an <b>upgrade</b>, the subject of the next
  section. When the class is defined first, the order differs.
</p>

<div class="predict" data-answer="c" data-run="html">
  <p class="predict__ask">The class is defined before the parser reaches the tag. Predict the log</p>
  <pre><code>&lt;script&gt;
  customElements.define("log-card", class extends HTMLElement {
    static observedAttributes = ["tone", "size"];
    constructor() {
      super();
      console.log("constructor: " + this.attributes.length + " attributes");
    }
    attributeChangedCallback(name, oldValue, newValue) {
      console.log(name + ": " + oldValue + " -&gt; " + newValue);
    }
    connectedCallback() {
      console.log("connected");
    }
  });
&lt;/script&gt;
&lt;log-card size="l" data-x="1" tone="info"&gt;&lt;/log-card&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>constructor: 3 attributes, tone: null -&gt; info, size: null -&gt; l, connected</code></li>
    <li data-choice="b"><code>constructor: 0 attributes, connected, size: null -&gt; l, tone: null -&gt; info</code></li>
    <li data-choice="c"><code>constructor: 0 attributes, size: null -&gt; l, tone: null -&gt; info, connected</code></li>
    <li data-choice="d"><code>constructor: 3 attributes, size: null -&gt; l, data-x: null -&gt; 1, tone: null -&gt; info, connected</code></li>
  </ul>
  <div class="predict__why">
    <p>
      With the class already defined, the parser constructs the element
      first and attaches the attributes afterwards, so the constructor
      sees none. Each observed attribute then triggers the callback in
      the order it appears in the markup, not the order of
      <code>observedAttributes</code>; <code>data-x</code> is skipped.
      The element is inserted last. In an upgrade the constructor would
      see all three attributes, so it must not depend on them.
    </p>
  </div>
</div>

<h3>Upgrades: elements that arrive before their class</h3>
<p>
  A tag with a valid custom name that nobody has defined yet is not an
  error: the browser makes it a plain <code>HTMLElement</code> in the
  "undefined" state and waits. (A name without a hyphen becomes an
  <code>HTMLUnknownElement</code> for good.) The <code>:defined</code>
  pseudo-class can hide raw content until the component is ready:
</p>
<pre><code>note-card:not(:defined) { visibility: hidden; }</code></pre>
<p>
  When <code>define</code> runs, the browser walks the document in tree
  order and <b>upgrades</b> each matching element: it swaps the
  object's prototype to your class, runs the constructor on the
  existing object, then the callbacks, as in the dry run. The object
  keeps its identity, so variables that pointed at it still do.
</p>
<p>
  An element in a detached <code>div</code> is not upgraded by
  <code>define</code>; it waits until it is inserted or you call
  <code>customElements.upgrade(el)</code>. Code that needs to wait can
  use <code>customElements.whenDefined("note-card")</code>, a promise
  for the class.
</p>

<h4>The property that hides the setter</h4>
<p>
  Frameworks often set properties on an element as soon as it exists,
  which may be before its class has loaded. An undefined element is a
  plain object, so <code>el.label = "early"</code> creates an own
  property <code>label</code> on it.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the log</p>
  <pre><code>&lt;pro-badge id="b"&gt;&lt;/pro-badge&gt;
&lt;script&gt;
  const b = document.getElementById("b");
  b.label = "early";

  customElements.define("pro-badge", class extends HTMLElement {
    get label() { return this.getAttribute("label") ?? "none"; }
    set label(value) {
      console.log("setter ran");
      this.setAttribute("label", value);
    }
  });

  console.log(b.label + ", attribute " + b.getAttribute("label"));
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>setter ran, early, attribute early</code></li>
    <li data-choice="b"><code>early, attribute null</code></li>
    <li data-choice="c"><code>none, attribute null</code></li>
    <li data-choice="d"><code>setter ran, none, attribute null</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The upgrade changes the prototype, but the own property
      <code>label</code> stays on the object. Property lookup finds own
      properties before anything on the prototype, so the getter and
      setter are hidden: reading gives <code>"early"</code> straight from
      the own property, the setter never ran, and the attribute was never
      written. The component behaves as if it never received the value.
    </p>
  </div>
</div>
<p>
  The fix is to take such values over when the element connects: if
  the object has an own property with the name of one of your accessors,
  read it, delete it, and assign it again, which now goes through your
  setter.
</p>
<pre><code>connectedCallback() {
  if (Object.hasOwn(this, "label")) {
    const value = this.label;
    delete this.label;       <span class="c">// uncovers the class accessor</span>
    this.label = value;      <span class="c">// now runs the setter</span>
  }
}</code></pre>
<p>
  Component libraries do this for every declared property; by hand, do
  it for each public property a framework might set early.
</p>

<h3>Attributes and properties</h3>
<p>
  <a href="/notes/dom-events">DOM and events</a> showed that
  attributes are the strings in the markup and properties are fields on
  the element object, and that built-in elements link many of them: set
  <code>input.id</code> and the <code>id</code> attribute changes too.
  The spec word is <b>reflect</b>. A custom element reflects nothing
  until you write the link yourself, and there are three shapes worth
  knowing.
</p>
<pre><code>class NoteCard extends HTMLElement {
  static observedAttributes = ["tone", "open"];

  <span class="c">// 1. a string that reflects, with a default</span>
  get tone() { return this.getAttribute("tone") ?? "info"; }
  set tone(value) { this.setAttribute("tone", value); }

  <span class="c">// 2. a boolean that reflects: present means true</span>
  get open() { return this.hasAttribute("open"); }
  set open(value) { this.toggleAttribute("open", Boolean(value)); }

  <span class="c">// 3. rich data: a property only, never an attribute</span>
  #items = [];
  get items() { return this.#items; }
  set items(list) { this.#items = list; this.render(); }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;   <span class="c">// step 3 of the dry run</span>
    this.render();
  }
}</code></pre>
<p>
  For the first two shapes the attribute is the single source of truth.
  The setter only writes the attribute, the attribute change calls
  <code>attributeChangedCallback</code>, and that renders. So there is
  one path to the screen whether the value came from markup, from
  <code>setAttribute</code> or from the property, and CSS can style the
  state with selectors such as <code>note-card[open]</code>.
</p>
<p>
  The third shape exists because attributes can only hold strings. An
  array set through an attribute arrives as text, and an object turns
  into <code>"[object Object]"</code>. Rich data, and values that change
  many times a second, stay as properties: each attribute write is a
  DOM change that mutation observers and CSS selectors react to.
</p>
<p>
  Watch for one loop: if <code>attributeChangedCallback</code> rewrites
  the same attribute, say to lowercase <code>"WARN"</code>, that write
  calls the callback again, and a callback that always writes never
  stops.
</p>
<p>
  Frameworks differ in which side they use. Some always set attributes;
  React 19 sets a property when the element has one with that name and
  an attribute otherwise. Design for both: strings through attributes,
  anything through properties.
</p>

<h3>Templates: parse once, clone many times</h3>
<p>
  A component needs the same internal markup for every instance.
  Building it from a string in the constructor works, but then the
  browser parses that string again for every card on the page. The
  <code>&lt;template&gt;</code> element lets it parse once:
</p>
<pre><code>&lt;template id="note-card-template"&gt;
  &lt;style&gt; :host { display: block; } &lt;/style&gt;
  &lt;header&gt;&lt;slot name="title"&gt;Note&lt;/slot&gt;&lt;/header&gt;
  &lt;slot&gt;&lt;/slot&gt;
&lt;/template&gt;</code></pre>
<p>
  The parser does not put a template's children into the page. It
  stores them in <code>template.content</code>, a
  <code>DocumentFragment</code> that belongs to a separate document
  with no window. Content there is <b>inert</b>: it is not rendered,
  its images are not fetched, its scripts do not run, custom elements in
  it are not upgraded, and <code>document.querySelector</code> does not
  find anything inside it.
</p>
<p>
  To use it, clone the fragment and insert the copy:
</p>
<pre><code>const template = document.getElementById("note-card-template");
root.append(template.content.cloneNode(true));   <span class="c">// true: copy the whole subtree</span></code></pre>
<p>
  The copy comes alive the moment it is inserted: images load, custom
  elements inside it upgrade, and a <code>&lt;script&gt;</code> that the
  parser placed in the template runs. The template's own content is
  untouched, ready for the next card. Inserting
  <code>template.content</code> itself, without cloning, would move the
  nodes out and leave the template empty for every card after the
  first.
</p>
<p>
  Components shipped as one JavaScript file often build the template
  once at module level with <code>document.createElement("template")</code>
  and <code>innerHTML</code>: parsed once, cloned per instance.
</p>

<h3>Shadow roots: a private tree</h3>
<p>
  <code>this.attachShadow({ mode: "open" })</code> gives the element a
  <b>shadow root</b>, and the element becomes its <b>shadow host</b>. The
  shadow root is the top of a second tree that belongs to the
  component. Four names keep the pictures straight:
</p>
<ul>
  <li><b>Light DOM</b>: the host's ordinary children, written by whoever
  uses the component.</li>
  <li><b>Shadow tree</b>: the nodes under the shadow root, written by the
  component.</li>
  <li><b>Slot</b>: an element in the shadow tree that marks where light
  DOM children are shown.</li>
  <li><b>Flat tree</b>: what is actually rendered, the shadow tree with
  each slot filled in.</li>
</ul>
<p>
  Once an element has a shadow root, the shadow tree is rendered in its
  place, and its light DOM children appear only where a slot places
  them. A child that no slot takes is not rendered at all.
</p>

<figure>
  <svg viewBox="0 0 700 340" class="dg" role="img" aria-label="Three trees for one note card. The light DOM, written by the page, has note-card with a span marked slot title and a paragraph. The shadow tree, written by the component, has a shadow root with a style, a header holding a slot named title, and a default slot. Arrows show the span going to the title slot and the paragraph going to the default slot. The flat tree, which is rendered, shows note-card containing the header with the span inside the title slot, then the paragraph inside the default slot.">
    <g class="rough">
      <rect class="boxy" x="14" y="40" width="200" height="40" rx="8" />
      <rect class="boxy" x="34" y="110" width="180" height="40" rx="8" />
      <rect class="boxy" x="34" y="170" width="180" height="40" rx="8" />
      <rect class="box" x="250" y="40" width="200" height="40" rx="8" />
      <rect class="box" x="270" y="100" width="180" height="36" rx="8" />
      <rect class="box" x="270" y="150" width="180" height="40" rx="8" />
      <rect class="boxg" x="290" y="200" width="160" height="40" rx="8" />
      <rect class="boxg" x="270" y="260" width="180" height="40" rx="8" />
      <rect class="box" x="486" y="40" width="200" height="40" rx="8" />
      <rect class="box" x="506" y="100" width="180" height="36" rx="8" />
      <rect class="boxg" x="526" y="150" width="160" height="40" rx="8" />
      <rect class="boxy" x="546" y="200" width="140" height="36" rx="8" />
      <rect class="boxg" x="506" y="250" width="180" height="36" rx="8" />
      <rect class="boxy" x="526" y="296" width="160" height="36" rx="8" />
    </g>
    <text class="lbl" x="114" y="24" text-anchor="middle">Light DOM (the page)</text>
    <text class="lbl" x="350" y="24" text-anchor="middle">Shadow tree (the component)</text>
    <text class="lbl" x="586" y="24" text-anchor="middle">Flat tree (what renders)</text>
    <text class="lbl" x="114" y="65" text-anchor="middle">&lt;note-card&gt;</text>
    <text class="sm" x="124" y="135" text-anchor="middle">&lt;span slot="title"&gt;</text>
    <text class="sm" x="124" y="195" text-anchor="middle">&lt;p&gt;Back at 2.</text>
    <text class="lbl" x="350" y="65" text-anchor="middle">#shadow-root</text>
    <text class="sm" x="360" y="123" text-anchor="middle">&lt;style&gt;</text>
    <text class="sm" x="360" y="175" text-anchor="middle">&lt;header&gt;</text>
    <text class="sm" x="370" y="225" text-anchor="middle">&lt;slot name="title"&gt;</text>
    <text class="sm" x="360" y="285" text-anchor="middle">&lt;slot&gt; (default)</text>
    <text class="lbl" x="586" y="65" text-anchor="middle">&lt;note-card&gt;</text>
    <text class="sm" x="596" y="123" text-anchor="middle">&lt;style&gt;, not drawn</text>
    <text class="sm" x="606" y="175" text-anchor="middle">&lt;header&gt;</text>
    <text class="sm" x="616" y="223" text-anchor="middle">&lt;span&gt; Lunch</text>
    <text class="sm" x="596" y="273" text-anchor="middle">&lt;slot&gt;</text>
    <text class="sm" x="606" y="319" text-anchor="middle">&lt;p&gt; Back at 2.</text>
    <line class="ln" x1="24" y1="80" x2="24" y2="190" />
    <line class="ln" x1="24" y1="130" x2="34" y2="130" />
    <line class="ln" x1="24" y1="190" x2="34" y2="190" />
    <line class="ln" x1="260" y1="80" x2="260" y2="280" />
    <line class="ln" x1="260" y1="118" x2="270" y2="118" />
    <line class="ln" x1="260" y1="170" x2="270" y2="170" />
    <line class="ln" x1="260" y1="280" x2="270" y2="280" />
    <line class="ln" x1="280" y1="190" x2="280" y2="220" />
    <line class="ln" x1="280" y1="220" x2="290" y2="220" />
    <line class="lng dash" x1="214" y1="130" x2="288" y2="214" marker-end="url(#arrow)" />
    <line class="lng dash" x1="214" y1="196" x2="268" y2="274" marker-end="url(#arrow)" />
  </svg>
  <figcaption>The page writes the light DOM, the component writes the shadow tree, and slots decide where each light child is drawn. The span and the paragraph never move in the DOM: they are still children of note-card.</figcaption>
</figure>

<p>
  The boundary hides the shadow tree from ordinary DOM code:
  <code>document.querySelector("header")</code> does not find the
  card's header, <code>card.children</code> lists only light children,
  and an <code>id</code> inside only has to be unique within the shadow
  tree, found with <code>shadowRoot.getElementById</code>.
</p>

<h4>Open or closed</h4>
<p>
  With <code>mode: "open"</code>, <code>el.shadowRoot</code> returns the
  root, so the page, tests and developer tools can reach in on purpose.
  With <code>"closed"</code>, it is <code>null</code>, even for the
  component itself, which keeps the root <code>attachShadow</code>
  returned in a private field; <code>composedPath()</code> also hides
  the inner nodes from listeners outside.
</p>
<p>
  Closed is not a security boundary: any script on the page could have
  replaced <code>Element.prototype.attachShadow</code> before your
  component loaded and kept every root. It stops casual reaching in at
  the cost of harder testing, so most component libraries use open.
</p>

<h4>Which elements can have one</h4>
<p>
  A shadow root can be attached to an autonomous custom element and to
  a fixed list of built-in elements: <code>article</code>,
  <code>aside</code>, <code>blockquote</code>, <code>body</code>,
  <code>div</code>, <code>footer</code>, <code>h1</code> to
  <code>h6</code>, <code>header</code>, <code>main</code>,
  <code>nav</code>, <code>p</code>, <code>section</code> and
  <code>span</code>. Others, such as <code>input</code>,
  <code>img</code>, <code>button</code> or <code>a</code>, throw
  <code>NotSupportedError</code>, and so does a second
  <code>attachShadow</code> on the same element.
</p>
<p>
  A shadow root can also be written into HTML, as a
  <code>&lt;template shadowrootmode="open"&gt;</code> inside the host, so
  a server can send a component already rendered. That is declarative
  shadow DOM, covered in
  <a href="/html/html-web-components-depth">Web components in depth</a>.
</p>

<h3>What crosses the boundary in CSS</h3>
<p>
  Selectors stop at the boundary in both directions: a page rule
  <code>p { color: red }</code> does not match a <code>p</code> inside,
  and the component's <code>.title</code> does not match the page's.
  Three things do cross, and they make components themeable:
</p>
<ol>
  <li><b>Inherited properties.</b> Properties such as
  <code>color</code>, <code>font-family</code>,
  <code>line-height</code> and <code>visibility</code> inherit along the
  flat tree, from the host into the shadow tree.</li>
  <li><b>Custom properties.</b> <code>--note-border</code> inherits like
  <code>color</code>, so the component reads
  <code>var(--note-border, #888)</code> and the page sets it on any
  ancestor. This is the designed theming interface: the component
  chooses which values it accepts.</li>
  <li><b>The host itself.</b> The host element lives in the light DOM,
  so page rules apply to it. Inside, the component styles its own host
  with <code>:host</code>, and <code>:host([tone="warn"])</code> matches
  when the host has that attribute. When both set the same property, the
  page's rule wins: <code>:host</code> is a default the user can
  override.</li>
</ol>
<p>
  Slotted children stay in the light DOM, so page rules style them and
  the component's selectors do not; but they inherit from where they
  are drawn, inside the slot. <code>::slotted()</code> and
  <code>::part()</code>, the narrow ways to style across the line, are
  in the depth chapter.
</p>

<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict the three lines the script logs</p>
  <pre><code>&lt;style&gt;
  body { color: green; --accent: purple; }
  p { color: red; }
  .note { font-weight: 700; }
&lt;/style&gt;
&lt;my-card&gt;&lt;span class="note" slot="title"&gt;Title&lt;/span&gt;&lt;/my-card&gt;
&lt;script&gt;
  customElements.define("my-card", class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML =
        "&lt;style&gt;h2 { color: var(--accent, black); } .note { color: orange; }&lt;/style&gt;" +
        "&lt;h2&gt;&lt;slot name='title'&gt;&lt;/slot&gt;&lt;/h2&gt;&lt;p&gt;inside&lt;/p&gt;";
    }
  });
  const root = document.querySelector("my-card").shadowRoot;
  const names = { "rgb(0, 128, 0)": "green", "rgb(128, 0, 128)": "purple", "rgb(255, 0, 0)": "red",
                  "rgb(255, 165, 0)": "orange", "rgb(0, 0, 0)": "black" };
  const show = (el) =&gt; names[getComputedStyle(el).color] + " " + getComputedStyle(el).fontWeight;
  console.log("p: " + show(root.querySelector("p")));
  console.log("h2: " + show(root.querySelector("h2")));
  console.log("span: " + show(document.querySelector(".note")));
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>p: red 400 / h2: black 700 / span: orange 700</code></li>
    <li data-choice="b"><code>p: green 400 / h2: purple 700 / span: orange 400</code></li>
    <li data-choice="c"><code>p: red 400 / h2: purple 700 / span: green 700</code></li>
    <li data-choice="d"><code>p: green 400 / h2: purple 700 / span: purple 700</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The page's <code>p</code> rule cannot see inside, so the inner
      <code>p</code> inherits green from <code>body</code> through the
      host. The <code>h2</code> reads <code>--accent</code>, a custom
      property that inherits across the boundary, so it is purple, and 700
      is the default weight of <code>h2</code>. The span is light DOM: the
      page's <code>.note</code> rule gives it weight 700, the component's
      <code>.note</code> rule does not reach it, and its colour is
      inherited from where it is drawn, inside the purple
      <code>h2</code>. The <code>names</code> table only turns the
      browser's <code>rgb()</code> values into words.
    </p>
  </div>
</div>

<h3>Slots: placing the page's content</h3>
<p>
  A <code>&lt;slot&gt;</code> in the shadow tree is a placeholder. The
  host's light DOM children are <b>assigned</b> to slots by one rule:
</p>
<ul>
  <li>A child with a <code>slot="title"</code> attribute goes to the
  first slot in the shadow tree with <code>name="title"</code>.</li>
  <li>Every other child, including text nodes, goes to the first slot
  with no name, the <b>default slot</b>.</li>
  <li>A child whose <code>slot</code> names a slot that does not exist
  is assigned nowhere and is not rendered.</li>
  <li>Only direct children of the host take part. An element nested
  deeper is drawn with its parent, whatever its own
  <code>slot</code> attribute says.</li>
</ul>
<p>
  Whatever is inside the <code>&lt;slot&gt;</code> element itself is
  <b>fallback content</b>, drawn only when nothing is assigned to the
  slot. <code>&lt;slot name="title"&gt;Note&lt;/slot&gt;</code> shows
  "Note" for a card that has no title. A second slot with a name that is
  already taken gets nothing, so it always shows its fallback.
</p>
<p>
  Whitespace is a trap. If the host contains only a line break, that
  text node is a direct child, so it is assigned to the default slot,
  which then counts as filled: the fallback is not shown. A comment, by
  contrast, is never assigned.
</p>
<p>
  Assignment does not move anything: the span is still
  <code>card.children[0]</code>, found by
  <code>document.querySelector</code> and styled by page CSS.
  <code>slot.assignedNodes()</code> and
  <code>slot.assignedElements()</code> list what a slot shows,
  <code>child.assignedSlot</code> names a child's slot, and a slot fires
  <code>slotchange</code> shortly after its assignment changes.
</p>
<p>
  Here is the whole card: a template, a shadow root, two slots with
  fallbacks, a reflected <code>tone</code> styled through
  <code>:host()</code>, and a close button that announces itself.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;template id="note-card-template"&gt;
  &lt;style&gt;
    :host { display: block; border: 2px solid var(--note-border, #888); border-radius: 8px; padding: 4px 12px; margin: 8px 0; }
    :host([tone="warn"]) { --note-border: #c60; }
    header { display: flex; justify-content: space-between; font-weight: 700; }
  &lt;/style&gt;
  &lt;header&gt;&lt;slot name="title"&gt;Note&lt;/slot&gt;&lt;button type="button"&gt;Close&lt;/button&gt;&lt;/header&gt;
  &lt;slot&gt;Nothing to say.&lt;/slot&gt;
&lt;/template&gt;

&lt;note-card tone="warn"&gt;&lt;span slot="title"&gt;Lunch&lt;/span&gt;&lt;p&gt;Back at 2.&lt;/p&gt;&lt;/note-card&gt;
&lt;note-card&gt;&lt;/note-card&gt;

&lt;script&gt;
  class NoteCard extends HTMLElement {
    static observedAttributes = ["tone"];
    constructor() {
      super();
      const root = this.attachShadow({ mode: "open" });
      root.append(document.getElementById("note-card-template").content.cloneNode(true));
      root.querySelector("button").addEventListener("click", () =&gt; {
        this.dispatchEvent(new CustomEvent("note-close", { bubbles: true, detail: { tone: this.tone } }));
      });
    }
    get tone() { return this.getAttribute("tone") ?? "info"; }
    set tone(value) { this.setAttribute("tone", value); }
    attributeChangedCallback(name, oldValue, newValue) {
      console.log(name + ": " + oldValue + " -&gt; " + newValue);
    }
    connectedCallback() {
      console.log("connected, tone " + this.tone);
    }
  }
  customElements.define("note-card", NoteCard);

  document.addEventListener("note-close", (event) =&gt; {
    console.log("close asked by " + event.target.localName + ", tone " + event.detail.tone);
    event.target.remove();
  });
  document.querySelectorAll("note-card")[1].tone = "warn";
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  The first card was upgraded with its attribute already set; the second
  got its tone through the property, which wrote the attribute, which
  re-styled the border. Press Close on either. Then try adding
  <code>&lt;b slot="footer"&gt;x&lt;/b&gt;</code> to a card: there is no
  footer slot, so it is never drawn.
</p>

<h3>Events across the shadow boundary</h3>
<p>
  An event from inside a shadow tree raises two questions: how far does
  it travel, and what do listeners outside see as its target?
</p>
<p>
  The second has a fixed answer, <b>retargeting</b>. A listener inside
  sees the real target, say the inner button. A listener outside sees
  <code>event.target</code> as the host, because the button is the
  component's private business. <code>event.composedPath()</code> lists
  every node the event passes, minus those in closed roots when called
  from outside.
</p>
<p>
  How far it travels depends on two flags. <code>bubbles</code> you know
  from <a href="/notes/dom-events">DOM and events</a>;
  <code>composed</code> says whether the event may cross a shadow
  boundary at all. Events the browser fires for user input, such as
  <code>click</code>, <code>input</code>, <code>keydown</code> and
  <code>focus</code>, are composed. <code>change</code>,
  <code>submit</code> and <code>slotchange</code> are not; they stay in
  the shadow tree, so a component wrapping a native
  <code>&lt;select&gt;</code> must re-announce changes itself.
</p>
<p>
  Events you create default to <code>bubbles: false</code> and
  <code>composed: false</code>. Dispatched from a node inside the shadow
  tree, the four combinations go this far:
</p>
<table>
  <tr><th>Flags</th><th>Listeners that run</th></tr>
  <tr><td>neither</td><td>the inner node only</td></tr>
  <tr><td><code>bubbles</code> only</td><td>the inner node, its shadow-tree ancestors and the shadow root; then it stops</td></tr>
  <tr><td><code>composed</code> only</td><td>the inner node, and the host, which counts as a target because of retargeting</td></tr>
  <tr><td>both</td><td>the whole path: inside, the host, and every ancestor up to <code>document</code> and <code>window</code></td></tr>
</table>

<figure>
  <svg viewBox="0 0 700 300" class="dg" role="img" aria-label="An event path from a button inside a shadow tree up to the document. Inside the shadow boundary are the button, a header and the shadow root; listeners there see target button. Outside are note-card, a section, body and document; listeners there see target note-card. A bubbling but not composed event stops at the shadow root. A bubbling and composed event continues to the document.">
    <g class="rough">
      <rect class="boxg" x="40" y="230" width="140" height="40" rx="8" />
      <rect class="boxg" x="40" y="170" width="140" height="40" rx="8" />
      <rect class="boxg" x="40" y="110" width="140" height="40" rx="8" />
      <rect class="boxy" x="290" y="230" width="150" height="40" rx="8" />
      <rect class="boxy" x="290" y="170" width="150" height="40" rx="8" />
      <rect class="boxy" x="290" y="110" width="150" height="40" rx="8" />
      <rect class="boxy" x="290" y="50" width="150" height="40" rx="8" />
    </g>
    <rect class="dash ln" x="24" y="96" width="176" height="190" rx="10" fill="none" />
    <text class="sm" x="30" y="88">shadow tree</text>
    <text class="lbl" x="110" y="255" text-anchor="middle">&lt;button&gt;</text>
    <text class="lbl" x="110" y="195" text-anchor="middle">&lt;header&gt;</text>
    <text class="lbl" x="110" y="135" text-anchor="middle">#shadow-root</text>
    <text class="lbl" x="365" y="255" text-anchor="middle">&lt;note-card&gt;</text>
    <text class="lbl" x="365" y="195" text-anchor="middle">&lt;section&gt;</text>
    <text class="lbl" x="365" y="135" text-anchor="middle">&lt;body&gt;</text>
    <text class="lbl" x="365" y="75" text-anchor="middle">document</text>
    <line class="ln" x1="110" y1="230" x2="110" y2="214" marker-end="url(#arrow)" />
    <line class="ln" x1="110" y1="170" x2="110" y2="154" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="130" x2="286" y2="246" marker-end="url(#arrow)" />
    <line class="ln" x1="365" y1="230" x2="365" y2="214" marker-end="url(#arrow)" />
    <line class="ln" x1="365" y1="170" x2="365" y2="154" marker-end="url(#arrow)" />
    <line class="ln" x1="365" y1="110" x2="365" y2="94" marker-end="url(#arrow)" />
    <text class="sm gr" x="110" y="292" text-anchor="middle">target seen: button</text>
    <text class="sm" x="460" y="255">target seen: note-card</text>
    <text class="sm rd" x="460" y="135">bubbles only: never</text>
    <text class="sm rd" x="460" y="152">gets past #shadow-root</text>
    <text class="sm gr" x="460" y="75">bubbles + composed</text>
    <text class="sm gr" x="460" y="92">reaches document</text>
    <text class="sm" x="236" y="170" text-anchor="middle">crosses only</text>
    <text class="sm" x="236" y="186" text-anchor="middle">if composed</text>
  </svg>
  <figcaption>The same event seen from two sides of the boundary. Outside listeners get the host as the target; only a composed event gets outside at all.</figcaption>
</figure>

<p>
  For a component's own public events there is a simpler pattern:
  dispatch on the host, <code>this.dispatchEvent(...)</code>, as the
  card does. The host is in the light DOM, so <code>bubbles: true</code>
  reaches <code>document</code>, the target is the component itself,
  and the event does not escape further than you meant if your
  component sits inside another one's shadow tree. Keep
  <code>composed: true</code> for events that must cross every
  boundary.
</p>

<div class="predict" data-answer="a" data-run="html">
  <p class="predict__ask">Predict the log</p>
  <pre><code>&lt;div id="outer"&gt;&lt;x-btn&gt;&lt;/x-btn&gt;&lt;/div&gt;
&lt;script&gt;
  customElements.define("x-btn", class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML = "&lt;button&gt;Go&lt;/button&gt;";
    }
  });
  const host = document.querySelector("x-btn");
  const inner = host.shadowRoot.querySelector("button");
  const name = (node) =&gt; node.localName;
  for (const node of [inner, host, document.getElementById("outer")]) {
    node.addEventListener("ping", (e) =&gt; console.log("at " + name(node) + ", target " + name(e.target)));
  }
  inner.dispatchEvent(new CustomEvent("ping", { bubbles: true }));
  inner.dispatchEvent(new CustomEvent("ping", { bubbles: true, composed: true }));
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>at button, target button / at button, target button / at x-btn, target x-btn / at div, target x-btn</code></li>
    <li data-choice="b"><code>at button, target button / at x-btn, target button / at button, target button / at x-btn, target button / at div, target button</code></li>
    <li data-choice="c"><code>at button, target button / at x-btn, target x-btn / at div, target x-btn / at button, target button / at x-btn, target x-btn / at div, target x-btn</code></li>
    <li data-choice="d"><code>at button, target button / at button, target button / at x-btn, target button / at div, target button</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The first event bubbles but is not composed, so it climbs to the
      shadow root and stops: only the button's listener runs. The second
      crosses the boundary. Inside, the target is the button; at the
      host and beyond, the target is retargeted to <code>x-btn</code>,
      so outside code never learns that a button exists.
    </p>
  </div>
</div>

<h3>Autonomous and customized built-in elements</h3>
<p>
  Everything so far has been an <b>autonomous</b> custom element: a new
  tag extending <code>HTMLElement</code>. It starts with nothing: a
  <code>&lt;fancy-button&gt;</code> has no role for screen readers, no
  Tab stop, no Enter or Space handling and no form submission. You can
  add these back as
  <a href="/html/html-accessibility-fundamentals">Accessibility fundamentals</a>
  shows for a clickable <code>div</code>, but it is usually easier to
  put a real <code>&lt;button&gt;</code> inside the shadow root.
</p>
<p>
  The standard has a second kind, the <b>customized built-in</b>, which
  extends an existing element instead of replacing it:
</p>
<pre><code>class CountButton extends HTMLButtonElement {
  count = 0;
  connectedCallback() {
    this.addEventListener("click", () =&gt; {
      this.count++;
      this.textContent = "Clicked " + this.count + " times";
    });
  }
}
customElements.define("count-button", CountButton, { extends: "button" });

<span class="c">// used through the is attribute on the real tag:</span>
<span class="c">// &lt;button is="count-button"&gt;Clicked 0 times&lt;/button&gt;</span>
<span class="c">// or document.createElement("button", { is: "count-button" })</span></code></pre>
<p>
  It keeps everything a button already has: its role, focus, keyboard
  handling and form submission. The class and the
  <code>extends</code> option must agree. A class that extends
  <code>HTMLButtonElement</code> but is defined without
  <code>{ extends: "button" }</code> fails with <code>TypeError: Illegal
  constructor</code> the first time the browser tries to build one.
</p>
<p>
  The catch is support. Chromium-based browsers and Firefox support
  customized built-ins. Safari does not: the WebKit team has said for
  years that it does not plan to implement them. In Safari,
  <code>&lt;button is="count-button"&gt;</code> stays an ordinary
  button, which is at least a safe fallback, and a polyfill can fill
  the gap. Many teams avoid them for that reason and build autonomous
  elements around native ones.
</p>

<h3>Web components or a framework?</h3>
<p>
  They overlap less than the question suggests. A framework such as
  React, Vue or Svelte renders your application: state in, DOM out,
  re-rendered on change. A web component gives you an element that
  every framework understands because it is just DOM. Frameworks can
  render custom elements, so the real choice is where to draw the line.
</p>
<table>
  <tr><th>Situation</th><th>Leans towards</th><th>Why</th></tr>
  <tr><td>A design system used by teams on different frameworks</td><td>web components</td><td>one implementation works in all of them, and in plain HTML</td></tr>
  <tr><td>A widget embedded in other people's pages (chat bubble, payment button)</td><td>web components</td><td>shadow DOM keeps the page's CSS and its own apart</td></tr>
  <tr><td>Leaf elements that must last for years</td><td>web components</td><td>the platform APIs change slowly; framework versions change often</td></tr>
  <tr><td>An application with lots of shared state and lists that re-render</td><td>a framework</td><td>custom elements give no templating, state or list updates</td></tr>
  <tr><td>Pages rendered on the server for speed and search</td><td>a framework, or both with care</td><td>shadow content needs declarative shadow DOM to arrive in the HTML</td></tr>
  <tr><td>Forms and labelled controls</td><td>either, with work</td><td>custom inputs need the form-associated API; id references cannot cross the boundary</td></tr>
</table>
<p>
  On the last row: <code>&lt;label for="email"&gt;</code> and
  <code>aria-labelledby</code> find their target by <code>id</code>, and
  ids are scoped to their tree, so a label outside the component cannot
  point at an input inside it. The depth chapter covers
  <code>ElementInternals</code> and form-associated elements, which close
  most of this gap.
</p>
<p>
  Two more costs: the registry is global per page, so two versions of
  one component library collide (scoped registries are still arriving);
  and hand-written components grow boilerplate, which is why libraries
  such as Lit exist. What they produce is still a standard custom
  element.
</p>

<h3>Interview questions</h3>
<p>
  Web components come up in interviews for design-system and platform
  roles, and anywhere as "what does the browser give you without a
  framework".
</p>

<h4>1. What are web components, and what does shadow DOM solve?</h4>
<p>
  <b>Model answer.</b> "Three browser features used together. Custom
  elements map a hyphenated tag name to a class extending
  <code>HTMLElement</code>, with lifecycle callbacks. Shadow DOM gives an
  element a private tree whose styles and ids are scoped to it, with
  slots that show the page's children. Templates hold inert markup that
  is cloned per instance. Shadow DOM solves collisions: page rules cannot
  restyle the internals and the component's rules cannot leak out; only
  inherited properties, custom properties and styles on the host cross."
</p>
<p>
  <b>Follow-up: is closed mode a security feature?</b> "No. It makes
  <code>el.shadowRoot</code> <code>null</code> and hides inner nodes
  from <code>composedPath()</code>, but any script on the page can patch
  <code>attachShadow</code> before the component loads and keep the
  roots. It discourages reaching in and makes tests harder, so I use
  open unless I have a reason."
</p>

<h4>2. Walk me through a custom element's lifecycle.</h4>
<p>
  <b>Model answer.</b> "The constructor runs when the object is created
  or upgraded: <code>super()</code>, shadow root, fields, but no
  attributes or children. <code>attributeChangedCallback</code> runs for
  attributes listed in <code>observedAttributes</code>, including once
  for each present at creation. <code>connectedCallback</code> and
  <code>disconnectedCallback</code> run on every insertion and removal,
  so setup and cleanup come in pairs. <code>adoptedCallback</code> runs
  on a move to another document."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  "connectedCallback runs once, like componentDidMount." It runs on
  every insertion, and <code>append</code> on an element already in the
  page is a remove plus an insert. Unguarded setup there runs again
  whenever someone moves the element, for instance when a list is
  re-sorted.
</div>
<p>
  <b>Follow-up: what is an upgrade, and what can go wrong?</b> "An
  element already in the page is upgraded when its name is defined: same
  object, new prototype, then the constructor and callbacks. A property
  set on it before that is an own property that hides my accessor, so
  in <code>connectedCallback</code> I delete it and assign the value
  again through the setter."
</p>

<h4>3. A component dispatches an event and the page never hears it. Why?</h4>
<p>
  <b>Model answer.</b> "Custom events default to <code>bubbles:
  false</code> and <code>composed: false</code>. Dispatched from inside
  the shadow tree, an event needs both to reach <code>document</code>;
  with only <code>bubbles</code> it stops at the shadow root. The
  cleaner fix is to dispatch on the host with <code>bubbles: true</code>,
  so the target is the component itself."
</p>
<p>
  <b>Follow-up: what does a document listener see as the target of a
  click inside the component?</b> "The host. Events are retargeted as
  they leave a shadow tree so internals stay private.
  <code>composedPath()</code> shows the full path for an open root;
  for a closed one the inner nodes are left out for outside
  listeners."
</p>

<h4>4. When would you pick web components over React, and how do you pass them data?</h4>
<p>
  <b>Model answer.</b> "For elements that must work across frameworks
  or in pages I do not control: a design system, an embeddable widget.
  For the application, with shared state and big lists, a framework does
  far more, and it can still render my elements. Simple values go in as
  attributes reflected to properties; arrays and objects go in as
  properties, because attributes are strings."
</p>
<p>
  <b>Follow-up: what are the weak spots?</b> "Server rendering needs
  declarative shadow DOM. Labels and ARIA references by id cannot cross
  the boundary, and a custom input needs the form-associated API to join
  a form. The registry is global, so two versions of a library collide.
  And <code>is=</code> customized built-ins do not work in Safari."
</p>

<p><b>How to recognise a web components question in the wild:</b></p>
<ul>
  <li>A hyphenated tag in markup, or <code>customElements.define</code> and <code>attachShadow</code> in code.</li>
  <li>Page CSS that "does not apply" inside a widget, or theming done only through <code>--custom</code> properties.</li>
  <li><code>event.target</code> is a component when you expected the button inside it.</li>
  <li>"NotSupportedError: the name has already been used" after a hot reload.</li>
  <li>Content that flashes unstyled before a script loads, fixed with <code>:not(:defined)</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A custom element is a
  class the parser knows by a hyphenated name; the browser calls its
  constructor, attribute, connected and disconnected callbacks. Shadow
  DOM gives it a private tree that page CSS cannot select into; only
  inherited and custom properties cross. Slots show the page's children
  without moving them. Events from inside are retargeted to the host,
  and mine come from the host with <code>bubbles: true</code>."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Define an element, state the name rules and say why the hyphen is required.</li>
    <li>Say what the constructor must not do, and why <code>createElement</code> is the reason.</li>
    <li>Give the callback order for an upgraded element and for one parsed after its class was defined.</li>
    <li>Explain why <code>connectedCallback</code> must be safe to run twice, and fix a property set before the upgrade.</li>
    <li>Write a reflected string, a reflected boolean and a property-only value, and say when each fits.</li>
    <li>Name the three things that cross a shadow boundary in CSS, and contrast open and closed roots.</li>
    <li>Predict which slot each child goes to, when fallback shows, and why whitespace can hide it.</li>
    <li>Say which listeners an event reaches for each mix of <code>bubbles</code> and <code>composed</code>, and why <code>is=</code> elements are risky.</li>
  </ul>
</div>`,
};
