import type { Chapter } from "../types";

export const htmlAccessibilityDepth: Chapter = {
  id: "html-accessibility-depth",
  num: "A1",
  title: "Accessibility in depth",
  short: "Accessibility in depth",
  levels: ["advanced"],
  prerequisites: ["html-accessibility-fundamentals", "html-landmarks", "html-attributes", "dom-events"],
  practice: [
    "ex-htmlaria-roving-tabs",
    "ex-htmlaria-live-announcer",
    "ex-htmlaria-dialog-focus",
    "ex-htmlaria-aria-lint",
  ],
  ready: true,
  subtitle:
    "ARIA changes what assistive technology is told. The keyboard, the focus and the timing are still yours to build.",
  body: `<h3>ARIA writes to the tree, and nothing else</h3>
<p>
  <a href="/html/html-accessibility-fundamentals">Accessibility
  fundamentals</a> built the ground this chapter stands on: the
  <b>accessibility tree</b> of roles, names, states and values; the
  order in which a name is computed; and the first rule of ARIA, use a
  native element when one fits. Here they are taken as known. This
  chapter is about the cases where no native element fits (tabs, a
  command menu, a combobox, a message that must be heard without
  stealing focus, a single-page app) and the first thing to understand
  is how little ARIA does.
</p>
<p>
  An ARIA attribute changes one thing: what the browser puts in the
  accessibility tree. <code>role="tab"</code> makes a screen reader say
  "tab"; <code>aria-selected="true"</code> makes it say "selected". ARIA
  adds <b>no behaviour</b>, so a click does nothing new; <b>no focus</b>,
  so the element is not reachable with <kbd>Tab</kbd> unless it already
  was; and <b>no keyboard handling</b>, so arrow keys do nothing. Nor
  does the browser check your claims: a <code>div</code> with
  <code>role="checkbox"</code> and <code>aria-checked="false"</code> is
  announced as unchecked however often it is clicked, until your script
  changes the attribute.
</p>
<table>
  <tr><th>What the user needs</th><th>With a native element</th><th>With ARIA</th></tr>
  <tr><td>A role and a name</td><td>The browser</td><td><code>role</code> and the naming attributes</td></tr>
  <tr><td>Current state, kept in sync</td><td>The browser</td><td>Your script, on every change</td></tr>
  <tr><td>A place in the Tab order</td><td>The browser</td><td>You, with <code>tabindex</code></td></tr>
  <tr><td><kbd>Enter</kbd>, <kbd>Space</kbd>, arrows, <kbd>Escape</kbd></td><td>The browser</td><td>You, with <code>keydown</code> handlers</td></tr>
  <tr><td>Disabled state, form submission</td><td>The browser</td><td>You, or nobody</td></tr>
</table>
<p>
  A role is a <b>contract</b>. When a screen reader says "tab, 2 of
  4", an experienced user presses the arrow keys, because tabs work that
  way everywhere. If yours ignore arrows, the page has told them
  something false. The rest of the chapter is the roles and states that
  make promises, then the keyboard model each pattern promises.
</p>

<h3>Roles, states and properties</h3>
<p>
  ARIA 1.2 sorts its roles into families, and the family says what a
  role is for:
</p>
<table>
  <tr><th>Family</th><th>Examples</th></tr>
  <tr><td>Widget: "operate me"</td><td><code>button</code>, <code>checkbox</code>, <code>switch</code>, <code>slider</code>, <code>tab</code>, <code>option</code>, <code>menuitem</code></td></tr>
  <tr><td>Composite: "I manage focus among my items"</td><td><code>tablist</code>, <code>listbox</code>, <code>menu</code>, <code>radiogroup</code>, <code>grid</code>, <code>tree</code>, <code>combobox</code></td></tr>
  <tr><td>Document structure</td><td><code>heading</code>, <code>list</code>, <code>img</code>, <code>table</code>, <code>none</code></td></tr>
  <tr><td>Landmark</td><td><code>main</code>, <code>navigation</code>, <code>search</code>, from <a href="/html/html-landmarks">Landmarks</a></td></tr>
  <tr><td>Live region: "speak my changes"</td><td><code>status</code>, <code>alert</code>, <code>log</code>, <code>timer</code></td></tr>
  <tr><td>Window</td><td><code>dialog</code>, <code>alertdialog</code></td></tr>
</table>
<p>
  <b>Abstract</b> roles such as <code>widget</code> only organise the
  specification; never write them in markup.
</p>

<h4>States change, properties describe</h4>
<p>
  The <code>aria-*</code> attributes are <b>states</b>, which change as
  the user works (<code>aria-expanded</code>, <code>aria-selected</code>),
  or <b>properties</b>, which usually stay put
  (<code>aria-controls</code>, <code>aria-labelledby</code>). A state is
  something your script must keep updating. Each attribute also has a
  value type, and the types explain several common bugs:
</p>
<ul>
  <li><b>true/false</b> (<code>aria-busy</code>, <code>aria-modal</code>): a value outside the list counts as the default, so <code>aria-busy="yes"</code> means not busy.</li>
  <li><b>true/false/undefined</b> (<code>aria-expanded</code>, <code>aria-selected</code>): absent is a third value. <code>aria-expanded="false"</code> announces "collapsed", a promise the control can expand; no attribute makes no promise. Removing it when a panel closes is a bug.</li>
  <li><b>tristate</b>: <code>aria-checked</code> and <code>aria-pressed</code> also take <code>"mixed"</code>, as for a "select all" box when some rows are chosen.</li>
  <li><b>ID reference (list)</b>: <code>aria-activedescendant</code> takes one id; <code>aria-labelledby</code>, <code>aria-describedby</code> and <code>aria-controls</code> take several. An id that matches nothing is silently ignored.</li>
  <li><b>Token</b>: one word from a fixed list, as in <code>aria-live="polite"</code>.</li>
</ul>

<h4>Which state for which widget</h4>
<table>
  <tr><th>State</th><th>Means</th><th>Belongs on</th></tr>
  <tr><td><code>aria-expanded</code></td><td>Something it controls is shown</td><td>Disclosure and menu buttons, comboboxes</td></tr>
  <tr><td><code>aria-pressed</code></td><td>This toggle is on</td><td>Toggle buttons such as Bold or Mute</td></tr>
  <tr><td><code>aria-checked</code></td><td>Checked, unchecked or mixed</td><td><code>checkbox</code>, <code>radio</code>, <code>switch</code></td></tr>
  <tr><td><code>aria-selected</code></td><td>The chosen one among options</td><td><code>tab</code>, <code>option</code>, <code>row</code></td></tr>
  <tr><td><code>aria-current</code></td><td>The current item of a set</td><td>The link to this page, the current checkout step</td></tr>
</table>
<p>
  A toggle gets <code>aria-pressed</code> <em>or</em> a changing label,
  never both: "Mute, pressed" is clear, and so is a label that flips to
  "Unmute", but "Unmute, pressed" leaves the user guessing.
</p>

<h4>Context: roles that need a parent</h4>
<p>
  Some roles only make sense inside another: a <code>tab</code> in a
  <code>tablist</code>, an <code>option</code> in a
  <code>listbox</code>, a <code>menuitem</code> in a <code>menu</code>.
  The screen reader counts the siblings to say "tab, 2 of 4". Chrome
  still exposes a stray <code>role="tab"</code> as a tab, but with no set
  around it. Several roles, including <code>button</code>,
  <code>tab</code>, <code>option</code> and <code>checkbox</code>, also
  make their children <b>presentational</b>: everything inside flattens
  to text. That is why a heading goes around a tab or accordion button,
  never inside it.
</p>

<h4>aria-disabled, aria-hidden and inert</h4>
<p>
  Two pairs of look-alikes show the rule at work. <code>disabled</code>
  makes the browser refuse clicks and focus.
  <code>aria-disabled="true"</code> only tells the tree "unavailable":
  the button can still be focused and clicked, and your handler must
  check the state. That is sometimes what you want, because a focusable
  disabled button can still be found and can carry a description of why
  it is unavailable.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the console output</p>
  <pre><code>&lt;button id="real" disabled&gt;Save (disabled)&lt;/button&gt;
&lt;button id="soft" aria-disabled="true"&gt;Save (aria-disabled)&lt;/button&gt;
&lt;script&gt;
  for (const b of document.querySelectorAll("button")) {
    b.addEventListener("click", () =&gt; console.log("click " + b.id));
  }
  document.getElementById("real").click();
  document.getElementById("soft").click();
  document.getElementById("real").focus();
  console.log("focus: " + (document.activeElement.id || document.activeElement.tagName));
  document.getElementById("soft").focus();
  console.log("focus: " + (document.activeElement.id || document.activeElement.tagName));
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>focus: BODY, focus: BODY</code></li>
    <li data-choice="b"><code>click soft, focus: BODY, focus: soft</code></li>
    <li data-choice="c"><code>click real, click soft, focus: real, focus: soft</code></li>
    <li data-choice="d"><code>click soft, focus: real, focus: soft</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A disabled control ignores <code>click()</code> and refuses focus,
      so the body stays focused. The <code>aria-disabled</code> button is
      an ordinary button to the browser: it clicks and takes focus, and
      only the tree says "unavailable". Its handler must return early.
    </p>
  </div>
</div>
<p>
  The second pair: <code>aria-hidden="true"</code> removes a subtree from
  the tree but leaves it focusable, so a button inside can take focus
  and be announced as nothing. <code>inert</code>, from
  <a href="/html/html-attributes">Attributes</a>, removes the subtree
  from the tree <em>and</em> from focus and pointer input. For "the user
  must not reach this", use <code>inert</code>; <code>aria-hidden</code>
  is for decoration.
</p>

<h3>The keyboard contract: Tab between, arrows within</h3>
<p>
  Picture a toolbar of twelve buttons, a listbox of fifty countries, a
  grid of a thousand cells. If every item were a Tab stop, crossing the
  page would take a thousand presses. So composite widgets share one
  convention: <kbd>Tab</kbd> and <kbd>Shift</kbd>+<kbd>Tab</kbd> move
  <b>between</b> widgets, and a composite is <b>one</b> Tab stop; arrow
  keys move <b>within</b> it, with <kbd>Home</kbd> and <kbd>End</kbd> for
  the ends; <kbd>Enter</kbd> or <kbd>Space</kbd> activates, and
  <kbd>Escape</kbd> closes whatever opened.
</p>
<p>
  The W3C's <b>ARIA Authoring Practices Guide</b> (APG) gives the roles,
  states and key table for each pattern. It is a guide, not a standard,
  with teaching code rather than a library, but it records what screen
  reader users expect.
</p>

<h3>Disclosure: the smallest pattern</h3>
<p>
  A disclosure is a button that shows and hides a section: "Shipping
  details", "Show more", an FAQ answer. Its contract is a real
  <code>button</code>, so the keys already work, plus
  <code>aria-expanded</code> set to <code>"true"</code> or
  <code>"false"</code> on every toggle. <code>aria-controls</code>
  pointing at the panel is optional; few screen readers act on it, so
  also put the panel right after the button in the source.
</p>
<p>
  HTML's native disclosure, <code>details</code> with
  <code>summary</code>, brings the state and keys with no script (Chrome
  exposes the summary with an expanded state), and giving several
  <code>details</code> the same <code>name</code> makes an exclusive
  accordion in current browsers. Use the button version when trigger and
  panel cannot share one element.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;button type="button" id="ship-btn" aria-expanded="false" aria-controls="ship"&gt;Shipping details&lt;/button&gt;
&lt;div id="ship" hidden&gt;&lt;p&gt;Orders leave the warehouse within two days.&lt;/p&gt;&lt;/div&gt;

&lt;details id="faq"&gt;
  &lt;summary&gt;Can I return a gift?&lt;/summary&gt;
  &lt;p&gt;Yes, within 30 days, with the gift receipt.&lt;/p&gt;
&lt;/details&gt;

&lt;script&gt;
  const btn = document.getElementById("ship-btn");
  const panel = document.getElementById("ship");
  btn.addEventListener("click", () =&gt; {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    panel.hidden = open;
    console.log("button: aria-expanded=" + btn.getAttribute("aria-expanded"));
  });
  document.getElementById("faq").addEventListener("toggle", (event) =&gt; {
    console.log("details: open=" + event.target.open + " (no script needed for the state)");
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Tab to each control and press <kbd>Enter</kbd> or <kbd>Space</kbd>. The
  button needs script to keep its state honest; <code>details</code>
  keeps its own.
</p>

<h3>Tabs, and two ways to move focus</h3>
<p>
  Tabs show one panel at a time. Three roles, <code>tablist</code>,
  <code>tab</code> and <code>tabpanel</code>, are tied together by ids:
</p>
<pre><code>&lt;div role="tablist" aria-label="Account settings"&gt;
  &lt;button role="tab" id="tab-profile" aria-selected="true"  aria-controls="panel-profile"&gt;Profile&lt;/button&gt;
  &lt;button role="tab" id="tab-billing" aria-selected="false" aria-controls="panel-billing" tabindex="-1"&gt;Billing&lt;/button&gt;
&lt;/div&gt;
&lt;div role="tabpanel" id="panel-profile" aria-labelledby="tab-profile" tabindex="0"&gt;...&lt;/div&gt;
&lt;div role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" tabindex="0" hidden&gt;...&lt;/div&gt;</code></pre>
<p>
  Each tab names the panel it controls, and each panel is named by its
  tab, so entering it announces "Billing, tab panel". A panel with no
  focusable content gets <code>tabindex="0"</code>, so <kbd>Tab</kbd>
  from the tab lands somewhere readable.
</p>
<p>
  The APG keyboard model: <kbd>Tab</kbd> into the list lands on the
  <b>selected</b> tab; <kbd>Left</kbd> and <kbd>Right</kbd> move,
  wrapping at the ends; <kbd>Home</kbd> and <kbd>End</kbd> jump;
  <kbd>Tab</kbd> again leaves for the panel. A vertical list sets
  <code>aria-orientation="vertical"</code> and uses <kbd>Up</kbd> and
  <kbd>Down</kbd>. With <b>automatic activation</b>, moving focus also
  selects the tab; with <b>manual activation</b>, arrows only move focus
  and <kbd>Enter</kbd> or <kbd>Space</kbd> selects. The APG prefers
  automatic when panels appear instantly and manual when showing one is
  slow, since arrowing past three tabs would start three fetches.
</p>

<h4>Roving tabindex</h4>
<p>
  How are four tabs one Tab stop yet each reachable by arrows? Recall
  from I3: <code>tabindex="0"</code> puts an element in the Tab order,
  and <code>tabindex="-1"</code> keeps it out while letting
  <code>focus()</code> reach it. So give exactly one tab <code>0</code>
  and the rest <code>-1</code>. On an arrow key, the handler moves the
  <code>0</code> to the target, gives the old tab <code>-1</code> and
  calls <code>focus()</code>. The <code>0</code> roves with the user. In
  a toolbar it follows focus; in tabs the APG keeps it on the
  <b>selected</b> tab, which under manual activation means
  <kbd>Tab</kbd> back in lands on the tab whose panel is showing.
</p>

<h4>Dry run: arrow keys across four tabs</h4>
<p>
  Four tabs, Profile, Billing, Security and Team, with automatic
  activation and Profile selected. The user presses <kbd>Tab</kbd>,
  <kbd>Right</kbd> four times, <kbd>End</kbd>, <kbd>Left</kbd> and
  <kbd>Tab</kbd>.
</p>
<table>
  <tr><th>Step</th><th>Key</th><th>Focus</th><th>tabindex (P, B, S, T)</th><th>Selected</th><th>Why</th></tr>
  <tr><td>0</td><td>(start)</td><td>outside</td><td>0, -1, -1, -1</td><td>Profile</td><td>Only the selected tab is in the Tab order</td></tr>
  <tr><td>1</td><td><kbd>Tab</kbd></td><td>Profile</td><td>0, -1, -1, -1</td><td>Profile</td><td>The browser finds the one tab with 0</td></tr>
  <tr><td>2</td><td><kbd>Right</kbd></td><td>Billing</td><td>-1, 0, -1, -1</td><td>Billing</td><td>Move the 0, focus, select, show the panel</td></tr>
  <tr><td>3</td><td><kbd>Right</kbd></td><td>Security</td><td>-1, -1, 0, -1</td><td>Security</td><td>Same</td></tr>
  <tr><td>4</td><td><kbd>Right</kbd></td><td>Team</td><td>-1, -1, -1, 0</td><td>Team</td><td>Last tab</td></tr>
  <tr><td>5</td><td><kbd>Right</kbd></td><td>Profile</td><td>0, -1, -1, -1</td><td>Profile</td><td>Index 3 + 1 wraps to 0</td></tr>
  <tr><td>6</td><td><kbd>End</kbd></td><td>Team</td><td>-1, -1, -1, 0</td><td>Team</td><td>Last index, 3</td></tr>
  <tr><td>7</td><td><kbd>Left</kbd></td><td>Security</td><td>-1, -1, 0, -1</td><td>Security</td><td>3 - 1 = 2</td></tr>
  <tr><td>8</td><td><kbd>Tab</kbd></td><td>Security panel</td><td>-1, -1, 0, -1</td><td>Security</td><td>The rest are -1, so Tab leaves; Shift+Tab returns to Security</td></tr>
</table>
<p>
  Two invariants hold on every row: exactly one tab has <code>0</code>,
  and it is the selected one. Break either and the list has two Tab
  stops, or none. Exercise 1 builds this controller with manual
  activation too.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function press(state, key) {
  const last = state.tabindex.length - 1;
  const i = state.tabindex.indexOf(0);
  const moves = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last };
  if (!(key in moves)) return state;
  const tabindex = state.tabindex.map((_, j) =&gt; (j === moves[key] ? 0 : -1));
  return { tabindex };
}

let state = { tabindex: [-1, 0, -1] };
for (const key of ["ArrowLeft", "ArrowLeft", "Enter", "End", "ArrowRight", "Home", "ArrowLeft"]) {
  state = press(state, key);
}
console.log(state.tabindex.join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>-1 0 -1</code></li>
    <li data-choice="b"><code>0 -1 -1</code></li>
    <li data-choice="c"><code>-1 -1 0</code></li>
    <li data-choice="d"><code>0 0 -1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The 0 starts at 1. <kbd>Left</kbd> gives 0, and <kbd>Left</kbd>
      again wraps to 2. <kbd>Enter</kbd> is not a move. <kbd>End</kbd>
      keeps 2, <kbd>Right</kbd> wraps to 0, <kbd>Home</kbd> keeps 0, and
      the last <kbd>Left</kbd> wraps to 2. Exactly one 0 survives every
      step.
    </p>
  </div>
</div>
<h4>aria-activedescendant: focus that stays put</h4>
<p>
  The second technique leaves DOM focus on the container and moves a
  pointer. A <code>listbox</code> with <code>tabindex="0"</code> carries
  <code>aria-activedescendant="opt-2"</code>, the id of the current
  option. Arrow keys change that attribute and the class that draws the
  highlight; the browser tells assistive technology the option is
  focused, though <code>document.activeElement</code> is still the
  container.
</p>

<figure>
  <svg viewBox="0 0 700 320" class="dg" role="img" aria-label="Two techniques side by side. Left, roving tabindex: a tablist with three tabs, Profile with tabindex minus 1, Billing with tabindex 0 and the real DOM focus ring, Security with tabindex minus 1. An arrow labelled Right arrow shows the 0 and the focus both moving from Billing to Security. Right, aria-activedescendant: a listbox container holding the DOM focus with tabindex 0 and aria-activedescendant equal to opt-2. Inside it three options; opt-2, India, is highlighted as the active option that assistive technology is told about. A note says the arrow keys change only the attribute and the highlight.">
    <g class="rough">
      <rect class="box" x="16" y="40" width="320" height="250" rx="10" />
      <rect class="box" x="364" y="40" width="320" height="250" rx="10" />
      <rect class="box" x="34" y="90" width="90" height="44" rx="6" />
      <rect class="boxg" x="130" y="90" width="90" height="44" rx="6" />
      <rect class="box" x="226" y="90" width="90" height="44" rx="6" />
      <rect class="boxg" x="382" y="80" width="284" height="190" rx="8" />
      <rect class="box" x="400" y="150" width="248" height="30" rx="4" />
      <rect class="boxy" x="400" y="186" width="248" height="30" rx="4" />
      <rect class="box" x="400" y="222" width="248" height="30" rx="4" />
    </g>
    <text class="lbl" x="176" y="28" text-anchor="middle">Roving tabindex</text>
    <text class="lbl" x="524" y="28" text-anchor="middle">aria-activedescendant</text>
    <text class="sm" x="176" y="74" text-anchor="middle">role="tablist"</text>
    <text class="sm" x="79" y="110" text-anchor="middle">Profile</text>
    <text class="sm gr" x="79" y="126" text-anchor="middle">tabindex -1</text>
    <text class="sm" x="175" y="110" text-anchor="middle">Billing</text>
    <text class="sm gr" x="175" y="126" text-anchor="middle">tabindex 0</text>
    <text class="sm" x="271" y="110" text-anchor="middle">Security</text>
    <text class="sm gr" x="271" y="126" text-anchor="middle">tabindex -1</text>
    <text class="sm rd" x="175" y="154" text-anchor="middle">real DOM focus</text>
    <path class="ln" d="M 200 168 Q 240 200 266 140" fill="none" marker-end="url(#arrow)" />
    <text class="sm" x="236" y="214" text-anchor="middle">Right arrow: the 0 and</text>
    <text class="sm" x="236" y="232" text-anchor="middle">focus() both move</text>
    <text class="sm gr" x="176" y="270" text-anchor="middle">activeElement changes on every key</text>
    <text class="sm" x="524" y="102" text-anchor="middle">role="listbox" tabindex="0"</text>
    <text class="sm" x="524" y="120" text-anchor="middle">aria-activedescendant="opt-2"</text>
    <text class="sm rd" x="524" y="140" text-anchor="middle">real DOM focus stays here</text>
    <text class="sm" x="412" y="170">opt-1  Germany</text>
    <text class="sm" x="412" y="206">opt-2  India  (active)</text>
    <text class="sm" x="412" y="242">opt-3  Japan</text>
    <text class="sm gr" x="524" y="286" text-anchor="middle">arrows change only the attribute and highlight</text>
  </svg>
  <figcaption>Roving tabindex moves the real focus and the single tabindex 0. aria-activedescendant keeps the focus on the container and points at the active child by id.</figcaption>
</figure>
<p>
  Roving tabindex moves real focus, so the browser scrolls the item into
  view, <code>:focus-visible</code> works and every screen reader
  follows; it is the default for tabs, toolbars, radio groups and menus.
  <code>aria-activedescendant</code> exists for the case roving cannot
  handle: the user keeps typing in one element while moving through
  others, as in a combobox. The costs are yours: scroll the active
  option into view, style it from the attribute, give every option an
  id, and point only inside the widget. Screen reader support has
  historically been less even than for real focus, so test it.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;div role="tablist" aria-label="Account settings"&gt;
  &lt;button role="tab" id="tab-profile" aria-selected="true" aria-controls="panel-profile"&gt;Profile&lt;/button&gt;
  &lt;button role="tab" id="tab-billing" aria-selected="false" aria-controls="panel-billing" tabindex="-1"&gt;Billing&lt;/button&gt;
  &lt;button role="tab" id="tab-security" aria-selected="false" aria-controls="panel-security" tabindex="-1"&gt;Security&lt;/button&gt;
&lt;/div&gt;
&lt;div role="tabpanel" id="panel-profile" aria-labelledby="tab-profile" tabindex="0"&gt;Name, photo and bio.&lt;/div&gt;
&lt;div role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" tabindex="0" hidden&gt;Cards and invoices.&lt;/div&gt;
&lt;div role="tabpanel" id="panel-security" aria-labelledby="tab-security" tabindex="0" hidden&gt;Password and two-step sign-in.&lt;/div&gt;
&lt;script&gt;
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    }
    tab.focus();
    console.log("selected " + tab.textContent + ", tabindex " + tabs.map((t) =&gt; t.tabIndex).join(" "));
  }
  for (const tab of tabs) tab.addEventListener("click", () =&gt; select(tab));
  document.querySelector('[role="tablist"]').addEventListener("keydown", (event) =&gt; {
    const i = tabs.indexOf(document.activeElement);
    const last = tabs.length - 1;
    const moves = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select(tabs[moves[event.key]]);
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Click above the tabs, press <kbd>Tab</kbd>, then use the arrows,
  <kbd>Home</kbd> and <kbd>End</kbd>; <kbd>Tab</kbd> again goes to the
  panel. <code>preventDefault</code> stops the arrows scrolling the page.
</p>

<h3>Menu buttons, and why most menus are not menus</h3>
<p>
  ARIA's <code>menu</code> means an <b>application menu</b>, the list of
  commands under "File" or a "More actions" button in a mail client. The
  trigger is a button with <code>aria-haspopup="menu"</code> and
  <code>aria-expanded</code>. <kbd>Enter</kbd>, <kbd>Space</kbd> or
  <kbd>Down</kbd> opens the menu on its first item, <kbd>Up</kbd> on its
  last. The <code>menuitem</code> elements are not Tab stops:
  <kbd>Up</kbd> and <kbd>Down</kbd> move, a typed letter jumps to the
  next item starting with it, <kbd>Escape</kbd> closes and returns focus
  to the button, and <kbd>Tab</kbd> closes the menu and moves on.
</p>
<pre><code>&lt;button id="more" aria-haspopup="menu" aria-expanded="false" aria-controls="more-menu"&gt;More actions&lt;/button&gt;
&lt;ul role="menu" id="more-menu" aria-labelledby="more" hidden&gt;
  &lt;li role="menuitem" tabindex="-1"&gt;Archive&lt;/li&gt;
  &lt;li role="menuitem" tabindex="-1"&gt;Mark as unread&lt;/li&gt;
  &lt;li role="menuitem" tabindex="-1"&gt;Move to...&lt;/li&gt;
&lt;/ul&gt;</code></pre>
<p>
  Now take the "menu" on most websites: a navigation bar whose
  "Products" item drops down a list of links. Mark it up as
  <code>role="menu"</code> and three things break. Each
  <code>menuitem</code> replaces a link's role, so users lose "link" and
  the links list. The items leave the Tab order, so keyboard users, who
  press <kbd>Tab</kbd> on websites, skip the menu unless every arrow key
  was built. And screen readers switch to the behaviour they use for
  desktop applications, which a person browsing a website does not
  expect.
</p>
<p>
  Site navigation is a <b>disclosure</b>: a <code>nav</code> with lists
  of links, and a button with <code>aria-expanded</code> showing each
  sub-list. Links stay links and <kbd>Tab</kbd> works. Keep
  <code>role="menu"</code> for genuine command menus, and then build
  every key.
</p>

<h3>Combobox: a text field with a popup</h3>
<p>
  A combobox is an input with a popup of suggestions, such as an address
  search. It is the hardest common pattern, and its ARIA changed between
  versions, so build to ARIA 1.2, where the <code>combobox</code> role
  goes on the input itself:
</p>
<pre><code>&lt;label for="city"&gt;City&lt;/label&gt;
&lt;input id="city" role="combobox" aria-autocomplete="list"
       aria-expanded="true" aria-controls="city-list" aria-activedescendant="city-2"&gt;
&lt;ul id="city-list" role="listbox" aria-label="Cities"&gt;
  &lt;li id="city-1" role="option" aria-selected="false"&gt;Pune&lt;/li&gt;
  &lt;li id="city-2" role="option" aria-selected="true"&gt;Puducherry&lt;/li&gt;
&lt;/ul&gt;</code></pre>
<ul>
  <li><code>aria-expanded</code> says whether the popup shows; <code>aria-controls</code> points at it, usually a <code>listbox</code>.</li>
  <li><code>aria-autocomplete</code> says what typing does: <code>list</code> filters suggestions, <code>inline</code> completes the text, <code>both</code> does both.</li>
  <li>Focus stays in the input. <kbd>Down</kbd> opens the popup or moves to the next option by changing <code>aria-activedescendant</code>; <kbd>Enter</kbd> accepts; <kbd>Escape</kbd> closes.</li>
</ul>
<p>
  Check first whether you need one. A <code>select</code> covers short
  fixed lists, and <code>datalist</code> gives native suggestions with no
  script, though it cannot be styled and assistive technology support
  varies. For anything richer, with filtering, async results and an
  announced result count, a well-tested library usually beats a
  hand-built widget.
</p>

<h3>Modal dialogs and the dialog element</h3>
<p>
  A <b>modal</b> dialog demands an answer before the user returns to the
  page. Its contract: focus moves in on open; the page behind is out of
  reach of keyboard, pointer and screen reader; <kbd>Escape</kbd>
  closes it; and on close, focus returns to the control that opened it.
  That once took a hand-written focus trap, <code>aria-hidden</code> on
  every sibling, an <kbd>Escape</kbd> handler and a saved opener.
  <code>dialog</code> with <code>showModal()</code> now does it all:
</p>
<ul>
  <li>The dialog goes into the <b>top layer</b>, above any <code>z-index</code>.</li>
  <li>The rest of the page is blocked, as if <code>inert</code>, though no <code>inert</code> attribute is set; <code>::backdrop</code> draws the dimmed layer.</li>
  <li>Focus moves to the first focusable control, or the one with <code>autofocus</code>.</li>
  <li><kbd>Escape</kbd> fires <code>cancel</code>, then closes; <code>preventDefault()</code> on <code>cancel</code> keeps it open.</li>
  <li><code>close(value)</code> sets <code>returnValue</code>, fires <code>close</code>, and in current browsers returns focus to what was focused before <code>showModal()</code>.</li>
</ul>
<p>
  After the last control, <kbd>Tab</kbd> wraps to the first or goes to
  the browser's toolbar, never to the page behind. You still name the
  dialog with <code>aria-labelledby</code> pointing at its heading, give
  it a visible close button, and use <code>role="alertdialog"</code> for
  an urgent confirmation. In a form, <code>method="dialog"</code> closes
  the dialog on submit with the button's <code>value</code> as
  <code>returnValue</code>. <code>show()</code> opens a non-modal dialog,
  with no blocking and no <kbd>Escape</kbd>, for a panel the user works
  beside.
</p>

<div class="predict" data-answer="a" data-run="html">
  <p class="predict__ask">Predict the console output</p>
  <pre><code>&lt;button id="open" type="button"&gt;Edit name&lt;/button&gt;
&lt;dialog id="dlg" aria-labelledby="dlg-title"&gt;
  &lt;h2 id="dlg-title"&gt;Edit name&lt;/h2&gt;
  &lt;label&gt;Name &lt;input id="name" value="Asha"&gt;&lt;/label&gt;
  &lt;button id="cancel" type="button"&gt;Cancel&lt;/button&gt;
  &lt;button id="save" type="button"&gt;Save&lt;/button&gt;
&lt;/dialog&gt;
&lt;script&gt;
  const open = document.getElementById("open");
  const dlg = document.getElementById("dlg");
  open.focus();
  dlg.showModal();
  console.log("after showModal: " + document.activeElement.id);
  open.focus();
  console.log("after open.focus(): " + document.activeElement.id);
  dlg.close("save");
  console.log("after close: " + document.activeElement.id + ", returnValue " + dlg.returnValue);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>after showModal: name, after open.focus(): name, after close: open, returnValue save</code></li>
    <li data-choice="b"><code>after showModal: dlg, after open.focus(): open, after close: open, returnValue save</code></li>
    <li data-choice="c"><code>after showModal: name, after open.focus(): open, after close: open, returnValue save</code></li>
    <li data-choice="d"><code>after showModal: name, after open.focus(): name, after close: body, returnValue (empty)</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>showModal()</code> focuses the first control, the input. The
      opener is now blocked, so <code>focus()</code> on it does nothing.
      <code>close("save")</code> sets the return value and moves focus
      back to the element focused before the dialog opened. (Older
      browsers may skip that last step; save the opener if you support
      them.)
    </p>
  </div>
</div>
<figure>
  <svg viewBox="0 0 700 250" class="dg" role="img" aria-label="The focus journey of a modal dialog. Step 1: focus is on the Edit name button on the page. Step 2: showModal puts the dialog in the top layer, the page behind becomes blocked like inert, and focus moves to the first control, the Name field. Tab cycles through Name, Cancel and Save. Step 3: Escape or close returns focus to the Edit name button.">
    <g class="rough">
      <rect class="box" x="16" y="50" width="190" height="150" rx="10" />
      <rect class="box" x="255" y="30" width="190" height="190" rx="10" />
      <rect class="boxg" x="275" y="70" width="150" height="130" rx="8" />
      <rect class="box" x="494" y="50" width="190" height="150" rx="10" />
      <rect class="boxy" x="40" y="110" width="140" height="36" rx="6" />
      <rect class="boxy" x="290" y="100" width="120" height="26" rx="4" />
      <rect class="boxy" x="518" y="110" width="140" height="36" rx="6" />
    </g>
    <text class="lbl" x="111" y="40" text-anchor="middle">1. Page</text>
    <text class="sm" x="110" y="133" text-anchor="middle">Edit name (focus)</text>
    <line class="ln" x1="208" y1="128" x2="252" y2="128" marker-end="url(#arrow)" />
    <text class="sm" x="230" y="118" text-anchor="middle">showModal</text>
    <text class="lbl" x="350" y="22" text-anchor="middle">2. Top layer</text>
    <text class="sm gr" x="350" y="56" text-anchor="middle">page behind: blocked</text>
    <text class="sm" x="350" y="118" text-anchor="middle">Name (focus)</text>
    <text class="sm" x="350" y="150" text-anchor="middle">Cancel</text>
    <text class="sm" x="350" y="176" text-anchor="middle">Save</text>
    <text class="sm rd" x="350" y="214" text-anchor="middle">Tab cycles inside</text>
    <line class="ln" x1="447" y1="128" x2="490" y2="128" marker-end="url(#arrow)" />
    <text class="sm" x="469" y="118" text-anchor="middle">close</text>
    <text class="lbl" x="589" y="40" text-anchor="middle">3. Page again</text>
    <text class="sm" x="588" y="133" text-anchor="middle">Edit name (focus)</text>
    <text class="sm gr" x="589" y="180" text-anchor="middle">focus returned</text>
  </svg>
  <figcaption>showModal moves focus in and blocks the page; close or Escape brings focus back to the opener.</figcaption>
</figure>
<h4>Containment is not a keyboard trap</h4>
<p>
  WCAG 2.1.2 No Keyboard Trap (Level A): if the keyboard can move focus
  into a component, it must be able to move it out, and if that needs
  more than <kbd>Tab</kbd>, arrows or <kbd>Escape</kbd>, the user must
  be told how. A modal keeps focus inside on purpose but is not a trap,
  because <kbd>Escape</kbd> and the close button always let the user
  out. Real traps:
</p>
<ul>
  <li>A hand-made focus trap still listening after its dialog closed.</li>
  <li>An editor that captures <kbd>Tab</kbd> to indent with no documented way out.</li>
  <li>A <code>blur</code> handler that refocuses an invalid field until it is fixed.</li>
  <li>A third-party widget in an <code>iframe</code> that swallows keys.</li>
</ul>

<div class="try" data-run="html">
  <pre><code>&lt;button id="open" type="button"&gt;Delete project&lt;/button&gt;
&lt;p&gt;&lt;a href="#help"&gt;A link on the page behind&lt;/a&gt;&lt;/p&gt;
&lt;dialog id="confirm" role="alertdialog" aria-labelledby="c-title" aria-describedby="c-desc"&gt;
  &lt;h2 id="c-title"&gt;Delete "Atlas"?&lt;/h2&gt;
  &lt;p id="c-desc"&gt;Its 14 files are removed for everyone.&lt;/p&gt;
  &lt;button type="button" id="keep" autofocus&gt;Keep project&lt;/button&gt;
  &lt;button type="button" id="delete"&gt;Delete&lt;/button&gt;
&lt;/dialog&gt;
&lt;script&gt;
  const dialog = document.getElementById("confirm");
  document.getElementById("open").addEventListener("click", () =&gt; dialog.showModal());
  document.getElementById("keep").addEventListener("click", () =&gt; dialog.close("keep"));
  document.getElementById("delete").addEventListener("click", () =&gt; dialog.close("delete"));
  dialog.addEventListener("cancel", () =&gt; console.log("Escape pressed: cancel event"));
  dialog.addEventListener("close", () =&gt; {
    console.log("closed with " + JSON.stringify(dialog.returnValue) + ", focus on " + document.activeElement.id);
  });
  document.addEventListener("focusin", (event) =&gt; console.log("focus " + (event.target.id || event.target.textContent)));
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Open it with the keyboard, <kbd>Tab</kbd> around, press
  <kbd>Escape</kbd>. <code>autofocus</code> puts focus on the safe choice,
  as a destructive confirmation should.
</p>

<h3>Live regions: speaking without moving focus</h3>
<p>
  Screen readers speak what has focus and what the user reads. "Saved",
  "3 results" or "Upload failed" appearing elsewhere is silent. WCAG
  4.1.3 Status Messages (AA) asks that such messages reach assistive
  technology <em>without</em> moving focus, and a <b>live region</b>
  does that: an element whose content changes are announced.
  <code>aria-live="polite"</code> speaks when the screen reader is idle,
  right for nearly everything; <code>"assertive"</code> may interrupt,
  for what cannot wait, such as a session about to expire;
  <code>"off"</code>, the default, says nothing.
</p>
<p>
  <code>role="status"</code> is a polite region and
  <code>role="alert"</code> an assertive one; both imply
  <code>aria-atomic="true"</code>, and HTML's <code>output</code> is a
  status by default, exactly as Chrome's tree shows them.
  <b>aria-atomic</b> decides how much is read: with <code>false</code>,
  the default for plain <code>aria-live</code>, appending "2 items" to
  "Cart:" says "2 items"; with <code>true</code> the whole region is
  reread, "Cart: 2 items". <code>aria-relevant</code> picks which changes
  count, and its default, additions and text, rarely needs changing.
  <code>aria-busy="true"</code> holds announcements while a region is
  rebuilt in several steps.
</p>

<h4>The region must exist before the content changes</h4>
<p>
  This rule causes more silent regions than any other. A screen reader
  learns of a live region when it enters the tree and then watches it
  for changes. Create the region and fill it in the same moment, and
  there is no "before" to compare with, so many browser and screen
  reader pairs say nothing. Many do announce a <code>role="alert"</code>
  as it is inserted, but not all, so use one pattern for every region:
</p>
<ol>
  <li>Put an empty region in the page from the start: <code>&lt;div role="status" id="status"&gt;&lt;/div&gt;</code>.</li>
  <li>When something happens, set its text.</li>
  <li>To repeat an identical message, clear the region and set it again a moment later, so there is a change.</li>
</ol>
<p>
  The same logic explains other silences. A region inside
  <code>display: none</code> is not in the tree, and revealing a region
  that already holds text is not a change of content. A whole chat log
  or results list marked live narrates every row; wrap the message, not
  the page.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;button type="button" id="add"&gt;Add to basket&lt;/button&gt;
&lt;button type="button" id="late"&gt;Insert a region that already has text&lt;/button&gt;
&lt;div id="basket-status" role="status"&gt;&lt;/div&gt;
&lt;script&gt;
  let count = 0;
  const region = document.getElementById("basket-status");
  document.getElementById("add").addEventListener("click", () =&gt; {
    count++;
    region.textContent = count + (count === 1 ? " item" : " items") + " in your basket";
    console.log("existing region now says: " + region.textContent);
  });
  document.getElementById("late").addEventListener("click", () =&gt; {
    const fresh = document.createElement("div");
    fresh.setAttribute("role", "status");
    fresh.textContent = "This message arrived with its region";
    document.body.append(fresh);
    console.log("inserted a new region with its text: often not announced");
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  The console shows what changed; with NVDA or VoiceOver on, the first
  button is announced each time and the second, in many combinations,
  is not. Exercise 2 models these rules.
</p>

<h3>Focus management in single-page apps</h3>
<p>
  A normal link loads a new document: the screen reader announces its
  title, reading starts at the top and focus resets. A single-page app
  swaps content with script, and none of that happens. The user who
  activated "Orders" hears nothing, and focus stays on the link or, if
  the old view was removed, falls to the <code>body</code>, so the next
  <kbd>Tab</kbd> starts somewhere arbitrary. Do on purpose what the
  browser did for free: update <code>document.title</code>, then focus
  the new view's <code>h1</code>, made focusable with
  <code>tabindex="-1"</code>:
</p>
<pre><code>function afterRouteChange(route) {
  document.title = route.title + " | Shop";
  const heading = document.querySelector("main h1");
  heading.setAttribute("tabindex", "-1");   <span class="c">// focusable by script, not a Tab stop</span>
  heading.focus();                           <span class="c">// the screen reader reads "Orders, heading level 1"</span>
}</code></pre>
<p>
  Focusing the heading announces it and makes the next <kbd>Tab</kbd>
  start in the new content. Some teams focus a skip link
  or <code>main</code> instead, and some frameworks ship a <b>route
  announcer</b>, a live region that reads the new title. Any of these
  works if consistent; doing nothing is the wrong answer. When only part
  of a view changes, such as a filtered list, leave focus alone and
  announce the count in a status region.
</p>
<p>
  The same rule covers removals: when the focused element is removed,
  <code>document.activeElement</code> becomes the body and the user
  loses their place. Delete a row and focus the next row's control (or
  the previous, or the list heading if it is empty); close a popup and
  focus its trigger.
</p>

<h3>Errors, a recap</h3>
<p>
  <a href="/html/html-constraint-validation">The Constraint Validation
  API</a> covers native rules and messages. On the accessibility side,
  an error must be tied to its field and noticed: set
  <code>aria-invalid="true"</code> after the user has tried, link the
  message with <code>aria-describedby</code>, and say it in text, not
  only colour (WCAG 3.3.1, Level A). On submit, focus the first invalid
  field or an error summary whose links lead to each field. Errors shown
  while typing belong in a polite region; an <code>alert</code> on every
  keystroke is noise. <code>aria-errormessage</code> exists, but support
  has lagged, so <code>aria-describedby</code> stays the dependable link.
</p>

<h3>Reduced motion and other user preferences</h3>
<p>
  Operating systems let people ask for less motion, more contrast or a
  dark theme, and pages see those wishes as <code>prefers-*</code> media
  features. Parallax and zooming transitions can make people with
  vestibular disorders dizzy or sick, so
  <code>prefers-reduced-motion: reduce</code> matters most. Styling it
  belongs in CSS, covered in
  <a href="/css/css-transitions-animations">Transitions &amp;
  animations</a>; from script, ask <code>matchMedia</code>:
</p>
<pre><code>const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
function scrollToResults(target) {
  target.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" });
}
reduce.addEventListener("change", () =&gt; console.log("reduced motion: " + reduce.matches));</code></pre>
<p>
  "Reduced" is not "none": a fade can replace a slide. Also test
  <code>forced-colors: active</code>, which is on when a Windows contrast
  theme replaces your colours, so icons and focus rings must survive it.
  WCAG's related criteria are 2.2.2 Pause, Stop, Hide (A), 2.3.1 Three
  Flashes (A) and 2.3.3 Animation from Interactions (AAA).
</p>

<h3>Testing: what automation can and cannot see</h3>
<p>
  I3 gave the five-pass routine; here is <em>why</em> automation is only
  one pass. A rule engine such as axe-core can
  decide anything that is a property of the markup and styles at one
  moment, and nothing about behaviour over time or about meaning.
</p>
<table>
  <tr><th>A tool can flag</th><th>Only a person can judge</th></tr>
  <tr><td>A <code>tab</code> outside a <code>tablist</code></td><td>Whether the arrow keys move between tabs</td></tr>
  <tr><td><code>aria-expanded="yes"</code></td><td>Whether <code>aria-expanded</code> changes when the panel opens</td></tr>
  <tr><td><code>aria-labelledby</code> naming a missing id</td><td>Whether the name makes sense: "Button 3" passes</td></tr>
  <tr><td>A focusable element inside <code>aria-hidden</code></td><td>Whether focus returns when a dialog closes</td></tr>
  <tr><td>A button with no name; low contrast</td><td>Whether a live region says the right thing, or anything</td></tr>
</table>
<p>
  Studies that plant known barriers on a test page find even the best
  tools catch well under half. A clean scan means "no mechanical
  errors", not "accessible". Exercise 4 builds a checker for the left
  column; every rule it can write reads one snapshot.
</p>
<p>
  For the right column, test each widget against its contract: every key
  in its APG table, focus visible throughout and returned after every
  close. Then a screen reader on your users' platforms, typically NVDA or
  JAWS with Chrome or Firefox, VoiceOver with Safari on macOS and iOS,
  and TalkBack on Android, listening for role, name and state on every
  widget and for every status message. Screen readers have a reading
  mode in which arrows read the page; on widgets such as listboxes,
  menus and grids they pass keys to your script instead, another reason
  the role must match the keys you built. In automated tests, query by
  role and name, as Testing Library's
  <code>getByRole("tab", { name: "Billing", selected: true })</code>
  does, so a broken role breaks the test.
</p>

<h3>The legal context</h3>
<p>
  Accessibility is also a legal duty in many places (this is
  orientation, not legal advice).
</p>
<ul>
  <li><b>European Union.</b> The European Accessibility Act, Directive (EU) 2019/882, has applied since 28 June 2025 to certain products (computers, phones, self-service terminals, e-readers) and services (e-commerce, consumer banking, e-books, electronic communications, passenger transport ticketing), including from companies outside the EU selling into it. Microenterprises, under 10 staff and at most 2 million euros of turnover or balance sheet, are exempt for services. The benchmark is the European standard EN 301 549, whose web requirements follow WCAG 2.1 AA.</li>
  <li><b>United States.</b> The ADA (1990) predates the web. The Department of Justice has long said Title III, covering businesses open to the public, applies to their websites, but sets no technical standard for them, and thousands of lawsuits a year fill the gap, usually measured against WCAG 2.1 AA. A 2024 Title II rule adopts WCAG 2.1 AA for state and local governments, with deadlines from 2026. Federal agencies follow Section 508, which incorporates WCAG 2.0 AA.</li>
</ul>
<p>
  The common thread is WCAG AA, so building to 2.2 AA, as I3 advised,
  meets the 2.1 benchmarks these laws name.
</p>

<h3>Interview questions</h3>

<h4>1. Build an accessible tabs component. Walk me through it.</h4>
<p>
  <b>Model answer.</b> "Roles <code>tablist</code>, <code>tab</code> and
  <code>tabpanel</code>; each tab has <code>aria-selected</code> and
  <code>aria-controls</code>, each panel is labelled by its tab, and the
  list has a name. The list is one Tab stop by roving tabindex: the
  selected tab has 0, the rest -1. Left and Right move and wrap, Home
  and End jump, and Tab leaves for the panel. The tabs are real buttons,
  so clicks and Enter work."
</p>
<p>
  <b>Follow-up: automatic or manual activation?</b> "Automatic when the
  panels are already in the page, since it saves a key press. Manual
  when showing a panel is slow, such as a fetch, or arrowing past three
  tabs starts three requests. In manual mode Enter or Space selects, and
  the 0 stays on the selected tab, so Tab back in lands on the panel
  being shown."
</p>

<h4>2. Our site navigation uses role="menu" for its dropdowns. Is that right?</h4>
<p>
  <b>Model answer.</b> "Almost certainly not. <code>menu</code> is an
  application menu of commands: it promises arrow keys, takes the items
  out of the Tab order and replaces each link's role with
  <code>menuitem</code>. Navigation should be a <code>nav</code> with
  lists of links and a disclosure button with
  <code>aria-expanded</code> per dropdown."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "yes, the design calls it a menu". The word in the design file
  does not pick the role; the behaviour does. Keep
  <code>role="menu"</code> and you owe every key in its contract, while
  Tab users who never press an arrow skip the whole navigation.
</div>
<p>
  <b>Follow-up: when is role="menu" right?</b> "For commands in a web
  app: a 'More actions' button in a mail client, a context menu, a
  toolbar overflow. The items do things rather than go places, users
  expect desktop keys, and I build them all: open on Enter, Space and
  Down, arrows and type-ahead inside, Escape back to the button, Tab to
  close."
</p>

<h4>3. How do you build a modal dialog today?</h4>
<p>
  <b>Model answer.</b> "With <code>dialog</code> and
  <code>showModal()</code>: top layer, the rest of the page blocked from
  focus, clicks and the tree, focus moved in, Escape to close. I name it
  with <code>aria-labelledby</code> pointing at its heading, add a
  visible close button, put <code>autofocus</code> on the safest control
  of a destructive confirmation, and check focus returns to the opener."
</p>
<p>
  <b>Follow-up: is keeping focus inside a modal a keyboard trap?</b> "No.
  WCAG 2.1.2 forbids focus that cannot leave by keyboard. A modal keeps
  focus in on purpose but always lets the user out with Escape or the
  close button. A trap has no exit, like a focus-trap listener left
  running after the dialog closed, or an editor that swallows Tab."
</p>

<h4>4. A "Saved" toast appears, but screen reader users never hear it. Why?</h4>
<p>
  <b>Model answer.</b> "Most likely the toast mounts a new
  <code>role="status"</code> element with 'Saved' already inside. Screen
  readers report changes to regions they already track, so there is
  nothing to announce. I keep one empty status region from page load and
  set its text on save, check it is not inside <code>display:
  none</code>, and keep the toast up long enough to read."
</p>
<p>
  <b>Follow-up: polite or assertive?</b> "Polite: 'Saved' can wait until
  the screen reader is idle. Assertive interrupts whatever is being read,
  so I keep it for things that need action now, like a session about to
  expire. Overused, it makes the page talk over the user."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>"The screen reader says tab, but the arrows do nothing": a role without its keyboard model.</li>
  <li>"Keyboard users skip the whole menu": <code>role="menu"</code> on navigation.</li>
  <li>"After closing the popup, focus jumps to the top": focus not returned, or the focused element removed.</li>
  <li>"The message shows, but nobody hears it": a live region created with its content, or hidden.</li>
  <li>"After navigating, the screen reader says nothing": a route change with no focus move or announcement.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "ARIA only changes what
  the accessibility tree says; it never adds focus, keys or behaviour.
  So I start with native elements, <code>button</code>,
  <code>details</code>, <code>dialog</code> with
  <code>showModal()</code>. For a pattern HTML lacks I follow the APG
  keyboard model, Tab between widgets and arrows within, with roving
  tabindex, or <code>aria-activedescendant</code> when focus must stay in
  an input. Status messages go into a live region that exists before the
  message, and after a route change or removal I move focus somewhere
  meaningful. Then I test behaviour by hand, because tools only see a
  snapshot."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say the three things ARIA never provides, and show it with <code>aria-disabled</code> against <code>disabled</code>.</li>
    <li>Pick between <code>aria-expanded</code>, <code>aria-pressed</code>, <code>aria-checked</code>, <code>aria-selected</code> and <code>aria-current</code>, and say why absent differs from <code>"false"</code> for <code>aria-expanded</code>.</li>
    <li>Build tabs with roving tabindex and trace the tabindex values through arrow, Home and End keys.</li>
    <li>Say when <code>aria-activedescendant</code> is the right choice and what it costs.</li>
    <li>Explain why a site's navigation dropdown is a disclosure, not <code>role="menu"</code>.</li>
    <li>List what <code>showModal()</code> does for you, and tell containment from a keyboard trap.</li>
    <li>Make a live region announce reliably, and choose polite or assertive.</li>
    <li>Move focus correctly after a route change and after deleting the focused item.</li>
    <li>Sort checks into those a tool can make and those that need a person, and say why.</li>
    <li>Name the European Accessibility Act and the ADA, and the WCAG level they point to.</li>
  </ul>
</div>`,
};
