import type { Chapter } from "../types";

export const htmlProgressiveEnhancement: Chapter = {
  id: "html-progressive-enhancement",
  num: "I7",
  title: "Progressive enhancement",
  short: "Progressive enhancement",
  levels: ["intermediate"],
  prerequisites: [
    "html-forms-basics",
    "html-attributes",
    "html-forms-depth",
    "html-accessibility-fundamentals",
    "dom-events",
    "basic-async",
  ],
  practice: ["ex-htmlpe-has-feature", "ex-htmlpe-tier", "ex-htmlpe-choose-implementation", "ex-htmlpe-get-url"],
  ready: true,
  subtitle:
    "Build the version that works with HTML alone, then let CSS and JavaScript make it better. When a layer fails, the one below still works.",
  body: `<h3>Three layers, built from the bottom</h3>
<p>
  A page reaches the user in pieces: the HTML, then the style sheets,
  then the scripts, which must also be parsed and run. Each piece can
  be slow, and each can fail on its own. Progressive enhancement is a
  way of building that plans for this.
</p>
<p>
  The idea fits in one rule: <b>build the core task with HTML alone,
  then add CSS for presentation, then add JavaScript for behaviour, and
  make each layer optional, so the one below works without it.</b> "Core task" means
  the thing the page exists for: read the article, find a product,
  delete the comment. If HTML alone does that, a missing style sheet
  leaves an ugly page that works, and a missing script a plainer page
  that works. Nothing above the baseline may be the only way to finish
  the job.
</p>
<figure>
  <svg viewBox="0 0 700 300" class="dg" role="img" aria-label="Three stacked layers. At the bottom, HTML: content, links and forms, the core task. In the middle, CSS: layout and look. On top, JavaScript: faster and richer behaviour. Arrows on the right show that if JavaScript fails the user keeps a styled page that works, and if CSS also fails the user keeps a plain page that works.">
    <g class="rough">
      <rect class="boxg" x="30" y="200" width="380" height="70" rx="8" />
      <rect class="box" x="30" y="115" width="380" height="70" rx="8" />
      <rect class="boxy" x="30" y="30" width="380" height="70" rx="8" />
    </g>
    <text class="lbl" x="50" y="60">3. JavaScript: behaviour</text>
    <text class="sm" x="50" y="82">live results, no page loads, nicer controls</text>
    <text class="lbl" x="50" y="145">2. CSS: presentation</text>
    <text class="sm" x="50" y="167">layout, colour, type, states</text>
    <text class="lbl" x="50" y="230">1. HTML: content and the core task</text>
    <text class="sm" x="50" y="252">text, links, forms that a server answers</text>
    <line class="lnr" x1="430" y1="65" x2="500" y2="65" />
    <text class="sm rd" x="510" y="60">script fails:</text>
    <text class="sm" x="510" y="78">styled page, still works</text>
    <line class="lnr" x1="430" y1="150" x2="500" y2="150" />
    <text class="sm rd" x="510" y="145">CSS fails too:</text>
    <text class="sm" x="510" y="163">plain page, still works</text>
    <line class="lng" x1="430" y1="235" x2="500" y2="235" />
    <text class="sm gr" x="510" y="230">the floor:</text>
    <text class="sm" x="510" y="248">any browser, any reader</text>
  </svg>
  <figcaption>Each layer sits on the one below and may be missing. The core task lives on the bottom layer, so losing the top two costs comfort, not the job.</figcaption>
</figure>
<p>
  The layers match how browsers treat errors. HTML is forgiving: an
  unknown element renders as a plain inline box and an unknown
  attribute is ignored. CSS is forgiving: a declaration the browser does
  not understand is dropped and the rest of the rule applies.
  JavaScript is not. Syntax the engine does not know stops the whole
  file, and an uncaught exception stops the rest of that script. So the
  core task goes in the forgiving layer.
</p>
<p>
  You have met the habit already: in
  <a href="/html/html-attributes">Attributes</a>, an unknown input
  <code>type</code> falls back to text, and
  <a href="/html/html-forms-depth">Forms in depth</a> kept a real
  <code>action</code> on a form a script submits with
  <code>fetch</code>. This chapter makes it a method.
</p>

<h3>Graceful degradation, the other direction</h3>
<p>
  The older idea, <b>graceful degradation</b>, starts at the other
  end: build the full experience for capable browsers, then patch it
  to fail less badly in weaker ones. The order shows in the result.
</p>
<table>
  <tr><th></th><th>Progressive enhancement</th><th>Graceful degradation</th></tr>
  <tr><td>Starting point</td><td>The simplest version that does the job</td><td>The richest version, in the best browser</td></tr>
  <tr><td>Question asked</td><td>"What can I add, and where is it supported?"</td><td>"What breaks, and how do I soften it?"</td></tr>
  <tr><td>When JS is missing</td><td>Designed for: the baseline was built first</td><td>Often an afterthought: a message, or a partial page</td></tr>
  <tr><td>Typical failure</td><td>Some polish missing in older browsers</td><td>A blank area or a dead button nobody tested</td></tr>
  <tr><td>Extra cost</td><td>A server path for every core action</td><td>Fallbacks bolted on per feature, often skipped</td></tr>
</table>
<p>
  The weakness of degradation is the schedule: the fallback is written
  last, under deadline, in a fast browser, so it is the first thing
  cut. With enhancement the baseline is written first, so it exists by
  construction.
</p>
<p>
  Degradation still has a place. A canvas photo editor or a
  multiplayer game has no meaningful version without script. There the
  honest baseline is a server-rendered page that says what the product
  is, shows what content it can, and explains what is missing, instead
  of a white screen.
</p>

<h3>Why JavaScript fails in practice</h3>
<p>
  "Who turns JavaScript off?" Very few people. But that is the rarest
  way for a script not to run. The common ways are accidents:
</p>
<ul>
  <li><b>The network.</b> A phone on a train loses signal halfway
  through the bundle, a CDN has an outage, or a proxy blocks the host
  the script comes from. The HTML arrived; the script did not.</li>
  <li><b>Errors.</b> One uncaught exception stops the rest of its
  script. An API returning <code>null</code> where an object was
  expected, or a third-party widget that throws while setting up, takes
  down every listener registered after it.</li>
  <li><b>Old engines.</b> If the bundle uses syntax an engine cannot
  parse, the whole file is rejected. Not one feature works.</li>
  <li><b>Extensions.</b> Content blockers block files by name and host;
  a script called <code>tracking.js</code> may never load, and code
  that waits for it waits forever.</li>
  <li><b>Slow devices.</b> On a cheap phone a big bundle can take
  seconds to run after the page is drawn. In that gap the buttons are
  tappable but have no listeners, so each tap does what the bare HTML
  says: for a <code>div</code> with a click handler, nothing.</li>
  <li><b>Crawlers and previews.</b> Most link-preview fetchers read the
  HTML without running scripts. Search crawlers can render JavaScript,
  but later and not always, so script-only content is at risk.</li>
  <li><b>Choice.</b> Some people do disable scripts, for privacy or
  speed.</li>
</ul>
<p>
  Across thousands of visits a day, some run without your script, or
  without all of it, and you do not choose which. You only choose what
  they see.
</p>
<div class="predict" data-answer="c" data-run="html">
  <p class="predict__ask">Predict what the console shows</p>
  <pre><code>&lt;button id="buy"&gt;Buy now&lt;/button&gt;
&lt;script&gt;
  console.log("A: app starts");
  analytics.track("view");   <span class="c">// the analytics script was blocked</span>
  console.log("B: tracking done");
  document.getElementById("buy").addEventListener("click", () =&gt; console.log("buying"));
&lt;/script&gt;
&lt;script&gt;
  console.log("C: second script");
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>A: app starts, B: tracking done, C: second script</code></li>
    <li data-choice="b"><code>A: app starts, then a ReferenceError, and nothing else</code></li>
    <li data-choice="c"><code>A: app starts, then a ReferenceError, then C: second script</code></li>
    <li data-choice="d"><code>Only a ReferenceError: the whole page stops before A</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Statements run in order, so A prints. <code>analytics</code> was
      never defined, because the file that defines it was blocked, so
      that line throws an uncaught <code>ReferenceError</code> and the
      rest of that script is abandoned: B never prints and the Buy
      button never gets its listener. Each <code>script</code> element
      is run separately, so the second one still runs and prints C.
      Click Buy now in the preview: nothing happens. Had Buy been a form
      that posts to the server, it would still work.
    </p>
  </div>
</div>

<h3>Start from links and forms</h3>
<p>
  HTML has two built-in ways to ask a server for something: following
  a link and submitting a form. Every baseline is built from them, with
  the rule from <a href="/html/html-forms-basics">Forms basics</a>:
  reading is <code>GET</code> (a link, or a form that puts its fields
  in the URL), and changing something is <code>POST</code> (a form that
  puts them in the body). That works in every browser ever made.
</p>
<p>
  The pattern for enhancing any of them is the same four steps:
</p>
<ol>
  <li>Write the link or form so that it works with a page load, and
  make the server handle it.</li>
  <li>In the script, listen for the same click or submit.</li>
  <li>Check that you can do better (the features exist, the element is
  the one you want), and only then call
  <code>event.preventDefault()</code>.</li>
  <li>Do the same job in place, and if that fails, hand the job back to
  the browser.</li>
</ol>
<p>
  Three common features show how it plays out.
</p>

<h4>A search form</h4>
<pre><code>&lt;form action="/search" method="get" role="search"&gt;
  &lt;label for="q"&gt;Search recipes&lt;/label&gt;
  &lt;input id="q" name="q" type="search"&gt;
  &lt;button&gt;Search&lt;/button&gt;
&lt;/form&gt;</code></pre>
<p>
  The baseline loads <code>/search?q=dal</code>, a results page with a
  URL that can be bookmarked, shared and returned to with Back. The
  enhancement shows results as the user types: listen for
  <code>input</code>, wait a moment between keys, fetch the same URL
  asking for JSON, and draw the results. Keep the address bar honest
  with <code>history.replaceState</code> and the same <code>?q=</code>
  URL, so a shared link opens the same results.
</p>

<h4>A delete button</h4>
<pre><code>&lt;form action="/comments/42/delete" method="post"&gt;
  &lt;button&gt;Delete comment&lt;/button&gt;
&lt;/form&gt;</code></pre>
<p>
  A delete changes data, so it is a <code>POST</code> form, never a
  link: a link would be followed by prefetchers, link checkers and
  crawlers. The server deletes and redirects back with <code>303 See
  Other</code>. That is Post/Redirect/Get: the landing page was fetched
  with <code>GET</code>, so reload does not delete again. The
  enhancement sends the same <code>POST</code> with <code>fetch</code>
  and removes the comment in place. The worked example at the end
  builds it fully.
</p>

<h4>A filter</h4>
<p>
  A product list with a colour filter is a search form in disguise: a
  <code>GET</code> form whose fields are a select and some checkboxes,
  plus an Apply button. Without script, choosing a colour and pressing
  Apply loads <code>/products?colour=red</code>. With script, the list
  can filter itself the moment the choice changes, so the script hides
  the Apply button. The script hides it, not the style sheet: if CSS
  hid it and the script failed, the form could not be submitted.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;form id="filter" action="/products" method="get"&gt;
  &lt;label&gt;Colour
    &lt;select name="colour"&gt;
      &lt;option value=""&gt;Any&lt;/option&gt;
      &lt;option&gt;red&lt;/option&gt;
      &lt;option&gt;blue&lt;/option&gt;
    &lt;/select&gt;
  &lt;/label&gt;
  &lt;button class="apply"&gt;Apply&lt;/button&gt;
&lt;/form&gt;
&lt;ul id="list"&gt;
  &lt;li data-colour="red"&gt;Red mug&lt;/li&gt;
  &lt;li data-colour="blue"&gt;Blue mug&lt;/li&gt;
  &lt;li data-colour="red"&gt;Red scarf&lt;/li&gt;
&lt;/ul&gt;
&lt;script&gt;
  <span class="c">// Delete this whole script and show it again: Apply then submits the form.</span>
  const form = document.getElementById("filter");
  const items = document.querySelectorAll("#list li");
  form.querySelector(".apply").hidden = true;

  function apply() {
    const colour = new FormData(form).get("colour");
    let shown = 0;
    for (const li of items) {
      li.hidden = colour !== "" &amp;&amp; li.dataset.colour !== colour;
      if (!li.hidden) shown++;
    }
    <span class="c">// On a real page: history.replaceState(null, "", url)</span>
    const url = form.action + "?" + new URLSearchParams(new FormData(form));
    console.log("showing " + shown + "; same URL as the baseline: " + url);
  }
  form.addEventListener("change", apply);
  form.addEventListener("submit", (event) =&gt; { event.preventDefault(); apply(); });
&lt;/script&gt;</code></pre>
</div>
<p>
  Choose red and the console shows two items and the URL the baseline
  would have loaded. Then delete the script and run it again: the Apply
  button is back, and pressing it submits the form (the preview logs
  the submission instead of sending it). Same form, same URL, two
  levels of comfort.
</p>
<p>
  The script built nothing: the form, options and list were already in
  the HTML. That is the test of a good enhancement: delete it, and
  nothing the user needs is gone.
</p>

<h3>Interactive HTML that needs no script</h3>
<p>
  Many widgets that once needed script are now elements. The browser
  supplies behaviour, keyboard handling and roles, and they work when
  your script does not: the same reason
  <a href="/html/html-accessibility-fundamentals">Accessibility
  fundamentals</a> preferred a real <code>button</code> to a
  <code>div</code>.
</p>

<h4>details and summary</h4>
<pre><code>&lt;details&gt;
  &lt;summary&gt;Delivery and returns&lt;/summary&gt;
  &lt;p&gt;Free delivery over 500 rupees. Returns within 30 days.&lt;/p&gt;
&lt;/details&gt;</code></pre>
<p>
  The <code>summary</code> is always shown and acts as a button; the
  rest shows or hides when it is activated by mouse, <kbd>Enter</kbd>
  or <kbd>Space</kbd>. The <code>open</code> attribute holds the state,
  and a <code>toggle</code> event fires after each change. Giving several
  <code>details</code> elements the same <code>name</code> makes them an
  exclusive group, where opening one closes the others: an accordion
  with no script. That grouping is newer than the element itself; in a
  browser without it, every panel simply opens on its own, which is a
  fine fallback.
</p>

<h4>dialog</h4>
<p>
  <code>&lt;dialog&gt;</code> is a box that is hidden until opened. A
  script opens it with <code>show()</code> (non-modal: the page behind
  stays usable) or <code>showModal()</code> (modal: drawn in the top
  layer above everything, with a <code>::backdrop</code>, the rest of
  the page made inert, focus moved inside, and <kbd>Esc</kbd> closing
  it). Closing needs no script at all, through a form:
</p>
<pre><code>&lt;dialog id="confirm"&gt;
  &lt;p&gt;Delete this comment?&lt;/p&gt;
  &lt;form method="dialog"&gt;
    &lt;button value="cancel"&gt;Cancel&lt;/button&gt;
    &lt;button value="delete"&gt;Delete&lt;/button&gt;
  &lt;/form&gt;
&lt;/dialog&gt;</code></pre>
<p>
  A form with <code>method="dialog"</code> sends nothing. Submitting it
  closes its dialog, sets the dialog's <code>returnValue</code> to the
  submitting button's <code>value</code> (here <code>"delete"</code> or
  <code>"cancel"</code>), and fires <code>close</code>.
</p>
<p>
  The <code>closedby</code> attribute says which user actions may close
  the dialog. <code>any</code> allows a click outside the dialog (called
  light dismiss) as well as <kbd>Esc</kbd>; <code>closerequest</code>
  allows <kbd>Esc</kbd> and other platform close gestures, such as the
  Android back gesture, but not a click outside; <code>none</code>
  allows only your own buttons and scripts. Without the attribute, a
  dialog opened with <code>showModal()</code> behaves as
  <code>closerequest</code> and one opened with <code>show()</code> as
  <code>none</code>. <code>closedby</code> is newer than
  <code>dialog</code> and not in every browser yet; where it is missing
  the attribute is ignored and you get those defaults, which is
  again a safe fallback.
</p>

<h4>popover and popovertarget</h4>
<p>
  The <a href="/html/html-attributes">attributes chapter</a> introduced
  <code>popover</code>: any element with it is hidden until shown, then
  drawn in the top layer. What matters here is that a button can show
  it with no script:
</p>
<pre><code>&lt;button popovertarget="help"&gt;What is GST?&lt;/button&gt;
&lt;div id="help" popover&gt;A tax added to the price of most goods and services.&lt;/div&gt;</code></pre>
<p>
  The button toggles it; <code>popovertargetaction="show"</code> or
  <code>"hide"</code> makes it one-way. An <code>auto</code> popover,
  the default, closes on <kbd>Esc</kbd> or a click outside, and opening
  one closes other open auto popovers that are not its ancestors. Use a
  popover for menus and tips that do not block the page, and a modal
  dialog when the user must answer before going on.
</p>

<h4>Invoker commands: command and commandfor</h4>
<p>
  A modal dialog still needs script to call <code>showModal()</code>.
  The invoker commands API closes that gap with two button
  attributes:
  <code>commandfor</code> names the target element's id, and
  <code>command</code> names what to do to it.
</p>
<pre><code>&lt;button type="button" commandfor="confirm" command="show-modal"&gt;Delete&lt;/button&gt;
&lt;dialog id="confirm"&gt;
  &lt;p&gt;Delete this comment?&lt;/p&gt;
  &lt;button type="button" commandfor="confirm" command="close"&gt;Cancel&lt;/button&gt;
&lt;/dialog&gt;</code></pre>
<p>
  The built-in commands are <code>show-modal</code>, <code>close</code>
  and <code>request-close</code> for dialogs, and
  <code>show-popover</code>, <code>hide-popover</code> and
  <code>toggle-popover</code> for popovers.
  (<code>request-close</code> behaves like the user pressing
  <kbd>Esc</kbd>: it fires a cancellable <code>cancel</code> event
  first.) A command that starts with two hyphens, such as
  <code>--next-slide</code>, is a custom command: the browser does
  nothing itself but fires a <code>command</code> event on the target,
  whose <code>command</code> property holds the name and whose
  <code>source</code> is the button, so one listener serves every
  button that points at the component.
</p>
<p>
  Two cautions. First, write <code>type="button"</code>. In a form, a
  command button without a type is ambiguous: Chromium does nothing and
  logs a warning, and a browser that does not know the attributes
  submits the form. Second, support: invoker commands
  shipped in Chromium-based browsers in 2025 and have been arriving in
  the other engines since, so check current support before you depend
  on them. Where they are missing the button does nothing, so the
  action must not be essential, or a small script must detect the
  feature (see below) and call <code>showModal()</code> itself.
</p>
<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict what the console shows (in a browser with invoker commands)</p>
  <pre><code>&lt;output id="count"&gt;0&lt;/output&gt;
&lt;button type="button" commandfor="count" command="--add"&gt;One&lt;/button&gt;
&lt;button type="button" commandfor="count" command="add"&gt;Two&lt;/button&gt;
&lt;form&gt;
  &lt;button commandfor="count" command="--add"&gt;Three&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  const count = document.getElementById("count");
  count.addEventListener("command", (event) =&gt; {
    console.log(event.command + " from " + event.source.textContent);
  });
  for (const button of document.querySelectorAll("button")) button.click();
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>--add from One, add from Two, --add from Three</code></li>
    <li data-choice="b"><code>--add from One</code></li>
    <li data-choice="c"><code>--add from One, --add from Three</code></li>
    <li data-choice="d"><code>--add from One, add from Two</code></li>
  </ul>
  <div class="predict__why">
    <p>
      One sends a custom command, because its name starts with
      <code>--</code>, so the target receives a <code>command</code>
      event. Two's <code>add</code> is neither a built-in command nor a
      custom one, so it is invalid and nothing fires. Three is inside a
      form with no <code>type</code>, which makes it ambiguous: the
      browser takes no action and warns in the developer console, which
      the preview does not show. Without invoker commands, nothing is
      logged and Three would submit its form.
    </p>
  </div>
</div>
<table>
  <tr><th>Element</th><th>Opens without script</th><th>Closes without script</th><th>Still needs script for</th></tr>
  <tr><td><code>details</code></td><td>Yes, the summary</td><td>Yes, the summary</td><td>Remembering state across visits</td></tr>
  <tr><td><code>popover</code></td><td>Yes, <code>popovertarget</code></td><td>Yes: button, <kbd>Esc</kbd>, click outside</td><td>Positioning beyond what CSS offers; loading content</td></tr>
  <tr><td><code>dialog</code></td><td>Only with <code>command="show-modal"</code></td><td>Yes: <code>method="dialog"</code>, <kbd>Esc</kbd>, <code>closedby</code></td><td>Acting on <code>returnValue</code>; opening it where commands are unsupported</td></tr>
</table>

<h3>noscript and its limits</h3>
<p>
  <code>&lt;noscript&gt;</code> looks like the obvious tool for a
  baseline: its content is shown only when scripting is disabled.
</p>
<pre><code>&lt;noscript&gt;
  &lt;p&gt;This map needs JavaScript. &lt;a href="/stores"&gt;See the list of stores&lt;/a&gt;.&lt;/p&gt;
&lt;/noscript&gt;</code></pre>
<p>
  The catch is the word "disabled". The browser decides from whether
  scripting is on for the page. When it is, the parser treats the
  content of <code>noscript</code> as raw text and draws none of it,
  even if every script then fails. In every failure on the list above,
  the dropped connection, the blocked file, the uncaught error, the old
  engine, scripting is on, so <code>noscript</code> shows nothing. It
  covers only the rarest case.
</p>
<p>
  There are two smaller limits. In the <code>head</code>, it may contain
  only <code>link</code>, <code>style</code> and <code>meta</code>
  elements, which is how sites load a fallback style sheet for
  script-free visitors. And because its content is text when scripting
  is on, a script reading <code>noscript.innerHTML</code> gets a string,
  not elements.
</p>
<p>
  The sturdier pattern turns it inside out: put the baseline in the
  page as ordinary HTML and let the script hide or replace it once the
  enhancement works. A store list that the map script hides after
  drawing the map covers every failure. A related trick marks the
  page:
</p>
<pre><code>&lt;html class="no-js"&gt;
&lt;script&gt;document.documentElement.className = "js";&lt;/script&gt;
<span class="c">/* CSS can then style each state */</span>
.js .apply-button { display: none; }</code></pre>
<p>
  The class says "scripting works", not "my bundle loaded", so CSS that
  hides baseline controls under <code>.js</code> has the same hole as
  <code>noscript</code>. Hide them from the script that replaces them,
  as the filter did, or set the class at the end of that script.
</p>

<h3>Feature detection</h3>
<p>
  Enhancement asks one question over and over: "can this browser do
  X?" The wrong way to answer is to read the browser's name and version
  from <code>navigator.userAgent</code> and keep a table of which
  versions support what. User-agent strings are full of historical
  pretence (most claim to be "Mozilla"), browsers deliberately freeze
  or reduce them, the table goes stale every month, and a browser that
  adds the feature next year is still refused. Ask the browser about the
  feature itself instead.
</p>

<h4>Does the thing exist?</h4>
<p>
  Most features are objects, properties or methods, so the test is the
  <code>in</code> operator or a <code>typeof</code> check:
</p>
<pre><code>"IntersectionObserver" in window                     <span class="c">// a constructor on the global</span>
"showModal" in HTMLDialogElement.prototype           <span class="c">// a method on every dialog</span>
"popover" in HTMLElement.prototype                   <span class="c">// a property on every element</span>
"commandForElement" in HTMLButtonElement.prototype   <span class="c">// invoker commands</span>
typeof navigator.share === "function"                <span class="c">// the Web Share API</span></code></pre>
<p>
  Test where the feature lives. A method of dialogs lives on
  <code>HTMLDialogElement.prototype</code>, so you can test it without
  making a dialog. <code>"x" in obj</code> is better than
  <code>if (obj.x)</code>, because a property that exists but holds
  <code>0</code>, <code>""</code> or <code>false</code> is still
  supported, and because reading a property directly off a prototype
  can throw. <code>commandForElement</code> and <code>popover</code>
  are getters that need a real element, so in Chromium
  <code>HTMLButtonElement.prototype.commandForElement</code> throws
  <code>TypeError: Illegal invocation</code>, while
  <code>"commandForElement" in HTMLButtonElement.prototype</code>
  safely says <code>true</code>. Methods such as
  <code>showModal</code> are plain functions and can be read either
  way.
  Guard each step of a long path: if <code>HTMLDialogElement</code>
  itself is missing, <code>HTMLDialogElement.prototype</code> throws a
  <code>ReferenceError</code> before <code>in</code> runs, so check the
  global first or read it through <code>window</code>.
</p>
<p>
  Some features exist as a name but behave differently, and for those
  the only honest test is to try them. The classic case: in some private
  modes <code>localStorage</code> existed but <code>setItem</code>
  threw. So try it:
</p>
<pre><code>function canStore() {
  try {
    localStorage.setItem("__t", "1");
    localStorage.removeItem("__t");
    return true;
  } catch {
    return false;
  }
}</code></pre>
<p>
  For an attribute value, ask an element: set
  <code>input.type = "date"</code> and read it back; a browser without
  date fields says <code>"text"</code>.
</p>

<h4>CSS.supports and @supports</h4>
<p>
  CSS features are tested with <code>CSS.supports()</code>, which takes
  either a property and a value or one condition string, and returns a
  boolean:
</p>
<pre><code>CSS.supports("display", "grid")                <span class="c">// property, value</span>
CSS.supports("(display: grid) and (gap: 1rem)")  <span class="c">// a whole condition</span>
CSS.supports("selector(:has(img))")            <span class="c">// is this selector understood?</span></code></pre>
<p>
  The same conditions work in a style sheet as <code>@supports</code>
  blocks. Often no test is needed: write the fallback declaration first
  and the newer one after it, and each browser keeps the last one it
  understands. Feature queries in depth belong to
  <a href="/css/css-cross-browser">Cross-browser and fallback
  strategies</a>.
</p>
<p>
  Feature detection runs in any JavaScript environment, not only a
  page, so you can try the idea here. The helper below walks a dotted
  path through an object and never throws, and the fake browsers are
  plain objects standing in for <code>window</code>:
</p>
<div class="try">
  <pre><code>function has(root, path) {
  let here = root;
  for (const key of path.split(".")) {
    if (here === null || (typeof here !== "object" &amp;&amp; typeof here !== "function")) return false;
    if (!(key in here)) return false;
    here = here[key];
  }
  return true;
}

const modern = {
  fetch() {},
  HTMLDialogElement: { prototype: { showModal() {}, requestClose() {} } },
  HTMLButtonElement: { prototype: { commandForElement: null } },
};
const older = {
  fetch() {},
  HTMLDialogElement: { prototype: { showModal() {} } },
};

for (const [name, win] of [["modern", modern], ["older", older]]) {
  console.log(name,
    has(win, "fetch"),
    has(win, "HTMLButtonElement.prototype.commandForElement"),
    has(win, "HTMLDialogElement.prototype.requestClose"));
}</code></pre>
</div>
<p>
  Note that <code>commandForElement</code> holds <code>null</code> in
  the modern object, as it does on a real button with no target, and
  the helper still reports it as present. A truthiness check would have
  said the feature was missing.
</p>

<h3>Cutting the mustard</h3>
<p>
  Testing every feature at every use gets noisy. A coarser pattern,
  popularised by the BBC's news team as "cutting the mustard", makes
  two tiers with one test. Every browser gets the core experience:
  server-rendered HTML and a basic style sheet. A short inline script
  checks the features the enhanced code needs, and only if all are
  there does it load the enhancement bundle.
</p>
<pre><code>&lt;script&gt;
  if ("fetch" in window &amp;&amp; "noModule" in HTMLScriptElement.prototype &amp;&amp; "IntersectionObserver" in window) {
    const s = document.createElement("script");
    s.src = "/js/enhance.js";
    document.head.append(s);
  }
&lt;/script&gt;</code></pre>
<p>
  Browsers that fail the test never download the bundle, so they cannot
  be broken by syntax they do not understand, and the bundle can be
  written for modern engines without checks on every line. The test
  should name what the code actually needs, not a version.
</p>
<p>
  Module scripts give a built-in version of the same cut. A browser
  that does not understand <code>type="module"</code> ignores the
  element, because the type is unknown to it, and a browser that does
  understand it skips any script marked <code>nomodule</code>:
</p>
<pre><code>&lt;script type="module" src="/js/enhance.js"&gt;&lt;/script&gt;   <span class="c">// modern engines only</span>
&lt;script nomodule src="/js/legacy-hints.js"&gt;&lt;/script&gt;     <span class="c">// only engines without modules</span></code></pre>
<p>
  Module scripts are also deferred: they run after the document has
  been parsed, so the baseline HTML is on screen first. How script
  loading affects speed is covered in
  <a href="/html/html-performance">Performance</a>.
</p>
<figure>
  <svg viewBox="0 0 700 270" class="dg" role="img" aria-label="Every browser receives the HTML and core CSS and gets the core experience. A mustard test then asks whether the needed features exist. If not, the browser stays on the core tier. If yes, the enhancement script loads; if it runs, the browser gets the enhanced tier, and if it fails, the browser falls back to the core tier, which is already working.">
    <g class="rough">
      <rect class="boxg" x="20" y="100" width="150" height="60" rx="8" />
      <rect class="boxy" x="215" y="100" width="130" height="60" rx="8" />
      <rect class="box" x="395" y="30" width="130" height="60" rx="8" />
      <rect class="boxg" x="565" y="30" width="120" height="60" rx="8" />
      <rect class="boxg" x="395" y="185" width="290" height="60" rx="8" />
    </g>
    <text class="lbl" x="95" y="126" text-anchor="middle">HTML + core CSS</text>
    <text class="sm" x="95" y="146" text-anchor="middle">every browser</text>
    <text class="lbl" x="280" y="126" text-anchor="middle">mustard test</text>
    <text class="sm" x="280" y="146" text-anchor="middle">features present?</text>
    <text class="lbl" x="460" y="56" text-anchor="middle">load enhance.js</text>
    <text class="sm" x="460" y="76" text-anchor="middle">then run it</text>
    <text class="lbl" x="625" y="66" text-anchor="middle">enhanced</text>
    <text class="lbl" x="540" y="211" text-anchor="middle">core tier</text>
    <text class="sm" x="540" y="231" text-anchor="middle">links and forms, already working</text>
    <line class="ln" x1="170" y1="130" x2="210" y2="130" marker-end="url(#arrow)" />
    <line class="lng" x1="345" y1="115" x2="390" y2="70" marker-end="url(#arrow)" />
    <text class="sm gr" x="352" y="84">yes</text>
    <line class="lnr" x1="345" y1="145" x2="390" y2="200" marker-end="url(#arrow)" />
    <text class="sm rd" x="352" y="186">no</text>
    <line class="lng" x1="525" y1="60" x2="560" y2="60" marker-end="url(#arrow)" />
    <text class="sm gr" x="530" y="50">runs</text>
    <line class="lnr dash" x1="460" y1="90" x2="460" y2="180" marker-end="url(#arrow)" />
    <text class="sm rd" x="466" y="140">fails to load or throws</text>
  </svg>
  <figcaption>The core tier is not a fallback screen: it is the page every browser already has. The test and the bundle can only add to it.</figcaption>
</figure>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function tier(win) {
  const needs = ["fetch", "IntersectionObserver", "CSS"];
  if (!needs.every((name) =&gt; name in win)) return "core";
  return win.CSS.supports("display", "grid") ? "enhanced" : "enhanced, flex layout";
}

const a = { fetch: null, IntersectionObserver() {}, CSS: { supports: () =&gt; true } };
const b = { fetch() {}, CSS: { supports: () =&gt; true } };
const c = { fetch() {}, IntersectionObserver: undefined, CSS: { supports: () =&gt; false } };

console.log([a, b, c].map(tier).join(" | "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>enhanced | core | enhanced, flex layout</code></li>
    <li data-choice="b"><code>core | core | enhanced, flex layout</code></li>
    <li data-choice="c"><code>enhanced | core | core</code></li>
    <li data-choice="d"><code>core | core | core</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>in</code> asks whether the key exists, not whether its value
      is truthy. <code>a.fetch</code> is <code>null</code> and
      <code>c.IntersectionObserver</code> is <code>undefined</code>, but
      both keys exist, so both objects pass the mustard test.
      <code>b</code> has no <code>IntersectionObserver</code> key at all,
      so it stays core. <code>c</code> then fails the grid check and gets
      the flex layout. Know exactly what your test measures.
    </p>
  </div>
</div>

<h3>Server-rendered HTML and hydration</h3>
<p>
  Enhancement needs real HTML from the server. If the first response is
  an empty <code>&lt;div id="root"&gt;</code> and a script tag (a
  client-side rendered page), there is no baseline, and every failure
  above becomes a blank page.
</p>
<p>
  Modern frameworks such as React can render the same components on the
  server, so the first response is complete HTML that draws
  immediately. Then the framework's script loads and <b>hydrates</b>
  the page: it runs the components again in the browser, matches the
  result against the HTML already there, and attaches event handlers
  and state to the existing elements. Until hydration finishes, the page
  looks ready but has no handlers: the slow-device gap, built in. How
  and when frameworks render and hydrate is the subject of
  <a href="/react/react-rendering-strategies">Rendering strategies</a>.
</p>
<p>
  What happens in that gap depends on the markup the components
  produce. A <code>button</code> whose only behaviour is an
  <code>onClick</code> handler does nothing before hydration, or if
  hydration fails. A real <code>form</code> with an
  <code>action</code> and <code>method</code>, or a real link, still
  works natively. Some frameworks build on this: a form whose action is
  a server function can submit as an ordinary <code>POST</code> before
  the script is ready (see
  <a href="/react/react-server-actions">Server Actions</a>). So render
  links and forms, and let the framework enhance them.
</p>

<h3>One widget, from baseline to enhanced</h3>
<p>
  Here is the delete button from earlier, built in three passes.
</p>
<p>
  <b>Pass 1, the baseline.</b> Each comment carries a small form. The
  server deletes the comment, then redirects back with
  <code>303</code>, so reload is safe.
</p>
<pre><code>&lt;ul id="comments"&gt;
  &lt;li&gt;
    &lt;p&gt;Great recipe, thanks!&lt;/p&gt;
    &lt;form class="delete" action="/comments/42/delete" method="post"&gt;
      &lt;button&gt;Delete&lt;/button&gt;
    &lt;/form&gt;
  &lt;/li&gt;
&lt;/ul&gt;
&lt;p id="status" role="status"&gt;&lt;/p&gt;</code></pre>
<p>
  <b>Pass 2, the style.</b> CSS lays the button out beside the comment
  and makes it look like a small icon button. The form is still a form.
</p>
<p>
  <b>Pass 3, the behaviour.</b> One listener on the document handles
  every delete form, including ones added later:
</p>
<pre><code>document.addEventListener("submit", async (event) =&gt; {
  const form = event.target.closest("form.delete");
  if (!form || !("fetch" in window)) return;      <span class="c">// not ours, or cannot do better: let it submit</span>
  event.preventDefault();
  const item = form.closest("li");
  item.setAttribute("aria-busy", "true");
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    item.remove();
    document.getElementById("status").textContent = "Comment deleted.";
  } catch {
    form.submit();                                  <span class="c">// hand the job back to the browser</span>
  }
});</code></pre>
<p>
  Three details carry the design. <code>preventDefault()</code> comes
  only once the script knows it can do the job, so a browser without
  <code>fetch</code> simply submits. Everything that can fail
  after that call sits inside <code>try</code>, so no failure leaves the
  user with a cancelled submission and nothing in its place. And the
  fallback is <code>form.submit()</code>, which, as
  <a href="/html/html-forms-depth">Forms in depth</a> showed, skips the
  <code>submit</code> event, so it does not run this listener again and
  loop. The server tells the two kinds of request apart by the
  <code>Accept</code> header: JSON for the script, a redirect for the
  browser. The status paragraph has <code>role="status"</code>, so
  screen readers announce the change that sighted users see.
</p>

<h4>Dry run: four visits to the same page</h4>
<p>
  Trace one press of Delete through four situations. In D, a common
  bug, the handler has an extra line,
  <code>analytics.track("delete")</code>, between
  <code>preventDefault()</code> and <code>try</code>, and the analytics
  script was blocked.
</p>
<table>
  <tr><th>Step</th><th>A: all is well</th><th>B: script never loads</th><th>C: offline when pressed</th><th>D: throw after preventDefault</th></tr>
  <tr><td>1. HTML arrives</td><td>List and forms drawn</td><td>List and forms drawn</td><td>List and forms drawn</td><td>List and forms drawn</td></tr>
  <tr><td>2. Script</td><td>Listener attached</td><td>Nothing attached</td><td>Listener attached</td><td>Listener attached</td></tr>
  <tr><td>3. User presses Delete</td><td>submit event fires</td><td>submit event fires</td><td>submit event fires</td><td>submit event fires</td></tr>
  <tr><td>4. Listener</td><td>Our form, fetch exists: preventDefault</td><td>No listener</td><td>Our form, fetch exists: preventDefault</td><td>preventDefault, then <code>analytics</code> throws ReferenceError</td></tr>
  <tr><td>5. Request</td><td>fetch POST, 200 OK</td><td>Browser POSTs the form</td><td>fetch rejects with TypeError; catch calls <code>form.submit()</code></td><td>None: the listener died before fetch</td></tr>
  <tr><td>6. What the user sees</td><td>Comment removed, "Comment deleted." announced</td><td>Page reloads via 303 without the comment</td><td>Browser's own offline error page; Back returns, nothing lost</td><td>Nothing at all. The button seems broken</td></tr>
  <tr><td>Core task done?</td><td>Yes</td><td>Yes</td><td>As far as the network allows</td><td><b>No</b></td></tr>
</table>
<p>
  Column B is the payoff: a total script failure costs a page load, not
  the feature. Column C shows why the fallback hands back to the
  browser: it already knows how to report and retry a failed
  navigation. Column D is the lesson. Between <code>preventDefault()</code> and the
  moment the job is done, every line is part of the core task, because
  the browser's own behaviour has been switched off. Keep that stretch
  short and inside <code>try</code>, and move anything optional, such as
  analytics, after the job or into its own guarded call.
</p>

<h3>Costs, and how to test</h3>
<p>
  Enhancement is not free. Every core action needs a server path that
  works with a page load, the enhanced path usually needs a second
  response format, and two paths mean two things to test. In return,
  the baseline is what crawlers and previews read, what works before a
  slow bundle finishes, and a safety net during a bad deploy: a broken
  script becomes a slower page instead of an outage.
</p>
<p>
  To test, use the browser's developer tools:
</p>
<ul>
  <li><b>Disable JavaScript</b> (in Chromium, from the command menu) and
  do the core task end to end. This is the baseline test.</li>
  <li><b>Block one request</b> (the network panel can block a URL) to
  see what happens when only the bundle or only a third-party script
  is missing. This is the common failure, and noscript will not
  appear.</li>
  <li><b>Throttle the network and CPU</b> and press buttons while the
  page is still loading, to find the gap before the listeners
  exist.</li>
  <li><b>Throw on purpose</b>: put a <code>throw</code> at the top of
  the bundle in a test build and repeat the core task.</li>
</ul>
<p>
  Validation follows the same layering: built-in checks such as
  <code>required</code> are the baseline, a script improves the
  messages, and the server checks again. The script side is
  <a href="/html/html-constraint-validation">The Constraint Validation
  API</a>.
</p>

<h3>Interview questions</h3>

<h4>1. What is progressive enhancement, and how is it different from graceful degradation?</h4>
<p>
  <b>Model answer.</b> "Progressive enhancement starts with a version
  that does the core task in plain HTML, links and forms handled by the
  server, then adds CSS for presentation and JavaScript for richer
  behaviour, each layer optional. Graceful degradation starts with the
  full experience and adds fallbacks for weaker browsers. The difference
  is the order: with enhancement the baseline exists by construction;
  with degradation the fallback is written last and is often
  skipped."
</p>
<p>
  <b>Follow-up: is it still relevant when nearly everyone has
  JavaScript?</b> "Yes, because 'JavaScript disabled' is the rare case.
  Scripts fail far more often by not arriving, by throwing, by being
  blocked by an extension, or by not having run yet on a slow phone. In
  all of those, scripting is on, so the user sees whatever the HTML
  alone can do. Enhancement decides what that is."
</p>

<h4>2. How would you build a delete button so it works if the script fails?</h4>
<p>
  <b>Model answer.</b> "A small <code>POST</code> form per item, not a
  link, because a <code>GET</code> link can be followed by prefetchers
  and crawlers. The server deletes and redirects with 303, the
  Post/Redirect/Get pattern, so reload is safe. Then a script listens
  for submit, checks it can do better, calls
  <code>preventDefault</code>, sends the same request with
  <code>fetch</code>, removes the row and announces it in a status
  region. If the fetch fails, it calls <code>form.submit()</code> to
  hand back to the browser."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Calling <code>preventDefault()</code> first and doing optional work
  before the request. Once the default is prevented, the browser will
  not submit, so any exception before the job is done (a blocked
  analytics call, a missing element) leaves a button that does nothing.
  Prevent the default only once you know you can finish, keep the risky
  part in <code>try</code>, and fall back to the native submission.
</div>
<p>
  <b>Follow-up: why does the fallback use form.submit() and not
  requestSubmit()?</b> "<code>requestSubmit()</code> fires the
  <code>submit</code> event again, which would run my own listener and
  loop back into the failing fetch. <code>form.submit()</code> skips the
  event and the validation and goes straight to the native submission.
  The validation already ran on the first attempt, so nothing is
  lost."
</p>

<h4>3. Why is noscript not enough as a fallback?</h4>
<p>
  <b>Model answer.</b> "<code>noscript</code> renders only when
  scripting is disabled for the page. When the script fails to download,
  is blocked, throws, or uses syntax the engine rejects, scripting is
  still enabled, so <code>noscript</code> stays hidden and the user sees
  nothing. The sturdier pattern is to render the baseline as normal HTML
  and have the working script replace or hide it."
</p>
<p>
  <b>Follow-up: what about a js class on the html element?</b> "An
  inline script that swaps <code>no-js</code> for <code>js</code> tells
  CSS that scripting runs, which is better than nothing, but it runs
  before the bundle and does not prove the bundle loaded. If CSS hides
  baseline controls under <code>.js</code>, a failed bundle leaves them
  hidden. I would set a class at the end of the enhancement script
  instead, or let that script hide the controls itself."
</p>

<h4>4. How do you decide whether a browser can use a feature?</h4>
<p>
  <b>Model answer.</b> "Feature detection, not user-agent sniffing. For
  APIs, check that the thing exists where it lives:
  <code>"IntersectionObserver" in window</code>,
  <code>"showModal" in HTMLDialogElement.prototype</code>. For
  behaviour that can exist but fail, try it in a <code>try</code>. For
  CSS, <code>CSS.supports()</code> in script or <code>@supports</code>
  in the style sheet. At page level, a cutting-the-mustard test decides
  whether to load the enhancement bundle at all."
</p>
<p>
  <b>Follow-up: why not check the user agent?</b> "The string is full
  of historical pretence, browsers freeze or reduce parts of it, and
  any version table goes stale. It is wrong for browsers I have never
  heard of and for one that gains the feature later. Asking about the
  feature is right for every browser, including future ones."
</p>

<p><b>How to recognise a progressive enhancement question in the wild:</b></p>
<ul>
  <li>"The page is blank until the bundle loads" or "it shows a spinner forever on bad connections".</li>
  <li>"Users on slow phones say the button does nothing the first time".</li>
  <li>"Link previews and our SEO tool show an empty page".</li>
  <li>A <code>div</code> or <code>button</code> with only an onclick, doing a link's or form's job.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "I build the core
  task with HTML first, as links and forms the server handles, so it
  works in any browser and in the moments before or without my script.
  CSS and JavaScript are layers on top: each checks the features it
  needs, takes over only when it can do the job, and hands back to the
  browser if it fails. I test with scripts disabled, blocked and
  throwing."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Describe the three layers and say what the user keeps when each upper layer fails.</li>
    <li>Contrast enhancement with degradation, and name a product where degradation is honest.</li>
    <li>List five ways a script fails to run while scripting is enabled.</li>
    <li>Build a search, a delete and a filter as links or forms first, choosing GET or POST for each.</li>
    <li>Say what details, popover, dialog with <code>method="dialog"</code>, <code>closedby</code> and <code>command</code>/<code>commandfor</code> do without script, and why command buttons need <code>type="button"</code>.</li>
    <li>Explain exactly when <code>noscript</code> renders, and what to do instead.</li>
    <li>Write a feature test with <code>in</code>, one with a guarded call, and one with <code>CSS.supports</code>.</li>
    <li>Explain cutting the mustard, and say why a real form works before hydration.</li>
    <li>Trace a delete button through a missing script, an offline press and a throw after <code>preventDefault</code>.</li>
  </ul>
</div>`,
};
