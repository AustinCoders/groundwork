import type { Chapter } from "../types";

export const htmlDocumentStructure: Chapter = {
  id: "html-document-structure",
  num: "B1",
  title: "Document structure & the parser",
  short: "Document structure",
  levels: ["beginner"],
  prerequisites: ["functions-basics", "strings-numbers-math"],
  practice: [
    "ex-htmldoc-escape",
    "ex-htmldoc-decode",
    "ex-htmldoc-tokenize",
    "ex-htmldoc-check-tags",
    "ex-htmldoc-head-or-body",
  ],
  ready: true,
  subtitle: "You write text. The browser builds a tree. <!DOCTYPE html> is where the two meet.",
  body: `<h3>An HTML file is text; the page is a tree</h3>
<p>
  An HTML file is plain text. You can write one in any editor, save it
  as <code>index.html</code>, and open it in a browser. Nothing about the
  file is special except the conventions inside it: angle brackets mark
  tags, and tags say what each piece of text is.
</p>
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="utf-8"&gt;
    &lt;title&gt;Shop&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;p&gt;Hello &lt;b&gt;you&lt;/b&gt;&lt;/p&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>
  The browser does not display this text. It reads it, works out what it
  means, and builds a <b>tree of objects</b> in memory. That tree is
  called the <b>DOM</b>, the Document Object Model, and it is the thing
  the browser actually draws, styles with CSS and hands to JavaScript.
  Every <code>&lt;p&gt;</code> you write becomes one object in the tree,
  every run of text becomes another, and the nesting of your tags
  becomes the parent and child links between them.
</p>
<p>
  The work of turning text into that tree is called <b>parsing</b>, and
  it happens in four steps. The bytes that arrive from the network or
  the disk are decoded into characters. A <b>tokenizer</b> walks the
  characters and chops them into tokens: a start tag, some text, an end
  tag, a comment. A <b>tree builder</b> takes the tokens one at a time
  and decides where each one goes. The result is the DOM.
</p>

<figure>
  <svg viewBox="0 0 700 200" class="dg" role="img" aria-label="Parsing pipeline: bytes are decoded into characters, the tokenizer turns characters into tokens, the tree builder turns tokens into the DOM tree">
    <g class="rough">
      <rect class="box" x="10" y="40" width="130" height="60" rx="8" />
      <rect class="box" x="190" y="40" width="130" height="60" rx="8" />
      <rect class="box" x="370" y="40" width="130" height="60" rx="8" />
      <rect class="boxg" x="550" y="40" width="130" height="60" rx="8" />
    </g>
    <line class="ln" x1="140" y1="70" x2="186" y2="70" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="70" x2="366" y2="70" marker-end="url(#arrow)" />
    <line class="ln" x1="500" y1="70" x2="546" y2="70" marker-end="url(#arrow)" />
    <text class="lbl" x="75" y="67" text-anchor="middle">Bytes</text>
    <text class="sm" x="75" y="87" text-anchor="middle">3C 70 3E 48 69</text>
    <text class="lbl" x="255" y="67" text-anchor="middle">Characters</text>
    <text class="sm" x="255" y="87" text-anchor="middle">&lt;p&gt;Hi</text>
    <text class="lbl" x="435" y="67" text-anchor="middle">Tokens</text>
    <text class="sm" x="435" y="87" text-anchor="middle">start p, text "Hi"</text>
    <text class="lbl" x="615" y="67" text-anchor="middle">DOM tree</text>
    <text class="sm" x="615" y="87" text-anchor="middle">p &#8594; "Hi"</text>
    <text class="sm" x="163" y="130" text-anchor="middle">decode</text>
    <text class="sm" x="163" y="146" text-anchor="middle">(charset)</text>
    <text class="sm" x="343" y="130" text-anchor="middle">tokenizer</text>
    <text class="sm" x="523" y="130" text-anchor="middle">tree builder</text>
    <text class="sm" x="350" y="185" text-anchor="middle">Each stage starts before the previous one finishes: the tree grows while bytes still arrive.</text>
  </svg>
  <figcaption>Parsing in four stages. A wrong charset breaks the first arrow; broken markup is repaired at the last one.</figcaption>
</figure>

<p>
  The idea to carry through this chapter: what you write is a
  <em>request</em> and the tree is what you <em>get</em>. When markup is
  missing pieces or broken, the tree builder fills in or rearranges
  things. You can see both sides: <b>View Source</b> shows your text,
  and the <b>Elements</b> panel in the developer tools shows the tree.
  When they disagree, the parser has repaired something. Working with
  the tree from JavaScript is the subject of
  <a href="/notes/dom-events">DOM &amp; events</a>, and how parsing
  overlaps with loading scripts is in
  <a href="/notes/in-the-browser">Inside the browser</a>.
</p>

<h3>Elements, tags and attributes</h3>
<p>Three words that are easy to mix up:</p>
<ul>
  <li>A <b>start tag</b> is <code>&lt;p&gt;</code>: an angle bracket, a name, optional attributes, a closing bracket.</li>
  <li>An <b>end tag</b> is <code>&lt;/p&gt;</code>: the same name with a slash in front, and no attributes.</li>
  <li>An <b>element</b> is the whole thing: start tag, content, end tag. It is the element, not the tags, that becomes an object in the DOM.</li>
</ul>
<p>
  Tags are text you type; elements are what the parser builds. An
  element can exist without its tags (the parser creates
  <code>body</code> for you, as a later section shows), and a stray
  <code>&lt;/div&gt;</code> with nothing to close creates nothing. Tag
  names are case-insensitive, and the DOM stores them in lowercase.
</p>

<h4>Attributes</h4>
<p>
  An <b>attribute</b> is extra information written inside a start tag,
  as <code>name="value"</code>.
</p>
<pre><code>&lt;a href="/shop" class="nav-link"&gt;Shop&lt;/a&gt;
&lt;img src="cat.jpg" alt="A ginger cat asleep on a keyboard"&gt;
&lt;input type="checkbox" checked&gt;</code></pre>
<p>
  The value can be in double quotes, single quotes, or bare. A bare value
  ends at the first space, so the safe habit is to quote every value.
</p>
<p>
  <b>Boolean</b> attributes such as <code>checked</code>,
  <code>disabled</code> and <code>hidden</code> mean true by being
  present. Their value is ignored, which surprises everyone once:
</p>
<pre><code>&lt;p hidden&gt;Hidden.&lt;/p&gt;
&lt;p hidden="false"&gt;Also hidden. The word false is just text.&lt;/p&gt;
&lt;p&gt;Visible: to show it, remove the attribute.&lt;/p&gt;</code></pre>
<p>
  If the same attribute appears twice in one tag, the <b>first</b> wins:
  <code>&lt;p class="a" class="b"&gt;</code> has the class
  <code>a</code> only. Two classes go in one value:
  <code>class="a b"</code>.
</p>

<h4>Nesting</h4>
<p>
  Elements contain other elements, and that is where the tree comes
  from. In <code>&lt;p&gt;Hello &lt;b&gt;you&lt;/b&gt;&lt;/p&gt;</code>
  the <code>p</code> is the <b>parent</b> of the <code>b</code>, and the
  text "you" is a <b>child</b> of the <code>b</code>. Children of one
  parent are <b>siblings</b>.
</p>
<p>
  The rule for writing nested tags is the rule for brackets in
  arithmetic: whatever opened last must close first.
  <code>&lt;b&gt;&lt;i&gt;x&lt;/i&gt;&lt;/b&gt;</code> is properly
  nested. <code>&lt;b&gt;&lt;i&gt;x&lt;/b&gt;&lt;/i&gt;</code> is not,
  because it closes <code>b</code> while <code>i</code> is still open
  inside it. A tree cannot hold overlapping ranges; the section on
  recovery shows what the parser builds instead.
</p>

<h3>Void elements and the self-closing slash</h3>
<p>
  A few elements can never have content: a line break has nothing
  inside it, and an image's picture comes from its <code>src</code>.
  These thirteen are the <b>void elements</b>:
</p>
<p>
  <code>area</code>, <code>base</code>, <code>br</code>,
  <code>col</code>, <code>embed</code>, <code>hr</code>,
  <code>img</code>, <code>input</code>, <code>link</code>,
  <code>meta</code>, <code>source</code>, <code>track</code>,
  <code>wbr</code>.
</p>
<p>
  A void element is just a start tag; the parser knows the names, so
  the element is complete the moment the tag ends. An end tag for one is
  an error: <code>&lt;/img&gt;</code> is ignored, and
  <code>&lt;/br&gt;</code> is so common that the parser turns it into a
  <code>&lt;br&gt;</code>.
</p>
<p>
  You will often see <code>&lt;br/&gt;</code> or
  <code>&lt;img src="a.png" /&gt;</code>, a habit from XHTML and from
  JSX in React. In HTML that slash is allowed on void elements and does
  <b>nothing</b>; the element was already complete. So what does it do
  on an element that is <em>not</em> void?
</p>

<div class="predict" data-answer="c" data-run="html">
  <p class="predict__ask">Predict the tree</p>
  <pre><code>&lt;!DOCTYPE html&gt;
&lt;title&gt;Slashes&lt;/title&gt;
&lt;div class="box"/&gt;Hello&lt;span/&gt;World</code></pre>
  <ul class="predict__choices">
    <li data-choice="a">An empty div, then the text Hello, then an empty span, then the text World, all siblings in the body.</li>
    <li data-choice="b">An empty div and an empty span; the text is dropped because it is outside any element.</li>
    <li data-choice="c">The div holds Hello and the span; the span holds World.</li>
    <li data-choice="d">The parser stops at the first slash and shows the source as plain text.</li>
  </ul>
  <div class="predict__why">
    <p>
      On an element that is not void, the trailing slash is a parse
      error and is ignored. <code>&lt;div class="box"/&gt;</code> is read
      as <code>&lt;div class="box"&gt;</code>, an open div, so everything
      after it goes inside. The same happens to the span, and both stay
      open until the end of the document closes them. An HTML parser
      never stops at an error; it always builds some tree.
    </p>
  </div>
</div>

<p>
  So <code>&lt;div /&gt;</code> works in a React component, which is
  JavaScript compiled into function calls, but pasted into an HTML file
  it swallows the rest of the page. One exception: inside
  <code>&lt;svg&gt;</code> or <code>&lt;math&gt;</code> the parser uses
  XML-like rules, and <code>&lt;circle r="5"/&gt;</code> really does
  close itself.
</p>

<h3>What may go inside what</h3>
<p>
  Older tutorials split elements into <b>block</b> ones that start a new
  line (<code>p</code>, <code>div</code>, <code>ul</code>) and
  <b>inline</b> ones that sit inside a line (<code>span</code>,
  <code>a</code>, <code>em</code>). That describes the default
  <em>look</em>, which comes from the browser's built-in CSS and can be
  changed. HTML's own rule is the <b>content model</b>: each element has
  a list of what it may contain, written with content categories. Two
  carry most of the weight:
</p>
<ul>
  <li><b>Phrasing content</b> is text and the elements that mark up parts of a line: <code>span</code>, <code>a</code>, <code>b</code>, <code>em</code>, <code>strong</code>, <code>code</code>, <code>img</code>, <code>input</code>, <code>br</code> and similar.</li>
  <li><b>Flow content</b> is almost everything that can go in <code>&lt;body&gt;</code>: all phrasing content, plus <code>p</code>, <code>div</code>, headings, lists, tables, forms and the rest.</li>
</ul>
<table>
  <tr><th>Element</th><th>May contain</th><th>So this is wrong</th></tr>
  <tr><td><code>p</code></td><td>phrasing content only</td><td>a <code>div</code>, a list or another <code>p</code> inside a paragraph</td></tr>
  <tr><td><code>span</code></td><td>phrasing content only</td><td>a <code>div</code> inside a <code>span</code></td></tr>
  <tr><td><code>div</code></td><td>flow content</td><td>nothing at this level: a div can hold almost anything</td></tr>
  <tr><td><code>ul</code>, <code>ol</code></td><td><code>li</code> elements (plus scripts and templates)</td><td>text or a <code>p</code> directly inside a <code>ul</code></td></tr>
  <tr><td><code>a</code></td><td>whatever its parent allows, minus anything interactive</td><td>a link or a button inside a link</td></tr>
</table>
<p>
  The <code>a</code> row is a <b>transparent</b> content model: inside a
  <code>div</code>, a link may wrap a whole card of headings and
  paragraphs.
</p>
<p>
  Breaking a content-model rule has two different outcomes. A few rules
  are <b>enforced by the parser</b>, which rearranges the tree: a
  <code>div</code> start tag closes an open <code>p</code>, and a second
  <code>a</code> closes the first. Most rules are <b>only checked by a
  validator</b>: <code>&lt;span&gt;&lt;div&gt;x&lt;/div&gt;&lt;/span&gt;</code>
  builds exactly a span containing a div. It may look fine, but it is
  invalid, and tools that rely on the rules may misread it. What each
  element means is the subject of
  <a href="/html/html-semantic-elements">Text &amp; semantic elements</a>.
</p>

<h3>The skeleton: doctype, html, head and body</h3>
<p>
  Every page should start from the same skeleton:
</p>
<pre><code>&lt;!DOCTYPE html&gt;                        <span class="c">&lt;!-- 1. use standards mode --&gt;</span>
&lt;html lang="en"&gt;                       <span class="c">&lt;!-- 2. the root element, and the page's language --&gt;</span>
  &lt;head&gt;                               <span class="c">&lt;!-- 3. information about the page --&gt;</span>
    &lt;meta charset="utf-8"&gt;             <span class="c">&lt;!-- 4. how to turn bytes into characters --&gt;</span>
    &lt;title&gt;Groundwork shop&lt;/title&gt;     <span class="c">&lt;!-- 5. the tab title --&gt;</span>
  &lt;/head&gt;
  &lt;body&gt;                               <span class="c">&lt;!-- 6. everything the reader sees --&gt;</span>
    &lt;h1&gt;Welcome&lt;/h1&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
<ol>
  <li><b>The doctype</b> is not an element. It is a switch for the browser's modern rendering rules; the next section explains why.</li>
  <li><b><code>&lt;html&gt;</code></b> is the root element. Its <code>lang</code> attribute names the page's language.</li>
  <li><b><code>&lt;head&gt;</code></b> holds <em>metadata</em>, facts about the page that are not visible content: charset, title, stylesheets, scripts.</li>
  <li><b><code>&lt;meta charset="utf-8"&gt;</code></b> names the character encoding, and belongs first in the head.</li>
  <li><b><code>&lt;title&gt;</code></b> is the text on the tab, in bookmarks and in search results. Exactly one is required.</li>
  <li><b><code>&lt;body&gt;</code></b> holds everything the reader sees.</li>
</ol>
<p>
  The rest of the head has its own chapter,
  <a href="/html/html-meta-head">Meta tags &amp; the document head</a>.
  Run the skeleton, then break it.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="utf-8"&gt;
    &lt;title&gt;My first page&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;h1&gt;Hello, parser&lt;/h1&gt;
    &lt;p&gt;This paragraph has &lt;b&gt;bold&lt;/b&gt; and &lt;i&gt;italic&lt;/i&gt; words.&lt;/p&gt;
    &lt;!-- Comments are kept in the tree but never drawn. --&gt;
    &lt;p hidden&gt;You cannot see this paragraph.&lt;/p&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
</div>
<p class="sub">
  You should see a heading and one paragraph: the comment and the
  hidden paragraph are in the tree but not drawn. Now delete the
  <code>&lt;html&gt;</code>, <code>&lt;head&gt;</code> and
  <code>&lt;body&gt;</code> lines, start and end tags alike, and run it
  again. The page looks the same. The section after next explains why.
</p>

<h3>Why the doctype exists: quirks mode</h3>
<p>
  In the late 1990s browsers implemented CSS in different and often
  wrong ways, and millions of pages were built to look right
  <em>with</em> those bugs. When browsers set out to follow the
  standards, around 2000, fixing the bugs would have broken those pages.
  The way out was to look at the top of the file: new pages would start
  with a doctype that old pages lacked. That check, <b>doctype
  sniffing</b>, is still in every browser and picks one of three modes:
</p>
<table>
  <tr><th>Mode</th><th>Triggered by</th><th>What you get</th></tr>
  <tr><td><b>No-quirks</b> (standards)</td><td><code>&lt;!DOCTYPE html&gt;</code>, and some old strict doctypes</td><td>the behaviour the CSS and HTML specifications describe</td></tr>
  <tr><td><b>Limited-quirks</b></td><td>some HTML 4.01 transitional doctypes that include a URL</td><td>standards mode, except for how images sit in table cells</td></tr>
  <tr><td><b>Quirks</b></td><td>no doctype at all, a garbled one, or text before it</td><td>a set of deliberate emulations of old browser bugs</td></tr>
</table>
<p>
  The quirks have their own short specification. In quirks mode CSS
  accepts <code>color: ff0000</code> without the <code>#</code> and
  treats <code>width: 100</code> as 100 pixels, the <code>body</code>
  stretches to the window's height, and even the parser changes: a
  <code>&lt;table&gt;</code> start tag inside an open
  <code>&lt;p&gt;</code> goes <em>inside</em> the paragraph instead of
  closing it. A missing doctype changes the tree, not just the styling.
</p>
<ul>
  <li>Write <code>&lt;!DOCTYPE html&gt;</code> first in every page. It is case-insensitive and names no version of HTML; there is no "HTML5 mode".</li>
  <li>Only whitespace and comments may come before it. Stray text, such as a debugging line printed by a server, flips the page into quirks mode and the doctype is ignored.</li>
  <li>To check the mode, read <code>document.compatMode</code> in the console: <code>"CSS1Compat"</code> is standards mode, <code>"BackCompat"</code> is quirks mode.</li>
</ul>

<h3>When tags are missing, the parser adds them</h3>
<p>
  Deleting <code>&lt;html&gt;</code>, <code>&lt;head&gt;</code> and
  <code>&lt;body&gt;</code> changed nothing because the specification
  makes those tags <b>optional</b> and says exactly how the parser
  creates the elements. The tags are optional; the elements are not.
  Every document's tree has all three.
</p>
<p>
  The tree builder is a <b>state machine</b>. It is always in one
  <b>insertion mode</b>, a name for "where in the page am I":
  <em>initial</em>, <em>before html</em>, <em>in head</em>,
  <em>in body</em> and others. Each mode has a rule for every kind of
  token, and some say "create the missing element, switch mode, and
  handle this same token again". That <b>reprocessing</b> is how one
  token can create several elements.
</p>

<h4>Dry run: a page with no html, head or body tags</h4>
<p>
  This single line is a complete, valid document:
</p>
<pre><code>&lt;!DOCTYPE html&gt;&lt;title&gt;Shop&lt;/title&gt;&lt;p&gt;Hello &lt;b&gt;you&lt;/b&gt;</code></pre>
<p>
  It makes nine tokens plus end of file. The last column is the
  <b>stack of open elements</b>, started but not yet closed, innermost
  on the right; new nodes become children of the rightmost one.
</p>
<table>
  <tr><th>#</th><th>Token</th><th>Mode on arrival</th><th>What the tree builder does</th><th>Open elements after</th></tr>
  <tr><td>1</td><td>doctype <code>html</code></td><td>initial</td><td>Adds a doctype node to the document and picks no-quirks mode. Switches to <em>before html</em>.</td><td>(none)</td></tr>
  <tr><td>2</td><td>start tag <code>title</code></td><td>before html</td><td>No <code>html</code> yet, so it <b>creates one</b>, switches to <em>before head</em> and reprocesses the token.</td><td>html</td></tr>
  <tr><td></td><td>(same token)</td><td>before head</td><td>No <code>head</code> yet, so it <b>creates one</b>, switches to <em>in head</em> and reprocesses.</td><td>html, head</td></tr>
  <tr><td></td><td>(same token)</td><td>in head</td><td>A title belongs in the head: inserts a <code>title</code> element.</td><td>html, head, title</td></tr>
  <tr><td>3</td><td>text <code>Shop</code></td><td>in head (reading title text)</td><td>Inserts a text node inside the title.</td><td>html, head, title</td></tr>
  <tr><td>4</td><td>end tag <code>title</code></td><td>in head (reading title text)</td><td>Pops <code>title</code> off the stack.</td><td>html, head</td></tr>
  <tr><td>5</td><td>start tag <code>p</code></td><td>in head</td><td>A <code>p</code> cannot go in the head: <b>closes the head</b>, switches to <em>after head</em>, reprocesses.</td><td>html</td></tr>
  <tr><td></td><td>(same token)</td><td>after head</td><td>No <code>body</code> yet, so it <b>creates one</b>, switches to <em>in body</em>, reprocesses.</td><td>html, body</td></tr>
  <tr><td></td><td>(same token)</td><td>in body</td><td>Inserts the <code>p</code>.</td><td>html, body, p</td></tr>
  <tr><td>6</td><td>text <code>Hello </code></td><td>in body</td><td>Inserts a text node in the <code>p</code>.</td><td>html, body, p</td></tr>
  <tr><td>7</td><td>start tag <code>b</code></td><td>in body</td><td>Inserts the <code>b</code> inside the <code>p</code>.</td><td>html, body, p, b</td></tr>
  <tr><td>8</td><td>text <code>you</code></td><td>in body</td><td>Inserts a text node in the <code>b</code>.</td><td>html, body, p, b</td></tr>
  <tr><td>9</td><td>end tag <code>b</code></td><td>in body</td><td>Pops <code>b</code>.</td><td>html, body, p</td></tr>
  <tr><td>end</td><td>end of file</td><td>in body</td><td>Stops. The <code>p</code>, <code>body</code> and <code>html</code> still open are closed without complaint; that is allowed.</td><td>(done)</td></tr>
</table>
<p class="sub">
  Three elements nobody wrote, <code>html</code>, <code>head</code> and
  <code>body</code>, were created by two tokens arriving in three
  different modes: the title start tag made two of them, and the p start
  tag made the third.
</p>

<figure>
  <svg viewBox="0 0 640 330" class="dg" role="img" aria-label="The DOM tree built from the one-line page. Document holds the doctype and html. Html, head and body are drawn dashed because the parser created them. Head holds title, which holds the text Shop. Body holds p, which holds the text Hello and a b element holding the text you.">
    <g class="rough">
      <rect class="box" x="250" y="10" width="140" height="40" rx="8" />
      <rect class="box" x="60" y="80" width="140" height="40" rx="8" />
      <rect class="boxy dash" x="360" y="80" width="140" height="40" rx="8" />
      <rect class="boxy dash" x="200" y="150" width="120" height="40" rx="8" />
      <rect class="boxy dash" x="460" y="150" width="120" height="40" rx="8" />
      <rect class="box" x="200" y="220" width="120" height="40" rx="8" />
      <rect class="box" x="460" y="220" width="120" height="40" rx="8" />
      <rect class="boxg" x="200" y="282" width="120" height="36" rx="8" />
      <rect class="boxg" x="370" y="282" width="110" height="36" rx="8" />
      <rect class="box" x="500" y="282" width="60" height="36" rx="8" />
    </g>
    <line class="ln" x1="300" y1="50" x2="150" y2="78" />
    <line class="ln" x1="340" y1="50" x2="420" y2="78" />
    <line class="ln" x1="410" y1="120" x2="270" y2="148" />
    <line class="ln" x1="450" y1="120" x2="520" y2="148" />
    <line class="ln" x1="260" y1="190" x2="260" y2="218" />
    <line class="ln" x1="520" y1="190" x2="520" y2="218" />
    <line class="ln" x1="260" y1="260" x2="260" y2="280" />
    <line class="ln" x1="505" y1="260" x2="430" y2="280" />
    <line class="ln" x1="530" y1="260" x2="530" y2="280" />
    <text class="lbl" x="320" y="36" text-anchor="middle">Document</text>
    <text class="lbl" x="130" y="106" text-anchor="middle">doctype html</text>
    <text class="lbl" x="430" y="106" text-anchor="middle">html</text>
    <text class="lbl" x="260" y="176" text-anchor="middle">head</text>
    <text class="lbl" x="520" y="176" text-anchor="middle">body</text>
    <text class="lbl" x="260" y="246" text-anchor="middle">title</text>
    <text class="lbl" x="520" y="246" text-anchor="middle">p</text>
    <text class="lbl" x="260" y="306" text-anchor="middle">"Shop"</text>
    <text class="lbl" x="425" y="306" text-anchor="middle">"Hello "</text>
    <text class="lbl" x="530" y="306" text-anchor="middle">b</text>
    <text class="sm" x="566" y="306">&#8594; "you"</text>
    <text class="sm" x="30" y="176">dashed: created by</text>
    <text class="sm" x="30" y="192">the parser, not typed</text>
    <text class="sm" x="30" y="246">green: text nodes</text>
  </svg>
  <figcaption>The tree for <code>&lt;!DOCTYPE html&gt;&lt;title&gt;Shop&lt;/title&gt;&lt;p&gt;Hello &lt;b&gt;you&lt;/b&gt;</code>. The text node "you" inside <code>b</code> is labelled beside it to save space.</figcaption>
</figure>

<h4>Consequences you will meet</h4>
<ul>
  <li><b>Head elements after content land in the body.</b> Once <em>in body</em>, the parser never returns to the head, so a <code>&lt;meta&gt;</code> written after the first paragraph is a child of <code>body</code>, and the validator flags it.</li>
  <li><b>Visible text starts the body.</b> A stray word between <code>&lt;/title&gt;</code> and <code>&lt;link&gt;</code> ends the head early.</li>
  <li><b>Text after <code>&lt;/html&gt;</code> still goes into the body.</b> There is nowhere else for content to go.</li>
  <li><b>Some other end tags are optional.</b> <code>&lt;/p&gt;</code> may be left out before a block-level element and <code>&lt;/li&gt;</code> before another <code>&lt;li&gt;</code>. Write them anyway: explicit tags show your intent.</li>
</ul>

<h3>Text, whitespace and comments</h3>
<p>
  Everything between tags is text, and the parser keeps nearly all of
  it, including the newlines and indentation that make the source
  readable. The line break between <code>&lt;body&gt;</code> and
  <code>&lt;h1&gt;</code> in the skeleton becomes a <b>whitespace text
  node</b>.
</p>
<p>
  Those spaces do not show because collapsing whitespace is a
  <em>CSS</em> rule, not a parser rule: by default a run of spaces, tabs
  and newlines is drawn as one space. <code>&lt;pre&gt;</code> is styled
  to keep every space, which is why code uses it, and the parser drops a
  newline straight after its start tag so content can begin on the next
  line.
</p>
<p>
  The parser drops whitespace only where it has nowhere to go, such as
  between <code>&lt;html&gt;</code> and <code>&lt;head&gt;</code>. That
  is why JavaScript's <code>childNodes</code> includes whitespace text
  nodes while <code>children</code> lists elements only, and why
  <code>inline-block</code> elements in a row show small gaps.
</p>

<h4>Comments</h4>
<p>
  A comment runs from <code>&lt;!--</code> to the first
  <code>--&gt;</code>, so comments cannot nest. The parser keeps them
  as comment nodes and every visitor downloads them: never put
  passwords or internal URLs in one.
</p>

<h3>Character references</h3>
<p>
  <code>&lt;</code> starts a tag, and <code>&amp;</code> starts a
  <b>character reference</b>, a code that stands for one character. To
  show a literal <code>&lt;</code>, write its reference; the parser
  turns it back into the character in the text node.
</p>
<table>
  <tr><th>Write</th><th>To get</th><th>Why you need it</th></tr>
  <tr><td><code>&amp;lt;</code></td><td><code>&lt;</code></td><td>a bare <code>&lt;</code> can start a tag</td></tr>
  <tr><td><code>&amp;gt;</code></td><td><code>&gt;</code></td><td>symmetry; rarely required</td></tr>
  <tr><td><code>&amp;amp;</code></td><td><code>&amp;</code></td><td>a bare <code>&amp;</code> can start a reference</td></tr>
  <tr><td><code>&amp;quot;</code></td><td><code>"</code></td><td>inside a double-quoted attribute</td></tr>
  <tr><td><code>&amp;nbsp;</code></td><td>no-break space</td><td>a space lines never wrap at</td></tr>
</table>
<p>
  References come in three forms: <b>named</b>
  <code>&amp;lt;</code>, <b>decimal</b> <code>&amp;#60;</code> (the
  Unicode number) and <b>hex</b> <code>&amp;#x3C;</code>. All three give
  <code>&lt;</code>, and the numeric forms reach any character:
  <code>&amp;#x1F600;</code> is an emoji. The safe rule: escape
  <code>&amp;</code>, <code>&lt;</code> and <code>&gt;</code> everywhere,
  and the quote character inside attribute values.
</p>
<p>
  The parser is forgiving, which hides mistakes. About a hundred old
  names such as <code>&amp;copy</code> still work without a semicolon in
  text, but inside an attribute, <code>href="?a=1&amp;copy=2"</code>
  leaves <code>&amp;copy</code> alone because it is followed by
  <code>=</code>. Do not rely on either rule: end every reference with
  a semicolon and write <code>&amp;amp;</code> in URLs. Inside
  <code>&lt;script&gt;</code> and <code>&lt;style&gt;</code> references
  are not decoded at all; the text goes raw to JavaScript or CSS.
</p>
<p>
  Escaping is also a security tool. Text a user typed must be escaped
  before it goes into a page, or a comment containing
  <code>&lt;script&gt;</code> becomes markup. That attack is cross-site
  scripting; <a href="/notes/dom-events">DOM &amp; events</a> shows how
  <code>textContent</code> avoids it. Hand-written escaping has one
  classic bug:
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function escapeA(s) {
  return s.replace(/&amp;/g, "&amp;amp;").replace(/&lt;/g, "&amp;lt;");
}
function escapeB(s) {
  return s.replace(/&lt;/g, "&amp;lt;").replace(/&amp;/g, "&amp;amp;");
}

console.log(escapeA("1 &lt; 2 &amp; 3"));
console.log(escapeB("1 &lt; 2 &amp; 3"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 &amp;lt; 2 &amp;amp; 3, 1 &amp;lt; 2 &amp;amp; 3</code></li>
    <li data-choice="b"><code>1 &amp;lt; 2 &amp;amp; 3, 1 &amp;amp;lt; 2 &amp;amp; 3</code></li>
    <li data-choice="c"><code>1 &amp;amp;lt; 2 &amp;amp; 3, 1 &amp;lt; 2 &amp;amp; 3</code></li>
    <li data-choice="d"><code>1 &amp;lt; 2 &amp;amp;amp; 3, 1 &amp;lt; 2 &amp;amp; 3</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>escapeA</code> replaces <code>&amp;</code> first, while the
      only ampersand in the string is the user's, then turns
      <code>&lt;</code> into <code>&amp;lt;</code>. Correct.
      <code>escapeB</code> creates <code>&amp;lt;</code> first, and its
      second step then escapes the ampersand it just added, giving
      <code>&amp;amp;lt;</code>. A browser shows that as the visible text
      <code>&amp;lt;</code> instead of <code>&lt;</code>. Always escape
      <code>&amp;</code> first.
    </p>
  </div>
</div>

<h3>Bytes, characters and meta charset</h3>
<p>
  Back to the first arrow in the pipeline. A file is bytes, numbers from
  0 to 255, and a <b>character encoding</b> says which bytes mean which
  characters. The web's encoding is <b>UTF-8</b>: one byte for each of
  the 128 ASCII characters, two to four for everything else.
  JavaScript strings count in 16-bit units instead:
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const enc = new TextEncoder();   <span class="c">// encodes strings as UTF-8 bytes</span>

for (const s of ["A", "é", "€", "😀"]) {
  console.log(s, s.length, enc.encode(s).length);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>A 1 1, é 1 2, € 1 3, 😀 2 4</code></li>
    <li data-choice="b"><code>A 1 1, é 1 1, € 1 1, 😀 1 1</code></li>
    <li data-choice="c"><code>A 1 1, é 1 2, € 1 2, 😀 1 4</code></li>
    <li data-choice="d"><code>A 1 1, é 2 2, € 3 3, 😀 4 4</code></li>
  </ul>
  <div class="predict__why">
    <p>
      UTF-8 grows with the character: one byte for <code>A</code>, two
      for <code>é</code>, three for <code>€</code>, four for an emoji.
      A JavaScript string's <code>length</code> counts 16-bit code
      units, so everything up to U+FFFF counts as 1 and the emoji, which
      lies above that, counts as 2. The page, the string and the file can
      all disagree about how long the same text is.
    </p>
  </div>
</div>

<p>
  The browser must pick an encoding <em>before</em> it can read a tag,
  so it checks, in order:
</p>
<ol>
  <li>a <b>byte order mark</b>, an invisible marker at the start of the file;</li>
  <li>the server's <b>HTTP header</b>, such as <code>Content-Type: text/html; charset=utf-8</code>;</li>
  <li>a <b><code>&lt;meta charset&gt;</code></b> found by a quick scan of the first 1024 bytes;</li>
  <li>otherwise a <b>guess</b>, often a legacy encoding such as windows-1252 for Western European languages.</li>
</ol>
<p>
  A wrong guess misreads every byte above 127. The result is called
  <b>mojibake</b>: <code>cafÃ©</code> for <code>café</code>. Make some:
</p>
<div class="try">
  <pre><code>const text = "café costs 5 €";
const bytes = new TextEncoder().encode(text);   <span class="c">// the bytes of a UTF-8 file</span>

console.log(text.length + " characters, " + bytes.length + " bytes");
console.log(new TextDecoder("utf-8").decode(bytes));          <span class="c">// read correctly</span>
console.log(new TextDecoder("windows-1252").decode(bytes));   <span class="c">// read with the wrong guess</span></code></pre>
</div>
<p class="sub">
  The two bytes of <code>é</code> become <code>Ã©</code>. The bytes are
  fine; only the reading is wrong. ASCII text survives, because both
  encodings agree on it.
</p>
<p>
  The fix: save files as UTF-8, put <code>&lt;meta charset="utf-8"&gt;</code>
  first in <code>&lt;head&gt;</code> so it is inside the 1024-byte scan,
  and send the charset in the HTTP header too, because the header
  outranks the meta tag. The specification requires UTF-8 for new
  documents. Then you can type <code>é</code> and emoji directly and
  keep references for syntax characters.
</p>

<h3>The lang attribute</h3>
<p>
  <code>&lt;html lang="en"&gt;</code> tells software what language the
  text is in. Nothing visible changes, which is why it gets forgotten,
  but screen readers use it to pick a voice and pronunciation (without
  it, an English voice may read a Hindi page), and browsers use it for
  hyphenation, for choosing glyph shapes in Chinese, Japanese and Korean
  text, and for offering translation.
</p>
<p>
  The value is a language tag such as <code>en</code>, <code>hi</code>
  or <code>pt-BR</code>. It is inherited, and any element can override
  it: <code>&lt;span lang="fr"&gt;bon appétit&lt;/span&gt;</code>.
  Leaving it out draws a validator warning and fails accessibility
  checks; <a href="/html/html-accessibility-fundamentals">Accessibility fundamentals</a>
  goes further.
</p>

<h3>How browsers recover from broken markup</h3>
<p>
  Most languages stop at the first syntax error. HTML never does: every
  input produces a tree, and because the specification defines the
  repair for each error, every modern browser builds the <em>same</em>
  tree. Browsers do not show you these parse errors, which is why a
  validator is worth running.
</p>

<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict the tree</p>
  <pre><code>&lt;!DOCTYPE html&gt;
&lt;title&gt;Repair&lt;/title&gt;
&lt;p&gt;One&lt;div&gt;Two&lt;/div&gt;Three&lt;/p&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a">One p containing the text One, a div with Two, and the text Three: exactly as written.</li>
    <li data-choice="b">One p containing One and Three, with the div moved out after it.</li>
    <li data-choice="c">A p with One, then a div with Two; the text Three and the end tag are dropped.</li>
    <li data-choice="d">A p with One, a div with Two, the text Three loose in the body, then a second, empty p.</li>
  </ul>
  <div class="predict__why">
    <p>
      A <code>p</code> may only contain phrasing content, and this is one
      of the rules the parser enforces: the <code>div</code> start tag
      closes the open paragraph first. Two goes in the div, and Three,
      arriving after the div closes, lands directly in the body. Then
      <code>&lt;/p&gt;</code> arrives with no paragraph open. For this
      one end tag the parser has a special repair: it creates an empty
      <code>p</code> and closes it at once. Two paragraphs, one of them
      empty, from markup that looked like one.
    </p>
  </div>
</div>

<p>
  Now CSS written as <code>p div { color: red }</code> matches nothing,
  and <code>document.querySelector("p").textContent</code> is "One", not
  "OneTwoThree". The bug lives in the gap between your text and the
  tree.
</p>

<h4>Overlapping tags</h4>
<p>
  <code>&lt;b&gt;&lt;i&gt;x&lt;/b&gt;y&lt;/i&gt;</code> says "x is bold
  and italic, y is italic". The parser builds the nearest tree that
  keeps that formatting:
</p>
<pre><code>&lt;b&gt;&lt;i&gt;x&lt;/i&gt;&lt;/b&gt;&lt;i&gt;y&lt;/i&gt;</code></pre>
<p>
  The parser keeps a list of open <b>formatting elements</b>
  (<code>b</code>, <code>i</code>, <code>em</code>, <code>a</code> and a
  few more). On <code>&lt;/b&gt;</code> it closes both, then re-opens a
  fresh <code>i</code> for the following text. The procedure is the
  <b>adoption agency algorithm</b>, covered in
  <a href="/html/html-parsing-algorithm">The HTML parsing algorithm</a>;
  here, remember that overlaps become nested copies. Similarly, a link
  inside a link closes the first, an <code>&lt;li&gt;</code> closes the
  previous one, elements open at the end are closed silently, and
  unmatched end tags other than <code>&lt;/p&gt;</code> and
  <code>&lt;/br&gt;</code> are ignored.
</p>
<p>
  The script at the bottom of this page prints the repaired body back
  out as markup:
</p>
<div class="try" data-run="html">
  <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;&lt;meta charset="utf-8"&gt;&lt;title&gt;Repair shop&lt;/title&gt;&lt;/head&gt;
&lt;body&gt;
&lt;p&gt;One&lt;div&gt;Two&lt;/div&gt;Three&lt;/p&gt;
&lt;p&gt;&lt;b&gt;bold &lt;i&gt;both&lt;/b&gt; italic&lt;/i&gt;&lt;/p&gt;
&lt;ul&gt;&lt;li&gt;first&lt;li&gt;second&lt;/ul&gt;
&lt;script&gt;
  const copy = document.body.cloneNode(true);
  copy.querySelector("script").remove();
  const out = document.createElement("pre");
  out.textContent = copy.innerHTML.trim();
  document.body.append(out);
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
</div>
<p class="sub">
  The printed tree is
  <code>&lt;p&gt;One&lt;/p&gt;&lt;div&gt;Two&lt;/div&gt;Three&lt;p&gt;&lt;/p&gt;</code>,
  then <code>&lt;p&gt;&lt;b&gt;bold &lt;i&gt;both&lt;/i&gt;&lt;/b&gt;&lt;i&gt; italic&lt;/i&gt;&lt;/p&gt;</code>,
  then the list with both <code>&lt;/li&gt;</code> tags filled in. Fix
  the source until the two match.
</p>

<h3>Validating with the W3C checker</h3>
<p>
  The standard tool for seeing parse errors is the W3C's <b>Nu Html
  Checker</b> at <code>validator.w3.org/nu</code>. Give it a URL, a file
  or pasted markup, and it lists each problem with line and column. On
  this chapter's examples it says, roughly:
</p>
<table>
  <tr><th>Markup</th><th>The checker's complaint</th></tr>
  <tr><td>no doctype</td><td>a start tag was seen without seeing a doctype first; expected <code>&lt;!DOCTYPE html&gt;</code></td></tr>
  <tr><td><code>&lt;p&gt;One&lt;div&gt;Two&lt;/div&gt;Three&lt;/p&gt;</code></td><td>no <code>p</code> element in scope, but a <code>p</code> end tag was seen</td></tr>
  <tr><td><code>&lt;b&gt;&lt;i&gt;x&lt;/b&gt;y&lt;/i&gt;</code></td><td>an end tag <code>b</code> violates nesting rules</td></tr>
  <tr><td><code>&lt;div/&gt;</code></td><td>self-closing syntax used on a non-void element</td></tr>
  <tr><td>no <code>&lt;title&gt;</code></td><td>the head is missing a required <code>title</code> child</td></tr>
  <tr><td><code>&lt;img src="a.png"&gt;</code></td><td>an <code>img</code> element must have an <code>alt</code> attribute</td></tr>
  <tr><td>no <code>lang</code> on <code>&lt;html&gt;</code></td><td>a warning, not an error: consider adding a <code>lang</code> attribute</td></tr>
</table>
<p>
  Fix the first error first; one unclosed element can cause a cascade
  of later complaints. Valid is not the same as good: a valid page can
  still be badly structured or hard to use. And the checker sees only
  the markup it is given, not what JavaScript adds later. The habit to
  build now: when a layout or script misbehaves, validate before
  debugging, and compare View Source with the Elements panel.
</p>

<h3>Interview questions</h3>
<p>
  These come up as warm-ups that show whether you know what the browser
  does with markup or have only copied templates.
</p>

<h4>1. What does the browser do with an HTML file?</h4>
<p>
  <b>Model answer.</b> "It decodes bytes into characters using the
  declared encoding, tokenizes them into start tags, end tags, text and
  comments, and a tree builder turns the tokens into the DOM. The tree
  builder is a state machine that creates missing <code>html</code>,
  <code>head</code> and <code>body</code> elements and repairs broken
  markup by fixed rules, so HTML never fails to parse. CSS and
  JavaScript work on the tree, not the text."
</p>
<p>
  <b>Follow-up: why do View Source and the Elements panel differ?</b>
  "View Source shows the text the server sent. The Elements panel shows
  the live DOM: the tree after the parser added implied elements and
  repaired errors, plus every change scripts have made since. A div that
  ended up outside a p, or a body tag I never wrote, shows up only in
  the Elements panel."
</p>

<h4>2. What does &lt;!DOCTYPE html&gt; do?</h4>
<p>
  <b>Model answer.</b> "It puts the page in standards mode. Without it,
  or with text before it, the browser uses quirks mode, which emulates
  old browser bugs so that 1990s pages still look as they did. It must
  come first, and <code>document.compatMode</code> shows the mode."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying it "declares the page as HTML5". There is no version switch:
  the same parser reads every page, and the doctype's only job is
  choosing between standards and quirks mode.
</div>
<p>
  <b>Follow-up: name something quirks mode changes.</b> "CSS accepts a
  colour like <code>ff0000</code> without the hash and treats unitless
  lengths as pixels, and the body fills the viewport's height. Even
  parsing changes: a table start tag no longer closes an open
  paragraph. So a missing doctype is one of the first things I check
  when the same CSS behaves differently on two pages."
</p>

<h4>3. Is &lt;div/&gt; valid HTML? What about &lt;br/&gt;?</h4>
<p>
  <b>Model answer.</b> "<code>&lt;br/&gt;</code> is fine: br is void, and
  the slash is permitted and ignored. <code>&lt;div/&gt;</code> is a
  parse error; the slash is ignored there too, so the div stays open and
  swallows what follows. Only inside SVG and MathML does the slash
  self-close."
</p>
<p>
  <b>Follow-up: then why does JSX accept &lt;div /&gt;?</b> "JSX is not
  HTML. It is JavaScript syntax compiled into calls such as
  <code>createElement("div")</code>, and its grammar requires every
  element to be closed. The browser's HTML parser never sees JSX, so
  void-element rules do not apply."
</p>

<h4>4. A page shows "cafÃ©" instead of "café". What happened?</h4>
<p>
  <b>Model answer.</b> "The file is UTF-8, where é is two bytes, but it
  was decoded as a single-byte encoding such as windows-1252, so each
  byte became a character. Either nothing declared the encoding and the
  browser guessed, or the HTTP header named the wrong charset and
  outranked the meta tag. Fix: save as UTF-8, put
  <code>&lt;meta charset="utf-8"&gt;</code> first in the head, and send
  <code>charset=utf-8</code> from the server."
</p>
<p>
  <b>Follow-up: why must the meta tag come early?</b> "The browser needs
  the encoding before parsing, so it scans only the first 1024 bytes for
  a declaration. A meta tag after a long block of head content can fall
  outside that window, and the browser has already guessed. First in
  the head keeps it inside."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>Elements in DevTools that are not where the source put them, or an empty <code>&lt;p&gt;&lt;/p&gt;</code> nobody wrote.</li>
  <li>A CSS selector or <code>querySelector</code> that matches nothing although the source "clearly" contains the structure.</li>
  <li>Characters like <code>Ã©</code>, <code>â‚¬</code> or <code>&#65533;</code> on a page.</li>
  <li>Layout that differs between two pages with the same CSS: compare the first line of each file.</li>
  <li>Text after an element written as <code>&lt;div/&gt;</code> or <code>&lt;span/&gt;</code> picking up that element's styles.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "HTML is text that the
  browser parses into a tree. The doctype switches on standards mode,
  meta charset tells it how to read the bytes, and the tree builder adds
  html, head and body if I leave them out. It never rejects markup; it
  repairs it by fixed rules, so when the page misbehaves I compare the
  source with the tree and run the validator."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the four stages from bytes to DOM, and say which stage a wrong charset breaks and which stage repairs bad nesting.</li>
    <li>Explain the difference between a tag and an element, with an example of an element nobody typed tags for.</li>
    <li>List at least six void elements, and say what the trailing slash does on a void element and on a <code>div</code>.</li>
    <li>Write the standard skeleton from memory and give one job for each line.</li>
    <li>Explain why quirks mode exists and how to check which mode a page is in.</li>
    <li>Trace where <code>html</code>, <code>head</code> and <code>body</code> come from when a page leaves out their tags.</li>
    <li>Say why <code>&amp;</code> must be escaped before <code>&lt;</code>.</li>
    <li>Predict the tree for <code>&lt;p&gt;a&lt;div&gt;b&lt;/div&gt;&lt;/p&gt;</code> and say what the validator reports.</li>
  </ul>
</div>`,
};
