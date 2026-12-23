import type { Chapter } from "../types";

export const htmlAttributes: Chapter = {
  id: "html-attributes",
  num: "B6",
  title: "Attributes & global attributes",
  short: "Attributes",
  levels: ["beginner"],
  prerequisites: [
    "html-document-structure",
    "html-links-images-media",
    "html-forms-basics",
    "strings-numbers-math",
    "objects-arrays-basics",
  ],
  practice: ["ex-htmlattr-dataset-key", "ex-htmlattr-dataset-name", "ex-htmlattr-parse", "ex-htmlattr-enum-state"],
  ready: true,
  subtitle:
    "Every attribute is a string in the markup; the browser decides what that string means, and the DOM property may say something else.",
  body: `<h3>Attributes, one element at a time and everywhere</h3>
<p>
  <a href="/html/html-document-structure">Document structure</a> showed
  the syntax: a <code>name="value"</code> pair inside a start tag, where
  a repeated name loses to the first. This chapter is about what the
  browser does with each value, which attributes work on every element,
  and why an attribute and its DOM property can disagree. Two facts hold
  for every attribute in an HTML page:
</p>
<ul>
  <li>
    <b>Names are case-insensitive.</b> The parser lowercases them, so
    <code>CLASS="a"</code> and <code>class="a"</code> are the same
    attribute, and <code>data-userName</code> is stored as
    <code>data-username</code>. Remember this one; it comes back in the
    section on <code>data-*</code>.
  </li>
  <li>
    <b>Values are always strings.</b> <code>tabindex="2"</code> stores the
    two-character text <code>2</code>, not a number. Every meaning
    (a number, a yes or no, a URL, a list) is something the browser reads
    <em>out of</em> that string by a rule. Most of this chapter is those
    rules.
  </li>
</ul>
<p>
  Attributes come in two scopes. <b>Element-specific</b> ones belong to
  one element or a few: <code>href</code> on <code>a</code>,
  <code>alt</code> on <code>img</code>, <code>for</code> on
  <code>label</code>. <b>Global attributes</b> are allowed on every HTML
  element: <code>id</code>, <code>class</code>, <code>title</code>,
  <code>lang</code>, <code>hidden</code>, <code>data-*</code> and about
  two dozen more.
</p>
<p>
  The rule that turns the string into a meaning depends on the
  attribute's <b>kind</b>. Six kinds cover nearly everything:
</p>
<table>
  <tr><th>Kind</th><th>The string means</th><th>Examples</th></tr>
  <tr><td>free text</td><td>itself</td><td><code>title</code>, <code>alt</code>, <code>data-*</code></td></tr>
  <tr><td>boolean</td><td>on if present, whatever it says</td><td><code>disabled</code>, <code>inert</code>, <code>autofocus</code></td></tr>
  <tr><td>enumerated</td><td>one keyword from a fixed list, with defaults for anything else</td><td><code>dir</code>, <code>type</code>, <code>contenteditable</code></td></tr>
  <tr><td>number</td><td>an integer read from the start of the string</td><td><code>tabindex</code>, <code>colspan</code></td></tr>
  <tr><td>URL</td><td>an address, resolved against the page</td><td><code>href</code>, <code>src</code>, <code>action</code></td></tr>
  <tr><td>token list or reference</td><td>space-separated words, or the id of another element</td><td><code>class</code>, <code>for</code>, <code>aria-labelledby</code></td></tr>
</table>

<figure>
  <svg viewBox="0 0 660 250" class="dg" role="img" aria-label="The start tag input type equals email, name equals city unquoted, disabled, data-step equals 2 in single quotes. Labels under each part name the element, a quoted enumerated value, an unquoted free-text value, a boolean attribute with no value and a custom data attribute.">
    <g class="rough">
      <rect class="box" x="20" y="60" width="70" height="44" />
      <rect class="boxy" x="96" y="60" width="140" height="44" />
      <rect class="boxg" x="242" y="60" width="120" height="44" />
      <rect class="boxr" x="368" y="60" width="96" height="44" />
      <rect class="boxy" x="470" y="60" width="170" height="44" />
    </g>
    <text class="lbl" x="55" y="88" text-anchor="middle">&lt;input</text>
    <text class="lbl" x="166" y="88" text-anchor="middle">type="email"</text>
    <text class="lbl" x="302" y="88" text-anchor="middle">name=city</text>
    <text class="lbl" x="416" y="88" text-anchor="middle">disabled</text>
    <text class="lbl" x="555" y="88" text-anchor="middle">data-step='2'&gt;</text>
    <line class="ln" x1="55" y1="108" x2="55" y2="140" marker-end="url(#arrow)" />
    <line class="ln" x1="166" y1="108" x2="166" y2="140" marker-end="url(#arrow)" />
    <line class="ln" x1="302" y1="108" x2="302" y2="140" marker-end="url(#arrow)" />
    <line class="lnr" x1="416" y1="108" x2="416" y2="140" marker-end="url(#arrow)" />
    <line class="ln" x1="555" y1="108" x2="555" y2="140" marker-end="url(#arrow)" />
    <text class="sm" x="55" y="160" text-anchor="middle">tag name</text>
    <text class="sm" x="166" y="160" text-anchor="middle">enumerated,</text>
    <text class="sm" x="166" y="176" text-anchor="middle">double quotes</text>
    <text class="sm" x="302" y="160" text-anchor="middle">free text,</text>
    <text class="sm" x="302" y="176" text-anchor="middle">unquoted</text>
    <text class="sm rd" x="416" y="160" text-anchor="middle">boolean,</text>
    <text class="sm rd" x="416" y="176" text-anchor="middle">value is ""</text>
    <text class="sm" x="555" y="160" text-anchor="middle">custom data,</text>
    <text class="sm" x="555" y="176" text-anchor="middle">single quotes</text>
    <text class="sm" x="330" y="30" text-anchor="middle">One start tag, four attributes. Each is stored as a name and a string.</text>
    <text class="sm" x="330" y="225" text-anchor="middle">Stored: type → "email", name → "city", disabled → "", data-step → "2"</text>
  </svg>
  <figcaption>Three ways to write a value, and one way to write none. Whatever the form, the stored value is a string; for <code>disabled</code> it is the empty string, and the attribute still means "on".</figcaption>
</figure>

<h3>Quoting rules</h3>
<p>
  A value can be written three ways, and the parser treats them alike
  once it has found where the value ends:
</p>
<ul>
  <li><b>Double quotes</b>, <code>title="Ana's notes"</code>: the value ends at the next <code>"</code>, so it can hold single quotes.</li>
  <li><b>Single quotes</b>, <code>title='She said "go"'</code>: ends at the next <code>'</code>, so it can hold double quotes.</li>
  <li><b>Unquoted</b>, <code>name=city</code>: ends at whitespace or <code>&gt;</code>. It must not be empty and must not contain spaces, quotes, <code>=</code>, <code>&lt;</code>, <code>&gt;</code> or a backtick.</li>
</ul>
<p>
  Spaces around the <code>=</code> are allowed (<code>class = "x"</code>
  works), and character references are decoded in all three forms, so
  <code>title="5 &amp;lt; 6"</code> stores <code>5 &lt; 6</code>. What
  goes wrong is the place where a value ends early. The parser does not
  stop with an error; it carries on and turns the rest into more
  attributes:
</p>
<pre><code>&lt;p title=hello world&gt;   <span class="c">// title="hello" and an attribute named world</span>
&lt;p title='it's'&gt;        <span class="c">// title="it" and an attribute named s'</span>
&lt;p title="x"class="y"&gt;  <span class="c">// works, but a missing space is a parse error</span></code></pre>
<p>
  To put the quote character itself inside a value, switch to the other
  quote or write it as a reference: <code>&amp;quot;</code> for
  <code>"</code> and <code>&amp;#39;</code> for <code>'</code>. When
  the browser writes markup back out, as <code>outerHTML</code> does, it
  always uses double quotes and escapes <code>&amp;</code> and
  <code>"</code> in values (current browsers also escape
  <code>&lt;</code> and <code>&gt;</code> there), so a title of
  <code>He said "hi"</code> comes out as
  <code>title="He said &amp;quot;hi&amp;quot;"</code>.
</p>
<p>
  The practical rule: quote every value with double quotes, and when
  you build markup as a string in JavaScript, escape <code>&amp;</code>
  and <code>"</code> in every value you insert. Leaving a value
  unescaped is how text from a user ends one attribute and starts
  another, such as an event handler; <a href="/html/html-security">Security</a>
  covers that attack. Here is the escaping as a function you can run:
</p>
<div class="try">
<pre><code>function attr(name, value) {
  if (value === true) return name;                    <span class="c">// boolean: present means on</span>
  if (value === false || value == null) return "";    <span class="c">// off: leave it out</span>
  const safe = String(value).replace(/&amp;/g, "&amp;amp;").replace(/"/g, "&amp;quot;");
  return name + '="' + safe + '"';
}

console.log(attr("title", 'He said "hi" &amp; left'));
console.log(attr("disabled", true));
console.log(JSON.stringify(attr("disabled", false)));
console.log(attr("data-count", 3));</code></pre>
</div>
<p>
  It prints <code>title="He said &amp;quot;hi&amp;quot; &amp;amp; left"</code>,
  then <code>disabled</code>, then <code>""</code>, then
  <code>data-count="3"</code>. The order of the two replacements matters:
  escaping <code>&amp;</code> first stops the <code>&amp;</code> inside
  a fresh <code>&amp;quot;</code> from being escaped a second time. Try
  swapping them and watch <code>&amp;amp;quot;</code> appear.
</p>

<h3>id: one name, one element</h3>
<p>
  An <code>id</code> gives one element a name that other parts of the
  page can point at. Several features look an element up by it:
</p>
<ul>
  <li>a fragment link, <code>href="#method"</code> (<a href="/html/html-links-images-media">Links, images &amp; media</a>);</li>
  <li><code>&lt;label for="email"&gt;</code>, which names a form field (<a href="/html/html-forms-basics">Forms basics</a>);</li>
  <li>ARIA references such as <code>aria-labelledby="fares-caption"</code>;</li>
  <li><code>document.getElementById("email")</code> and the CSS selector <code>#email</code>.</li>
</ul>
<p>
  The rules are short. The value must be <b>unique</b> in the document,
  must have at least one character, and must contain no whitespace.
  Matching is <b>case-sensitive</b>: <code>getElementById("case")</code>
  does not find <code>id="Case"</code>. Anything else is allowed, even a
  leading digit, but CSS reads <code>#1st</code> as invalid, and
  <code>querySelector("#1st")</code> throws a <code>SyntaxError</code>.
  Use <code>[id="1st"]</code>, or let <code>CSS.escape("1st")</code>
  build the selector for you.
</p>
<h4>What duplicates break</h4>
<p>
  Nothing stops you writing two elements with the same id. The page
  renders, and the bug shows up later, somewhere else:
</p>
<ul>
  <li><code>getElementById</code> returns the <b>first</b> one in the document, so a script edits the wrong element.</li>
  <li>A <code>label</code> and a fragment link both pick the first, so the second field has no label and the link jumps to the wrong place.</li>
  <li><code>querySelectorAll("#dup")</code> finds both, so the two ways of looking up disagree.</li>
  <li>A validator reports it as an error.</li>
</ul>
<p>
  Duplicates usually come from a component rendered twice or a template
  repeated per list item. Build ids from something unique, such as
  <code>"qty-" + item.id</code>, or use your framework's id helper.
</p>
<p>
  One old feature makes ids stranger: browsers create a global variable
  for each id, so with <code>&lt;div id="cart"&gt;</code> on the page, a
  script that forgets to declare <code>cart</code> reads the element
  instead of failing. Never rely on it; it only hides typos.
</p>

<h3>class: a set of words</h3>
<p>
  <code>class</code> holds space-separated <b>tokens</b>. The browser
  gives them no meaning; they are hooks for CSS (<code>.card</code>) and
  scripts (<code>querySelectorAll(".card")</code>). Three properties of
  the list matter:
</p>
<ul>
  <li><b>Order does not matter</b> for matching: <code>class="card wide"</code> and <code>class="wide card"</code> match the same selectors.</li>
  <li><b>It is a set.</b> <code>class="  b a  b "</code> holds two tokens, <code>b</code> and <code>a</code>. When you change it with <code>classList.add("c")</code>, the browser rewrites the whole attribute in its tidy form, <code>b a c</code>, with the duplicate and the extra spaces gone.</li>
  <li><b>Tokens are case-sensitive</b> in a normal page: <code>.Card</code> does not match <code>class="card"</code>.</li>
</ul>
<p>
  In JavaScript, <code>className</code> is the whole string and
  <code>classList</code> is the set. Prefer <code>classList.add</code>
  and <code>remove</code>: assigning <code>className</code> replaces
  every class, including ones another script added.
</p>

<h3>title, and why not to rely on it</h3>
<p>
  <code>title</code> holds advisory text, which desktop browsers show as
  a tooltip after the pointer rests on the element for a moment. That
  delivery is the problem. Touch screens have no hover, so they never
  show it. Keyboard focus usually does not show it either. Screen
  readers treat it inconsistently, some reading it only when no other
  name exists. And it cannot be styled.
</p>
<p>
  So <code>title</code> must never be the only place for information a
  user needs. An icon button with only <code>title="Delete"</code> has
  no label for anyone not hovering, and a field with <code>title</code>
  instead of a <code>label</code> is unlabelled for many users. Good uses
  are extras:
  the full form of an abbreviation,
  <code>&lt;abbr title="Goods and Services Tax"&gt;GST&lt;/abbr&gt;</code>,
  or the full text of a truncated line, where the information is also
  available some other way.
</p>
<p>
  <code>title</code> is inherited, so a child with no title shows its
  parent's tooltip, and <code>title=""</code> on the child turns that
  off. Do not confuse the attribute with the
  <code>&lt;title&gt;</code> element, which names the whole page; that
  is in <a href="/html/html-meta-head">Meta tags &amp; the document head</a>.
</p>

<h3>lang, dir and translate</h3>
<p>
  <code>lang</code> was covered in
  <a href="/html/html-document-structure">Document structure</a>: set it
  on <code>html</code>, override it where the language changes, and
  descendants inherit it. Two neighbours inherit the same way.
</p>
<p>
  <code>dir</code> sets the text direction: <code>ltr</code>,
  <code>rtl</code> or <code>auto</code>. An Arabic or Urdu page sets
  <code>&lt;html lang="ur" dir="rtl"&gt;</code>, and the browser then
  lays out text, lists and table columns from the right. Use
  <code>auto</code> for text you did not write, such as a comment that
  could be in any script: the browser picks from the first strong
  directional character. Set direction in markup, not CSS: it is part of
  the content and must survive styles failing to load.
</p>
<p>
  <code>translate="no"</code> tells translation tools to leave an
  element's text alone: a brand name, a product code, a code sample.
  <code>&lt;span translate="no"&gt;Groundwork&lt;/span&gt;</code> stays
  "Groundwork" when the rest of the page is machine-translated into
  Hindi. The default is to inherit, so one attribute on a
  <code>pre</code> protects all the code inside it.
</p>

<h3>Boolean attributes: being there is the value</h3>
<p>
  A boolean attribute is <b>on when present and off when absent</b>.
  The specification allows exactly two spellings of the value: the empty
  string (<code>disabled</code> or <code>disabled=""</code>) or the
  attribute's own name (<code>disabled="disabled"</code>), in any case.
  Anything else is invalid markup, but the browser does not read the
  value at all; it only asks "is the attribute there?". So the word
  <code>false</code> inside the quotes switches the attribute <em>on</em>.
</p>
<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict what the console prints</p>
  <pre><code>&lt;button disabled="false"&gt;A&lt;/button&gt;
&lt;button disabled="disabled"&gt;B&lt;/button&gt;
&lt;button&gt;C&lt;/button&gt;
&lt;script&gt;
  const buttons = [...document.querySelectorAll("button")];
  console.log(buttons.map((b) =&gt; b.textContent + "=" + b.disabled).join(" "));
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>A=false B=true C=false</code></li>
    <li data-choice="b"><code>A=true B=true C=false</code></li>
    <li data-choice="c"><code>A=false B=false C=false</code></li>
    <li data-choice="d"><code>A=true B=true C=true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Buttons A and B both carry a <code>disabled</code> attribute, so
      both are disabled; the text in the quotes is never read. Only C,
      with no attribute, can be clicked. Writing
      <code>disabled="false"</code> is a validator error precisely
      because it reads as the opposite of what it does.
    </p>
  </div>
</div>
<p>
  To turn a boolean attribute off, <b>remove it</b>. In JavaScript you
  have three correct ways and one wrong one:
</p>
<pre><code>button.disabled = false;                 <span class="c">// the property: removes the attribute</span>
button.removeAttribute("disabled");      <span class="c">// the attribute, directly</span>
button.toggleAttribute("disabled", false); <span class="c">// add or remove by a flag</span>
button.setAttribute("disabled", "false");  <span class="c">// WRONG: adds it, so the button is disabled</span></code></pre>
<p>
  Setting the property to <code>true</code> writes the attribute with an
  empty value, <code>disabled=""</code>. Frameworks hide this from you:
  in React, <code>disabled={false}</code> leaves the attribute out of
  the page instead of writing the string <code>"false"</code>. Hand-built
  markup strings do not, which is why the <code>attr</code> function
  above returns an empty string for <code>false</code>.
</p>
<p>
  Global boolean attributes include <code>inert</code> and
  <code>autofocus</code>; element-specific ones include
  <code>checked</code>, <code>required</code>, <code>readonly</code>,
  <code>multiple</code>, <code>open</code>, <code>controls</code>,
  <code>muted</code> and <code>defer</code>. What <code>disabled</code>
  and <code>readonly</code> each send with a form is in
  <a href="/html/html-forms-basics">Forms basics</a>.
</p>

<h3>Enumerated attributes and their defaults</h3>
<p>
  An <b>enumerated</b> attribute takes one keyword from a fixed list.
  <code>dir</code> takes <code>ltr</code>, <code>rtl</code> or
  <code>auto</code>; <code>input</code>'s <code>type</code> takes
  <code>text</code>, <code>email</code>, <code>date</code> and about
  twenty more. Keywords are matched <b>ASCII case-insensitively</b>, so
  <code>type="EMAIL"</code> is an email field.
</p>
<p>
  Each keyword maps to a <b>state</b>, what the browser actually does,
  and each enumerated attribute has two fallbacks that make HTML
  forgiving:
</p>
<ul>
  <li>the <b>missing value default</b>: the state when the attribute is absent;</li>
  <li>the <b>invalid value default</b>: the state when the value matches no keyword.</li>
</ul>
<p>
  Some attributes also define the empty string as a keyword. Here are the
  ones in this chapter:
</p>
<table>
  <tr><th>Attribute</th><th>Keywords</th><th>Absent</th><th>Invalid value</th></tr>
  <tr><td><code>type</code> on <code>input</code></td><td><code>text</code>, <code>email</code>, <code>date</code>, ...</td><td>text</td><td>text</td></tr>
  <tr><td><code>dir</code></td><td><code>ltr</code>, <code>rtl</code>, <code>auto</code></td><td>inherit</td><td>inherit, as if absent</td></tr>
  <tr><td><code>contenteditable</code></td><td><code>true</code> or empty, <code>false</code>, <code>plaintext-only</code></td><td>inherit</td><td>inherit</td></tr>
  <tr><td><code>draggable</code></td><td><code>true</code>, <code>false</code></td><td>auto</td><td>auto</td></tr>
  <tr><td><code>translate</code></td><td><code>yes</code> or empty, <code>no</code></td><td>inherit</td><td>inherit</td></tr>
  <tr><td><code>hidden</code></td><td><code>hidden</code> or empty, <code>until-found</code></td><td>not hidden</td><td>hidden</td></tr>
  <tr><td><code>popover</code></td><td><code>auto</code> or empty, <code>manual</code>, <code>hint</code></td><td>not a popover</td><td>manual</td></tr>
</table>
<p>
  Each default was chosen with care. A mistyped <code>type="emial"</code>
  becomes a text field, which still takes input, and for the same reason
  a browser that has never heard of a newer type shows a text field
  instead of nothing: the idea behind
  <a href="/html/html-progressive-enhancement">Progressive enhancement</a>.
  Note the odd one: <code>hidden</code> treats any unknown value as
  hidden, so it still behaves like the boolean it used to be.
  <code>hidden="no"</code> hides.
</p>
<p>
  The matching property tells you the <em>state</em>, not the string. For
  <code>type</code>, the property returns a known keyword in lowercase,
  and <code>getAttribute</code> returns exactly what was written:
</p>
<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict what the console prints</p>
  <pre><code>&lt;input type="emial"&gt;
&lt;input type="EMAIL"&gt;
&lt;p dir="sideways"&gt;Hello&lt;/p&gt;
&lt;div popover="sometimes"&gt;Tip&lt;/div&gt;
&lt;script&gt;
  const [a, b] = document.querySelectorAll("input");
  const p = document.querySelector("p");
  const tip = document.querySelector("[popover]");
  console.log(a.type, b.type, JSON.stringify(p.dir), tip.popover);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>emial EMAIL "sideways" sometimes</code></li>
    <li data-choice="b"><code>text email "ltr" manual</code></li>
    <li data-choice="c"><code>text text "ltr" auto</code></li>
    <li data-choice="d"><code>text email "" manual</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>emial</code> matches no keyword, so the field is in the text
      state and <code>a.type</code> says <code>text</code>.
      <code>EMAIL</code> matches <code>email</code> case-insensitively.
      <code>dir</code> has no invalid value default, so the paragraph acts
      as if the attribute were absent, and the property returns the empty
      string, even though the paragraph still inherits a direction. An
      unknown <code>popover</code> value
      falls back to <code>manual</code>. In every case,
      <code>getAttribute</code> would still return the typo.
    </p>
  </div>
</div>

<h3>hidden, until-found and inert</h3>
<p>
  <code>hidden</code> says the element is not relevant right now. The
  browser's own style sheet gives it <code>display: none</code>, so it is
  not drawn, takes no space, cannot be focused and is left out of the
  accessibility tree. Because that is only a default style, a CSS rule
  such as <code>.panel { display: flex }</code> overrides it and shows
  the "hidden" element again, which is why many resets add
  <code>[hidden] { display: none !important; }</code>. Nor is it
  security: the content is still in the page source.
</p>
<p>
  <code>hidden="until-found"</code> hides content in a way the browser
  can undo. The element is not drawn (the browser uses
  <code>content-visibility: hidden</code> rather than
  <code>display: none</code>), but find-in-page can still search its
  text, and a fragment link can target it. When either finds a match
  inside, the browser fires a <code>beforematch</code> event on the
  element, removes the attribute, and scrolls to it. That suits
  collapsed FAQ answers and accordion panels whose text people search
  for. Chromium-based browsers have supported it for years; check other
  engines before depending on it.
</p>
<p>
  <code>inert</code> is a boolean attribute that leaves an element
  <em>visible</em> but out of reach: it and everything inside it cannot
  be clicked, focused or selected, find-in-page skips it, and it is
  removed from the accessibility tree. Use it for the page behind a
  custom modal, or for a form section that is not active yet. Because
  nothing looks different, pair it with a visual cue such as reduced
  opacity, or users will wonder why clicks do nothing.
</p>

<h3>Focus and editing: tabindex, autofocus, contenteditable</h3>
<p>
  These deserve a full treatment in
  <a href="/html/html-accessibility-fundamentals">Accessibility fundamentals</a>;
  this is the first look.
</p>
<p>
  <code>tabindex</code> is a number attribute that controls focus.
  <code>tabindex="0"</code> makes an element focusable and puts it in the
  Tab order at its place in the source, as the scrollable table box in
  <a href="/html/html-tables">Tables</a> did. <code>tabindex="-1"</code>
  makes it focusable by script (<code>el.focus()</code>) but skipped by
  Tab, which suits a heading you move focus to after a route change. A
  positive value pulls the element ahead of everything else in the Tab
  order; avoid it, because the order then stops matching what people
  see. Links, buttons and form fields are focusable already. The value is read
  like an integer from the start of the string, so
  <code>tabindex="2px"</code> counts as 2, and a value that does not
  start with a number is ignored.
</p>
<p>
  <code>autofocus</code> is boolean: the element gets focus when the page
  loads, or when the <code>dialog</code> containing it opens; if several
  have it, the first wins. Use it sparingly: moving focus on load skips
  everything above the field for screen reader users. A search page
  whose only job is the search box is a fair use.
</p>
<p>
  <code>contenteditable</code> makes an element's content editable by the
  user, the way rich text editors work: <code>true</code> (or the empty
  string), <code>false</code>, or <code>plaintext-only</code>, which
  allows editing but not formatting. It is inherited, so one attribute
  makes a whole subtree editable, and <code>false</code> fences off a
  part inside it. The <code>contentEditable</code> property returns
  <code>"inherit"</code> when the attribute is absent or invalid;
  <code>isContentEditable</code> gives the answer after inheritance.
  Editable content is not sent with a form.
</p>

<h3>draggable, spellcheck and popover</h3>
<p>
  <code>draggable="true"</code> lets an element be dragged with the
  HTML drag-and-drop events; <code>false</code> stops it. Absent means
  <code>auto</code>: images and links with an <code>href</code> are
  draggable by default. It is enumerated, not boolean, so a bare
  <code>draggable</code> is invalid and means <code>auto</code>. Always
  write <code>"true"</code>.
</p>
<p>
  <code>spellcheck="false"</code> turns off spelling checks in a field or
  editable element, which suits usernames and codes. <code>true</code>
  (or empty) asks for them; absent leaves it to the browser.
</p>
<p>
  <code>popover</code> turns any element into a popover: hidden until
  shown, then drawn above the rest of the page. A button connects to it
  with no script at all:
</p>
<pre><code>&lt;button popovertarget="tip"&gt;What is GST?&lt;/button&gt;
&lt;div id="tip" popover&gt;A tax added to the price of most goods and services.&lt;/div&gt;</code></pre>
<p>
  The default, <code>popover="auto"</code>, closes when the user clicks
  outside it or presses Escape. <code>manual</code> closes only when told
  to, and newer browsers add <code>hint</code> for tooltip-like
  popovers. <code>popovertarget</code> takes an id, so the uniqueness
  rule is what lets the button find its popover.
</p>
<p>
  A few more globals belong to later chapters, so they are only named
  here: <code>style</code> (inline CSS), event handler attributes such
  as <code>onclick</code> (see <a href="/notes/dom-events">DOM &amp; events</a>,
  and prefer <code>addEventListener</code>), <code>slot</code>,
  <code>part</code> and <code>is</code>
  (<a href="/html/html-web-components-intro">Web components</a>),
  <code>itemprop</code> and <code>itemscope</code>
  (<a href="/html/html-structured-data">Structured data</a>),
  <code>nonce</code> (<a href="/html/html-security">Security</a>), and
  <code>inputmode</code>, <code>enterkeyhint</code> and
  <code>autocapitalize</code> (<a href="/html/html-forms-depth">Forms in depth</a>).
</p>

<h3>data-* attributes: your own data on any element</h3>
<p>
  Sometimes a script needs a fact that belongs with an element and has no
  attribute of its own, such as the database id of the product a card
  shows. For that, HTML reserves every name starting with
  <code>data-</code>:
</p>
<pre><code>&lt;li class="product" data-product-id="p-981" data-price="499" data-in-stock&gt;
  Steel water bottle, 1 L
&lt;/li&gt;</code></pre>
<p>
  The browser never acts on these. The name needs at least one character
  after <code>data-</code> and should use lowercase letters, digits and
  hyphens (the parser lowercases names anyway). They are good for:
</p>
<ul>
  <li><b>Data for scripts</b>: an id to send to the server when the card is clicked, a raw value to sort by (the sortable table in <a href="/html/html-tables">Tables</a> sorted by <code>data-value</code>).</li>
  <li><b>State for CSS</b>: <code>[data-state="open"] { ... }</code> styles a widget by the same attribute the script changes, which keeps state in one place.</li>
  <li><b>Hooks for tests</b>: <code>data-testid</code> survives restyling.</li>
</ul>
<p>
  And they are wrong for:
</p>
<ul>
  <li><b>Content people need.</b> Screen readers, search engines and reader modes ignore <code>data-*</code>. If it matters to users, put it in the text.</li>
  <li><b>Anything a real attribute already does.</b> <code>data-disabled</code> does not disable anything; <code>data-href</code> is not a link and cannot be opened in a new tab.</li>
  <li><b>Secrets.</b> Anyone can read them with View Source.</li>
  <li><b>Large data.</b> A big JSON object bloats the HTML; keep it in a script.</li>
</ul>

<h3>From data-user-id to dataset.userId</h3>
<p>
  Scripts can read these with <code>getAttribute("data-product-id")</code>,
  but every element also has a <code>dataset</code> object that exposes
  all its <code>data-*</code> attributes as properties. Attribute names
  use hyphens, and hyphens are awkward in JavaScript property names, so
  the browser converts between the two styles:
</p>
<ul>
  <li>
    <b>Name to key</b> (reading): drop <code>data-</code>; then every
    hyphen followed by a lowercase letter <code>a</code> to
    <code>z</code> is removed and that letter is uppercased. A hyphen
    followed by anything else (a digit, another hyphen, the end) stays.
    Names containing an uppercase letter are skipped; in a parsed page
    there are none.
  </li>
  <li>
    <b>Key to name</b> (writing): a key containing a hyphen followed by a
    lowercase letter throws a <code>SyntaxError</code>, because no name
    could produce it. Otherwise every uppercase letter becomes a hyphen
    plus its lowercase form, and <code>data-</code> goes on the front.
  </li>
</ul>
<h4>Dry run: data-best-before-2026, there and back</h4>
<p>
  An element has <code>data-best-before-2026="2026-03-31"</code>. Each
  row is one step of the conversion:
</p>
<table>
  <tr><th>Step</th><th>Looking at</th><th>Next character</th><th>Action</th><th>Result so far</th></tr>
  <tr><td>1</td><td><code>data-best-before-2026</code></td><td></td><td>starts with <code>data-</code>, no uppercase: strip the prefix</td><td><code>best-before-2026</code> (to scan)</td></tr>
  <tr><td>2</td><td><code>b e s t</code></td><td></td><td>letters: copy</td><td><code>best</code></td></tr>
  <tr><td>3</td><td><code>-</code></td><td><code>b</code>, lowercase</td><td>drop the hyphen, write <code>B</code></td><td><code>bestB</code></td></tr>
  <tr><td>4</td><td><code>e f o r e</code></td><td></td><td>letters: copy</td><td><code>bestBefore</code></td></tr>
  <tr><td>5</td><td><code>-</code></td><td><code>2</code>, not a letter</td><td>keep the hyphen</td><td><code>bestBefore-</code></td></tr>
  <tr><td>6</td><td><code>2 0 2 6</code></td><td></td><td>digits: copy</td><td><code>bestBefore-2026</code></td></tr>
  <tr><td>7</td><td>writing back <code>bestBefore-2026</code></td><td></td><td>any hyphen before a lowercase letter? No, so no error</td><td>(continue)</td></tr>
  <tr><td>8</td><td><code>B</code></td><td></td><td>uppercase: write <code>-b</code></td><td><code>best-before-2026</code></td></tr>
  <tr><td>9</td><td>the end</td><td></td><td>add the prefix</td><td><code>data-best-before-2026</code></td></tr>
</table>
<p>
  So the value is at <code>el.dataset["bestBefore-2026"]</code>, which
  needs brackets because of the hyphen, and the round trip lands on the
  original name. Every lowercase name survives the trip, even an odd one
  like <code>data-user--id</code>, whose key is <code>user-Id</code>.
  Only writing can fail: a key such as <code>user-id</code> could never
  have come from a name, so the browser refuses it. Here are both
  directions as plain functions; run them and try your own names:
</p>
<div class="try">
<pre><code>function toKey(name) {
  if (!name.startsWith("data-") || /[A-Z]/.test(name)) return null;
  return name.slice(5).replace(/-([a-z])/g, (_, ch) =&gt; ch.toUpperCase());
}

function toName(key) {
  if (/-[a-z]/.test(key)) throw new SyntaxError("'" + key + "' has a hyphen before a lowercase letter");
  return "data-" + key.replace(/[A-Z]/g, (ch) =&gt; "-" + ch.toLowerCase());
}

for (const name of ["data-user-id", "data-best-before-2026", "data-x-1", "data-user--id", "aria-label"]) {
  console.log(name, "-&gt;", toKey(name));
}
for (const key of ["userId", "lastSeen2x", "URL"]) {
  console.log(key, "-&gt;", toName(key));
}
try {
  toName("user-id");
} catch (err) {
  console.log(err.name + ": " + err.message);
}</code></pre>
</div>
<p>
  <code>URL</code> becomes <code>data--u-r-l</code>: each capital gets its
  own hyphen. That is legal but ugly, which is why keys are written in
  camelCase with only the first letter of each word capitalized. Three
  more things about <code>dataset</code>: values are strings, so
  <code>dataset.price = 499</code> stores <code>"499"</code> and you
  convert back with <code>Number()</code>; <code>delete
  el.dataset.price</code> removes the attribute; and a boolean-style
  <code>data-in-stock</code> with no value reads as <code>""</code>, which
  is falsy, so test it with <code>"inStock" in el.dataset</code>.
</p>
<div class="predict" data-answer="c" data-run="html">
  <p class="predict__ask">Predict what the console prints</p>
  <pre><code>&lt;div id="card" data-user-id="42" data-userName="asha" data-x-1="on"&gt;&lt;/div&gt;
&lt;script&gt;
  const card = document.getElementById("card");
  console.log(Object.keys(card.dataset).join(" "), card.dataset.userId + 1);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>userId userName x1 43</code></li>
    <li data-choice="b"><code>user-id userName x-1 421</code></li>
    <li data-choice="c"><code>userId username x-1 421</code></li>
    <li data-choice="d"><code>userId username x1 43</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>data-user-id</code> becomes <code>userId</code> as expected.
      <code>data-userName</code> was lowercased by the parser before any
      script ran, so it is stored as <code>data-username</code> and has no
      hyphen to convert: the key is <code>username</code>, and
      <code>card.dataset.userName</code> is <code>undefined</code>. In
      <code>data-x-1</code> the hyphen is followed by a digit, so it stays:
      <code>x-1</code>. Finally, the value is the string
      <code>"42"</code>, and <code>"42" + 1</code> joins strings to make
      <code>421</code>.
    </p>
  </div>
</div>

<h3>Attributes and properties are two different things</h3>
<p>
  When the browser parses a tag, it builds an element object and stores
  the attributes on it as a list of name and string pairs: the
  <b>content attributes</b>, read with <code>getAttribute</code>. The
  object also has <b>properties</b> (the specification calls them IDL
  attributes) such as <code>el.id</code>, <code>input.value</code> and
  <code>a.href</code>. Many properties <b>reflect</b> an attribute:
  reading the property reads the attribute through a conversion, and
  writing it writes the attribute. The conversion is where they differ.
</p>
<table>
  <tr><th>Reflection</th><th>Markup</th><th>getAttribute</th><th>Property</th></tr>
  <tr><td>plain string</td><td><code>id="cart"</code></td><td><code>"cart"</code></td><td><code>el.id</code> is <code>"cart"</code></td></tr>
  <tr><td>renamed</td><td><code>class="card"</code>, <code>for="email"</code></td><td><code>"card"</code>, <code>"email"</code></td><td><code>className</code>, <code>htmlFor</code></td></tr>
  <tr><td>boolean</td><td><code>hidden=""</code></td><td><code>""</code></td><td><code>el.hidden</code> is <code>true</code></td></tr>
  <tr><td>number</td><td><code>tabindex="2px"</code></td><td><code>"2px"</code></td><td><code>el.tabIndex</code> is <code>2</code></td></tr>
  <tr><td>known keyword</td><td><code>type="emial"</code></td><td><code>"emial"</code></td><td><code>input.type</code> is <code>"text"</code></td></tr>
  <tr><td>URL</td><td><code>href="../sale"</code></td><td><code>"../sale"</code></td><td><code>a.href</code> is the absolute URL</td></tr>
</table>
<p>
  The renamed ones exist because <code>class</code> and <code>for</code>
  are reserved words in JavaScript. The URL row surprises people: on a
  page at <code>https://example.com/shop/item/</code>,
  <code>a.getAttribute("href")</code> returns <code>../sale</code>
  exactly as written, while <code>a.href</code> returns
  <code>https://example.com/shop/sale</code>, resolved against the page by
  the rules in <a href="/html/html-links-images-media">Links, images &amp; media</a>.
  Use the property to follow or compare the link, the attribute for what
  the author wrote.
</p>
<h4>value and checked do not reflect</h4>
<p>
  Form fields break the pattern on purpose. For an <code>input</code>,
  the <code>value</code> <em>attribute</em> is the field's starting
  value, and the <code>value</code> <em>property</em> is what is in the
  field now. They begin equal and part ways as soon as the user types:
</p>
<pre><code>&lt;input id="city" value="Pune"&gt;

<span class="c">// the user types Mumbai into the field, then:</span>
city.value                   <span class="c">// "Mumbai": the current value</span>
city.getAttribute("value")   <span class="c">// "Pune": the markup has not changed</span>
city.defaultValue            <span class="c">// "Pune": the property that does reflect the attribute</span>
city.outerHTML               <span class="c">// '&lt;input id="city" value="Pune"&gt;'</span></code></pre>

<figure>
  <svg viewBox="0 0 660 270" class="dg" role="img" aria-label="Left, the content attributes of an input: id equals city, value equals Pune, checked. Right, the element's properties. id reflects both ways to the id property. The value attribute connects to defaultValue. The value property, Mumbai, is a separate slot that typing changes and that has no arrow back to the attribute.">
    <g class="rough">
      <rect class="boxy" x="30" y="50" width="230" height="190" />
      <rect class="box" x="400" y="50" width="230" height="190" />
      <rect class="boxy" x="50" y="80" width="190" height="36" />
      <rect class="boxy" x="50" y="132" width="190" height="36" />
      <rect class="box" x="420" y="80" width="190" height="36" />
      <rect class="box" x="420" y="132" width="190" height="36" />
      <rect class="boxr" x="420" y="184" width="190" height="36" />
    </g>
    <text class="lbl" x="145" y="40" text-anchor="middle">Attributes (strings)</text>
    <text class="lbl" x="515" y="40" text-anchor="middle">Properties (on the object)</text>
    <text class="lbl" x="145" y="103" text-anchor="middle">id="city"</text>
    <text class="lbl" x="145" y="155" text-anchor="middle">value="Pune"</text>
    <text class="lbl" x="515" y="103" text-anchor="middle">id: "city"</text>
    <text class="lbl" x="515" y="155" text-anchor="middle">defaultValue: "Pune"</text>
    <text class="lbl" x="515" y="207" text-anchor="middle">value: "Mumbai"</text>
    <line class="ln" x1="244" y1="92" x2="416" y2="92" marker-end="url(#arrow)" />
    <line class="ln" x1="416" y1="104" x2="244" y2="104" marker-end="url(#arrow)" />
    <line class="ln" x1="244" y1="144" x2="416" y2="144" marker-end="url(#arrow)" />
    <line class="ln" x1="416" y1="156" x2="244" y2="156" marker-end="url(#arrow)" />
    <line class="lng dash" x1="300" y1="150" x2="416" y2="196" marker-end="url(#arrow)" />
    <text class="sm gr" x="300" y="200" text-anchor="middle">copied only until</text>
    <text class="sm gr" x="300" y="214" text-anchor="middle">the field is edited</text>
    <text class="sm rd" x="515" y="258" text-anchor="middle">typing changes only this slot</text>
  </svg>
  <figcaption>Most properties are a view of an attribute, with arrows both ways. The current <code>value</code> is its own slot: the attribute seeds it, the user changes it, and nothing flows back to the markup.</figcaption>
</figure>
<p>
  The browser keeps a "dirty" flag for each field. Until the field has
  been edited (by the user or by a script setting the property), changing
  the <code>value</code> attribute also changes what the field shows.
  After that, the attribute only changes the default:
  <code>setAttribute("value", "Delhi")</code> on the edited field leaves
  "Mumbai" on screen. A form reset puts every field back to its
  attribute and clears the flag. Checkboxes and radio buttons work the
  same way with <code>checked</code> and <code>defaultChecked</code>,
  and options with <code>selected</code> and <code>defaultSelected</code>.
</p>
<p>
  This explains three puzzles. Inspect Element shows
  <code>value="Pune"</code> while the field says Mumbai, because the
  inspector draws attributes. Saving a form through
  <code>outerHTML</code> saves the starting values. And
  <code>setAttribute("value", ...)</code> "works" on a fresh field in
  testing, then fails for a user who has typed. To read or change what is
  in a field, use the property.
</p>

<h3>ARIA attributes, in one paragraph</h3>
<p>
  Attributes that start with <code>aria-</code>, plus <code>role</code>,
  are global too. They change only what assistive technology is told
  about an element: its name (<code>aria-label</code>,
  <code>aria-labelledby</code>), its state (<code>aria-expanded</code>,
  <code>aria-sort</code>), its relationships (<code>aria-controls</code>).
  They add no behaviour, and the reference ones take ids. Unlike real
  booleans, ARIA states are strings: <code>aria-expanded="false"</code>
  really means false. Prefer a native element or attribute when one
  exists (<a href="/html/html-semantic-elements">Semantic elements</a>).
  The rest is in
  <a href="/html/html-accessibility-fundamentals">Accessibility fundamentals</a>
  and <a href="/html/html-accessibility-depth">Accessibility in depth</a>.
</p>

<h3>Mistakes collected</h3>
<ul>
  <li><b><code>disabled="false"</code> or <code>setAttribute("hidden", "false")</code></b>: both switch the attribute on. Remove it instead.</li>
  <li><b>Two elements with one id</b>: lookups, labels and fragment links quietly pick the first.</li>
  <li><b>Unquoted or unescaped values</b>: a space or quote ends the value early, and the rest becomes new attributes.</li>
  <li><b><code>title</code> as the only label</b>: touch and keyboard users never see it.</li>
  <li><b><code>dataset.userName</code> for <code>data-userName</code></b>: the parser lowercased the name, so the key is <code>username</code>; and values are strings, so <code>+</code> joins them.</li>
  <li><b><code>[hidden]</code> beaten by a <code>display</code> rule</b>: its hiding is only a default style.</li>
  <li><b><code>getAttribute("value")</code> for what the user typed</b>: that is the starting value.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Attribute questions are usually about the gap between markup and the
  DOM. These four come up most.
</p>

<h4>1. What is the difference between an attribute and a property?</h4>
<p>
  <b>Model answer.</b> "Attributes are what the markup says: name and
  string pairs, read with <code>getAttribute</code>. Properties are
  fields on the JavaScript object. Most reflect an attribute through a
  conversion: <code>el.hidden</code> turns presence into a boolean,
  <code>a.href</code> returns the resolved absolute URL. Some do not
  reflect: an input's <code>value</code> attribute is the default and
  the <code>value</code> property is the current value, so they differ
  once the user types."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  "So I can update a field with <code>setAttribute('value', x)</code>."
  It works on a field nobody has touched, which is why it passes a quick
  test, and stops working once the user has typed, because the field is
  dirty and the attribute now only sets the default. Say "set the
  property to change what is shown; set the attribute to change the
  default that reset returns to."
</div>
<p>
  <b>Follow-up: why does Inspect Element show the old value?</b> "The
  elements panel shows attributes, the serialized markup, and typing
  never writes back to the <code>value</code> attribute. The current
  value is only on the property, so I check it in the console with
  <code>$0.value</code>."
</p>

<h4>2. Why is &lt;button disabled="false"&gt; disabled? How do you enable it?</h4>
<p>
  <b>Model answer.</b> "<code>disabled</code> is a boolean attribute: the
  browser only checks whether it is present. <code>"false"</code> is an
  invalid value, but the attribute is still there. To enable the button
  I remove it, with <code>button.disabled = false</code> or
  <code>removeAttribute('disabled')</code>."
</p>
<p>
  <b>Follow-up: how does a framework handle <code>disabled={false}</code>?</b>
  "React knows <code>disabled</code> is boolean, so for
  <code>false</code> it leaves the attribute out, and for
  <code>true</code> it writes it with an empty value. If I build HTML
  strings by hand, I have to do that myself, and the bug of writing the
  string <code>"false"</code> comes back."
</p>

<h4>3. When would you use data-* attributes, and how do they map to dataset?</h4>
<p>
  <b>Model answer.</b> "For data a script or style needs that has no
  standard attribute: a record id, a sort key, a widget state that CSS
  selects with <code>[data-state='open']</code>. Not for content users
  need, since assistive technology ignores them, not for secrets, and not
  instead of a real attribute. In
  <code>dataset</code>, <code>data-</code> is dropped and each hyphen
  before a lowercase letter becomes a capital:
  <code>data-user-id</code> is <code>dataset.userId</code>. Values are
  always strings."
</p>
<p>
  <b>Follow-up: what about <code>data-userId</code> in the HTML?</b> "The
  parser lowercases attribute names, so it is stored as
  <code>data-userid</code> and its key is <code>userid</code>;
  <code>dataset.userId</code> is undefined. Writing
  <code>dataset.userId = 7</code> from script creates
  <code>data-user-id="7"</code>, a different attribute. Keep data names
  lowercase with hyphens."
</p>

<h4>4. Why must ids be unique, and what happens if they are not?</h4>
<p>
  <b>Model answer.</b> "An id is a name other things point at: fragment
  links, <code>label for</code>, <code>aria-labelledby</code>,
  <code>getElementById</code>. Each expects one target. With duplicates
  nothing errors: lookups pick the first element, so the second field has
  no label and scripts change the wrong element. It usually comes from
  rendering a component twice."
</p>
<p>
  <b>Follow-up: how do you avoid it in a component?</b> "Never hard-code
  an id inside something that can appear twice. Derive it from data,
  like <code>qty-</code> plus the item's id, or use the framework's id
  helper, such as React's <code>useId</code>, which gives each instance a
  stable unique id that matches between server and client."
</p>

<p><b>How to recognise an attribute question in the wild:</b></p>
<ul>
  <li>A field, button or panel that stays disabled or hidden after code "set it to false".</li>
  <li>The page shows one value and the inspector or <code>outerHTML</code> shows another.</li>
  <li>A <code>dataset</code> read that returns <code>undefined</code> although the attribute is plainly in the markup.</li>
  <li>A label that focuses the wrong field, or a script that edits the wrong copy of a component.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "In the markup every
  attribute is just a string. The browser reads meaning out of it by
  kind: a boolean is on if present, an enumerated one falls back to a
  default, a number is parsed. The DOM property is a typed view of that
  string, except for value and checked, where the attribute is the
  default and the property is the live state."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say what happens to <code>&lt;p title=hello world&gt;</code> and <code>&lt;p title='it's'&gt;</code>, and how quoting fixes both.</li>
    <li>List four features that look elements up by id, and what each does when two elements share one.</li>
    <li>Explain why <code>disabled="false"</code> disables, and give two correct ways to enable the element from JavaScript.</li>
    <li>Define the missing value default and the invalid value default, with <code>type="emial"</code> and <code>hidden="no"</code> as examples.</li>
    <li>Say why <code>title</code> cannot carry information users need, and name one good use for it.</li>
    <li>Tell <code>hidden</code>, <code>hidden="until-found"</code> and <code>inert</code> apart by what the user sees and can reach.</li>
    <li>Convert <code>data-best-before-2026</code> to its <code>dataset</code> key and back, and explain why <code>data-userName</code> gives <code>username</code>.</li>
    <li>Explain why <code>a.href</code> and <code>getAttribute("href")</code> differ, and why <code>setAttribute("value")</code> fails on a field the user has edited.</li>
  </ul>
</div>`,
};
