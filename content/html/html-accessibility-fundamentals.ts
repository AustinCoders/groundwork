import type { Chapter } from "../types";

export const htmlAccessibilityFundamentals: Chapter = {
  id: "html-accessibility-fundamentals",
  num: "I3",
  title: "Accessibility fundamentals",
  short: "Accessibility fundamentals",
  levels: ["intermediate"],
  prerequisites: [
    "html-semantic-elements",
    "html-links-images-media",
    "html-forms-basics",
    "html-attributes",
    "html-landmarks",
    "dom-events",
    "strings-numbers-math",
  ],
  practice: [
    "ex-htmla11y-contrast-ratio",
    "ex-htmla11y-contrast-verdict",
    "ex-htmla11y-tab-order",
    "ex-htmla11y-accessible-name",
  ],
  ready: true,
  subtitle:
    "The browser turns your HTML into a tree of roles, names and states. Assistive technology reads that tree, not your pixels.",
  body: `<h3>Who relies on accessibility</h3>
<p>
  Accessibility means people can perceive, understand and operate a page
  whatever body, senses or equipment they bring. It is easy to picture
  one user, a blind person with a screen reader. The real group is much
  larger, and each part uses the page through a different channel:
</p>
<table>
  <tr><th>Who</th><th>What they use</th><th>What they need from your HTML</th></tr>
  <tr><td>Blind and low-vision screen reader users</td><td>Software that speaks the page or drives a braille display: NVDA or JAWS on Windows, VoiceOver on Apple devices, TalkBack on Android</td><td>Roles and names on everything, headings to jump between, text alternatives</td></tr>
  <tr><td>Keyboard users</td><td>A keyboard, or a switch or mouth stick that sends key presses</td><td>Every control reachable with <kbd>Tab</kbd>, visible focus, a sensible order</td></tr>
  <tr><td>Magnification users</td><td>Browser zoom at 200% to 400%, or a screen magnifier</td><td>Text that reflows, enough contrast, focus that stays in view</td></tr>
  <tr><td>Voice control users</td><td>Voice Control, Voice Access or Dragon: they say "click Search"</td><td>Controls whose name matches the visible words</td></tr>
  <tr><td>People with cognitive and learning disabilities</td><td>Usually the same screen as everyone</td><td>Plain words, consistent navigation, clear labels and errors, no surprise time limits</td></tr>
  <tr><td>Deaf and hard-of-hearing people</td><td>Captions and transcripts</td><td>Captions on video, as in <a href="/html/html-links-images-media">Links, images &amp; media</a></td></tr>
</table>
<p>
  Then there are <b>situational</b> users: the same needs for an
  afternoon. A phone in sunlight needs contrast; a broken trackpad makes
  you a keyboard user; a baby on one arm means one hand. Age brings
  permanent versions of all of these. The World Health Organization
  estimates that about one person in six lives with a significant
  disability, so this is not an edge case.
</p>
<p>
  Notice what most of those channels share. A screen reader, a voice
  control program and a switch device do not look at your pixels. They
  ask the browser what is on the page, and the browser answers from a
  structure it builds out of your HTML. Getting that structure right is
  most of the job.
</p>

<h3>The accessibility tree</h3>
<p>
  You know the browser parses HTML into the DOM, a tree of element
  objects for scripts and rendering. Alongside it, the browser builds a
  second tree for assistive technology: the <b>accessibility tree</b>.
  Every node in it answers four questions:
</p>
<ul>
  <li><b>Role</b>: what kind of thing is this? Button, link, heading, checkbox, text field, list.</li>
  <li><b>Name</b>: what is it called? "Search", "Remember me", "Cart".</li>
  <li><b>State</b>: what condition is it in? Checked, expanded, disabled, required, invalid, focused.</li>
  <li><b>Value</b>: for controls that hold one, what is in it? The text typed in a field, a slider's position.</li>
</ul>
<p>
  A screen reader turns those answers into speech: focus a button and it
  says something like "Menu, button, collapsed". The wording differs
  between screen readers, but they all read the same fields, which is
  why WCAG has a criterion called 4.1.2 Name, Role, Value.
</p>
<p>
  Here is what Chrome puts in its tree for some markup:
</p>
<table>
  <tr><th>Markup</th><th>Role</th><th>Name</th><th>State or value</th></tr>
  <tr><td><code>&lt;button aria-expanded="false"&gt;Menu&lt;/button&gt;</code></td><td>button</td><td>Menu</td><td>collapsed</td></tr>
  <tr><td><code>&lt;input type="checkbox" checked aria-label="Remember me"&gt;</code></td><td>checkbox</td><td>Remember me</td><td>checked</td></tr>
  <tr><td><code>&lt;input type="range" min="0" max="10" value="3" aria-label="Volume"&gt;</code></td><td>slider</td><td>Volume</td><td>value 3, range 0 to 10</td></tr>
  <tr><td><code>&lt;h2&gt;Cart &lt;img src="bag.svg" alt="(3 items)"&gt;&lt;/h2&gt;</code></td><td>heading, level 2</td><td>Cart (3 items)</td><td></td></tr>
  <tr><td><code>&lt;a href="/blog"&gt;Read more&lt;/a&gt;</code></td><td>link</td><td>Read more</td><td>focusable</td></tr>
  <tr><td><code>&lt;a&gt;Read more&lt;/a&gt;</code></td><td>generic</td><td>none</td><td>not focusable</td></tr>
  <tr><td><code>&lt;div onclick="save()"&gt;Save&lt;/div&gt;</code></td><td>generic</td><td>none</td><td>not focusable</td></tr>
</table>
<p>
  The last two rows are the warning. They look like controls on screen,
  but in the tree they are generic boxes that nobody can focus: a screen
  reader reads "Save" as plain text, and the keyboard never reaches it.
</p>

<h4>How the browser builds it</h4>
<p>
  The browser walks the DOM with the computed CSS and decides four
  things.
</p>
<ol>
  <li>
    <b>The role comes from the element.</b> Each element has an
    <em>implicit role</em>, listed in the HTML Accessibility API
    Mappings: <code>button</code> is button, <code>a</code> with
    <code>href</code> is link, <code>h1</code> to <code>h6</code> are
    heading with a level, <code>ul</code> is list, <code>input
    type="checkbox"</code> is checkbox. <code>div</code> and
    <code>span</code> are <em>generic</em>: no meaning. A
    <code>role</code> attribute replaces the implicit role.
  </li>
  <li>
    <b>The name is computed</b> by an algorithm with a strict order (next
    section).
  </li>
  <li>
    <b>States and values come from attributes and live DOM
    properties.</b> <code>disabled</code>, <code>required</code> and
    <code>checked</code> become states; what the user types becomes the
    value, and the tree updates as it changes.
  </li>
  <li>
    <b>CSS decides what exists.</b> <code>display: none</code>,
    <code>visibility: hidden</code> and the <code>hidden</code> attribute
    (which is <code>display: none</code> by default) leave an element
    out. <code>aria-hidden="true"</code> removes a subtree from the tree
    while leaving it on screen. Text added by CSS
    <code>content</code> is included; colour and position are not.
  </li>
</ol>
<p>
  The browser hands the tree to the operating system's accessibility API
  (UI Automation on Windows, the Apple accessibility APIs on macOS and
  iOS, others elsewhere), and assistive technology queries that. It never
  sees your class names or colours, only what the tree says.
</p>

<figure>
  <svg viewBox="0 0 700 330" class="dg" role="img" aria-label="Three columns. On the left, the DOM: a span reading report-2026.pdf and a button with aria-labelledby and a title, holding an svg with aria-hidden, which is skipped, and a visually hidden span that says Delete. An arrow leads to the middle column, the accessibility tree node: role button, name Delete report-2026.pdf, description Removes it for everyone, state focusable, built from DOM plus CSS. Arrows through the operating system API lead to three users on the right: a screen reader speaking the name, a voice control user saying click Delete, and a keyboard user tabbing to it.">
    <g class="rough">
      <rect class="box" x="16" y="30" width="210" height="270" rx="10" />
      <rect class="boxg" x="262" y="80" width="200" height="170" rx="10" />
      <rect class="boxy" x="500" y="30" width="184" height="72" rx="10" />
      <rect class="boxy" x="500" y="130" width="184" height="72" rx="10" />
      <rect class="boxy" x="500" y="230" width="184" height="72" rx="10" />
    </g>
    <text class="lbl" x="121" y="22" text-anchor="middle">DOM (what you wrote)</text>
    <text class="sm" x="30" y="60">li</text>
    <text class="sm" x="44" y="84">span#file-7</text>
    <text class="sm" x="58" y="104">"report-2026.pdf"</text>
    <text class="sm" x="44" y="134">button#del-7</text>
    <text class="sm" x="58" y="154">aria-labelledby=</text>
    <text class="sm" x="58" y="172">"del-7 file-7"</text>
    <text class="sm" x="58" y="190">title="Removes it..."</text>
    <text class="sm" x="72" y="216">svg aria-hidden</text>
    <text class="sm rd" x="72" y="236">(skipped)</text>
    <text class="sm" x="72" y="262">span.visually-hidden</text>
    <text class="sm" x="86" y="282">"Delete"</text>
    <line class="ln" x1="228" y1="165" x2="258" y2="165" marker-end="url(#arrow)" />
    <text class="lbl" x="362" y="72" text-anchor="middle">Accessibility tree node</text>
    <text class="sm" x="276" y="112">role: button</text>
    <text class="sm" x="276" y="140">name: "Delete</text>
    <text class="sm" x="276" y="158">report-2026.pdf"</text>
    <text class="sm" x="276" y="186">description: "Removes</text>
    <text class="sm" x="276" y="204">it for everyone"</text>
    <text class="sm" x="276" y="232">state: focusable</text>
    <text class="sm gr" x="362" y="276" text-anchor="middle">built from DOM + CSS</text>
    <line class="ln" x1="464" y1="140" x2="496" y2="70" marker-end="url(#arrow)" />
    <line class="ln" x1="464" y1="165" x2="496" y2="165" marker-end="url(#arrow)" />
    <line class="ln" x1="464" y1="190" x2="496" y2="262" marker-end="url(#arrow)" />
    <text class="sm gr" x="480" y="320" text-anchor="middle">via the OS accessibility API</text>
    <text class="sm" x="592" y="58" text-anchor="middle">Screen reader says:</text>
    <text class="sm" x="592" y="80" text-anchor="middle">"Delete report-2026.pdf,</text>
    <text class="sm" x="592" y="96" text-anchor="middle">button"</text>
    <text class="sm" x="592" y="160" text-anchor="middle">Voice control user:</text>
    <text class="sm" x="592" y="182" text-anchor="middle">"Click Delete"</text>
    <text class="sm" x="592" y="260" text-anchor="middle">Keyboard user:</text>
    <text class="sm" x="592" y="282" text-anchor="middle">Tab reaches it, Enter fires</text>
  </svg>
  <figcaption>Every assistive technology reads the same node. The icon is skipped because of aria-hidden; the visually hidden text and the file name are combined into one name; the title becomes the description.</figcaption>
</figure>

<h3>Where an element's name comes from</h3>
<p>
  The name can come from many places and only one wins. The W3C's
  Accessible Name and Description Computation gives the order; in
  practice, the browser takes the first of these that is not empty:
</p>
<ol>
  <li><b>Hidden?</b> A hidden node contributes nothing, with one exception: a hidden element pointed at directly by <code>aria-labelledby</code> still lends its text.</li>
  <li><b><code>aria-labelledby</code></b>: a list of ids. The text of each referenced element, in id order, joined with spaces. It does not chain: a referenced element's own <code>aria-labelledby</code> is ignored.</li>
  <li><b><code>aria-label</code></b>: a string in the attribute. Whitespace only counts as empty.</li>
  <li><b>The element's native label</b>: a <code>label</code> element for a form field (by <code>for</code>/<code>id</code> or by wrapping), <code>alt</code> for an <code>img</code>, <code>caption</code> for a <code>table</code>, <code>legend</code> for a <code>fieldset</code>, <code>value</code> for <code>input type="submit"</code>.</li>
  <li><b>Its content</b>, only for roles named from content: buttons, links, headings, table cells, options, tabs. Nested elements contribute their names, so an <code>img</code> in a link contributes its <code>alt</code>.</li>
  <li><b><code>title</code></b>, and for text fields after it, <code>placeholder</code>: the last resort.</li>
</ol>
<p>
  Two consequences surprise people. ARIA beats visible text:
  <code>&lt;button aria-label="Close"&gt;Cancel&lt;/button&gt;</code> is
  announced "Close". And roles not named from content stay unnamed
  however much text is inside: <code>&lt;nav&gt;Links here&lt;/nav&gt;</code>
  has no name, and a field is never named by text that merely sits near
  it. Do not name a plain <code>div</code> or <code>span</code>: ARIA 1.2
  prohibits names on the generic role, and screen readers may ignore them.
</p>
<p>
  The <b>description</b> is the extra sentence read after name and role.
  It comes from <code>aria-describedby</code> (ids, like
  <code>aria-labelledby</code>), or from a <code>title</code> not needed
  for the name. Hints such as "At least 8 characters" belong there.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the name a screen reader announces for the field</p>
  <pre><code>&lt;label for="city"&gt;Town&lt;/label&gt;
&lt;input id="city" aria-label="City" title="Where you live now" placeholder="e.g. Pune"&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Town</code></li>
    <li data-choice="b"><code>City</code></li>
    <li data-choice="c"><code>Where you live now</code></li>
    <li data-choice="d"><code>Town City</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>aria-label</code> ranks above the native label, so the name is
      "City" and the visible word "Town" is ignored. The
      <code>title</code>, unused for the name, becomes the description; the
      placeholder is never reached. Right-click the field, choose Inspect
      and open the Accessibility pane to see it. The real bug: a voice
      control user saying "click Town" may get nothing. Delete the
      <code>aria-label</code> and let the label do its job.
    </p>
  </div>
</div>

<p>
  That bug has its own WCAG criterion, 2.5.3 Label in Name (Level A):
  when a control has visible text, its accessible name must contain that
  text, ideally at the start. "Send" on screen with "Submit message form"
  in <code>aria-label</code> fails; "Send message" passes.
</p>

<h4>Dry run: naming a delete button</h4>
<p>
  A file list has a delete button per row showing only a bin icon. The
  word "Delete" sits in a <b>visually hidden</b> span: clipped to one
  pixel, invisible but still in the tree (<code>display: none</code>
  would remove it from the tree too).
</p>
<pre><code>&lt;style&gt;
  .visually-hidden {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
&lt;/style&gt;
&lt;li&gt;
  &lt;span id="file-7"&gt;report-2026.pdf&lt;/span&gt;
  &lt;button id="del-7" aria-labelledby="del-7 file-7" title="Removes it for everyone"&gt;
    &lt;svg aria-hidden="true" width="16" height="16"&gt;...&lt;/svg&gt;
    &lt;span class="visually-hidden"&gt;Delete&lt;/span&gt;
  &lt;/button&gt;
&lt;/li&gt;</code></pre>
<p>
  Ten buttons all called "Delete" would not say which file each removes,
  so <code>aria-labelledby</code> points at the button itself, then at the
  file name. Step by step:
</p>
<table>
  <tr><th>Step</th><th>Node</th><th>Rule that applies</th><th>Result so far</th></tr>
  <tr><td>1</td><td>button#del-7</td><td>Not hidden. It has <code>aria-labelledby</code> and we are not already following one, so follow it: ids <code>del-7</code>, <code>file-7</code></td><td>(collecting)</td></tr>
  <tr><td>2</td><td>button#del-7, as a referenced node</td><td>Now inside an <code>aria-labelledby</code> traversal, so its own <code>aria-labelledby</code> is skipped. No <code>aria-label</code>. Use its content</td><td>(walking children)</td></tr>
  <tr><td>3</td><td>svg</td><td><code>aria-hidden="true"</code>: hidden and not referenced directly, so it adds nothing</td><td>""</td></tr>
  <tr><td>4</td><td>span.visually-hidden</td><td>Clipped, not hidden: its text counts</td><td>"Delete"</td></tr>
  <tr><td>5</td><td>span#file-7</td><td>Referenced directly, so its content counts even though a span normally has no name</td><td>"Delete", "report-2026.pdf"</td></tr>
  <tr><td>6</td><td>button#del-7</td><td>Join the parts with a space. The result is not empty, so <code>title</code> is not needed for the name</td><td>name "Delete report-2026.pdf"</td></tr>
  <tr><td>7</td><td>button#del-7</td><td>No <code>aria-describedby</code>, so the unused <code>title</code> becomes the description</td><td>description "Removes it for everyone"</td></tr>
</table>
<p>
  Chrome's tree agrees. The action comes first, so "click Delete" works
  for voice control, and every button's name is unique. Delete the hidden
  span and the name becomes just "report-2026.pdf", which no longer says
  what the button does. Exercise 4 implements this computation.
</p>

<h3>The first rule of ARIA</h3>
<p>
  ARIA (Accessible Rich Internet Applications) is <code>role</code> and
  the <code>aria-*</code> attributes, which write straight into the
  accessibility tree. They change what assistive technology is
  <em>told</em>, and nothing else. <code>role="button"</code> on a
  <code>div</code> makes a screen reader say "button", but the
  <code>div</code> is still not focusable and <kbd>Enter</kbd> still does
  nothing. The page promises something it does not deliver.
</p>
<p>
  The W3C note <em>Using ARIA</em> gives five rules:
</p>
<ol>
  <li><b>If a native HTML element or attribute already has the meaning and behaviour you need, use it</b> instead of adding ARIA to something else: <code>button</code>, not <code>div role="button"</code>; <code>required</code>, not <code>aria-required</code>.</li>
  <li>Do not change native semantics unless you really must: no <code>&lt;h2 role="tab"&gt;</code>; put the tab inside the heading.</li>
  <li>Every interactive ARIA control must work with the keyboard.</li>
  <li>Never put <code>role="presentation"</code> or <code>aria-hidden="true"</code> on a focusable element.</li>
  <li>Every interactive element must have an accessible name.</li>
</ol>
<p>
  Rule 1 is not purism. A native element brings focus, keys, states and
  form behaviour, tested with every screen reader; a <code>div</code>
  needs all of it rebuilt, usually incompletely. As the ARIA Authoring
  Practices say, no ARIA is better than bad ARIA, and WebAIM's yearly scan
  of a million home pages has repeatedly found more errors on pages that
  use ARIA.
</p>
<p>
  ARIA earns its place where HTML has no element: tabs, an
  <code>aria-expanded</code> state, a live region, a combobox. Those
  patterns are in <a href="/html/html-accessibility-depth">Accessibility
  in depth</a>. Here you need two everyday uses: naming a control with no
  visible text, and <code>aria-hidden="true"</code> on decorative icons.
</p>

<h3>Buttons, links and the div with onclick</h3>
<p>
  The commonest accessibility bug is a click handler on something that is
  not a control. Compare what each element gets for free:
</p>
<table>
  <tr><th></th><th><code>&lt;a href="..."&gt;</code></th><th><code>&lt;button&gt;</code></th><th><code>&lt;div onclick&gt;</code></th></tr>
  <tr><td>Role in the tree</td><td>link</td><td>button</td><td>generic</td></tr>
  <tr><td>Reached by <kbd>Tab</kbd></td><td>yes</td><td>yes</td><td>no</td></tr>
  <tr><td><kbd>Enter</kbd></td><td>follows the link</td><td>clicks (on key down)</td><td>nothing</td></tr>
  <tr><td><kbd>Space</kbd></td><td>does not activate it; usually scrolls the page</td><td>clicks (on key up)</td><td>nothing</td></tr>
  <tr><td>Open in new tab, copy address, history</td><td>yes</td><td>no</td><td>no</td></tr>
  <tr><td>Submits a form, can be <code>disabled</code></td><td>no</td><td>yes</td><td>no</td></tr>
</table>
<p>
  Choose by what happens, not by looks. If it <b>goes somewhere</b> (a
  URL you could bookmark), it is a link. If it <b>does something</b> here
  (saves, opens a menu, submits), it is a button. An
  <code>&lt;a href="#" onclick="..."&gt;</code> that only runs a script
  tells screen reader users "link" when it is a button. (In a form, give
  every button a <code>type</code>; see
  <a href="/html/html-forms-basics">Forms basics</a>.)
</p>

<div class="try" data-run="html">
  <pre><code>&lt;button type="button" id="real-button"&gt;Save (button)&lt;/button&gt;
&lt;a href="#saved" id="real-link"&gt;Saved items (link)&lt;/a&gt;
&lt;div id="plain-div"&gt;Save (div)&lt;/div&gt;
&lt;div id="role-div" role="button" tabindex="0"&gt;Save (div with role)&lt;/div&gt;
&lt;p id="saved"&gt;Your saved items would be here.&lt;/p&gt;
&lt;script&gt;
  for (const el of document.querySelectorAll("button, a, div")) {
    el.addEventListener("click", (event) =&gt; {
      const how = event.detail === 0 ? "keyboard" : "pointer";
      console.log("click on " + el.id + " from the " + how);
    });
  }
  document.addEventListener("focusin", (event) =&gt; {
    console.log("focus " + event.target.id);
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Click empty space in the preview, then <kbd>Tab</kbd> to each control
  and press <kbd>Enter</kbd>, then <kbd>Space</kbd>. The button reports
  both, the link only <kbd>Enter</kbd>, the plain div is never focused,
  and the div with a role is focused but ignores both. (A key-made click
  has <code>detail</code> 0.)
</p>
<p>
  Making that div behave takes key handlers, a focus style, a disabled
  state and form submission, all by hand:
</p>
<pre><code>const fake = document.getElementById("role-div");
fake.addEventListener("keydown", (event) =&gt; {
  if (event.key === "Enter") fake.click();
  if (event.key === " ") event.preventDefault();   <span class="c">// stop the scroll</span>
});
fake.addEventListener("keyup", (event) =&gt; {
  if (event.key === " ") fake.click();
});
<span class="c">// ...and it still cannot be disabled or submit a form.</span>
<span class="c">// &lt;button&gt; did all of this already.</span></code></pre>
<p>
  So change the element and restyle it; <code>all: unset</code> strips a
  button's default look.
</p>

<h3>Keyboard access and focus order</h3>
<p>
  <b>Focus</b> is the one element that receives key presses.
  <kbd>Tab</kbd> moves it forward, <kbd>Shift</kbd>+<kbd>Tab</kbd> back.
  WCAG 2.1.1 Keyboard (Level A) asks that the keyboard can do everything
  a mouse can.
</p>

<h4>What can take focus</h4>
<p>
  Without any attribute, these are in the Tab order: links and image-map
  areas with an <code>href</code>; <code>button</code>,
  <code>input</code> (except <code>type="hidden"</code>),
  <code>select</code> and <code>textarea</code> unless
  <code>disabled</code>; <code>summary</code>; <code>iframe</code>;
  <code>audio</code> and <code>video</code> with <code>controls</code>;
  and anything <code>contenteditable</code>. Hidden elements are skipped,
  and so is everything in an <code>inert</code> subtree (see
  <a href="/html/html-attributes">Attributes</a>).
</p>

<h4>The order is the DOM order</h4>
<p>
  Tab visits elements in <b>source order</b>, not screen order. Flexbox
  <code>order</code>, <code>row-reverse</code>, grid placement and
  absolute positioning move boxes but not the Tab order, so focus can
  zigzag. WCAG 2.4.3 Focus Order (Level A) asks that the order preserves
  meaning: write the markup in reading order. (A newer CSS property,
  <code>reading-flow</code>, makes focus follow the visual order in flex
  and grid, but not in every browser.)
</p>

<h4>tabindex: 0, -1, and never positive</h4>
<p>
  <a href="/html/html-attributes">Attributes</a> introduced the values;
  here is why each exists.
</p>
<ul>
  <li><b><code>tabindex="0"</code></b> adds an element to the Tab order at its place in the source: for custom widgets and scrollable regions. Not for headings or text "so screen readers reach them": screen readers read text with their own keys, and extra stops slow keyboard users.</li>
  <li><b><code>tabindex="-1"</code></b> makes an element focusable by <code>element.focus()</code> while Tab skips it. That is how you move focus on purpose: to the <code>h1</code> after a client-side route change, or to the next row after one is deleted, instead of dropping the user at the top of the page.</li>
  <li><b>A positive value</b> jumps the queue. Every positive tabindex is visited first, lowest number first (ties in source order), then everything with 0 or none, in source order. One <code>tabindex="1"</code> on a footer field makes it the first stop on the page, before the skip link and the menu, and mixed values across components make an order nobody can see in the markup.</li>
</ul>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the order focus visits these when you press Tab from the top</p>
  <pre><code>&lt;button&gt;Search&lt;/button&gt;
&lt;a href="#cart" tabindex="2"&gt;Cart&lt;/a&gt;
&lt;button tabindex="1"&gt;Help&lt;/button&gt;
&lt;input aria-label="Coupon" tabindex="-1"&gt;
&lt;button tabindex="0"&gt;Pay&lt;/button&gt;
&lt;a&gt;Terms&lt;/a&gt;
&lt;script&gt;
  document.addEventListener("focusin", (event) =&gt; {
    const el = event.target;
    console.log("focus: " + (el.getAttribute("aria-label") || el.textContent));
  });
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Search, Cart, Help, Coupon, Pay, Terms</code></li>
    <li data-choice="b"><code>Help, Cart, Search, Pay</code></li>
    <li data-choice="c"><code>Search, Help, Cart, Pay</code></li>
    <li data-choice="d"><code>Help, Cart, Search, Coupon, Pay</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Positive values go first, in ascending order: Help (1), then Cart
      (2). Then the rest in source order: Search (a button, focusable by
      default) and Pay (0). Coupon has <code>-1</code>, so Tab skips it,
      and Terms is an <code>a</code> with no <code>href</code>, which is
      not focusable. Click the preview and press <kbd>Tab</kbd> to check.
      Exercise 3 builds this algorithm.
    </p>
  </div>
</div>

<h4>Focus must be visible</h4>
<p>
  Browsers draw a focus ring by default; the classic damage is
  <code>:focus { outline: none; }</code>, added because the ring looked
  untidy after a click. WCAG 2.4.7 Focus Visible (AA) forbids the result.
  Use <code>:focus-visible</code>, which matches when the browser judges
  focus should show, as after keyboard use:
</p>
<pre><code>button:focus-visible,
a:focus-visible {
  outline: 3px solid #1a4fd6;
  outline-offset: 2px;
}</code></pre>
<p>
  New in WCAG 2.2, 2.4.11 Focus Not Obscured (Minimum, AA) says a sticky
  header or cookie banner must not entirely cover the focused element,
  and 2.4.13 Focus Appearance (AAA) sets a size and contrast for the
  ring. 2.1.2 No Keyboard Trap (A) says focus that enters a component
  must be able to leave it; embedded players and bad modals are the usual
  traps. Add the skip link from <a href="/html/html-landmarks">Landmarks</a>
  so keyboard users can pass the menu.
</p>

<h3>Images and alt, a recap</h3>
<p>
  <a href="/html/html-links-images-media">Links, images &amp; media</a>
  covered alt text; here, <code>alt</code> is the image's name in the
  tree. Three facts carry forward:
</p>
<ul>
  <li><code>alt=""</code> marks decoration, which drops out of the tree. A missing <code>alt</code> leaves an unnamed image, and some screen readers read the file name.</li>
  <li>An image that is a control's only content gives the control its name: say what it does ("Search"), not what it shows.</li>
  <li>Inline <code>svg</code> has no <code>alt</code>: hide decorative icons with <code>aria-hidden="true"</code>, name icon-only controls with hidden text or <code>aria-label</code>, and give a meaningful graphic <code>role="img"</code> and an <code>aria-label</code>.</li>
</ul>

<h3>Contrast, colour and zoom</h3>
<p>
  WCAG measures how text stands out with a <b>contrast ratio</b> built
  from the two colours' <b>relative luminance</b>: perceived brightness,
  from 0 (black) to 1 (white).
</p>
<p>
  It is not the average of red, green and blue. Screen values are
  gamma-encoded (128 is far less than half as bright as 255), so each
  channel is converted back to linear light first; and the eye is most
  sensitive to green and least to blue, so the channels are weighted. For
  each channel value <i>c</i> from 0 to 255:
</p>
<ol>
  <li>Scale it: <i>s</i> = <i>c</i> / 255.</li>
  <li>Linearise it: if <i>s</i> &le; 0.04045, use <i>s</i> / 12.92; otherwise ((<i>s</i> + 0.055) / 1.055)<sup>2.4</sup>. (Some printings of WCAG 2 give 0.03928 as the threshold. No 8-bit value falls between the two numbers, so the results are identical.)</li>
  <li>Weight and add: <i>L</i> = 0.2126 <i>R</i> + 0.7152 <i>G</i> + 0.0722 <i>B</i>.</li>
</ol>
<p>
  The ratio is (<i>L</i><sub>lighter</sub> + 0.05) / (<i>L</i><sub>darker</sub> + 0.05).
  The 0.05 stands for light reflecting off the screen and keeps the ratio
  finite for black. It runs from 1:1 to 21:1 (black on white), whichever
  colour comes first.
</p>

<div class="try">
  <pre><code>function channel(c) {
  const s = c / 255;
  return s &lt;= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
function luminance(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) =&gt; y - x);
  return (hi + 0.05) / (lo + 0.05);
}

console.log(contrast("#000000", "#ffffff").toFixed(2));  <span class="c">// black on white</span>
console.log(contrast("#767676", "#ffffff").toFixed(2));  <span class="c">// the lightest grey that passes</span>
console.log(contrast("#ffffff", "#767676").toFixed(2));  <span class="c">// order does not matter</span>
console.log(contrast("#ff0000", "#ffffff").toFixed(2));  <span class="c">// pure red on white</span></code></pre>
</div>
<p class="sub">
  It prints 21.00, 4.54, 4.54 and 4.00. Pure red looks strong but is just
  under 4:1 (3.9985), a fail for body text. Try your brand colours.
</p>
<p>The thresholds, from WCAG 2.2:</p>
<table>
  <tr><th>What</th><th>Level AA</th><th>Level AAA</th></tr>
  <tr><td>Normal text</td><td>4.5:1 (1.4.3 Contrast, Minimum)</td><td>7:1 (1.4.6 Contrast, Enhanced)</td></tr>
  <tr><td>Large text: at least 18 point (24 CSS px), or 14 point (about 18.67 px) bold</td><td>3:1</td><td>4.5:1</td></tr>
  <tr><td>Parts of controls and meaningful graphics: input borders, focus rings, icon-only buttons, chart lines</td><td>3:1 against what is next to them (1.4.11 Non-text Contrast)</td><td></td></tr>
</table>
<p>
  Disabled controls, decoration and logos are exempt. The limits are hard:
  4.49:1 fails, though many tools show a rounded number.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function channel(c) {
  const s = c / 255;
  return s &lt;= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
const grey = 0.2126 * channel(0x77) + 0.7152 * channel(0x77) + 0.0722 * channel(0x77);
const ratio = (1 + 0.05) / (grey + 0.05);    <span class="c">// #777777 text on white</span>
console.log(ratio.toFixed(1), ratio &gt;= 4.5);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>4.5 true</code></li>
    <li data-choice="b"><code>4.5 false</code></li>
    <li data-choice="c"><code>4.4 false</code></li>
    <li data-choice="d"><code>4.6 true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>#777777</code> on white is 4.478:1. Rounded to one decimal it
      shows as 4.5, but it is below 4.5, so it fails AA for normal text.
      One step darker, <code>#767676</code>, is 4.54:1 and passes. For a
      grey the weights add up to 1, so luminance is the linearised channel.
    </p>
  </div>
</div>

<p>
  1.4.1 Use of Color (A) adds that colour must not be the <em>only</em>
  signal. A red border alone fails colour-blind users (roughly one man in
  twelve), so add an icon and a message; links in a paragraph need an
  underline or another cue besides colour.
</p>
<p>
  For zoom, 1.4.4 Resize Text (AA) asks for text enlargeable to 200%, and
  1.4.10 Reflow (AA) for content that fits 320 CSS pixels wide (a
  1280-pixel window at 400%) without two-way scrolling. Never block pinch
  zoom with <code>user-scalable=no</code> (<a href="/html/html-meta-head">Meta
  tags &amp; the head</a>). 2.5.8 Target Size (Minimum), new in 2.2 at AA,
  asks for targets of at least 24 by 24 CSS pixels, or space around them.
</p>

<h3>How to test a page</h3>
<p>
  Run five passes, in this order, on any page you build; the first two
  need no tools.
</p>
<ol>
  <li>
    <b>Keyboard only.</b> Put the mouse away and <kbd>Tab</kbd> through the
    page. Can I see where I am? Is the order the reading order? Does
    <kbd>Enter</kbd>, <kbd>Space</kbd> or <kbd>Escape</kbd> work? Can I get
    out again?
  </li>
  <li>
    <b>Zoom</b> to 200% and 400%. Does text overlap, vanish or need
    sideways scrolling?
  </li>
  <li>
    <b>The accessibility inspector.</b> In Chrome or Edge, inspect an
    element and open the Accessibility pane: computed role, name, states,
    and which sources the name came from. Firefox has an Accessibility tab
    with the full tree. This is what the screen reader receives.
  </li>
  <li>
    <b>An automated checker.</b> axe DevTools and Lighthouse's audit, both
    built on axe-core, find missing alt text, unlabelled fields, low
    contrast and invalid ARIA in seconds. They check only what is
    mechanically decidable, a minority of real problems: they see that alt
    exists, not whether it is right. A perfect score starts testing; it
    does not end it.
  </li>
  <li>
    <b>A screen reader, for ten minutes.</b> Hear your page once.
  </li>
</ol>

<h4>Screen reader quick start</h4>
<table>
  <tr><th>Action</th><th>NVDA (Windows, free)</th><th>VoiceOver (macOS, built in)</th></tr>
  <tr><td>Turn on and off</td><td><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>N</kbd> starts it; NVDA+<kbd>Q</kbd> quits</td><td><kbd>Command</kbd>+<kbd>F5</kbd> toggles it</td></tr>
  <tr><td>The modifier key</td><td><kbd>Insert</kbd> by default (the "NVDA key")</td><td><kbd>Control</kbd>+<kbd>Option</kbd> (the "VO keys")</td></tr>
  <tr><td>Read the next item</td><td><kbd>Down arrow</kbd></td><td>VO+<kbd>Right arrow</kbd></td></tr>
  <tr><td>Next heading</td><td><kbd>H</kbd></td><td>VO+<kbd>Command</kbd>+<kbd>H</kbd></td></tr>
  <tr><td>List headings, links, landmarks</td><td>NVDA+<kbd>F7</kbd></td><td>VO+<kbd>U</kbd> (the rotor)</td></tr>
  <tr><td>Next focusable control</td><td><kbd>Tab</kbd></td><td><kbd>Tab</kbd></td></tr>
  <tr><td>Stop talking</td><td><kbd>Ctrl</kbd></td><td><kbd>Control</kbd></td></tr>
</table>
<p>
  Pair NVDA with Firefox or Chrome and VoiceOver with Safari, as most of
  their users do. Listen for a role and sensible name on every control, a
  heading list that reads like a table of contents, and anything shown
  but never announced, such as an error (that needs a live region, in
  <a href="/html/html-accessibility-depth">Accessibility in depth</a>).
  Phones have VoiceOver and TalkBack in their accessibility settings.
</p>

<h3>WCAG: how the rules are organised</h3>
<p>
  The W3C's Web Content Accessibility Guidelines are what laws and audits
  point to: 2.0 in 2008, 2.1 in 2018, 2.2 in October 2023. Each adds
  criteria, so meeting 2.2 meets the earlier ones (2.2 dropped only
  4.1.1 Parsing, as obsolete). Many laws cite 2.1 AA; aiming for 2.2 AA
  covers both.
</p>
<p>
  Four <b>principles</b> (POUR) hold thirteen <b>guidelines</b>, such as
  "Keyboard Accessible", which hold testable <b>success criteria</b>
  numbered principle.guideline.criterion: 2.4.7 is the seventh criterion
  of guideline 4 under principle 2.
</p>
<ul>
  <li><b>Perceivable</b>: text alternatives, captions, structure in markup, contrast.</li>
  <li><b>Operable</b>: keyboard access, enough time, no flashing, navigation, target size.</li>
  <li><b>Understandable</b>: page language, predictable behaviour, labels, error help.</li>
  <li><b>Robust</b>: correct name, role and value, where ARIA misuse shows up.</li>
</ul>
<p>
  Each criterion has a level. <b>A</b> is the floor; <b>AA</b> removes
  the major barriers and is what policies name; <b>AAA</b> is strictest,
  and WCAG advises against requiring it for whole sites. A page
  <em>conforms</em> at a level when it meets every criterion of that
  level and below, for the whole page and every step of a process such
  as a checkout. This chapter's criteria:
</p>
<table>
  <tr><th>Criterion</th><th>Level</th><th>What your HTML does about it</th></tr>
  <tr><td>1.1.1 Non-text Content</td><td>A</td><td><code>alt</code> on images, names on icon buttons</td></tr>
  <tr><td>1.3.1 Info and Relationships</td><td>A</td><td>Headings, lists, tables, labels and landmarks in the markup, not just in the styling</td></tr>
  <tr><td>1.4.3 Contrast (Minimum)</td><td>AA</td><td>4.5:1 for text, 3:1 for large text</td></tr>
  <tr><td>2.1.1 Keyboard</td><td>A</td><td>Native buttons and links; no click-only <code>div</code>s</td></tr>
  <tr><td>2.4.3 Focus Order</td><td>A</td><td>Source order that matches reading order; no positive <code>tabindex</code></td></tr>
  <tr><td>2.4.7 Focus Visible</td><td>AA</td><td>Never remove the outline without a replacement</td></tr>
  <tr><td>2.5.3 Label in Name</td><td>A</td><td>The accessible name contains the visible label</td></tr>
  <tr><td>3.1.1 Language of Page</td><td>A</td><td><code>lang</code> on <code>html</code></td></tr>
  <tr><td>4.1.2 Name, Role, Value</td><td>A</td><td>Every control exposes a role, a name and its current state</td></tr>
</table>
<p>
  Screen readers pick pronunciation rules from <code>lang</code>, so an
  English page marked <code>lang="hi"</code> may be read as gibberish; a
  foreign phrase gets its own <code>lang</code> (3.1.2, AA). WCAG 3 is a
  working draft, not a standard; build to 2.2.
</p>

<h3>Interview questions</h3>

<h4>1. What is the accessibility tree, and how is it different from the DOM?</h4>
<p>
  <b>Model answer.</b> "It is a parallel tree the browser builds from the
  DOM and the computed styles, for assistive technology. Each node has a
  role, a name, states and sometimes a value. The browser exposes it
  through the operating system's accessibility API, and screen readers
  and voice control read that, never the pixels. Generic
  <code>div</code>s carry no meaning, hidden content is left out, and
  CSS-generated text is included."
</p>
<p>
  <b>Follow-up: what takes something out of the tree, and what does
  not?</b> "<code>display: none</code>, <code>visibility: hidden</code>,
  the <code>hidden</code> attribute and <code>aria-hidden="true"</code>
  all remove it. <code>opacity: 0</code> and clipping do not, which is
  why the visually hidden class works: invisible, still read aloud. So
  text nobody sees may be announced; I check that in the inspector."
</p>

<h4>2. Our designer's "button" is a styled div with an onclick. What is wrong, and how do you fix it?</h4>
<p>
  <b>Model answer.</b> "In the tree it is a generic element with no role
  and no focus, so keyboard users cannot reach it and screen reader users
  hear plain text. The fix is to make it a <code>button</code>, with
  <code>type="button"</code> if it is in a form, and restyle it; that
  brings focus, <kbd>Enter</kbd> and <kbd>Space</kbd>, the disabled state
  and form behaviour for free. If it navigates, it should be a link with
  an <code>href</code> instead."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Answering "add <code>role="button"</code>". The role changes only what
  is announced. Without <code>tabindex="0"</code>, an <kbd>Enter</kbd>
  handler on key down, a <kbd>Space</kbd> handler on key up and a
  disabled state, it claims to be a button and still cannot be used as
  one. Lead with the native element.
</div>
<p>
  <b>Follow-up: when is ARIA the right tool?</b> "When HTML has no
  element for the pattern: tabs, a combobox, a tree view, or a state such
  as <code>aria-expanded</code> on a disclosure button. Then the ARIA
  Authoring Practices give the roles, states and keyboard behaviour to
  implement, and I test with a screen reader, because a wrong role is
  worse than none."
</p>

<h4>3. A field has a label, an aria-label and a placeholder. What is its accessible name?</h4>
<p>
  <b>Model answer.</b> "The <code>aria-label</code>. The order is
  <code>aria-labelledby</code>, then <code>aria-label</code>, then the
  native label, then content for roles named by content, then
  <code>title</code> and <code>placeholder</code>. The visible label is
  ignored, which breaks 2.5.3 Label in Name if the texts differ: voice
  control users saying the visible word get nothing. I would remove the
  <code>aria-label</code>."
</p>
<p>
  <b>Follow-up: when would you use aria-labelledby instead of a
  label?</b> "When the name should come from text already on the page
  that a <code>label</code> cannot point at, or should combine several
  pieces: a dialog named by its heading, or a 'Delete' button whose name
  includes the file name in its row, with <code>aria-labelledby</code>
  listing the button's own id and then the file name's id. For an
  ordinary form field a <code>label</code> is still better, because
  clicking it focuses the field."
</p>

<h4>4. How do you test a page for accessibility?</h4>
<p>
  <b>Model answer.</b> "Keyboard only, checking focus visibility, order,
  operation and traps. Zoom to 200 and 400 percent. Names and roles in
  the accessibility pane. axe or Lighthouse for contrast, missing labels
  and invalid ARIA. Then a short NVDA or VoiceOver pass over headings and
  controls. Tools find only a minority of issues, so the manual passes
  are not optional."
</p>
<p>
  <b>Follow-up: what does 4.5:1 actually measure?</b> "The ratio of the
  relative luminances of the text and background colours, each plus 0.05.
  Luminance linearises each sRGB channel and weights green most and blue
  least, so colours that look similar can give very different ratios. AA
  needs 4.5:1 for normal text and 3:1 for large text, meaning 24 pixels,
  or about 18.67 bold. The comparison uses the unrounded number: #777 on
  white is 4.48, a fail."
</p>

<p><b>How to recognise an accessibility question in the wild:</b></p>
<ul>
  <li>"Keyboard users can't reach it", "Tab skips it" or "focus jumps around": focusability, DOM order or a positive <code>tabindex</code>.</li>
  <li>"The screen reader just says 'button'", or reads a file name: a missing accessible name or alt.</li>
  <li>Voice control "doesn't find" a control: the visible label and the accessible name disagree.</li>
  <li>An audit report citing 1.4.3, 2.1.1, 2.4.7 or 4.1.2.</li>
  <li>"We removed the blue outline because it looked ugly."</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The browser turns my
  HTML into an accessibility tree of roles, names, states and values, and
  every assistive technology reads that tree. So I start from native
  elements, which give the right role, focus and keyboard behaviour for
  free; I make each control's name contain its visible label; I keep the
  Tab order equal to the reading order, with a visible focus ring; I check
  contrast against WCAG AA; and I test with the keyboard, the inspector,
  axe and a screen reader."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name five groups who use pages differently, and what each needs.</li>
    <li>Say what role, name, state and value mean, and give all four for a checkbox.</li>
    <li>List the sources of an accessible name in order, and say which roles take their name from content.</li>
    <li>Work out the name of a button whose <code>aria-labelledby</code> points at itself and a neighbour.</li>
    <li>Explain the first rule of ARIA and what <code>role="button"</code> does not give you.</li>
    <li>Choose between a link and a button from what the control does, and list what a click-only <code>div</code> lacks.</li>
    <li>Predict the Tab order of a page with tabindex values of 2, 1, 0 and -1, and say why positive values hurt.</li>
    <li>Compute a contrast ratio from two hex colours and say whether it passes AA for normal and for large text.</li>
    <li>Explain POUR and the three levels, and why AA is the usual target.</li>
  </ul>
</div>`,
};
