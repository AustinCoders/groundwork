import type { Chapter } from "../types";

export const htmlFormsBasics: Chapter = {
  id: "html-forms-basics",
  num: "B4",
  title: "Forms basics",
  short: "Forms basics",
  levels: ["beginner"],
  prerequisites: [
    "html-document-structure",
    "html-semantic-elements",
    "html-links-images-media",
    "strings-numbers-math",
  ],
  practice: [
    "ex-htmlform-urlencode",
    "ex-htmlform-entry-list",
    "ex-htmlform-build-request",
    "ex-htmlform-parse-body",
    "ex-htmlform-first-check",
  ],
  ready: true,
  subtitle: "A form turns named fields into name=value pairs and sends them: in the URL for GET, in the body for POST.",
  body: `<h3>A form collects named values and sends them</h3>
<p>
  A form is the oldest way a web page talks back to a server. The user
  fills in some fields and presses a button. The browser then does
  three things on its own, with no JavaScript at all:
</p>
<ol>
  <li>It walks through the form's fields in the order they appear in
  the markup and makes a list of <b>name and value pairs</b>, one per
  field that counts.</li>
  <li>It <b>encodes</b> that list as text, such as
  <code>q=masala+chai&amp;size=l</code>.</li>
  <li>It <b>sends a request</b> carrying that text to the address the
  form names, then loads whatever page the server sends back.</li>
</ol>
<p>
  Everything else in this chapter is a detail of one of those three
  steps. Which fields count, and with what value, is step one. How the
  text is written is step two. Where it goes, and whether it rides in
  the URL or in the request body, is step three.
</p>
<pre><code>&lt;form action="/search" method="get"&gt;
  &lt;label for="q"&gt;Search recipes&lt;/label&gt;
  &lt;input id="q" name="q"&gt;
  &lt;button&gt;Search&lt;/button&gt;
&lt;/form&gt;</code></pre>
<p>
  Type <code>masala chai</code> and press Search, and the browser
  requests <code>/search?q=masala+chai</code>. The field's
  <code>name</code> became the left side of the pair, what the user
  typed became the right side, and the space became a <code>+</code>.
  The server reads <code>q</code>, finds the recipes and sends back a
  results page.
</p>
<p>
  The word that matters most here is <code>name</code>. An
  <code>id</code> is for the page: labels, CSS and scripts find the
  element by it. A <code>name</code> is for the server: it is the key
  the value is sent under. A field without a <code>name</code> can be
  filled in, styled and read by a script, but the browser never sends
  it. That one fact explains a large share of the "my field is not
  arriving" bugs you will meet.
</p>
<p>
  Recall from
  <a href="/html/html-links-images-media">Links, images &amp; media</a>
  that a URL has a path, then a query after <code>?</code>, then a
  fragment after <code>#</code>. A form that sends its data in the URL
  writes it into the query.
</p>

<h3>action and method: where and how it is sent</h3>
<p>
  Two attributes on <code>&lt;form&gt;</code> decide step three.
</p>
<ul>
  <li><code>action</code> is the URL the data goes to. It is resolved
  like any link. Leave it out and the form submits to the current
  page's own URL.</li>
  <li><code>method</code> is <code>get</code> or <code>post</code>
  (case does not matter). Leave it out, or write something the browser
  does not know, and you get <code>get</code>.</li>
</ul>

<h4>GET puts the fields in the URL</h4>
<p>
  With <code>method="get"</code> the encoded pairs become the URL's
  query. The browser takes the action URL, <b>throws away any query it
  already had</b>, writes the new one in its place, keeps any
  fragment, and loads that URL exactly as if the user had clicked a
  link to it. There is no request body.
</p>
<pre><code>&lt;form action="/search?lang=en#results"&gt;   <span class="c">&lt;!-- method defaults to get --&gt;</span>
  &lt;input name="q" value="chai"&gt;
  &lt;button&gt;Go&lt;/button&gt;
&lt;/form&gt;

<span class="c">&lt;!-- Goes to /search?q=chai#results. The lang=en is gone. --&gt;</span></code></pre>
<p>
  So a fixed extra value such as <code>lang=en</code> cannot live in a
  GET form's action; it goes in a hidden field, which comes later.
</p>

<h4>POST puts the fields in the body</h4>
<p>
  With <code>method="post"</code> the URL stays as written and the
  same encoded text travels in the <b>body</b> of the request, after
  the headers. A header tells the server how to read it:
</p>
<pre><code>POST /signup HTTP/1.1
Host: shop.example
Content-Type: application/x-www-form-urlencoded

user=ana&amp;email=ana%40mail.example&amp;plan=free</code></pre>
<p>
  The long content type name, <code>application/x-www-form-urlencoded</code>,
  is the default <code>enctype</code> of a form. It is the encoding
  you have already seen in the GET URL; the only difference is where
  the text goes. The other common value,
  <code>multipart/form-data</code>, is needed for file uploads and
  comes up with the file input below.
</p>

<figure>
  <svg viewBox="0 0 700 300" class="dg" role="img" aria-label="Form submission in three steps. The form's fields become a list of name and value pairs, the list is encoded as q=masala+chai&amp;size=l, and the text is sent either in the URL for GET or in the request body for POST.">
    <g class="rough">
      <rect class="box" x="10" y="30" width="150" height="110" rx="8" />
      <rect class="boxy" x="200" y="30" width="160" height="110" rx="8" />
      <rect class="box" x="400" y="30" width="130" height="110" rx="8" />
      <rect class="boxg" x="420" y="190" width="270" height="44" rx="8" />
      <rect class="boxg" x="420" y="246" width="270" height="44" rx="8" />
    </g>
    <line class="ln" x1="160" y1="85" x2="196" y2="85" marker-end="url(#arrow)" />
    <line class="ln" x1="360" y1="85" x2="396" y2="85" marker-end="url(#arrow)" />
    <line class="ln" x1="465" y1="140" x2="465" y2="186" marker-end="url(#arrow)" />
    <line class="ln dash" x1="500" y1="140" x2="600" y2="242" marker-end="url(#arrow)" />
    <text class="lbl" x="85" y="55" text-anchor="middle">1. The fields</text>
    <text class="sm" x="85" y="80" text-anchor="middle">input name="q"</text>
    <text class="sm" x="85" y="98" text-anchor="middle">radio name="size"</text>
    <text class="sm" x="85" y="116" text-anchor="middle">input (no name)</text>
    <text class="lbl" x="280" y="55" text-anchor="middle">2. Entry list</text>
    <text class="sm" x="280" y="80" text-anchor="middle">("q", "masala chai")</text>
    <text class="sm" x="280" y="98" text-anchor="middle">("size", "l")</text>
    <text class="sm" x="280" y="116" text-anchor="middle">no name: left out</text>
    <text class="lbl" x="465" y="55" text-anchor="middle">3. Encode</text>
    <text class="sm" x="465" y="80" text-anchor="middle">q=masala+chai</text>
    <text class="sm" x="465" y="98" text-anchor="middle">&amp;size=l</text>
    <text class="sm" x="465" y="116" text-anchor="middle">(urlencoded)</text>
    <text class="lbl" x="555" y="210" text-anchor="middle">GET: in the URL</text>
    <text class="sm" x="555" y="226" text-anchor="middle">/search?q=masala+chai&amp;size=l</text>
    <text class="lbl" x="555" y="266" text-anchor="middle">POST: in the body</text>
    <text class="sm" x="555" y="282" text-anchor="middle">same text, after the headers</text>
    <text class="sm" x="20" y="200">The browser does all three steps</text>
    <text class="sm" x="20" y="218">itself, then loads the page the</text>
    <text class="sm" x="20" y="236">server sends back.</text>
  </svg>
  <figcaption>Steps one and two are the same for every form. The method only decides where the encoded text goes.</figcaption>
</figure>

<h4>Choosing between them</h4>
<p>
  Use <b>GET</b> when submitting only <em>asks</em> for something: a
  search, a filter, a page of results. The result has a URL, so it can
  be bookmarked, shared and reloaded without side effects.
</p>
<p>
  Use <b>POST</b> when submitting <em>changes</em> something: creating
  an account, placing an order, sending a message. Reloading a page
  that came from a POST makes the browser ask before sending the data
  again, the warning you want before a second order. POST also keeps
  data out of URLs, which end up in browser history, server logs and,
  within the same site, the <code>Referer</code> header of the next
  request. And it suits large data, because servers cap URL length.
</p>
<p>
  POST is not "secure", though. The body is as readable as the URL to
  anyone who can see the traffic, and to the user in the browser's
  developer tools. Only HTTPS encrypts it. A password form must be
  POST <em>and</em> served over HTTPS.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;form action="/search" method="get"&gt;
  &lt;label for="q"&gt;Search recipes&lt;/label&gt;
  &lt;input id="q" name="q" value="masala chai"&gt;
  &lt;label for="max"&gt;Ready in (minutes)&lt;/label&gt;
  &lt;input id="max" name="max" type="number" value="15"&gt;
  &lt;button&gt;Search&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  const form = document.querySelector("form");
  form.addEventListener("submit", () =&gt; {
    const query = new URLSearchParams(new FormData(form)).toString();
    console.log("GET /search?" + query);
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Press Search to see the URL a real browser would load (the preview
  stops the submission and says so). <code>new FormData(form)</code>
  builds the entry list and <code>URLSearchParams</code> encodes it.
  Clear the number field: <code>max=</code> is still sent.
</p>

<h3>What gets submitted: name and value pairs</h3>
<p>
  Step one, building the entry list, follows a short set of rules. The
  browser takes every field that belongs to the form, in document
  order, and for each one decides whether it adds a pair, several
  pairs or none:
</p>
<ul>
  <li><b>No name, no pair.</b> A field whose <code>name</code> is
  missing or empty is skipped.</li>
  <li><b>Disabled fields are skipped</b>, whatever they hold.</li>
  <li><b>Text-like fields always count</b>, even when empty. An empty
  search box sends <code>q=</code>, so the server sees the field with
  an empty value.</li>
  <li><b>Checkboxes and radio buttons count only when checked.</b> An
  unchecked one sends nothing at all, not <code>false</code>, not an
  empty value. A checked one sends its <code>value</code>, or
  <code>on</code> if it has none.</li>
  <li><b>A select sends one pair per selected option</b>, using the
  option's <code>value</code>, or its text when it has no value.</li>
  <li><b>Buttons count only if they were the one pressed</b>, and only
  if they have a name.</li>
  <li><b>The same name may appear many times.</b> The pairs are simply
  repeated, in order, and the server decides what to do with them.</li>
</ul>
<p>
  Then step two writes the list as text. Each pair becomes
  <code>name=value</code> and the pairs are joined with
  <code>&amp;</code>. Inside names and values, letters, digits and the
  four marks <code>*</code> <code>-</code> <code>.</code>
  <code>_</code> are kept as they are, a space becomes <code>+</code>,
  and every other character is written as its UTF-8 bytes in
  percent form. So <code>&amp;</code> becomes <code>%26</code>, so it
  cannot be mistaken for a separator, <code>@</code> becomes
  <code>%40</code>, <code>+</code> itself becomes <code>%2B</code>, and
  <code>é</code>, which is two bytes in UTF-8, becomes
  <code>%C3%A9</code>. Line breaks from a multi-line field are sent as
  <code>%0D%0A</code>, a carriage return and a line feed, whichever
  kind the user's system typed.
</p>

<h4>Dry run: a small form turning into a query string</h4>
<p>
  Here is a search form with a few of each kind of field. Labels are
  left out to keep the trace short; a real form needs them, as the
  next section shows. The user has pressed the Search button.
</p>
<pre><code>&lt;form action="/search" method="get"&gt;
  &lt;input name="q" value="masala chai"&gt;
  &lt;input type="checkbox" name="hot" checked&gt;
  &lt;input type="checkbox" name="iced" value="yes"&gt;
  &lt;input type="radio" name="size" value="s"&gt;
  &lt;input type="radio" name="size" value="l" checked&gt;
  &lt;input name="city" value="Pune" disabled&gt;
  &lt;input value="no name here"&gt;
  &lt;select name="extra" multiple&gt;
    &lt;option value="ginger" selected&gt;Ginger&lt;/option&gt;
    &lt;option value="mint"&gt;Mint&lt;/option&gt;
    &lt;option selected&gt;Clove&lt;/option&gt;
  &lt;/select&gt;
  &lt;button name="go" value="1"&gt;Search&lt;/button&gt;
&lt;/form&gt;</code></pre>
<table>
  <tr><th>#</th><th>Field</th><th>Rule that decides</th><th>Pairs added</th><th>Query so far</th></tr>
  <tr><td>1</td><td>text <code>q</code></td><td>Text fields always count.</td><td>q = masala chai</td><td><code>q=masala+chai</code></td></tr>
  <tr><td>2</td><td>checkbox <code>hot</code>, checked, no value</td><td>Checked, so it counts; no value means <code>on</code>.</td><td>hot = on</td><td><code>...&amp;hot=on</code></td></tr>
  <tr><td>3</td><td>checkbox <code>iced</code>, unchecked</td><td>Unchecked boxes send nothing.</td><td>(none)</td><td>unchanged</td></tr>
  <tr><td>4</td><td>radio <code>size</code> = s, unchecked</td><td>Same rule as a checkbox.</td><td>(none)</td><td>unchanged</td></tr>
  <tr><td>5</td><td>radio <code>size</code> = l, checked</td><td>The checked radio of the group sends its value.</td><td>size = l</td><td><code>...&amp;size=l</code></td></tr>
  <tr><td>6</td><td>text <code>city</code>, disabled</td><td>Disabled fields are skipped.</td><td>(none)</td><td>unchanged</td></tr>
  <tr><td>7</td><td>text with no name</td><td>No name, no pair.</td><td>(none)</td><td>unchanged</td></tr>
  <tr><td>8</td><td>select <code>extra</code></td><td>One pair per selected option; the third has no value, so its text is used.</td><td>extra = ginger, extra = Clove</td><td><code>...&amp;extra=ginger&amp;extra=Clove</code></td></tr>
  <tr><td>9</td><td>button <code>go</code></td><td>It is the button that was pressed.</td><td>go = 1</td><td><code>...&amp;go=1</code></td></tr>
</table>
<p>
  The browser loads:
</p>
<pre><code>/search?q=masala+chai&amp;hot=on&amp;size=l&amp;extra=ginger&amp;extra=Clove&amp;go=1</code></pre>
<p>
  Nine fields gave six pairs. Two facts are worth keeping. The server
  cannot tell "iced was unchecked" from "this form never had an iced
  box"; both send nothing. And <code>extra</code> arrives twice, so a
  server that reads only the first value silently loses Clove.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const params = new URLSearchParams();
params.append("q", "tea &amp; toast");
params.append("tag", "hot");
params.append("tag", "1+1");
console.log(params.toString());
console.log(params.get("tag"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>q=tea &amp; toast&amp;tag=hot&amp;tag=1+1</code>, then <code>hot</code></li>
    <li data-choice="b"><code>q=tea+%26+toast&amp;tag=1%2B1</code>, then <code>1+1</code></li>
    <li data-choice="c"><code>q=tea+%26+toast&amp;tag=hot&amp;tag=1%2B1</code>, then <code>hot</code></li>
    <li data-choice="d"><code>q=tea%20%26%20toast&amp;tag=hot&amp;tag=1%2B1</code>, then <code>hot,1+1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>URLSearchParams</code> writes the same encoding a form
      does: spaces become <code>+</code>, and the <code>&amp;</code>
      and the <code>+</code> inside values are percent-encoded so they
      keep their literal meaning. <code>append</code> never replaces,
      so <code>tag</code> appears twice (choice b is what
      <code>set</code> would give). <code>get</code> returns the first
      value only; <code>getAll</code> returns both.
    </p>
  </div>
</div>

<p>
  The server runs the same rules backwards:
</p>
<div class="try">
  <pre><code>const body = "size=l&amp;extra=ginger&amp;extra=clove&amp;note=no+sugar%21&amp;email=";
const data = new URLSearchParams(body);

console.log(data.get("size"));       <span class="c">// "l"</span>
console.log(data.getAll("extra"));   <span class="c">// both values, in order</span>
console.log(data.get("note"));       <span class="c">// + and %21 decoded</span>
console.log(data.get("email"));      <span class="c">// sent, but empty</span>
console.log(data.has("hot"));        <span class="c">// an unchecked box: never sent</span></code></pre>
</div>
<p class="sub">
  The difference between the last two lines is the difference between
  an empty text field (present, empty string) and an unchecked box
  (absent). Try adding <code>&amp;hot=on</code> to the body.
</p>

<h3>Labels: the for/id link and wrapping</h3>
<p>
  A field on its own is a blank box. A <code>&lt;label&gt;</code> says
  what goes in it, and it does more than show text. When a label is
  tied to a field:
</p>
<ul>
  <li>The label's text becomes the field's <b>accessible name</b>, so
  a screen reader announces "Email, edit text" when focus arrives,
  rather than just "edit text".</li>
  <li><b>Clicking the label focuses the field</b>, or toggles it for a
  checkbox or radio button. A tiny checkbox becomes easy to hit when
  its whole label is the target.</li>
</ul>
<p>
  There are two ways to tie them. The first points from the label to
  the field: the label's <code>for</code> holds the field's
  <code>id</code>.
</p>
<pre><code>&lt;label for="email"&gt;Email&lt;/label&gt;
&lt;input id="email" name="email" type="email"&gt;</code></pre>
<p>
  The second wraps the field inside the label, and needs no ids:
</p>
<pre><code>&lt;label&gt;
  &lt;input type="checkbox" name="news"&gt; Send me the weekly recipe
&lt;/label&gt;</code></pre>

<figure>
  <svg viewBox="0 0 680 170" class="dg" role="img" aria-label="Two ways to label a field. Left: a label with for equal to email points at an input with id email. Right: a label element wraps both the checkbox and its text.">
    <g class="rough">
      <rect class="box" x="20" y="40" width="120" height="44" rx="8" />
      <rect class="boxy" x="200" y="40" width="130" height="44" rx="8" />
      <rect class="boxg" x="390" y="25" width="270" height="74" rx="10" />
      <rect class="boxy" x="405" y="45" width="36" height="34" rx="6" />
    </g>
    <line class="ln" x1="140" y1="62" x2="196" y2="62" marker-end="url(#arrow)" />
    <text class="lbl" x="80" y="67" text-anchor="middle">label</text>
    <text class="sm" x="80" y="104" text-anchor="middle">for="email"</text>
    <text class="lbl" x="265" y="67" text-anchor="middle">input</text>
    <text class="sm" x="265" y="104" text-anchor="middle">id="email"</text>
    <text class="sm" x="168" y="52" text-anchor="middle">same text</text>
    <text class="lbl" x="423" y="67" text-anchor="middle">&#10003;</text>
    <text class="sm" x="455" y="67">Send me the weekly recipe</text>
    <text class="sm" x="525" y="120" text-anchor="middle">label wraps the field: no ids needed</text>
    <text class="sm" x="175" y="150" text-anchor="middle">for/id: the field may sit anywhere on the page</text>
  </svg>
  <figcaption>Either link gives the field its name and makes the label a click target. The for/id link breaks silently if the id is misspelled or used twice.</figcaption>
</figure>
<p>
  Both are correct, and using both at once is fine. Wrapping is compact
  and cannot go out of step; for/id lets the label and field sit apart,
  such as in two table cells. The for/id link fails quietly in two
  ways: a typo in either attribute, or the same <code>id</code> twice
  on the page, as when a form component is rendered twice. The label
  then points at the first match.
</p>
<p>
  One label names one field. And text that merely sits near a field,
  in a <code>p</code> or a <code>div</code>, is not a label: it looks
  the same on screen and gives the field no name.
  <a href="/html/html-accessibility-fundamentals">Accessibility fundamentals</a>
  covers accessible names, and the other ways to give one, in full.
</p>

<h3>The placeholder is not a label</h3>
<p>
  The <code>placeholder</code> attribute shows grey text inside an
  empty field. It is tempting to use it instead of a label, because
  the form looks cleaner. It fails in ways that are easy to miss in a
  quick check:
</p>
<ul>
  <li>It <b>disappears as soon as the user types</b>. Halfway through
  the form, or when an error sends them back, the user can no longer
  see what the field was for.</li>
  <li>It is usually <b>low-contrast grey</b>; darkened, it looks like
  a value already filled in.</li>
  <li>When the browser <b>autofills</b> the form, every placeholder
  vanishes at once.</li>
  <li>It is <b>not reliably announced</b> as the field's name. Some
  browsers fall back to it when there is no label, but that is a last
  resort, not a promise.</li>
</ul>
<p>
  Use a visible label always, and keep the placeholder for a short
  format hint the user can live without, such as
  <code>e.g. 411001</code> under a "PIN code" label; the HTML standard
  itself says it should not be used as an alternative to a label. A
  hint that matters, such as password rules, goes in visible text next
  to the field.
</p>

<h3>Input types at a beginner level</h3>
<p>
  The <code>type</code> attribute changes what an
  <code>&lt;input&gt;</code> is: how it looks, which keyboard a phone
  shows, what the browser checks and how its value is read. A missing
  or unknown type is <code>text</code>. Whatever the type, the value
  that is submitted is always a <b>string</b>.
</p>
<table>
  <tr><th>type</th><th>What you get</th><th>What it submits</th></tr>
  <tr><td><code>text</code></td><td>A single line of text. The default.</td><td>What was typed; line breaks cannot be entered.</td></tr>
  <tr><td><code>email</code></td><td>An email keyboard on most phones; the browser checks the value looks like <code>name@host</code>.</td><td>The address, with spaces around it removed.</td></tr>
  <tr><td><code>password</code></td><td>The characters are hidden as dots; password managers recognise it.</td><td>The real text. Hiding it on screen does not encrypt it.</td></tr>
  <tr><td><code>number</code></td><td>A numeric keyboard and up and down arrows; <code>min</code>, <code>max</code> and <code>step</code> apply.</td><td>The number as a string, such as <code>"15"</code>, or an empty string if what was entered is not a valid number.</td></tr>
  <tr><td><code>date</code></td><td>The browser's own date picker, shown in the user's local format.</td><td>Always <code>yyyy-mm-dd</code>, such as <code>2026-12-23</code>, whatever the screen showed.</td></tr>
  <tr><td><code>checkbox</code></td><td>An on/off box.</td><td>Its value, or <code>on</code>, only when checked.</td></tr>
  <tr><td><code>radio</code></td><td>One choice from a group.</td><td>The checked radio's value; nothing if none is checked.</td></tr>
  <tr><td><code>file</code></td><td>A button that opens the file picker.</td><td>The file itself, but only with POST and <code>multipart/form-data</code>.</td></tr>
  <tr><td><code>hidden</code></td><td>Nothing on screen.</td><td>Its value, every time.</td></tr>
</table>
<p>
  <code>search</code>, <code>tel</code> and <code>url</code> mainly
  change the phone keyboard. Do not use <code>number</code> for digits
  that are not quantities, such as a PIN code or a phone number: the
  arrows make no sense and leading zeros can be lost. Use
  <code>text</code> with <code>inputmode="numeric"</code> for the
  number keyboard alone. And remember the date row: one user may see
  <code>23/12/2026</code> and another <code>12/23/2026</code>, but both
  send <code>2026-12-23</code>, so the server never guesses which part
  is the day.
</p>

<h4>Checkboxes</h4>
<p>
  A checkbox answers a yes/no question, or picks any number of items
  from a list. Give it a <code>value</code> when the name alone does
  not say enough; add <code>checked</code> to start it ticked.
</p>
<pre><code>&lt;label&gt;&lt;input type="checkbox" name="topping" value="ginger" checked&gt; Ginger&lt;/label&gt;
&lt;label&gt;&lt;input type="checkbox" name="topping" value="cardamom"&gt; Cardamom&lt;/label&gt;</code></pre>
<p>
  Ticking both sends <code>topping=ginger&amp;topping=cardamom</code>;
  ticking neither sends no <code>topping</code> at all. So a settings
  form that switches something <em>off</em> needs care: either the
  server treats a missing name as "off", or a hidden field with the
  same name goes before the box, so unchecked sends <code>news=0</code>,
  checked sends <code>news=0&amp;news=1</code>, and the server takes
  the last value.
</p>

<h4>Radio buttons share a name</h4>
<p>
  Radio buttons with the same <code>name</code> form a <b>group</b>,
  and checking one unchecks the others. The name is what makes the
  group; nothing else does. Give each a different name and they become
  independent buttons that can never be unchecked again, which is a
  classic beginner bug.
</p>
<pre><code>&lt;label&gt;&lt;input type="radio" name="size" value="s"&gt; Small&lt;/label&gt;
&lt;label&gt;&lt;input type="radio" name="size" value="m" checked&gt; Medium&lt;/label&gt;
&lt;label&gt;&lt;input type="radio" name="size" value="l"&gt; Large&lt;/label&gt;</code></pre>
<p>
  Always give radios a <code>value</code>: without one, every choice
  sends <code>size=on</code>. Checking one by default is usually kind:
  a group with nothing checked sends nothing, and the user cannot get
  back to that state once they click. Arrow keys move within a group;
  Tab moves into and out of it.
</p>

<h4>File inputs, briefly</h4>
<p>
  <code>&lt;input type="file" name="photo"&gt;</code> lets the user
  pick a file, and <code>accept="image/*"</code> narrows the picker,
  and <code>multiple</code> allows several. To actually send the file,
  the form needs both <code>method="post"</code> and
  <code>enctype="multipart/form-data"</code>. With the default encoding,
  the browser sends only the file's <em>name</em>, as in
  <code>photo=cat.jpg</code>, and the server receives no bytes: one of
  the most common upload bugs. Reading uploads and limiting their size
  and type belong to <a href="/html/html-forms-depth">Forms in depth</a>.
</p>

<h4>Hidden fields</h4>
<p>
  <code>&lt;input type="hidden" name="lang" value="en"&gt;</code> sends
  a fixed value with the form, which is the fix for the GET form that
  lost its <code>lang=en</code>. It is hidden from view only. Anyone
  can open the developer tools and change it, so a hidden field may
  carry an id or a setting, never a price or a permission the server
  trusts.
</p>

<h3>textarea, select, option and optgroup</h3>
<p>
  <code>&lt;textarea&gt;</code> is a multi-line text field. Its
  starting value is the text between its tags, not a
  <code>value</code> attribute, and every space and line break there
  counts, so close the tag straight after the text (one newline right
  after the opening tag is dropped). <code>rows</code> and
  <code>cols</code> only set its starting size.
</p>
<pre><code>&lt;label for="note"&gt;Note for the kitchen&lt;/label&gt;
&lt;textarea id="note" name="note" rows="3"&gt;Less sugar&lt;/textarea&gt;</code></pre>
<p>
  <code>&lt;select&gt;</code> is a dropdown. Each
  <code>&lt;option&gt;</code> is a choice; its <code>value</code> is
  what is sent and its text is what the user sees. An option without a
  <code>value</code> sends its text, with spaces at the ends removed
  and runs of spaces inside squeezed to one. Mark the starting choice
  with <code>selected</code>; with none marked, a plain dropdown starts
  on the first option.
</p>
<pre><code>&lt;label for="city"&gt;Delivery city&lt;/label&gt;
&lt;select id="city" name="city" required&gt;
  &lt;option value=""&gt;Choose a city&lt;/option&gt;
  &lt;optgroup label="Maharashtra"&gt;
    &lt;option value="pune"&gt;Pune&lt;/option&gt;
    &lt;option value="mumbai"&gt;Mumbai&lt;/option&gt;
  &lt;/optgroup&gt;
  &lt;optgroup label="Uttarakhand"&gt;
    &lt;option value="dehradun"&gt;Dehradun&lt;/option&gt;
  &lt;/optgroup&gt;
&lt;/select&gt;</code></pre>
<p>
  <code>&lt;optgroup label="..."&gt;</code> shows a heading over a set of
  options. The heading cannot be chosen and is never sent; it only
  helps the user scan a long list. The empty-valued first
  option is the usual "please choose" pattern: with
  <code>required</code> (below), the browser refuses to submit until a
  real city is picked.
</p>
<p>
  Add <code>multiple</code> and several options can be chosen, each
  sending its own pair, as the dry run showed. Choosing more than one
  needs Ctrl or Cmd, so a few checkboxes are often friendlier; and for
  two to five choices, radio buttons beat a dropdown because every
  option is visible.
</p>

<h3>Buttons: submit is the default</h3>
<p>
  A <code>&lt;button&gt;</code> has a <code>type</code>, and there are
  three:
</p>
<ul>
  <li><code>submit</code> submits the form it belongs to. It is the
  <b>default</b>: a <code>button</code> with no <code>type</code>
  attribute is a submit button.</li>
  <li><code>button</code> does nothing on its own. It is for buttons a
  script handles: show a password, add a row, open a dialog.</li>
  <li><code>reset</code> puts every field back to its starting value.
  It is rarely wanted, and it is easy to press by mistake after
  filling in a long form.</li>
</ul>
<p>
  The default is invisible: a "Show password" button written without a
  type submits the whole form as well as running its script.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict what the console shows</p>
  <pre><code>&lt;form&gt;
  &lt;label&gt;Password &lt;input type="password" name="pw" value="chai123"&gt;&lt;/label&gt;
  &lt;button id="show" onclick="console.log('show clicked')"&gt;Show&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  const form = document.querySelector("form");
  form.addEventListener("submit", () =&gt; console.log("submit event"));
  document.getElementById("show").click();
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>show clicked</code> only: a click handler replaces the button's default action</li>
    <li data-choice="b"><code>show clicked</code>, then <code>submit event</code>, then the preview's note that the form was submitted</li>
    <li data-choice="c"><code>submit event</code>, then <code>show clicked</code>: the form is handled before the button</li>
    <li data-choice="d">Nothing: <code>click()</code> from a script does not count as a user's press</li>
  </ul>
  <div class="predict__why">
    <p>
      The button has no <code>type</code>, so it is a submit button.
      Its click handler runs first, then its default action submits
      the form, which fires <code>submit</code>. A script's
      <code>click()</code> runs the same activation a real press does.
      Add <code>type="button"</code> and only the first line is left.
    </p>
  </div>
</div>

<p>
  The habit that prevents it: write a <code>type</code> on every
  button, even the submit one.
</p>

<h4>Which button was pressed</h4>
<p>
  A form can have more than one submit button. Give them the same
  <code>name</code> and different values, and only the one that was
  pressed adds its pair, so the server knows the user's choice:
</p>
<pre><code>&lt;button type="submit" name="action" value="draft"&gt;Save draft&lt;/button&gt;
&lt;button type="submit" name="action" value="publish"&gt;Publish&lt;/button&gt;

<span class="c">&lt;!-- Pressing Publish sends ...&amp;action=publish --&gt;</span></code></pre>
<p>
  A script can see the same thing. The <code>submit</code> event's
  <code>submitter</code> property is the button that was pressed, and
  <code>new FormData(form, event.submitter)</code> includes that
  button's pair, exactly as the browser would send it. Plain
  <code>new FormData(form)</code> leaves every button out, because on
  its own it cannot know which one was pressed.
</p>

<h4>Enter submits too</h4>
<p>
  Pressing Enter in a single-line text field submits the form, the
  same as pressing its first submit button. This is called
  <b>implicit submission</b>, and it is why search boxes work without
  anyone clicking. If the form has no submit button at all, Enter still
  submits it when it has only one single-line field; with two or more
  fields and no submit button, Enter does nothing, one more reason to
  have a real submit button. Enter in a <code>textarea</code> inserts a
  line break instead. The older
  <code>&lt;input type="submit" value="Search"&gt;</code> still works,
  but holds only plain text, so <code>&lt;button&gt;</code> is the
  usual choice. How a script intercepts a submission with
  <code>preventDefault()</code> and sends the data with
  <code>fetch</code> is in
  <a href="/notes/dom-events">DOM &amp; events</a>.
</p>

<h3>fieldset and legend</h3>
<p>
  <code>&lt;fieldset&gt;</code> groups related fields, and its first
  child <code>&lt;legend&gt;</code> is the group's caption, drawn set
  into a border that CSS can remove. The point is meaning: when focus
  enters the group, a screen reader announces the legend with the
  field's own label.
</p>
<pre><code>&lt;fieldset&gt;
  &lt;legend&gt;Cup size&lt;/legend&gt;
  &lt;label&gt;&lt;input type="radio" name="size" value="s"&gt; Small&lt;/label&gt;
  &lt;label&gt;&lt;input type="radio" name="size" value="l"&gt; Large&lt;/label&gt;
&lt;/fieldset&gt;</code></pre>
<p>
  This matters most for radio groups and sets of checkboxes. Each radio
  is labelled "Small" or "Large", which says nothing about <em>what</em>
  is small. The legend supplies the question: "Cup size, Small, radio
  button, 1 of 2". Use a fieldset when several fields only make sense
  together: a radio group, a set of checkboxes, the parts of an
  address. Wrapping the whole form in one just adds noise.
</p>
<p>
  A fieldset can also be <code>disabled</code>. That disables every
  field inside it at once, except those in its legend, and, like any
  disabled field, they are then left out of the submission. It is a
  quick way to switch off "Delivery address" when the user picks
  "Collect from shop".
</p>

<h3>A first look at validation attributes</h3>
<p>
  Some attributes let the browser check a field before it submits:
</p>
<ul>
  <li><code>required</code>: the field must not be empty. A checkbox
  must be checked; in a radio group, <code>required</code> on any one
  radio means one must be checked; a select's chosen value must not be
  empty, hence the "Choose a city" option's <code>value=""</code>.</li>
  <li><code>minlength</code> and <code>maxlength</code>: limits on the
  number of characters. <code>maxlength</code> stops typing past the
  limit; <code>minlength</code> is only checked once the user has typed
  in the field.</li>
  <li><code>pattern</code>: a JavaScript regular expression the whole
  value must match, anchored for you, so
  <code>pattern="[0-9]{6}"</code> means exactly six digits. An empty
  value is not checked against it; add <code>required</code> for
  that.</li>
  <li><code>min</code>, <code>max</code> and <code>step</code> on
  numbers and dates; and the built-in checks of <code>type="email"</code>
  and <code>type="url"</code>.</li>
</ul>
<pre><code>&lt;label for="pin"&gt;PIN code&lt;/label&gt;
&lt;input id="pin" name="pin" inputmode="numeric"
       required pattern="[0-9]{6}" placeholder="e.g. 411001"&gt;</code></pre>
<p>
  When a field fails, the browser sends nothing: it focuses the first
  failing field, shows a message, and the <code>submit</code> event
  never fires. <code>novalidate</code> on the form switches the checks
  off. The email check is loose (<code>a@b</code> passes, since the
  rule accepts a host without a dot). Above all, <b>these checks are
  for the user's convenience, not the server's safety</b>: anyone can
  remove an attribute or send a request without a browser, so the
  server checks every value again. How to read the results from script, write
  custom messages and style invalid fields is in
  <a href="/html/html-constraint-validation">The Constraint Validation API</a>.
</p>

<h3>autocomplete tokens, briefly</h3>
<p>
  Browsers and password managers fill forms for the user, and they
  guess which saved value goes where. The <code>autocomplete</code>
  attribute removes the guess by naming the kind of data a field
  holds, using a fixed list of tokens:
</p>
<pre><code>&lt;input name="fullname" autocomplete="name"&gt;
&lt;input name="email" type="email" autocomplete="email"&gt;
&lt;input name="user" autocomplete="username"&gt;
&lt;input name="pw" type="password" autocomplete="current-password"&gt;  <span class="c">&lt;!-- log in --&gt;</span>
&lt;input name="pw2" type="password" autocomplete="new-password"&gt;     <span class="c">&lt;!-- sign up --&gt;</span>
&lt;input name="phone" type="tel" autocomplete="tel"&gt;
&lt;input name="pin" autocomplete="postal-code"&gt;
&lt;input name="code" autocomplete="one-time-code" inputmode="numeric"&gt;</code></pre>
<p>
  The tokens describe the data, not the field's name.
  <code>new-password</code> tells a password manager to suggest a fresh
  password instead of the saved one, and <code>one-time-code</code>
  lets some phones offer a code from a text message.
  <code>autocomplete="off"</code> is only a hint: password managers
  often offer saved logins anyway.
</p>

<h3>disabled and readonly: what each one sends</h3>
<p>
  Both stop the user changing a field, but they differ where it
  matters:
</p>
<table>
  <tr><th></th><th><code>disabled</code></th><th><code>readonly</code></th></tr>
  <tr><td>Sent with the form?</td><td><b>No</b>, left out entirely</td><td><b>Yes</b>, with its value</td></tr>
  <tr><td>Can be focused, selected and copied?</td><td>No; Tab skips it</td><td>Yes</td></tr>
  <tr><td>Checked by validation?</td><td>No</td><td>No</td></tr>
  <tr><td>Works on</td><td>every field, buttons and fieldsets</td><td>text, number, date and similar inputs, and textarea</td></tr>
  <tr><td>Means</td><td>"this does not apply right now"</td><td>"this is the value; you cannot change it here"</td></tr>
</table>
<p>
  So a value the user may not change but the server needs, such as
  <code>plan=free</code>, is <code>readonly</code>; a field that does
  not apply right now is <code>disabled</code>. <code>readonly</code>
  has no effect on checkboxes, radios or selects, which stay
  clickable: disable those, with a hidden field if the value must
  still be sent.
</p>

<div class="predict" data-answer="a" data-run="html">
  <p class="predict__ask">Predict the line the script logs</p>
  <pre><code>&lt;form&gt;
  &lt;input name="user" value="ana"&gt;
  &lt;input name="email" value=""&gt;
  &lt;input name="plan" value="free" readonly&gt;
  &lt;input name="ref" value="ad42" disabled&gt;
  &lt;input type="checkbox" name="terms"&gt;
&lt;/form&gt;
&lt;script&gt;
  const form = document.querySelector("form");
  console.log(new URLSearchParams(new FormData(form)).toString());
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>user=ana&amp;email=&amp;plan=free</code></li>
    <li data-choice="b"><code>user=ana&amp;plan=free&amp;ref=ad42</code></li>
    <li data-choice="c"><code>user=ana&amp;email=&amp;plan=free&amp;ref=ad42&amp;terms=</code></li>
    <li data-choice="d"><code>user=ana&amp;email=&amp;terms=off</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The empty <code>email</code> is still sent, as
      <code>email=</code>. The readonly <code>plan</code> is sent; the
      disabled <code>ref</code> is not. The unchecked checkbox sends
      nothing at all: there is no <code>off</code> value in HTML.
    </p>
  </div>
</div>

<p>
  Neither attribute is a security feature. Both can be removed in the
  developer tools, and a request can be written by hand. If the server
  must not accept a different plan, the server must decide the plan.
</p>

<h3>Putting it together: an order form</h3>
<p>
  Every piece in one small form. The script logs the pairs the browser
  would send, including the button you press.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;form action="/order" method="post"&gt;
  &lt;label for="name"&gt;Your name&lt;/label&gt;
  &lt;input id="name" name="name" autocomplete="name" required value="Ana"&gt;

  &lt;label for="email"&gt;Email&lt;/label&gt;
  &lt;input id="email" name="email" type="email" autocomplete="email" value="ana@mail.example"&gt;

  &lt;fieldset&gt;
    &lt;legend&gt;Cup size&lt;/legend&gt;
    &lt;label&gt;&lt;input type="radio" name="size" value="s"&gt; Small&lt;/label&gt;
    &lt;label&gt;&lt;input type="radio" name="size" value="l" checked&gt; Large&lt;/label&gt;
  &lt;/fieldset&gt;

  &lt;label&gt;&lt;input type="checkbox" name="extra" value="ginger" checked&gt; Ginger&lt;/label&gt;
  &lt;label&gt;&lt;input type="checkbox" name="extra" value="mint"&gt; Mint&lt;/label&gt;

  &lt;label for="city"&gt;City&lt;/label&gt;
  &lt;select id="city" name="city" required&gt;
    &lt;option value=""&gt;Choose a city&lt;/option&gt;
    &lt;optgroup label="Maharashtra"&gt;
      &lt;option value="pune" selected&gt;Pune&lt;/option&gt;
      &lt;option value="mumbai"&gt;Mumbai&lt;/option&gt;
    &lt;/optgroup&gt;
  &lt;/select&gt;

  &lt;label for="note"&gt;Note&lt;/label&gt;
  &lt;textarea id="note" name="note"&gt;Less sugar&lt;/textarea&gt;

  &lt;input type="hidden" name="shop" value="fc-road"&gt;
  &lt;input name="promo" value="WINTER" readonly&gt;

  &lt;button type="submit" name="pay" value="later"&gt;Pay at the counter&lt;/button&gt;
  &lt;button type="submit" name="pay" value="now"&gt;Pay now&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  const form = document.querySelector("form");
  form.addEventListener("submit", (event) =&gt; {
    const data = new FormData(form, event.submitter);
    for (const [name, value] of data) console.log(name + " = " + value);
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Press each button and compare. Then untick Ginger, make the email
  field <code>disabled</code>, or delete the name and submit: the
  browser stops it and nothing is logged.
</p>

<h3>Mistakes collected</h3>
<ul>
  <li><b>An <code>id</code> but no <code>name</code></b>: the field never reaches the server.</li>
  <li><b>Radios with different names, or with no <code>value</code></b>: no group, or every choice arrives as <code>on</code>.</li>
  <li><b>A <code>button</code> with no <code>type</code></b> that was meant to run a script, not submit.</li>
  <li><b>A file input without POST and <code>multipart/form-data</code></b>: only the file name arrives.</li>
  <li><b>A query in a GET form's <code>action</code></b>: it is replaced on submit.</li>
  <li><b>A placeholder instead of a label</b>, or a duplicated <code>id</code> that points a label at the wrong field.</li>
  <li><b><code>disabled</code> where <code>readonly</code> was meant</b>: the value stops being sent.</li>
  <li><b>Trusting browser checks, hidden fields or readonly values on the server.</b></li>
</ul>

<h3>Interview questions</h3>
<p>
  These test whether you know what the browser does before any
  framework is involved.
</p>

<h4>1. Walk me through what happens when a user submits a form.</h4>
<p>
  <b>Model answer.</b> "If any field fails its built-in checks, the
  browser stops, focuses that field and shows a message. Otherwise it
  fires <code>submit</code>, and unless a script cancels it, it builds
  the entry list: every named, enabled field in document order, with
  checkboxes and radios only when checked and only the button that was
  pressed. It encodes the list, by default as
  <code>application/x-www-form-urlencoded</code>, and sends it to the
  <code>action</code> URL, in the query for GET or the body for POST.
  Then it loads the response as a new page."
</p>
<p>
  <b>Follow-up: how would you send it without a page load?</b> "Listen
  for <code>submit</code>, call <code>event.preventDefault()</code>,
  build <code>new FormData(form, event.submitter)</code> and pass it to
  <code>fetch</code>. Passed directly, FormData is sent as
  <code>multipart/form-data</code>; wrapped in
  <code>URLSearchParams</code> it is sent urlencoded. Keeping a real
  <code>action</code> and <code>method</code> means the form still
  works if the script fails to load."
</p>

<h4>2. GET or POST for a form, and why?</h4>
<p>
  <b>Model answer.</b> "GET when submitting only reads, like search or
  filters: the result has a shareable URL and reloading is harmless.
  POST when it changes something, like an order or a signup, or when
  the data is large or sensitive, because URLs end up in history,
  logs and the Referer header, and have length limits."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "POST is secure because the data is hidden". The body is no
  more protected than the URL: it shows in developer tools and in any
  unencrypted traffic. HTTPS protects both. POST keeps data out of URLs
  and history; it does not encrypt anything.
</div>
<p>
  <b>Follow-up: why does refreshing after an order ask to resend?</b>
  "The page came from a POST, so reloading it means sending the POST
  again, which could place a second order. The usual fix is
  Post/Redirect/Get: the server handles the POST, then replies with a
  redirect to a result page, which the browser loads with GET. Refresh
  then repeats only the harmless GET."
</p>

<h4>3. A checkbox's value never reaches the server when it is unchecked. Is that a bug?</h4>
<p>
  <b>Model answer.</b> "No, that is the rule: checkboxes and radios add
  a pair only when checked, and an unchecked one sends nothing. The
  server should treat a missing name as false. If it really needs an
  explicit value, a hidden input with the same name before the
  checkbox sends <code>0</code> always and the checkbox adds
  <code>1</code> when ticked, so the last value wins."
</p>
<p>
  <b>Follow-up: what else is left out of a submission?</b> "Fields with
  no name, disabled fields, including everything in a disabled
  fieldset, buttons other than the one pressed, and unselected options.
  Readonly fields are sent, which is the practical difference from
  disabled. Empty text fields are sent too, with an empty value."
</p>

<h4>4. Clicking our "Show password" button submits the form. Why?</h4>
<p>
  <b>Model answer.</b> "A <code>button</code> with no
  <code>type</code> is a submit button, so after its click handler runs
  it submits the form it is in. The fix is
  <code>type="button"</code>. I write a type on every button so the
  intent is explicit."
</p>
<p>
  <b>Follow-up: how do you know which of two submit buttons was
  pressed?</b> "Give them a shared <code>name</code> and different
  <code>value</code>s; only the pressed one is sent, so the server reads
  <code>action=publish</code> or <code>action=draft</code>. In script,
  the submit event's <code>submitter</code> is the button, and
  <code>new FormData(form, event.submitter)</code> includes its pair."
</p>

<p><b>How to recognise a forms question in the wild:</b></p>
<ul>
  <li>"The field is in the form but the server never gets it": look for a missing <code>name</code> or a <code>disabled</code> attribute.</li>
  <li>A page reloads, or a form submits, when someone clicks a button that was only meant to toggle something.</li>
  <li>Uploads that arrive as just a file name, or as an empty field.</li>
  <li>A search URL that loses a parameter that was written into the form's <code>action</code>.</li>
  <li>An audit saying "form elements must have labels", or a field announced only as "edit text".</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A form turns its
  named, enabled fields into name and value pairs, in document order:
  text always, checkboxes and radios only when checked, only the button
  that was pressed. It encodes them and sends them to the action, in
  the URL for GET or the body for POST. Every field gets a real label,
  every button gets a type, and the server checks everything again."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say what <code>name</code> does that <code>id</code> does not, and what happens to a field with no name.</li>
    <li>Write the query string a small form sends, by hand, including a checked box with no value, an unchecked box and a multiple select.</li>
    <li>Explain where the data goes with GET and with POST, and what happens to a query already in a GET form's action.</li>
    <li>Pick GET or POST for a search, a signup and a file upload, and say what else the upload needs.</li>
    <li>Label a field both ways, and name two ways the for/id link can silently break.</li>
    <li>Give three reasons a placeholder cannot stand in for a label.</li>
    <li>Build a radio group that works, inside a fieldset with a legend, and say why the shared name matters.</li>
    <li>Say what a <code>button</code> with no type does inside a form, and how the server can tell two submit buttons apart.</li>
    <li>Say what <code>disabled</code> and <code>readonly</code> each send, and why neither protects the server.</li>
  </ul>
</div>`,
};
