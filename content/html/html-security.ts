import type { Chapter } from "../types";

export const htmlSecurity: Chapter = {
  id: "html-security",
  num: "A5",
  title: "Security",
  short: "Security",
  levels: ["advanced"],
  prerequisites: ["html-meta-head", "html-embedded-content", "html-forms-basics", "html-attributes", "dom-events"],
  practice: ["ex-htmlsec-escape-for", "ex-htmlsec-safe-url", "ex-htmlsec-sri-check", "ex-htmlsec-csp-script"],
  ready: true,
  subtitle:
    "Every value you put in a page lands in some parser's context; escape for that context, then let CSP, SRI and sandbox catch what slips through.",
  body: `<h3>Injection: data that the parser reads as code</h3>
<p>
  A web page is a program written in several languages at once: HTML,
  URLs, CSS and JavaScript, each read by its own parser. Most pages also
  contain data that someone else wrote: a user's name, a search term, a
  product review. <b>Injection</b> happens when a piece of that data
  contains characters one of those parsers treats as syntax, so the
  parser stops reading data and starts reading instructions. When the
  instructions end up as script running in your page, it is called
  <b>cross-site scripting (XSS)</b>: the attacker's code runs with your
  origin, your cookies and your logged-in user's permissions.
</p>
<p>
  The attack itself (stored, reflected and DOM-based XSS) is the
  <a href="/security/security-xss">Cross-Site Scripting</a> chapter's
  subject. This chapter is about
  the part the HTML author controls: how each spot in a page is parsed,
  what escaping each spot needs, which DOM APIs keep data as data, and
  the HTML-level defences (Content Security Policy, Subresource
  Integrity, sandboxed frames, form and referrer settings) that limit the
  damage when something slips through. Server headers live in
  <a href="/security/security-headers">Security headers</a> and request
  forgery in <a href="/security/security-csrf">CSRF</a>.
</p>
<p>
  Two ideas carry the chapter: <b>escaping is per context</b>, because
  the characters that end data differ between a paragraph, an attribute,
  a URL and a script; and <b>defence in depth</b>: escaping is the fix,
  the policies are seat belts for the day someone forgets it.
</p>

<h3>One page, many parsers</h3>
<p>
  The HTML tokenizer reads the page first. It switches between states as
  it goes: <b>data</b> (text between tags), <b>tag open</b> after a
  <code>&lt;</code>, three <b>attribute value</b> states (double-quoted,
  single-quoted and unquoted), and <b>raw text</b> inside
  <code>&lt;script&gt;</code> and <code>&lt;style&gt;</code>. In the data
  and attribute states it decodes <b>character references</b> such as
  <code>&amp;lt;</code> and <code>&amp;#106;</code> into the characters
  they name. In raw text it decodes nothing; it only looks for the
  matching end tag.
</p>
<p>
  Some values then meet a second parser: an <code>href</code> goes to
  the URL parser, which may find <code>javascript:</code> and hand the
  rest to the JavaScript engine; an <code>onclick</code> value and a
  script's raw text go straight to JavaScript.
</p>

<figure>
  <svg viewBox="0 0 680 370" class="dg" role="img" aria-label="Markup passes through the HTML tokenizer, then text nodes stop, href values go to the URL parser and possibly JavaScript, onclick values go to JavaScript, and script raw text goes to JavaScript without entity decoding">
    <g class="rough">
      <rect class="box" x="20" y="20" width="640" height="46" rx="8" />
      <rect class="box" x="20" y="100" width="640" height="46" rx="8" />
      <rect class="boxy" x="20" y="190" width="145" height="56" rx="8" />
      <rect class="boxy" x="185" y="190" width="145" height="56" rx="8" />
      <rect class="boxy" x="350" y="190" width="145" height="56" rx="8" />
      <rect class="boxy" x="515" y="190" width="145" height="56" rx="8" />
      <rect class="boxg" x="20" y="290" width="145" height="56" rx="8" />
      <rect class="boxr" x="185" y="290" width="145" height="56" rx="8" />
      <rect class="boxr" x="350" y="290" width="145" height="56" rx="8" />
      <rect class="boxr" x="515" y="290" width="145" height="56" rx="8" />
    </g>
    <line class="ln" x1="340" y1="66" x2="340" y2="97" marker-end="url(#arrow)" />
    <line class="ln" x1="92" y1="146" x2="92" y2="187" marker-end="url(#arrow)" />
    <line class="ln" x1="257" y1="146" x2="257" y2="187" marker-end="url(#arrow)" />
    <line class="ln" x1="422" y1="146" x2="422" y2="187" marker-end="url(#arrow)" />
    <line class="lnr" x1="587" y1="146" x2="587" y2="187" marker-end="url(#arrow)" />
    <line class="ln" x1="92" y1="246" x2="92" y2="287" marker-end="url(#arrow)" />
    <line class="ln" x1="257" y1="246" x2="257" y2="287" marker-end="url(#arrow)" />
    <line class="ln" x1="422" y1="246" x2="422" y2="287" marker-end="url(#arrow)" />
    <line class="ln" x1="587" y1="246" x2="587" y2="287" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="48" text-anchor="middle" style="font-size:15px">The markup your server or script produces</text>
    <text class="lbl" x="340" y="128" text-anchor="middle" style="font-size:15px">HTML tokenizer: decodes &amp;amp;lt; and &amp;amp;#106; in text and attributes</text>
    <text class="lbl" x="92" y="214" text-anchor="middle" style="font-size:14px">text node</text>
    <text class="sm" x="92" y="234" text-anchor="middle">&lt;p&gt;...&lt;/p&gt;</text>
    <text class="lbl" x="257" y="214" text-anchor="middle" style="font-size:14px">href value</text>
    <text class="sm" x="257" y="234" text-anchor="middle">URL parser next</text>
    <text class="lbl" x="422" y="214" text-anchor="middle" style="font-size:14px">onclick value</text>
    <text class="sm" x="422" y="234" text-anchor="middle">JavaScript next</text>
    <text class="lbl" x="587" y="214" text-anchor="middle" style="font-size:14px">script raw text</text>
    <text class="sm" x="587" y="234" text-anchor="middle">no decoding at all</text>
    <text class="lbl" x="92" y="314" text-anchor="middle" style="font-size:14px">shown as text</text>
    <text class="sm" x="92" y="334" text-anchor="middle">done</text>
    <text class="lbl" x="257" y="314" text-anchor="middle" style="font-size:14px">javascript: ?</text>
    <text class="sm" x="257" y="334" text-anchor="middle">then it runs as code</text>
    <text class="lbl" x="422" y="314" text-anchor="middle" style="font-size:14px">runs as code</text>
    <text class="sm" x="422" y="334" text-anchor="middle">after HTML decoding</text>
    <text class="lbl" x="587" y="314" text-anchor="middle" style="font-size:14px">runs as code</text>
    <text class="sm" x="587" y="334" text-anchor="middle">ends at &lt;/script</text>
    <text class="sm" x="600" y="170">bypasses decoding</text>
  </svg>
  <figcaption>Each arrow is a decoder. A value is safe only if it is encoded for every decoder between where you write it and where it ends up, outermost last.</figcaption>
</figure>

<p>
  That last sentence is the rule for every case in this chapter. A value
  inside <code>onclick="..."</code> passes through two decoders, HTML and
  then JavaScript, so it needs two encodings applied in the reverse
  order: JavaScript-string escaping first, then HTML-attribute escaping
  on the result. A value inside a script block passes through one
  decoder, JavaScript, so HTML escaping there is wrong: nothing decodes
  it, and the user sees <code>&amp;amp;</code> in their data.
</p>

<h3>Escaping for each context</h3>
<p>
  For each tokenizer state a value can land in, ask what ends the data,
  and encode those characters.
</p>
<table>
  <tr><th>Context</th><th>Example</th><th>What ends the data</th><th>Encoding</th></tr>
  <tr><td>Element content</td><td><code>&lt;p&gt;V&lt;/p&gt;</code></td><td><code>&lt;</code> starts a tag, <code>&amp;</code> starts a reference</td><td><code>&amp;</code> <code>&lt;</code> <code>&gt;</code> as <code>&amp;amp;</code> <code>&amp;lt;</code> <code>&amp;gt;</code></td></tr>
  <tr><td>Quoted attribute</td><td><code>value="V"</code></td><td>the matching quote; <code>&amp;</code></td><td>the three above plus <code>"</code> as <code>&amp;quot;</code> and <code>'</code> as <code>&amp;#39;</code></td></tr>
  <tr><td>Unquoted attribute</td><td><code>value=V</code></td><td>any whitespace, <code>&gt;</code>, and more</td><td>quote the attribute; if you cannot, encode every non-alphanumeric character as <code>&amp;#xHH;</code></td></tr>
  <tr><td>URL attribute</td><td><code>href="V"</code></td><td>as a quoted attribute, plus the scheme decides what runs</td><td>parse, allow only known schemes, then attribute-escape; <code>encodeURIComponent</code> for one piece of a URL</td></tr>
  <tr><td>Inline script</td><td><code>&lt;script&gt;q = "V"&lt;/script&gt;</code></td><td>the JS quote, and <code>&lt;/script</code> anywhere</td><td><code>JSON.stringify</code>, then <code>&lt;</code> as <code>\\u003c</code>; better, a data block</td></tr>
  <tr><td>Inline style</td><td><code>&lt;style&gt;...V...&lt;/style&gt;</code></td><td><code>&lt;/style</code>, and CSS syntax</td><td>do not interpolate; allowlist values or set a custom property from script</td></tr>
  <tr><td>Event handler attribute</td><td><code>onclick="go('V')"</code></td><td>HTML decoding, then the JS quote</td><td>avoid: put V in a <code>data-*</code> attribute and attach the listener in script</td></tr>
</table>
<p>
  Escape at output, for that output's context, not on input: one saved
  value later lands in HTML, JSON and email. Auto-escaping templates
  (JSX, most server engines) handle element content and quoted
  attributes; they do not make a URL scheme safe or a script-block value
  correct.
</p>

<h4>Dry run: one value in five contexts</h4>
<p>
  Take one hostile value and drop it, unescaped and then escaped, into
  five templates. The results below are what Chrome's parser built; the
  value is <code>javascript:alert(1)//'"&gt;&lt;/script&gt;&lt;b&gt;</code>,
  written as V.
</p>
<table>
  <tr><th>Context</th><th>Unescaped, the parser reads</th><th>Encoder used</th><th>Escaped result</th></tr>
  <tr><td><code>&lt;p&gt;V&lt;/p&gt;</code></td><td>text up to <code>"&gt;</code>; the stray <code>&lt;/script&gt;</code> is dropped; <code>&lt;b&gt;</code> opens a real bold element</td><td>text</td><td>one text node equal to V; nothing injected</td></tr>
  <tr><td><code>&lt;input value="V"&gt;</code></td><td>the <code>"</code> ends the value at <code>...//'</code>; <code>&gt;</code> closes the tag; <code>&lt;b&gt;</code> lands in the page</td><td>attribute</td><td><code>input.value</code> equals V exactly</td></tr>
  <tr><td><code>&lt;input value=V&gt;</code></td><td>quotes are kept as characters (a parse error, not an end); <code>&gt;</code> closes the tag; <code>&lt;b&gt;</code> injected</td><td>attribute</td><td>safe only because V has no space: <code>a onfocus=x()</code> escaped the same way still becomes two attributes</td></tr>
  <tr><td><code>&lt;a href="V"&gt;</code></td><td>the attribute breaks out as above</td><td>attribute</td><td>the attribute is intact, but <code>href</code> is still <code>javascript:alert(1)//...</code>, so a click runs it; needs a scheme check</td></tr>
  <tr><td><code>&lt;script&gt;const q = "V";&lt;/script&gt;</code></td><td><code>"</code> closes the string and <code>&lt;/script&gt;</code> closes the element: the script is <code>const q = "javascript:alert(1)//'"&gt;</code>, a <code>SyntaxError</code>, and <code>&lt;b&gt;";</code> becomes page markup</td><td>attribute (wrong)</td><td>no breakout, but <code>q</code> holds the literal text <code>&amp;#39;&amp;quot;&amp;gt;...</code>: raw text is not decoded</td></tr>
</table>
<p class="sub">
  Two rows work, one works by luck, two use the wrong tool. The URL row needs a scheme check and the
  script row a different encoder (<code>JSON.stringify</code> plus
  replacing <code>&lt;</code>), both built in the next two sections.
</p>

<div class="try">
  <pre><code>function escapeText(value) {
  return String(value).replaceAll("&amp;", "&amp;amp;").replaceAll("&lt;", "&amp;lt;").replaceAll("&gt;", "&amp;gt;");
}
function escapeAttr(value) {
  return escapeText(value).replaceAll('"', "&amp;quot;").replaceAll("'", "&amp;#39;");
}
function scriptString(value) {
  return JSON.stringify(String(value)).replaceAll("&lt;", "\\\\u003c");
}

const v = 'javascript:alert(1)//\\'"&gt;&lt;/script&gt;&lt;b&gt;';
console.log("&lt;p&gt;" + escapeText(v) + "&lt;/p&gt;");
console.log('&lt;input value="' + escapeAttr(v) + '"&gt;');
console.log("&lt;script&gt;const q = " + scriptString(v) + ";&lt;/script&gt;");
console.log(JSON.parse(scriptString(v)) === v);   <span class="c">// the data survives exactly</span></code></pre>
</div>
<p class="sub">
  <code>&amp;</code> is replaced first, or it would re-escape the
  entities the other lines produce. The text escaper leaves quotes alone
  because quotes mean nothing between tags. Try adding a space and
  <code>onfocus=x()</code> to <code>v</code> and printing an unquoted
  attribute: the escaped output still contains a bare space.
</p>

<h3>URLs: escaping is not enough</h3>
<p>
  An attribute-escaped URL cannot break out of its attribute, but it can
  still be code: <code>href="javascript:..."</code> runs when clicked, in
  your origin, and <code>data:</code> URLs carry whole documents. So user
  URLs need a <b>scheme allowlist</b>: <code>https:</code>,
  <code>http:</code>, perhaps <code>mailto:</code>, and nothing else.
</p>
<p>
  The check must see the URL the way the browser will. Three things
  defeat naive string tests such as
  <code>value.startsWith("javascript:")</code>:
</p>
<ul>
  <li><b>Character references.</b> The tokenizer decodes attribute values before the URL parser sees them, so <code>&amp;#106;avascript:</code> in markup is <code>javascript:</code>.</li>
  <li><b>Case.</b> Schemes are case-insensitive: <code>JaVaScRiPt:</code> works.</li>
  <li><b>Whitespace.</b> The URL parser strips leading and trailing spaces and control characters, and removes tabs and newlines anywhere in the string.</li>
</ul>
<p>
  The reliable approach is to run the value through the same URL parser
  the browser uses, check <code>protocol</code> on the result, and then
  output the parser's <code>href</code>, not the original string. The
  re-serialised <code>href</code> starts with the scheme you checked, so
  nothing in it can change meaning later.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const base = "https://shop.example/account/";
const values = ["JaVaScRiPt:alert(1)", "java\\tscript:alert(1)", " javascript:alert(1)", "//evil.example/x"];
for (const value of values) {
  console.log(new URL(value, base).protocol);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>javascript: https: https: https:</code></li>
    <li data-choice="b"><code>javascript: javascript: https: https:</code></li>
    <li data-choice="c"><code>javascript: javascript: javascript: https:</code></li>
    <li data-choice="d"><code>javascript:</code>, then a <code>TypeError</code> for the tab</li>
  </ul>
  <div class="predict__why">
    <p>
      The parser lower-cases the scheme, removes the tab and strips the
      leading space, so the first three are all <code>javascript:</code>.
      The last is a <b>protocol-relative</b> URL: it takes the base's
      scheme and passes a scheme check, yet points at another site. If a
      link must stay on your site, compare <code>origin</code> as well as
      <code>protocol</code>. The "Allow only safe URLs" exercise builds
      this function.
    </p>
  </div>
</div>

<p>
  When you build a URL from pieces, encode each piece for its slot:
  <code>"/search?q=" + encodeURIComponent(term)</code> keeps a term
  containing <code>&amp;</code> or <code>#</code> inside the query
  value. That is URL encoding, a separate step from the HTML attribute
  escaping that still applies when the finished URL goes into markup.
</p>

<h3>Script and style blocks</h3>
<p>
  Inside <code>&lt;script&gt;</code> the tokenizer is in a raw-text
  state. It decodes no entities and ignores every tag except one: the
  first <code>&lt;/script</code> (in any letter case) ends the element,
  even in the middle of a JavaScript string or comment. So a server
  that writes <code>const state = &lt;%= JSON.stringify(state) %&gt;</code>
  into a script block has a hole: <code>JSON.stringify</code> produces
  valid JavaScript but does nothing about <code>&lt;/script&gt;</code>
  inside a string.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const data = { note: "&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;" };
const a = JSON.stringify(data);
const b = a.replaceAll("&lt;", "\\\\u003c");
console.log(a.includes("&lt;/script"), b.includes("&lt;/script"));
console.log(JSON.parse(b).note === data.note);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>false false</code>, then <code>true</code></li>
    <li data-choice="b"><code>true false</code>, then <code>true</code></li>
    <li data-choice="c"><code>true false</code>, then <code>false</code></li>
    <li data-choice="d"><code>true true</code>, then <code>true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>JSON.stringify</code> escapes quotes and backslashes, not
      <code>&lt;</code> or <code>/</code>, so <code>a</code> still
      contains <code>&lt;/script</code>. After the replacement, every
      <code>&lt;</code> is the six characters <code>\\u003c</code>,
      which the HTML tokenizer cannot read as a tag, while both
      <code>JSON.parse</code> and the JavaScript parser read it back as
      <code>&lt;</code>. The data comes back unchanged.
    </p>
  </div>
</div>

<p>
  Cleaner still is to keep data out of executable script altogether:
</p>
<pre><code>&lt;script type="application/json" id="state"&gt;{"user":"Ana \\u003c3"}&lt;/script&gt;
&lt;script type="module"&gt;
  const state = JSON.parse(document.getElementById("state").textContent);
&lt;/script&gt;</code></pre>
<p>
  A script with a type the browser does not run is a <b>data block</b>:
  never executed, so a strict Content Security Policy has nothing to
  allow. You still replace <code>&lt;</code>, because the raw-text end
  tag rule applies to data blocks too. For small values, a
  <code>data-*</code> attribute escaped as an attribute and read through
  <code>dataset</code> is simpler (see
  <a href="/html/html-attributes">Attributes</a>).
</p>
<p>
  <code>&lt;style&gt;</code> is raw text in the same way, and CSS has its
  own escapes and its own ways to fetch URLs. Rather than escaping user
  data into a stylesheet, allowlist it (a colour from a fixed set) or set
  it from script, where it can only ever be one value:
  <code>el.style.setProperty("--accent", userColour)</code>. An invalid
  value there is simply ignored.
</p>
<p>
  Event handler attributes are the worst context because they stack
  two decoders. Suppose <code>name</code> is attribute-escaped into
  <code>onclick="greet('NAME')"</code>. The escaper turns <code>'</code>
  into <code>&amp;#39;</code>; the tokenizer turns it back into
  <code>'</code> before JavaScript sees the handler; the quote closes the
  string. You would need JavaScript escaping first and HTML escaping on
  top, and a strict CSP blocks inline handlers anyway. Write
  <code>data-name="..."</code> and attach the listener in script.
</p>

<h3>innerHTML and the safer DOM APIs</h3>
<p>
  Everything above applies in the browser too, because some DOM APIs
  run the HTML parser on a string. <code>innerHTML</code>,
  <code>outerHTML</code>, <code>insertAdjacentHTML</code>,
  <code>document.write</code>, <code>iframe.srcdoc</code> and
  <code>Range.createContextualFragment</code> all parse their input, so
  user data concatenated into that string is element content again,
  unescaped. The <a href="/notes/dom-events">DOM and events</a> chapter
  introduced the <code>onerror</code> example; the details matter here.
</p>

<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict the console lines, in order</p>
  <pre><code>&lt;div id="box"&gt;&lt;/div&gt;
&lt;script&gt;
  const box = document.getElementById("box");
  box.innerHTML = '&lt;script&gt;console.log("A")&lt;\\/script&gt;';
  box.innerHTML += '&lt;img src="data:," onerror="console.log(\\'B\\')"&gt;';
  const range = document.createRange();
  box.append(range.createContextualFragment('&lt;script&gt;console.log("C")&lt;\\/script&gt;'));
  console.log("D");
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>A B C D</code></li>
    <li data-choice="b"><code>D B</code></li>
    <li data-choice="c"><code>A C D B</code></li>
    <li data-choice="d"><code>C D B</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A script element created by <code>innerHTML</code> is marked as
      already started, so A never runs, which is why "innerHTML does not
      run scripts" sounds reassuring. The image is different: its broken
      <code>src</code> fires <code>onerror</code> a moment later, so B
      prints after D. <code>createContextualFragment</code> makes script
      elements that do run when inserted, so C prints at once, before D.
      Two of the three paths ran injected code.
    </p>
  </div>
</div>

<p>
  The safer APIs never parse. <code>textContent</code> and
  <code>createTextNode</code> make one text node, whatever the string
  holds. <code>append("text")</code> and <code>replaceChildren</code>
  take strings as text nodes too. To build structure, create elements in
  code and fill only the text from data. <code>setAttribute</code> is safe
  for inert attributes such as <code>title</code>, <code>alt</code> and
  <code>data-*</code>; for <code>href</code> and <code>src</code> run the
  URL check first, and never set an <code>on*</code> attribute or
  <code>style</code> from data.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;p&gt;innerHTML: &lt;span id="a"&gt;&lt;/span&gt;&lt;/p&gt;
&lt;p&gt;textContent: &lt;span id="b"&gt;&lt;/span&gt;&lt;/p&gt;
&lt;ul id="list"&gt;&lt;/ul&gt;
&lt;script&gt;
  const name = 'Ana&lt;img src="data:," onerror="console.log(\\'handler ran: the name was parsed as markup\\')"&gt;';
  document.getElementById("a").innerHTML = name;
  document.getElementById("b").textContent = name;

  const li = document.createElement("li");
  const link = document.createElement("a");
  link.href = "/users/" + encodeURIComponent(name);
  link.textContent = name;
  li.append("Posted by ", link);
  document.getElementById("list").append(li);
  console.log("li holds " + li.childNodes.length + " nodes; the link text is " + link.textContent.length + " characters");
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  The first line shows "Ana" and a broken image whose handler logs; the
  second shows the whole string as characters. The list item's link
  holds the data in its text and URL without it ever becoming markup.
  Delete the <code>innerHTML</code> line and the handler line goes.
</p>

<h3>Sanitising HTML you have to accept</h3>
<p>
  Sometimes the data is meant to be HTML: a rich-text comment, an email
  body, a CMS article. Escaping would destroy the formatting, so the
  answer is a <b>sanitiser</b>: parse the markup into a tree, keep only
  an allowlist of elements and attributes (bold, italic, links, lists),
  drop everything else (scripts, handlers, <code>javascript:</code> URLs,
  <code>style</code>, frames), and insert the cleaned tree.
</p>
<p>
  Two rules make sanitising work. Parse with a real HTML parser: regular
  expressions miss handlers, odd casing, entities and the parser's error
  recovery. And sanitise in the same step that inserts: a clean string
  that is then concatenated, truncated or re-parsed elsewhere can come
  out differently. That gap between what the sanitiser saw and what the
  browser built is the root of <b>mutation XSS</b>.
</p>
<p>
  The platform is gaining that step as a built-in. The HTML Sanitizer
  API adds <code>element.setHTML(markup, options)</code>, which parses
  and sanitises in one call and is designed to be safe by default: it
  strips script-running content even when your configuration asks to
  keep it. Its unsafe sibling <code>setHTMLUnsafe</code> parses without
  that guarantee (it exists mainly for declarative shadow DOM). In the
  Chrome build we tested, <code>setHTML</code> also dropped elements
  such as <code>img</code> and attributes such as <code>class</code> by
  default, so pass a configuration listing what your content needs.
</p>
<pre><code>if ("setHTML" in Element.prototype) {
  comment.setHTML(userMarkup, { sanitizer: { elements: ["p", "b", "i", "a", "ul", "li"], attributes: ["href"] } });
} else {
  comment.innerHTML = DOMPurify.sanitize(userMarkup, { ALLOWED_TAGS: ["p", "b", "i", "a", "ul", "li"], ALLOWED_ATTR: ["href"] });
}</code></pre>
<p>
  Support for <code>setHTML</code> arrived recently and unevenly, so
  feature-detect it. <b>DOMPurify</b>, a maintained sanitiser built on
  the browser's own parser, is the usual fallback and a sound choice on
  its own.
</p>

<h3>Trusted Types</h3>
<p>
  Escaping and sanitising depend on every developer remembering, at
  every one of the parsing sinks above. <b>Trusted Types</b> turns
  forgetting into an error. With the CSP directive
  <code>require-trusted-types-for 'script'</code>, the browser refuses to
  pass a plain string to an injection sink: <code>innerHTML</code> and
  friends want a <code>TrustedHTML</code> object, a script's
  <code>src</code> wants a <code>TrustedScriptURL</code>, and script
  text, <code>eval</code> and string timers want a
  <code>TrustedScript</code>. Only a <b>policy</b> your code registers
  can make those objects, so every way of reaching a sink goes through a
  few functions you can review.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;!doctype html&gt;
&lt;html&gt;
&lt;head&gt;
&lt;meta http-equiv="Content-Security-Policy" content="require-trusted-types-for 'script'; trusted-types escape-only"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;p id="out"&gt;&lt;/p&gt;
&lt;script&gt;
  const out = document.getElementById("out");
  try {
    out.innerHTML = "&lt;b&gt;raw string&lt;/b&gt;";
  } catch (err) {
    console.log("raw string refused: " + err.name);
  }
  const escapeOnly = trustedTypes.createPolicy("escape-only", {
    createHTML: (s) =&gt; s.replaceAll("&amp;", "&amp;amp;").replaceAll("&lt;", "&amp;lt;"),
  });
  out.innerHTML = escapeOnly.createHTML("&lt;b&gt;through the policy&lt;/b&gt;");
  console.log(out.innerHTML);
  try { trustedTypes.createPolicy("anything-goes", { createHTML: (s) =&gt; s }); }
  catch (err) { console.log("second policy refused: " + err.name); }
  out.textContent = "&lt;b&gt;textContent is never a sink&lt;/b&gt;";
  console.log("textContent ok");
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
</div>
<p class="sub">
  The raw assignment throws a <code>TypeError</code>; the policy's output
  is accepted; the <code>trusted-types</code> directive names the only
  policy allowed to exist, so a second one is refused; and
  <code>textContent</code> is untouched because it never parses. This
  preview runs in a browser that supports Trusted Types; elsewhere
  <code>trustedTypes</code> is undefined.
</p>
<p>
  A policy named <code>default</code> is special: the browser calls it
  for any raw string that reaches a sink, which lets an old codebase
  route every <code>innerHTML</code> through a sanitiser without editing
  each call. Roll Trusted Types out the way you roll out CSP: send the
  directive in a <code>Content-Security-Policy-Report-Only</code> header,
  collect the violations, fix them, then enforce. Chromium has supported
  it for years and other engines are adding it, so check
  <code>window.trustedTypes</code> before creating policies.
</p>

<h3>Content Security Policy from the HTML side</h3>
<p>
  A <b>Content Security Policy</b> tells the browser which scripts,
  styles, frames and other resources a page may use. The
  <a href="/html/html-meta-head">meta and head</a> chapter showed the
  syntax; <a href="/security/security-headers">Security headers</a>
  covers the header and its other directives. What matters to the HTML
  author is that a useful policy changes how you write markup.
</p>
<p>
  Old policies were <b>host allowlists</b>: <code>script-src 'self'
  https://cdn.example</code>. Inline scripts then need
  <code>'unsafe-inline'</code>, which re-opens the hole, because an
  injected <code>&lt;script&gt;</code> or <code>onerror</code> is inline
  too; and a big allowed host often serves something an attacker can
  reuse, such as an old library. A <b>strict policy</b> trusts specific
  script elements instead of hosts.
</p>

<h4>Nonces</h4>
<pre><code>Content-Security-Policy: script-src 'nonce-q8Fz3LkT0w' 'strict-dynamic'; object-src 'none'; base-uri 'none'

&lt;script nonce="q8Fz3LkT0w" src="/app.js"&gt;&lt;/script&gt;
&lt;script nonce="q8Fz3LkT0w"&gt;startApp();&lt;/script&gt;</code></pre>
<p>
  A <b>nonce</b> is a random value the server generates for each
  response and writes both into the header and onto each script it
  intends to run; an injected script cannot predict it. So it must be
  unguessable (128 or more random bits), new on every response (a cached
  page reuses its nonce), and written only by your templates, never
  echoed from a request. Browsers also hide it: in Chrome,
  <code>getAttribute("nonce")</code> returns an empty string while the
  <code>nonce</code> property keeps the value, so injected CSS selectors
  cannot read it.
</p>

<h4>Hashes</h4>
<p>
  A static site cannot mint nonces. It can list the <b>hash</b> of each
  inline script instead: <code>'sha256-'</code> plus the base64 SHA-256
  of the exact text between the tags. Exact means exact: one added space
  or newline changes the hash and the script is blocked, which is how
  Chrome behaved when we tried it. Hashes suit a few small, stable inline
  scripts; nonces suit server-rendered pages.
</p>

<h4>strict-dynamic, unsafe-inline and handlers</h4>
<p>
  Real pages load scripts that load scripts: a tag manager, a bundle
  that imports chunks. <code>'strict-dynamic'</code> says trust flows
  from a trusted script to the scripts it creates with
  <code>createElement</code>, while scripts written in the markup (the
  spec says <b>parser-inserted</b>) still need the nonce or a hash. With
  it present, host allowlists, <code>'self'</code> and
  <code>'unsafe-inline'</code> are ignored. When a policy contains any
  nonce or hash, <code>'unsafe-inline'</code> is ignored too. That is
  deliberate: a strict policy is often written as
  <code>'nonce-R' 'strict-dynamic' 'unsafe-inline' https:</code> so that
  very old browsers that understand none of the new keywords fall back to
  the last two, while current ones ignore them.
</p>

<figure>
  <svg viewBox="0 0 680 400" class="dg" role="img" aria-label="Decision chart for a script element under a nonce and strict-dynamic policy: matching nonce runs, listed hash runs, created by a trusted script runs, otherwise blocked; event handler attributes and javascript URLs are blocked">
    <g class="rough">
      <rect class="box" x="20" y="20" width="330" height="48" rx="8" />
      <rect class="box" x="20" y="100" width="330" height="48" rx="8" />
      <rect class="box" x="20" y="180" width="330" height="48" rx="8" />
      <rect class="boxg" x="430" y="20" width="230" height="48" rx="8" />
      <rect class="boxg" x="430" y="100" width="230" height="48" rx="8" />
      <rect class="boxg" x="430" y="180" width="230" height="48" rx="8" />
      <rect class="boxr" x="20" y="260" width="330" height="48" rx="8" />
      <rect class="boxr" x="20" y="330" width="640" height="48" rx="8" />
    </g>
    <line class="ln" x1="350" y1="44" x2="426" y2="44" marker-end="url(#arrow)" />
    <line class="ln" x1="350" y1="124" x2="426" y2="124" marker-end="url(#arrow)" />
    <line class="ln" x1="350" y1="204" x2="426" y2="204" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="68" x2="185" y2="97" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="148" x2="185" y2="177" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="228" x2="185" y2="257" marker-end="url(#arrow)" />
    <text class="lbl" x="185" y="49" text-anchor="middle" style="font-size:15px">Does it carry this response's nonce?</text>
    <text class="lbl" x="185" y="129" text-anchor="middle" style="font-size:15px">Inline, with its hash in the policy?</text>
    <text class="lbl" x="185" y="209" text-anchor="middle" style="font-size:15px">Created by a running trusted script?</text>
    <text class="lbl" x="545" y="49" text-anchor="middle" style="font-size:15px">runs</text>
    <text class="lbl" x="545" y="129" text-anchor="middle" style="font-size:15px">runs</text>
    <text class="lbl" x="545" y="209" text-anchor="middle" style="font-size:15px">runs ('strict-dynamic')</text>
    <text class="lbl" x="185" y="289" text-anchor="middle" style="font-size:15px">blocked, and reported</text>
    <text class="lbl" x="340" y="359" text-anchor="middle" style="font-size:15px">onclick= and javascript: URLs cannot carry a nonce: blocked</text>
    <text class="sm" x="388" y="36" text-anchor="middle">yes</text>
    <text class="sm" x="388" y="116" text-anchor="middle">yes</text>
    <text class="sm" x="388" y="196" text-anchor="middle">yes</text>
    <text class="sm" x="200" y="88">no</text>
    <text class="sm" x="200" y="168">no</text>
    <text class="sm" x="200" y="248">no</text>
  </svg>
  <figcaption>A script element under <code>script-src 'nonce-R' 'strict-dynamic'</code>. Host names and <code>'self'</code> play no part; the markup's own scripts get in only by nonce or hash.</figcaption>
</figure>

<p>
  Inline event handlers and <code>javascript:</code> URLs have nowhere to
  put a nonce, so a strict policy blocks them. CSP Level 3 adds
  <code>'unsafe-hashes'</code>, which lets a listed hash match a handler's
  text, but the clean migration is to move every
  <code>onclick="..."</code> into <code>addEventListener</code>. That
  rewrite is most of the work of adopting CSP on an older site.
</p>

<div class="predict" data-answer="a" data-run="html">
  <p class="predict__ask">Which numbered lines print?</p>
  <pre><code>&lt;!doctype html&gt;
&lt;html&gt;
&lt;head&gt;
&lt;meta http-equiv="Content-Security-Policy" content="script-src 'nonce-r4nd0m' 'unsafe-inline'"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;script nonce="r4nd0m"&gt;
  document.addEventListener("securitypolicyviolation", (e) =&gt; console.log("blocked: " + e.effectiveDirective));
  console.log("1 nonced script");
&lt;/script&gt;
&lt;script&gt;console.log("2 plain inline script");&lt;/script&gt;
&lt;img src="data:," onerror="console.log('3 inline handler')"&gt;
&lt;a id="go" href="javascript:console.log('4 javascript: URL')"&gt;go&lt;/a&gt;
&lt;script nonce="r4nd0m"&gt;
  const s = document.createElement("script");
  s.textContent = 'console.log("5 inline script made by a nonced script")';
  document.body.append(s);
  document.getElementById("go").click();
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1</code> only, plus four <code>blocked</code> lines</li>
    <li data-choice="b"><code>1</code>, <code>2</code> and <code>3</code>: <code>'unsafe-inline'</code> lets inline code run</li>
    <li data-choice="c"><code>1</code> and <code>5</code>: a nonced script passes its trust on</li>
    <li data-choice="d">All five: a meta policy is advisory</li>
  </ul>
  <div class="predict__why">
    <p>
      The policy contains a nonce, so <code>'unsafe-inline'</code> is
      ignored: line 2 (no nonce), 3 (a handler) and 4 (a
      <code>javascript:</code> URL) are blocked, and so is 5, because
      without <code>'strict-dynamic'</code> a script made by a trusted
      script still needs its own nonce. Change <code>'unsafe-inline'</code>
      to <code>'strict-dynamic'</code> and run it: in Chrome, line 5 then
      prints too.
    </p>
  </div>
</div>

<h4>Meta tag or header</h4>
<p>
  The meta form is handy for static hosting and for this preview, with
  limits. It works only inside <code>&lt;head&gt;</code>, and only for
  what comes after it: a script above the meta tag has already run. It
  cannot set <code>frame-ancestors</code> (Chrome logs that the directive
  is ignored), <code>sandbox</code> or reporting, and there is no
  report-only meta. With several policies (header plus meta, or two
  headers) every one must allow a resource, so extra policies only
  tighten. Prefer the header. Either way, add
  <code>base-uri 'none'</code> (or <code>'self'</code>), because an
  injected <code>&lt;base href&gt;</code> would redirect every relative
  script URL, and <code>object-src 'none'</code> for old plugin content.
</p>

<h3>Subresource Integrity</h3>
<p>
  A nonce says "this script tag is mine". It says nothing about the bytes
  a third-party URL returns. If the CDN serving
  <code>lib.js</code> is compromised, or the file at that URL changes,
  your nonced tag runs the new code. <b>Subresource Integrity (SRI)</b>
  pins the content:
</p>
<pre><code>&lt;script src="https://cdn.example/lib@4.2.1/lib.min.js"
        integrity="sha384-RVtZJpYlTi0ab3bsK9qb8n4I+ZGa+YORSpvVRbD1IJcrpWQ0hSR6IEGZjn/r5dFQ"
        crossorigin="anonymous"&gt;&lt;/script&gt;</code></pre>
<p>
  The browser hashes the response and runs it only if the hash matches.
  The value is an algorithm (<code>sha256</code>, <code>sha384</code> or
  <code>sha512</code>), a dash and the base64 digest. Details from the
  SRI spec that Chrome showed when we tested them:
</p>
<ul>
  <li><b><code>crossorigin</code> is required for another origin.</b> Without it the request is "no-cors" and the response is opaque, so the browser refuses to check it and blocks the script. With <code>crossorigin="anonymous"</code> the server must also send <code>Access-Control-Allow-Origin</code>, or CORS blocks it. Public CDNs do; check a smaller host.</li>
  <li><b>Several values are allowed</b>, separated by spaces. The browser uses only the strongest algorithm present and accepts a match with any value of that algorithm. Listing old and new sha384 hashes lets you roll a file over.</li>
  <li><b>Unknown algorithms are ignored.</b> If no value is usable at all, the browser loads the file as if <code>integrity</code> were absent.</li>
  <li><b>The URL must be versioned.</b> A <code>latest</code> URL changes under you and the page breaks the day it does; SRI turns silent replacement into a loud failure, which is the point.</li>
</ul>
<p>
  SRI works on <code>&lt;script&gt;</code> and on
  <code>&lt;link rel="stylesheet"&gt;</code> (and preloads of either).
  Generate the value from the exact file you reviewed, for example with
  <code>openssl dgst -sha384 -binary lib.min.js | openssl base64 -A</code>,
  or in JavaScript with the Web Crypto API:
</p>

<div class="try">
  <pre><code>async function integrityOf(text, algorithm = "SHA-384") {
  const digest = await crypto.subtle.digest(algorithm, new TextEncoder().encode(text));
  let binary = "";
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
  return algorithm.toLowerCase().replace("-", "") + "-" + btoa(binary);
}

console.log(await integrityOf('console.log("lib ran")'));
console.log(await integrityOf('console.log("lib ran") '));             <span class="c">// one trailing space</span>
console.log(await integrityOf('console.log("lib ran")', "SHA-256"));   <span class="c">// the same idea gives a CSP hash</span></code></pre>
</div>
<p class="sub">
  One trailing space gives an unrelated digest, which is why the file
  must be byte-for-byte the one you hashed. The SHA-256 form, wrapped in
  quotes as <code>'sha256-...'</code>, is what a CSP hash source looks
  like for an inline script with that text. The "Check an integrity
  attribute" exercise implements the browser's matching rules.
</p>
<p>
  The cost: you cannot take a provider's fixes without a new hash, and
  scripts that change constantly (some analytics and payment widgets)
  cannot be pinned at all; isolate those in a sandboxed frame or accept
  the risk knowingly. The
  <a href="/security/security-supply-chain">supply-chain</a> chapter
  weighs self-hosting against CDNs.
</p>

<h3>Frames: sandbox and clickjacking</h3>
<p>
  <a href="/html/html-embedded-content">Embedded content</a> covered the
  <code>sandbox</code> attribute token by token, and
  <code>postMessage</code> with origin checks. It is the tool for HTML
  you cannot sanitise well enough, such as a user's whole page or an
  email: render it in <code>&lt;iframe sandbox srcdoc="..."&gt;</code>
  with the fewest tokens possible, and do not pair
  <code>allow-scripts</code> with <code>allow-same-origin</code> for
  same-origin content, since that lets the frame remove its own sandbox.
  A separate domain for user content is the strongest form of the idea.
</p>
<p>
  The reverse problem is your page inside someone else's frame.
  <b>Clickjacking</b> loads your page in an invisible iframe over a
  decoy, so the user's click on "Play" lands on your "Delete account".
  The defence is a response header, not markup:
  <code>Content-Security-Policy: frame-ancestors 'none'</code> (or
  <code>'self'</code>, or a list of partner origins). The older
  <code>X-Frame-Options: DENY</code> or <code>SAMEORIGIN</code> does the
  same job for old browsers; both are covered in
  <a href="/security/security-headers">Security headers</a>. Two
  HTML-side points remain. A meta tag cannot set
  <code>frame-ancestors</code>, as shown above. And frame-busting
  scripts (<code>if (top !== self) top.location = location</code>) are
  unreliable: the attacker's frame can carry a <code>sandbox</code>
  without <code>allow-top-navigation</code>, and the bust fails.
</p>

<h3>Forms: passwords and CSRF tokens</h3>
<p>
  Login forms deserve markup that helps password managers, because a
  manager that fills only on the real origin is a phishing defence. Mark
  fields with <code>autocomplete="username"</code>,
  <code>autocomplete="current-password"</code> on sign-in and
  <code>autocomplete="new-password"</code> on sign-up and password
  change. <code>autocomplete="off"</code> on a password field mostly
  hurts: many browsers ignore it for login fields, and where it works it
  pushes users towards short, reused passwords; blocking paste does the
  same.
</p>
<pre><code>&lt;form method="post" action="/login"&gt;
  &lt;label&gt;Email &lt;input name="email" type="email" autocomplete="username" required&gt;&lt;/label&gt;
  &lt;label&gt;Password &lt;input name="password" type="password" autocomplete="current-password" required&gt;&lt;/label&gt;
  &lt;input type="hidden" name="csrf" value="token-from-the-server"&gt;
  &lt;button&gt;Sign in&lt;/button&gt;
&lt;/form&gt;</code></pre>
<p>
  Use <code>method="post"</code> for anything that changes state or
  carries a secret: a GET form puts its fields in the URL, which ends up
  in history, server logs and, through the referrer, other sites. The
  hidden <code>csrf</code> field is the markup half of a defence against
  <b>cross-site request forgery</b>, where another site submits a form to
  yours with your user's cookies; why the token works, and how
  <code>SameSite</code> cookies fit in, is the subject of
  <a href="/security/security-csrf">CSRF</a>. The CSP directive
  <code>form-action</code> limits where forms may submit, which stops an
  injected <code>&lt;form action="https://attacker.example"&gt;</code>.
</p>

<h3>Referrer policy and opener</h3>
<p>
  When the browser follows a link or loads a resource it may send the
  current URL in the <code>Referer</code> header. Current major browsers
  default to <code>strict-origin-when-cross-origin</code>: the full URL
  within your origin, only the origin to other sites, nothing from
  HTTPS to HTTP. That leaks less than the old default, but pages whose
  URL is itself a secret (a password-reset link, a document share link
  with a token) should send nothing:
</p>
<pre><code>&lt;meta name="referrer" content="no-referrer"&gt;                       <span class="c">&lt;!-- whole page --&gt;</span>
&lt;a href="https://help.example" referrerpolicy="no-referrer"&gt;Help&lt;/a&gt;  <span class="c">&lt;!-- one link --&gt;</span>
&lt;a href="https://help.example" rel="noreferrer"&gt;Help&lt;/a&gt;             <span class="c">&lt;!-- one link, also no opener --&gt;</span></code></pre>
<p>
  <code>referrerpolicy</code> also works on <code>img</code>,
  <code>script</code>, <code>link</code> and <code>iframe</code>.
</p>
<p>
  <a href="/html/html-links-images-media">Links, images and media</a>
  explained reverse tabnabbing: <code>target="_blank"</code> now
  implies <code>noopener</code> in current major browsers, as does
  <code>noreferrer</code>, and writing it does no harm.
  <code>window.open</code> needs <code>"noopener"</code> in its features
  string. The <code>Cross-Origin-Opener-Policy</code> header isolates
  your windows from cross-origin openers both ways.
</p>

<h3>Dangling markup injection</h3>
<p>
  A strict CSP stops injected script, so attackers turn to injection
  that needs no script. In <b>dangling markup injection</b> the injected
  text opens an attribute and never closes it, for example an image
  whose <code>src</code> starts <code>"https://attacker.example/?</code>.
  The tokenizer keeps reading the page into that URL until it meets a
  matching quote, so whatever follows (a CSRF token in a hidden input, a
  private message) is sent to the attacker as part of an image request.
  An injected <code>&lt;form action&gt;</code> or <code>&lt;base&gt;</code>
  can redirect data in a similar way.
</p>
<p>
  Chromium has a partial mitigation: in our test it refused to fetch a
  URL that contained both a newline and a <code>&lt;</code>, which a
  dangling URL usually does; the same payload on one line was fetched.
  The real fixes: escape the value so the quote opens nothing, and set
  <code>img-src</code>, <code>form-action</code> and
  <code>base-uri</code> in the policy.
</p>

<h3>Mistakes collected</h3>
<ul>
  <li><b>One escaper everywhere</b>: wrong in script blocks, blind to <code>javascript:</code> in <code>href</code>.</li>
  <li><b>Unquoted attributes</b> around data.</li>
  <li><b>URL checks by string prefix</b> instead of parsing.</li>
  <li><b><code>JSON.stringify</code> into a script block</b> without replacing <code>&lt;</code>.</li>
  <li><b>"innerHTML does not run scripts"</b>: handlers do, and so do <code>createContextualFragment</code> scripts.</li>
  <li><b>Regex sanitisers</b>, or editing the string after sanitising.</li>
  <li><b><code>'unsafe-inline'</code> to silence CSP errors</b>, or a cached page that reuses its nonce.</li>
  <li><b>SRI without <code>crossorigin</code></b>, or on an unversioned URL.</li>
  <li><b><code>frame-ancestors</code> in a meta tag</b>, <code>autocomplete="off"</code> on passwords, GET forms with secrets.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. What is XSS, and why is "escape all user input" not a full answer?</h4>
<p>
  <b>Model answer.</b> "XSS is user data being read as code by one of the
  page's parsers and running with the page's origin. Escaping is the
  fix, but escaping is per context: element text needs
  <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code> encoded; a
  quoted attribute also needs its quotes; an <code>href</code> needs a
  scheme allowlist on top; a value in a script block needs JSON encoding
  with <code>&lt;</code> escaped, not HTML entities. And it happens at
  output, not on input, because one stored value lands in many contexts."
</p>
<p>
  <b>Follow-up: why not escape on input?</b> "Because input has no
  context yet. A comment saved once is shown in HTML, sent in JSON,
  exported to CSV and put in an email subject. Escaping it for HTML at
  save time corrupts the other uses and still misses the URL and script
  contexts. Store the raw value; let each output encode for itself, ideally
  through a template engine that does it by default."
</p>

<h4>2. How would you add a strict CSP to an existing site with inline scripts and onclick attributes?</h4>
<p>
  <b>Model answer.</b> "Ship it as <code>Content-Security-Policy-Report-Only</code>
  first, with <code>script-src 'nonce-{random}' 'strict-dynamic'</code>,
  <code>object-src 'none'</code> and <code>base-uri 'none'</code>. Have the
  server add a fresh nonce to every script tag it renders. Move every
  inline handler and <code>javascript:</code> link to
  <code>addEventListener</code>. Watch the reports, fix what they show,
  then switch the header to enforcing."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Candidates often say "keep <code>'unsafe-inline'</code> so the onclick
  handlers still work". Next to a nonce or hash the browser ignores it,
  so the handlers break anyway; and on its own it lets injected inline
  script run, which defeats the policy. Nonces cannot go on handlers;
  only moving them to script fixes this.
</div>
<p>
  <b>Follow-up: a static site cannot generate nonces. What then?</b> "List
  the SHA-256 hash of each inline script in <code>script-src</code>, and
  keep those scripts few and stable, because any change in their text,
  even whitespace, changes the hash. Without header control, a meta tag
  at the top of the head works, minus <code>frame-ancestors</code>."
</p>

<h4>3. Why does SRI need crossorigin, and what happens when the CDN updates the file?</h4>
<p>
  <b>Model answer.</b> "The browser must read the bytes to hash them.
  A cross-origin request without <code>crossorigin</code> is no-cors, so the
  response is opaque and the browser blocks the script rather than run it
  unchecked. With <code>crossorigin="anonymous"</code> the CDN must answer
  with <code>Access-Control-Allow-Origin</code>. If the file changes, the
  hash no longer matches and the browser refuses to run it."
</p>
<p>
  <b>Follow-up: how do you avoid that breaking production?</b> "Pin a
  versioned URL so the file never changes under the same address.
  When upgrading, change the URL and hash together in one deploy, or list
  both the old and new hashes of the same algorithm during a rollover.
  For an essential script, self-hosting removes the third party."
</p>

<h4>4. innerHTML, textContent, setHTML or DOMPurify: when would you use each?</h4>
<p>
  <b>Model answer.</b> "<code>textContent</code> or building elements
  for anything that is text, which is almost everything. For HTML that
  users wrote and that must keep formatting, a sanitiser with an
  allowlist: <code>setHTML</code> where the browser supports it, DOMPurify
  otherwise. <code>innerHTML</code> only for markup my own code produced,
  never concatenated with data."
</p>
<p>
  <b>Follow-up: how do you stop a teammate adding an unsafe
  innerHTML later?</b> "Trusted Types. With
  <code>require-trusted-types-for 'script'</code> the browser throws on a
  plain string at <code>innerHTML</code> and the other sinks, and only
  named policies can produce allowed values, so review covers only those
  policies. A lint rule catches the same pattern before it ships."
</p>

<p><b>How to recognise a security question about HTML:</b></p>
<ul>
  <li>String concatenation that builds markup: <code>"&lt;li&gt;" + name + "&lt;/li&gt;"</code>, a template literal passed to <code>innerHTML</code>.</li>
  <li>User data in <code>href</code>, <code>src</code>, <code>onclick</code>, <code>style</code> or a script block.</li>
  <li>A CSP containing <code>'unsafe-inline'</code>, a long host list, or no <code>base-uri</code>.</li>
  <li>A third-party <code>&lt;script src&gt;</code> without <code>integrity</code>, or with it but no <code>crossorigin</code>.</li>
  <li>A page that must not be framed, or a frame showing user content.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Every value lands in
  some parser's context, so I encode for that context at output: text,
  attribute, URL with a scheme allowlist, or JSON in a script. Data goes
  in with <code>textContent</code>; user HTML goes through an allowlist
  sanitiser. Then a nonce-based CSP with <code>'strict-dynamic'</code>,
  Trusted Types and SRI catch what I miss."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the encoding for each context, and trace one hostile value through five of them.</li>
    <li>Explain why a URL check must parse the value, and why you output the parsed <code>href</code>.</li>
    <li>Say which DOM APIs parse strings as HTML, and which keep them as text.</li>
    <li>Say what <code>setHTML</code>, DOMPurify and Trusted Types each add.</li>
    <li>Write a strict CSP with a nonce and <code>'strict-dynamic'</code>, and say why <code>'unsafe-inline'</code> next to it is ignored.</li>
    <li>List what a meta-tag CSP cannot do.</li>
    <li>Explain SRI's <code>crossorigin</code> requirement and strongest-algorithm rule, and compute a digest with <code>crypto.subtle</code>.</li>
    <li>Say where clickjacking, CSRF and referrer leaks are fixed, and which part lives in the markup.</li>
  </ul>
</div>`,
};
