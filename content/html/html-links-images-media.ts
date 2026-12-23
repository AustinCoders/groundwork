import type { Chapter } from "../types";

export const htmlLinksImagesMedia: Chapter = {
  id: "html-links-images-media",
  num: "B3",
  title: "Links, images & media",
  short: "Links, images & media",
  levels: ["beginner"],
  prerequisites: ["html-semantic-elements", "functions-basics", "objects-arrays-basics", "strings-numbers-math"],
  practice: ["ex-htmlmedia-resolve-url", "ex-htmlmedia-image-audit", "ex-htmlmedia-mailto", "ex-htmlmedia-pick-source"],
  ready: true,
  subtitle:
    "Every href and src is a URL the browser must resolve, and every <img> needs words for people who cannot see it.",
  body: `<h3>A link is an address plus words</h3>
<p>
  An <code>&lt;a&gt;</code> element (the name comes from "anchor") holds
  two things: an <b>address</b> in its <code>href</code> attribute, and
  <b>words</b> in its content. The browser shows the words, and when
  someone activates them with a click, a tap or the Enter key, it goes to
  the address.
</p>
<pre><code>&lt;a href="https://example.com/menu.html"&gt;See today's menu&lt;/a&gt;
<span class="c">&lt;!-- address: https://example.com/menu.html --&gt;</span>
<span class="c">&lt;!-- words:   See today's menu               --&gt;</span></code></pre>
<p>
  This chapter takes the two halves in turn. The address is a
  <b>URL</b>, and most bugs with links, images and media are really URL
  bugs: a path that works on one page and breaks on another, an image
  that loads locally and 404s after deploying. The words are what a
  person, a screen reader or a search engine uses to decide whether to
  follow the link. Three facts about the element come first:
</p>
<ul>
  <li>
    <b>Without <code>href</code>, it is not a link.</b>
    <code>&lt;a&gt;Menu&lt;/a&gt;</code> cannot be reached with the Tab
    key and is not announced as a link, even if a script makes it
    clickable.
  </li>
  <li>
    <b>A link goes somewhere; a button does something.</b> If activating
    it changes the URL, use <code>a</code>. If it opens a menu, submits
    or deletes, use <code>button</code>. Readers expect links to work
    with "open in new tab" and the back button.
  </li>
  <li>
    <b>A link can wrap an image or a whole card</b>, as long as it holds
    no other link or button. Whatever it contains becomes its words,
    which matters when we reach images inside links.
  </li>
</ul>

<h3>The parts of a URL</h3>
<p>
  To see how the browser finds an address, name its parts:
</p>
<figure>
  <svg viewBox="0 0 700 250" class="dg" role="img" aria-label="The URL https://shop.example:8080/blog/posts/intro.html?ref=home#comments split into scheme, host and port, path, query and fragment, with the origin spanning scheme, host and port">
    <g class="rough">
      <rect class="boxy" x="20" y="70" width="80" height="44" rx="6" />
      <rect class="boxg" x="104" y="70" width="168" height="44" rx="6" />
      <rect class="box" x="276" y="70" width="216" height="44" rx="6" />
      <rect class="boxr" x="496" y="70" width="98" height="44" rx="6" />
      <rect class="box" x="598" y="70" width="86" height="44" rx="6" />
    </g>
    <text class="lbl" x="60" y="98" text-anchor="middle" style="font-size:14px">https:</text>
    <text class="lbl" x="188" y="98" text-anchor="middle" style="font-size:14px">//shop.example:8080</text>
    <text class="lbl" x="384" y="98" text-anchor="middle" style="font-size:14px">/blog/posts/intro.html</text>
    <text class="lbl" x="545" y="98" text-anchor="middle" style="font-size:14px">?ref=home</text>
    <text class="lbl" x="641" y="98" text-anchor="middle" style="font-size:14px">#comments</text>
    <text class="sm" x="60" y="140" text-anchor="middle">scheme</text>
    <text class="sm" x="188" y="140" text-anchor="middle">host and port</text>
    <text class="sm" x="384" y="140" text-anchor="middle">path</text>
    <text class="sm" x="545" y="140" text-anchor="middle">query</text>
    <text class="sm" x="641" y="140" text-anchor="middle">fragment</text>
    <line class="ln" x1="20" y1="44" x2="272" y2="44" />
    <line class="ln" x1="20" y1="38" x2="20" y2="50" />
    <line class="ln" x1="272" y1="38" x2="272" y2="50" />
    <text class="sm" x="146" y="30" text-anchor="middle">origin: who serves it</text>
    <line class="ln dash" x1="276" y1="44" x2="594" y2="44" />
    <text class="sm" x="435" y="30" text-anchor="middle">sent to the server: which resource</text>
    <line class="ln dash" x1="598" y1="44" x2="684" y2="44" />
    <text class="sm" x="641" y="30" text-anchor="middle">stays in the browser</text>
    <text class="sm" x="350" y="190" text-anchor="middle">A relative URL keeps everything to the left of the part it starts with</text>
    <text class="sm" x="350" y="212" text-anchor="middle">and replaces everything from that part onwards.</text>
  </svg>
  <figcaption>The five parts of a URL. Scheme, host and port together make the origin; the fragment is never sent to the server.</figcaption>
</figure>
<ul>
  <li><b>Scheme</b> (<code>https:</code>): how to fetch it. This chapter also meets <code>mailto:</code>, <code>tel:</code> and <code>data:</code>.</li>
  <li><b>Host and port</b> (<code>shop.example:8080</code>): which machine. The port is usually left out, since <code>https</code> implies 443.</li>
  <li><b>Path</b> (<code>/blog/posts/intro.html</code>): which resource, written like folders and a file name.</li>
  <li><b>Query</b> (<code>?ref=home</code>): extra data for the server, as <code>key=value</code> pairs joined with <code>&amp;</code>.</li>
  <li><b>Fragment</b> (<code>#comments</code>): a place inside the page. It is never sent to the server.</li>
</ul>
<p>
  Scheme, host and port together are the <b>origin</b>. URLs with the
  same origin belong to the same site as far as the browser's security
  rules are concerned, which will matter for <code>download</code>.
  JavaScript's built-in <code>URL</code> class splits a URL exactly as
  the browser does, and it works in the code boxes on this site:
</p>
<div class="try">
  <pre><code>const u = new URL("https://shop.example:8080/blog/posts/intro.html?ref=home&amp;sort=new#comments");

console.log("protocol:", u.protocol);
console.log("host:    ", u.host);
console.log("pathname:", u.pathname);
console.log("search:  ", u.search);
console.log("hash:    ", u.hash);
console.log("origin:  ", u.origin);
console.log("sort is: ", u.searchParams.get("sort"));</code></pre>
</div>

<h3>Four ways to write a URL</h3>
<p>
  Writing every <code>href</code> in full would tie your pages to one
  domain: move the site from staging to production and every link would
  still point at staging. So HTML lets you write a URL
  <em>relative</em> to the page, and the browser fills in the rest. The
  forms are told apart by how they start.
</p>
<table>
  <tr><th>Form</th><th>Starts with</th><th>Example</th><th>Use it for</th></tr>
  <tr><td>Absolute</td><td>a scheme</td><td><code>https://example.com/docs/</code></td><td>Other sites, and anything copied out of the page, such as an email</td></tr>
  <tr><td>Root-relative</td><td><code>/</code></td><td><code>/css/site.css</code></td><td>Files in one fixed place on your site, whichever page links to them</td></tr>
  <tr><td>Path-relative</td><td>a name, <code>./</code> or <code>../</code></td><td><code>photo.jpg</code>, <code>../img/logo.svg</code></td><td>Files that move together with the page</td></tr>
  <tr><td>Fragment</td><td><code>#</code></td><td><code>#comments</code></td><td>A place in the current page</td></tr>
</table>
<p>
  Two rarer forms complete the set. <code>//cdn.example/app.js</code> is
  <b>scheme-relative</b>: it borrows only the page's scheme, a leftover
  from when sites served both <code>http</code> and <code>https</code>.
  <code>?page=2</code> keeps the current path and replaces only the
  query, handy for "next page" links.
</p>
<p>
  To choose between root-relative and path-relative, ask what should
  happen when the page moves. <code>/css/site.css</code> keeps pointing
  at the same file, right for shared assets. <code>photo.jpg</code>
  follows the page, right for a post that sits in a folder with its own
  photos.
</p>

<h3>How the browser resolves a relative URL</h3>
<p>
  Before fetching anything, the browser turns a relative URL into an
  absolute one by combining it with a <b>base URL</b>, normally the
  address of the current document. The rule follows from the figure:
  <em>keep every part of the base to the left of the part the reference
  starts with, and take the rest from the reference.</em>
</p>
<ol>
  <li>A reference with a scheme is already absolute.</li>
  <li><code>//</code>: keep the base's scheme only.</li>
  <li><code>/</code>: keep the base's origin; take the path onwards from the reference.</li>
  <li><code>?</code>: keep origin and path; take the query and fragment from the reference.</li>
  <li><code>#</code>: keep everything except the base's fragment.</li>
  <li>
    Anything else is path-relative. Take the base path, <b>drop
    everything after its last <code>/</code></b>, append the reference,
    then clean up dot segments: <code>.</code> ("this folder") is
    removed, and <code>..</code> removes itself and the folder before
    it. You cannot climb above the root; extra <code>..</code> are
    ignored.
  </li>
</ol>
<p>
  Mistakes nearly always come from forgetting that the last segment of
  the base path is dropped. In <code>/blog/posts/intro.html</code> that
  segment is the file name, so relative URLs start from
  <code>/blog/posts/</code>, as you want. But a page served at
  <code>/docs</code>, with no trailing slash, loses <code>docs</code>
  too.
</p>

<h4>Dry run: resolving ../../img/logo.svg</h4>
<p>
  The page <code>https://shop.example/blog/posts/2026/intro.html?ref=home</code>
  contains <code>&lt;img src="../../img/logo.svg" alt="Shop home"&gt;</code>.
  The reference starts with none of the special prefixes, so rule 6
  applies. Follow the path as the browser walks the segments.
</p>
<table>
  <tr><th>Step</th><th>Segment</th><th>What happens</th><th>Path so far</th></tr>
  <tr><td>Start</td><td>base path</td><td>Drop the last segment, <code>intro.html</code>; the query is not part of the path</td><td><code>/blog/posts/2026/</code></td></tr>
  <tr><td>1</td><td><code>..</code></td><td>Remove the last folder, <code>2026</code></td><td><code>/blog/posts/</code></td></tr>
  <tr><td>2</td><td><code>..</code></td><td>Remove <code>posts</code></td><td><code>/blog/</code></td></tr>
  <tr><td>3</td><td><code>img</code></td><td>A name: append it</td><td><code>/blog/img</code></td></tr>
  <tr><td>4</td><td><code>logo.svg</code></td><td>A name: append it</td><td><code>/blog/img/logo.svg</code></td></tr>
  <tr><td>End</td><td></td><td>Put the base's origin in front</td><td><code>https://shop.example/blog/img/logo.svg</code></td></tr>
</table>
<p class="sub">
  Count the dots from the folder the page is in, not from the page. With
  <code>../../../../img/logo.svg</code>, the last two <code>..</code>
  have nothing left to remove, and the result is
  <code>https://shop.example/img/logo.svg</code>, not an error.
</p>
<p>
  Check the dry run, and your own references, with the second argument
  of <code>URL</code>, the base:
</p>
<div class="try">
  <pre><code>const base = "https://shop.example/blog/posts/2026/intro.html?ref=home#top";
const refs = [
  "photo.jpg",
  "../../img/logo.svg",
  "/about",
  "?page=2",
  "#comments",
  "//cdn.example/app.js",
  "mailto:hi@shop.example",
];

for (const ref of refs) {
  console.log(ref.padEnd(22), "-&gt;", new URL(ref, base).href);
}</code></pre>
</div>
<p class="sub">
  Each line matches one rule: <code>?page=2</code> keeps the path but
  throws away <code>ref=home</code>, while <code>#comments</code> keeps
  the query and replaces only the fragment.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const a = new URL("guide", "https://site.example/docs");
const b = new URL("guide", "https://site.example/docs/");
const c = new URL("../guide", "https://site.example/docs/v2/");
console.log(a.pathname, b.pathname, c.pathname);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>/docs/guide /docs/guide /docs/guide</code></li>
    <li data-choice="b"><code>/guide /docs/guide /docs/guide</code></li>
    <li data-choice="c"><code>/docs/guide /docs/guide /guide</code></li>
    <li data-choice="d"><code>/guide /docs/guide /docs/v2/guide</code></li>
  </ul>
  <div class="predict__why">
    <p>
      In <code>/docs</code> the last segment, <code>docs</code>, is
      dropped, so <code>guide</code> lands at the root. With the trailing
      slash the last segment is empty, <code>/docs/</code> survives, and
      the result is <code>/docs/guide</code>. In the third,
      <code>..</code> removes <code>v2</code>. This is why a site that
      serves one page at both <code>/docs</code> and <code>/docs/</code>
      has broken images on one of them, and why servers usually redirect
      one form to the other.
    </p>
  </div>
</div>

<h4>The base element changes the base for everything</h4>
<p>
  A <code>&lt;base href="..."&gt;</code> element in the head replaces the
  document's address as the base for <em>every</em> relative URL in the
  page: links, images, scripts, stylesheets and forms. Only the first
  one counts, and it has a sharp edge.
</p>
<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code><span class="c">// The page is https://shop.example/products/kettle.html</span>
<span class="c">// and its head contains &lt;base href="https://cdn.example/assets/"&gt;</span>
const base = "https://cdn.example/assets/";

console.log(new URL("#reviews", base).href);
console.log(new URL("/cart", base).href);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>https://shop.example/products/kettle.html#reviews</code>, then <code>https://shop.example/cart</code></li>
    <li data-choice="b"><code>https://shop.example/products/kettle.html#reviews</code>, then <code>https://cdn.example/cart</code></li>
    <li data-choice="c"><code>https://cdn.example/assets/#reviews</code>, then <code>https://cdn.example/cart</code></li>
    <li data-choice="d"><code>https://cdn.example/assets/#reviews</code>, then <code>https://cdn.example/assets/cart</code></li>
  </ul>
  <div class="predict__why">
    <p>
      With a <code>base</code> element, the document's own address plays
      no part. A fragment link is relative too, so
      <code>href="#reviews"</code> now points at another page, and
      clicking it leaves the kettle page instead of scrolling.
      <code>/cart</code> keeps the base's origin, now the CDN. Avoid
      <code>base</code>; absolute URLs for the few assets that live
      elsewhere are clearer.
    </p>
  </div>
</div>

<h3>Fragment links and ids</h3>
<p>
  A fragment names a place in a page, and the place is an element's
  <code>id</code>. Following <code>#method</code> scrolls the element
  with <code>id="method"</code> into view without loading anything:
</p>
<pre><code>&lt;a href="#ingredients"&gt;Ingredients&lt;/a&gt;
&lt;a href="#method"&gt;Method&lt;/a&gt;
...
&lt;h2 id="ingredients"&gt;Ingredients&lt;/h2&gt;
...
&lt;h2 id="method"&gt;Method&lt;/h2&gt;</code></pre>
<p>
  A fragment is just the last part of a URL, so
  <code>recipes/poha.html#method</code> opens another page and then
  scrolls. The jump is recorded in history, so the back button returns
  to where the reader was, and the address can be shared. That is why
  long documents give every heading an id. The rules:
</p>
<ul>
  <li>
    <b>An id must be unique in the page.</b> With two, the browser
    scrolls to the first. <a href="/html/html-attributes">Attributes</a>
    covers ids in general.
  </li>
  <li>
    <b>Matching is exact and case-sensitive</b>: <code>#Method</code>
    does not find <code>id="method"</code>. Ids may not contain spaces.
  </li>
  <li>
    <b>An unmatched fragment does nothing</b>, silently, so typos are
    easy to miss. Two are special: <code>#top</code> (when no element
    has that id) and an empty <code>#</code> scroll to the top.
  </li>
</ul>
<p>
  One fragment link most users never see is the <b>skip link</b>: the
  first link in the body, jumping past the navigation to
  <code>&lt;main id="content"&gt;</code>, so keyboard users need not tab
  through every menu item on every page.
  <a href="/html/html-accessibility-fundamentals">Accessibility
  fundamentals</a> builds one. Run this page and use its links:
</p>
<div class="try" data-run="html">
  <pre><code>&lt;nav&gt;
  &lt;a href="#ingredients"&gt;Ingredients&lt;/a&gt; |
  &lt;a href="#method"&gt;Method&lt;/a&gt; |
  &lt;a href="#Method"&gt;Method (wrong case)&lt;/a&gt;
&lt;/nav&gt;

&lt;h2 id="ingredients"&gt;Ingredients&lt;/h2&gt;
&lt;ul&gt;&lt;li&gt;Flattened rice&lt;/li&gt;&lt;li&gt;Onion&lt;/li&gt;&lt;li&gt;Peanuts&lt;/li&gt;&lt;/ul&gt;
&lt;p style="height: 600px"&gt;(space so the page can scroll)&lt;/p&gt;

&lt;h2 id="method"&gt;Method&lt;/h2&gt;
&lt;p&gt;Rinse, temper, toss, serve.&lt;/p&gt;
&lt;p&gt;
  &lt;a href="mailto:cook@example.com?subject=Poha%20question"&gt;Email the cook&lt;/a&gt;
  or call &lt;a href="tel:+911234567890"&gt;+91 12345 67890&lt;/a&gt;.
&lt;/p&gt;
&lt;p&gt;&lt;a href="#top"&gt;Back to top&lt;/a&gt;&lt;/p&gt;</code></pre>
</div>
<p class="sub">
  "Method (wrong case)" does nothing. "Back to top" works although no
  element has <code>id="top"</code>. Add <code>id="top"</code> to the
  Method heading and run it again: the special case no longer applies,
  and "Back to top" goes to that heading.
</p>

<h3>Link text that makes sense out of context</h3>
<p>
  Sighted readers skim and their eyes land on links. Screen reader users
  do the same another way: their software lists every link on the page,
  or they tab from link to link hearing only the link text. Either way
  the words are read <em>without the sentence around them</em>, and a
  list of "click here, read more, here" is useless. Put the destination
  in the link:
</p>
<pre><code><span class="c">&lt;!-- the words that matter are outside the link --&gt;</span>
To see the 2026 timetable, &lt;a href="/timetable.pdf"&gt;click here&lt;/a&gt;.

<span class="c">&lt;!-- the link says where it goes --&gt;</span>
See the &lt;a href="/timetable.pdf"&gt;2026 timetable (PDF, 2 MB)&lt;/a&gt;.</code></pre>
<ul>
  <li><b>Name the destination, not the action.</b> "Click" assumes a mouse; "here" assumes the reader can see where here is.</li>
  <li><b>Different destinations need different words.</b> Five "Read more" links on a blog index are identical in a list; make each post title the link instead.</li>
  <li><b>Warn about surprises</b> in the text: a download with its format and size, or a new tab.</li>
  <li><b>Keep it short</b>, and skip "link to": screen readers already say "link".</li>
  <li><b>An image-only link takes its words from the image's <code>alt</code></b>, so a logo link with <code>alt=""</code> has no name at all.</li>
</ul>
<p>
  The accessibility guidelines (WCAG) require a link's purpose to be
  clear from its text plus its sentence; a stricter level asks for the
  text alone. Aim for the stricter one: it costs nothing.
</p>

<h3>Opening a new tab: target and rel</h3>
<p>
  <code>target</code> says <em>where</em> to open the link:
  <code>_self</code>, the current tab, is the default, and
  <code>_blank</code> means a new tab. Use it sparingly. It takes the
  choice from readers, who can open a tab themselves, and the new tab
  has no back history. Fair exceptions are links out of a half-filled
  form, and help pages read beside a task; say so in the link text.
</p>
<pre><code>&lt;a href="https://example.com/terms" target="_blank" rel="noopener"&gt;
  Terms of service (opens in a new tab)
&lt;/a&gt;</code></pre>

<h4>Why rel="noopener" used to be essential</h4>
<p>
  A page opened in a new tab could get a handle on the page that opened
  it, <code>window.opener</code>, and run
  <code>window.opener.location = "https://evil.example/login"</code>,
  silently replacing your page in the original tab with a lookalike
  login form. The reader returns to what looks like your site and signs
  in again. This is <b>reverse tabnabbing</b>, and any site you linked
  to could do it. Two <code>rel</code> keywords cut the handle:
</p>
<ul>
  <li><b><code>noopener</code></b> opens the page without <code>window.opener</code>.</li>
  <li><b><code>noreferrer</code></b> does that and also stops the browser sending the <code>Referer</code> header, so the destination cannot see which page linked to it. Use it for links out of private pages.</li>
</ul>
<p>
  The HTML standard has since changed the default:
  <code>target="_blank"</code> now behaves as if it had
  <code>rel="noopener"</code>, and current major browsers have done so
  for several years (<code>rel="opener"</code> asks for the old
  behaviour). Writing <code>noopener</code> yourself is still a harmless
  habit that linters often ask for. In an interview, explain why it
  existed and that browsers now do it for you. <code>rel</code> holds
  space-separated keywords, so <code>rel="noopener noreferrer"</code>
  combines them; <code>nofollow</code>, <code>ugc</code> and
  <code>sponsored</code> are search-engine hints, not security.
</p>

<h3>download, mailto: and tel:</h3>
<p>
  The <code>download</code> attribute asks the browser to save the file
  instead of showing it, and its value suggests a file name:
</p>
<pre><code>&lt;a href="/reports/q3-final-v7.pdf" download="Quarterly report.pdf"&gt;
  Download the quarterly report (PDF, 1.4 MB)
&lt;/a&gt;</code></pre>
<p>
  Browsers honour it only for the page's own origin and for
  <code>blob:</code> and <code>data:</code> URLs the page made. On
  another origin it is ignored and the link behaves normally; otherwise
  any site could save a third party's file under a misleading name. A
  cross-origin server that wants its file saved sends a
  <code>Content-Disposition: attachment</code> header itself.
</p>
<p>
  A <code>mailto:</code> URL opens a new email: addresses after the
  colon, separated by commas, and a query that may fill in
  <code>subject</code>, <code>body</code>, <code>cc</code> and
  <code>bcc</code>. Every value is percent-encoded: a space is
  <code>%20</code> and a line break <code>%0D%0A</code>. In HTML, write
  the <code>&amp;</code> between parameters as <code>&amp;amp;</code>.
  Readers with no email program get nothing, so show the address in the
  link text, where it can be copied.
</p>
<pre><code>&lt;a href="mailto:help@shop.example?subject=Order%2042&amp;amp;body=Hello%2C"&gt;
  Email help@shop.example
&lt;/a&gt;</code></pre>
<p>Building these links in JavaScript, the obvious tool is a trap:</p>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const params = new URLSearchParams({ subject: "Order 42 &amp; refund" });
console.log("mailto:help@shop.example?" + params);
console.log("mailto:help@shop.example?subject=" + encodeURIComponent("Order 42 &amp; refund"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>?subject=Order+42+%26+refund</code>, then <code>?subject=Order%2042%20%26%20refund</code></li>
    <li data-choice="b"><code>?subject=Order%2042%20%26%20refund</code> both times</li>
    <li data-choice="c"><code>?subject=Order 42 &amp; refund</code>, then <code>?subject=Order%2042%20%26%20refund</code></li>
    <li data-choice="d"><code>?subject=Order+42+&amp;+refund</code>, then <code>?subject=Order%2042%20&amp;%20refund</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>URLSearchParams</code> encodes the way HTML forms do, with a
      space as <code>+</code>; <code>encodeURIComponent</code> writes
      <code>%20</code>. Both turn <code>&amp;</code> into
      <code>%26</code>. The <code>mailto:</code> format does not read
      <code>+</code> as a space, so some mail programs show
      "Order+42+&amp;+refund". Encode each value with
      <code>encodeURIComponent</code>.
    </p>
  </div>
</div>
<p>
  A <code>tel:</code> URL offers to call a number: a phone opens its
  dialler, a computer may offer a calling app. Write the number in full
  international form, with <code>+</code>, the country code and no
  spaces, and put the readable version in the text:
  <code>&lt;a href="tel:+911234567890"&gt;+91 12345 67890&lt;/a&gt;</code>.
</p>

<h3>Images: src and alt</h3>
<p>
  A paragraph is drawn from the text inside it. An
  <code>&lt;img&gt;</code> is <b>replaced</b>: the browser fetches a
  separate file and draws it in the element's place. So it is a void
  element (B1 covered those), and everything comes from attributes. Two
  are essential:
</p>
<pre><code>&lt;img src="/img/poha.jpg" alt="A plate of yellow poha topped with peanuts and coriander."&gt;</code></pre>
<ul>
  <li>
    <b><code>src</code></b> is the image's URL, resolved exactly like an
    <code>href</code>. The broken image after a deploy is nearly always
    a relative <code>src</code> resolved from a folder you did not
    expect.
  </li>
  <li>
    <b><code>alt</code></b> is the text alternative: words that
    <em>replace</em> the image for whoever does not get the picture:
    screen reader users, people whose image never arrived, search
    engines.
  </li>
</ul>
<p>
  A screen reader reads <code>alt</code> where the image is; a failed
  image shows it in its place; and when an image is the only content of
  a link or button, its <code>alt</code> becomes that control's name.
  Hovering does not show it; that tooltip comes from <code>title</code>,
  which touch and keyboard users never see.
</p>

<h4>Missing alt and empty alt are opposites</h4>
<table>
  <tr><th>Markup</th><th>It tells the browser</th><th>A screen reader typically</th></tr>
  <tr><td><code>alt="A plate of poha"</code></td><td>This image carries information, in these words</td><td>Reads the words and says it is an image</td></tr>
  <tr><td><code>alt=""</code></td><td>This image is decoration</td><td>Skips it</td></tr>
  <tr><td>no <code>alt</code></td><td>Nobody said anything</td><td>Guesses, often reading the file name, such as "IMG_4021.jpg"</td></tr>
</table>
<p>
  An empty <code>alt</code> is a deliberate, correct answer; a missing
  one is a bug. Every <code>img</code> needs the attribute. The only
  question is its value.
</p>

<h3>Writing alt text that does a job</h3>
<p>
  Alt text does the picture's <em>job</em> in this place on this page,
  so one photo can need different alt text on two pages, or none. Ask
  these questions in order:
</p>
<figure>
  <svg viewBox="0 0 680 420" class="dg" role="img" aria-label="Decision chart for alt text: is the image the content of a link or button, then does it show words, then is it a complex chart, then does it add information; otherwise use empty alt">
    <g class="rough">
      <rect class="box" x="20" y="20" width="300" height="56" rx="8" />
      <rect class="box" x="20" y="110" width="300" height="56" rx="8" />
      <rect class="box" x="20" y="200" width="300" height="56" rx="8" />
      <rect class="box" x="20" y="290" width="300" height="56" rx="8" />
      <rect class="boxg" x="400" y="20" width="260" height="56" rx="8" />
      <rect class="boxg" x="400" y="110" width="260" height="56" rx="8" />
      <rect class="boxg" x="400" y="200" width="260" height="56" rx="8" />
      <rect class="boxg" x="400" y="290" width="260" height="56" rx="8" />
      <rect class="boxy" x="20" y="370" width="300" height="40" rx="8" />
    </g>
    <line class="ln" x1="320" y1="48" x2="396" y2="48" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="138" x2="396" y2="138" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="228" x2="396" y2="228" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="318" x2="396" y2="318" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="76" x2="170" y2="107" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="166" x2="170" y2="197" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="256" x2="170" y2="287" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="346" x2="170" y2="367" marker-end="url(#arrow)" />
    <text class="lbl" x="170" y="53" text-anchor="middle" style="font-size:14px">Is it the content of a link or button?</text>
    <text class="lbl" x="170" y="143" text-anchor="middle" style="font-size:14px">Does it show words?</text>
    <text class="lbl" x="170" y="225" text-anchor="middle" style="font-size:14px">Is it a chart or diagram</text>
    <text class="lbl" x="170" y="243" text-anchor="middle" style="font-size:14px">with a lot of data?</text>
    <text class="lbl" x="170" y="315" text-anchor="middle" style="font-size:14px">Does it add information</text>
    <text class="lbl" x="170" y="333" text-anchor="middle" style="font-size:14px">the text does not already give?</text>
    <text class="lbl" x="530" y="45" text-anchor="middle" style="font-size:14px">Say where it goes or</text>
    <text class="lbl" x="530" y="63" text-anchor="middle" style="font-size:14px">what it does: "Home", "Search"</text>
    <text class="lbl" x="530" y="135" text-anchor="middle" style="font-size:14px">Repeat the words,</text>
    <text class="lbl" x="530" y="153" text-anchor="middle" style="font-size:14px">unless they are also in the text</text>
    <text class="lbl" x="530" y="225" text-anchor="middle" style="font-size:14px">Short alt naming the point; full</text>
    <text class="lbl" x="530" y="243" text-anchor="middle" style="font-size:14px">data in text or a table nearby</text>
    <text class="lbl" x="530" y="315" text-anchor="middle" style="font-size:14px">Describe what it tells</text>
    <text class="lbl" x="530" y="333" text-anchor="middle" style="font-size:14px">the reader, in a sentence</text>
    <text class="lbl" x="170" y="395" text-anchor="middle" style="font-size:14px">alt="" (decoration)</text>
    <text class="sm" x="358" y="40" text-anchor="middle">yes</text>
    <text class="sm" x="358" y="130" text-anchor="middle">yes</text>
    <text class="sm" x="358" y="220" text-anchor="middle">yes</text>
    <text class="sm" x="358" y="310" text-anchor="middle">yes</text>
    <text class="sm" x="186" y="96">no</text>
    <text class="sm" x="186" y="186">no</text>
    <text class="sm" x="186" y="276">no</text>
    <text class="sm" x="186" y="362">no</text>
  </svg>
  <figcaption>Ask in order and stop at the first yes. The answer depends on the image's job on this page, not on what it shows.</figcaption>
</figure>
<ul>
  <li>
    <b>Functional images</b> are named for the action: a magnifying
    glass in a search button is <code>alt="Search"</code>; a logo
    linking home is <code>alt="Kettle &amp; Co home"</code>. If the link
    also has visible text naming it, the image gets <code>alt=""</code>,
    or the name is heard twice.
  </li>
  <li>
    <b>Images of text</b>, such as a "50% off all kettles" banner, get
    that text. Real text styled with CSS is better still.
  </li>
  <li>
    <b>Complex images</b>, such as a year of sales, get a short alt with
    the point ("Sales rose every month of 2026") and the data in a table
    nearby, which helps every reader.
  </li>
  <li>
    <b>Informative images</b> get a sentence carrying what the reader
    should learn: on a recipe, "Poha should look dry and fluffy, not
    mushy".
  </li>
  <li>
    <b>Decorative images</b>, a divider or a stock photo repeating the
    heading, get <code>alt=""</code>.
  </li>
</ul>
<p>
  Do not start with "Image of": the screen reader says that already.
  Never use the file name or stuff in keywords. Keep it to a sentence or
  two, ending with a full stop. Run this preview: the first two images
  are tiny SVG drawings written into <code>src</code> as
  <code>data:</code> URLs, and the last two point at a missing file.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;p&gt;
  Informative:
  &lt;img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 60'%3E%3Crect width='120' height='60' rx='8' fill='%23f4c430'/%3E%3Ctext x='60' y='38' font-size='20' text-anchor='middle'%3E4.5 / 5%3C/text%3E%3C/svg%3E"
       alt="Rated 4.5 out of 5" width="120" height="60"&gt;
&lt;/p&gt;

&lt;p&gt;
  Decorative:
  &lt;img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 10'%3E%3Cpath d='M0 5 Q 25 0 50 5 T 100 5 T 150 5 T 200 5' stroke='%23999' fill='none'/%3E%3C/svg%3E"
       alt="" width="200" height="10"&gt;
&lt;/p&gt;

&lt;p&gt;Broken, with alt: &lt;img src="missing-chart.png" alt="Sales rose every month of 2026" width="240" height="80"&gt;&lt;/p&gt;

&lt;p&gt;Broken, no alt: &lt;img src="missing-chart.png" width="240" height="80"&gt;&lt;/p&gt;</code></pre>
</div>
<p class="sub">
  The broken image with <code>alt</code> still says what it was for. The
  one without shows an empty box or a broken-image icon, which is what a
  screen reader user meets on every image without <code>alt</code>.
</p>

<h3>width and height stop the page jumping</h3>
<p>
  The browser lays out the page as the HTML arrives, before the image
  files do. An <code>img</code> with no size gets no space; when the file
  arrives and turns out to be 800 by 600, everything below is pushed
  down, and the paragraph or button the reader was about to use jumps
  away. This is <b>layout shift</b>, measured by browsers and search
  engines as Cumulative Layout Shift. The fix is to give the size in the
  HTML, as plain numbers of pixels:
</p>
<pre><code>&lt;img src="/img/poha.jpg" alt="..." width="800" height="600"&gt;</code></pre>
<p>
  But if CSS shrinks the image to fit a phone, is 800 not wrong? No,
  because browsers turn the two attributes into an <b>aspect ratio</b>,
  800 / 600, before any image data arrives. With the usual responsive
  rule
</p>
<pre><code>img {
  max-width: 100%;
  height: auto;
}</code></pre>
<p>
  the width becomes whatever the layout allows, say 360 pixels, and
  <code>height: auto</code> uses the ratio to reserve
  360 &times; 600 / 800 = 270 pixels at once. The box has the right shape
  from the first frame, and nothing moves. So set the attributes to the
  file's real pixel size and let CSS choose the displayed size. Without
  <code>height: auto</code>, the attributes are the displayed size: fine
  for a fixed icon, but a CSS width plus a height attribute squashes the
  image, the usual surprise when adding them to an old site.
</p>

<h3>Lazy loading and image formats</h3>
<p>
  By default the browser downloads every image it finds, including the
  forty photos at the bottom of a page most visitors never reach.
  <code>loading="lazy"</code> lets it wait until the image nears the
  visible area:
</p>
<pre><code>&lt;img src="/img/review-17.jpg" alt="..." width="400" height="300" loading="lazy"&gt;</code></pre>
<ul>
  <li>
    <b>Do not lazy-load images visible when the page opens</b>,
    especially the hero image. The browser must lay the page out before
    it knows a lazy image is near the screen, so a lazy hero starts
    downloading later and the page looks finished later.
  </li>
  <li>
    <b>Pair it with <code>width</code> and <code>height</code></b>: a
    lazy image arrives mid-scroll, the worst moment for a jump.
  </li>
</ul>
<p>
  Telling the browser which image to fetch <em>first</em> belongs to
  <a href="/html/html-performance">Performance</a>. The formats, briefly:
</p>
<table>
  <tr><th>Format</th><th>Good for</th><th>Notes</th></tr>
  <tr><td>JPEG</td><td>Photographs</td><td>Lossy, small files, no transparency</td></tr>
  <tr><td>PNG</td><td>Screenshots, flat graphics, transparency</td><td>Lossless, so photos come out very large</td></tr>
  <tr><td>GIF</td><td>Old short animations</td><td>256 colours; a muted looping video is usually far smaller</td></tr>
  <tr><td>SVG</td><td>Logos, icons, diagrams</td><td>Vector: sharp at any size, often tiny</td></tr>
  <tr><td>WebP, AVIF</td><td>Photos and graphics</td><td>Usually noticeably smaller than JPEG and PNG at similar quality; current major browsers support both</td></tr>
</table>
<p>
  Serving AVIF to some browsers and JPEG to others, or a small file to a
  phone and a large one to a 4K screen, uses <code>srcset</code>,
  <code>sizes</code> and <code>picture</code>, covered in
  <a href="/html/html-responsive-images">Responsive images</a>.
</p>

<h3>An image inside a figure</h3>
<p>
  <a href="/html/html-semantic-elements">Text &amp; semantic elements</a>
  introduced <code>figure</code> and <code>figcaption</code>. With an
  image inside, what goes in the <code>alt</code>?
</p>
<pre><code>&lt;figure&gt;
  &lt;img src="/img/tempering.jpg" width="800" height="533"
       alt="Mustard seeds popping in hot oil in a small steel pan."&gt;
  &lt;figcaption&gt;Step 2: wait until the seeds pop before adding the onion.&lt;/figcaption&gt;
&lt;/figure&gt;</code></pre>
<p>
  A screen reader user hears both, one after the other, so they must not
  repeat each other. The caption is for everyone: why the picture is
  here, what to notice. The alt replaces the picture: what a sighted
  reader sees that the caption does not say. When the caption already
  describes everything, a short alt is enough; never drop
  <code>alt</code> because a caption exists.
</p>

<h3>Audio and video</h3>
<p>
  Your own sound and film files work like images: an element with a URL
  that the browser fetches and plays.
</p>
<pre><code>&lt;video src="/media/poha.mp4" controls width="640" height="360"&gt;&lt;/video&gt;
&lt;audio src="/media/episode-12.mp3" controls&gt;&lt;/audio&gt;</code></pre>
<p>
  Unlike <code>img</code>, these have an end tag, and what goes between
  the tags matters. The attributes to know first:
</p>
<ul>
  <li><b><code>controls</code></b> draws the browser's own play button, timeline, volume and full-screen controls, which already work with keyboards and screen readers. Without it a video cannot be started, and an <code>audio</code> element is invisible.</li>
  <li><b><code>width</code> and <code>height</code></b> reserve the video's box, as for images.</li>
  <li><b><code>poster</code></b> is an image shown before playback; otherwise the first frame, often black, is shown.</li>
  <li><b><code>preload</code></b> hints how much to fetch before play: <code>none</code>, <code>metadata</code> or <code>auto</code>. Browsers treat it loosely.</li>
  <li><b><code>loop</code></b> and <b><code>muted</code></b> do what they say; <code>muted</code> matters for autoplay.</li>
</ul>

<h4>Several sources, and the type attribute</h4>
<p>
  Not every browser plays every format, so instead of one
  <code>src</code> you can list <code>&lt;source&gt;</code> elements. The
  browser goes through them <b>in order</b> and uses the first it can
  play:
</p>
<pre><code>&lt;video controls width="640" height="360" poster="/media/poha-poster.jpg"&gt;
  &lt;source src="/media/poha.webm" type="video/webm"&gt;
  &lt;source src="/media/poha.mp4" type="video/mp4"&gt;
  &lt;p&gt;
    Your browser cannot play this video.
    &lt;a href="/media/poha.mp4"&gt;Download it (MP4, 18 MB)&lt;/a&gt; instead.
  &lt;/p&gt;
&lt;/video&gt;</code></pre>
<p>
  <code>type</code> gives the file's MIME type, so a browser that cannot
  play WebM skips the first source without downloading a byte. Without
  it, the browser must start fetching each file to find out. Put the
  format you prefer first and the most widely supported last. If a
  source fails to load, the browser tries the next.
</p>
<p>
  JavaScript asks the same question with
  <code>video.canPlayType("video/webm")</code>, which answers
  <code>""</code> (no), <code>"maybe"</code> or <code>"probably"</code>,
  never "yes": a container such as MP4 can hold many codecs, and only
  playing the file proves it works. The practice exercises simulate this
  choice. The paragraph after the sources is <b>fallback content</b>,
  shown only by browsers with no <code>video</code> support. It is not
  where accessible content goes; a screen reader in a modern browser
  never reaches it.
  Hosted players such as YouTube are embedded with an
  <code>iframe</code> instead, in
  <a href="/html/html-embedded-content">Embedded content</a>.
</p>

<h3>Captions, tracks and autoplay</h3>
<p>
  Captions come from a <code>&lt;track&gt;</code> element pointing at a
  <b>WebVTT</b> text file:
</p>
<pre><code>&lt;video controls width="640" height="360"&gt;
  &lt;source src="/media/poha.mp4" type="video/mp4"&gt;
  &lt;track kind="captions" src="/media/poha.en.vtt" srclang="en" label="English" default&gt;
  &lt;track kind="subtitles" src="/media/poha.hi.vtt" srclang="hi" label="हिन्दी"&gt;
&lt;/video&gt;</code></pre>
<pre><code>WEBVTT

00:00:00.000 --&gt; 00:00:03.500
Rinse the poha in a sieve until it softens.

00:00:03.500 --&gt; 00:00:06.000
[oil sizzling]
Now add the mustard seeds.</code></pre>
<ul>
  <li><b><code>kind</code></b>: <code>captions</code> are for viewers who cannot hear, so they include speakers and sounds such as "[oil sizzling]". <code>subtitles</code>, the default, translate dialogue for viewers who can hear. <code>descriptions</code> and <code>chapters</code> also exist.</li>
  <li><b><code>srclang</code></b> is the text's language; <b><code>label</code></b> is the name in the player's captions menu.</li>
  <li><b><code>default</code></b> turns the track on unless the reader's settings say otherwise.</li>
</ul>
<p>
  A track on another origin needs that server to allow cross-origin
  access (CORS) and a <code>crossorigin</code> attribute on the video,
  or the captions silently fail. Keeping <code>.vtt</code> files next to
  the page avoids it.
</p>

<h4>Autoplay: muted, or not at all</h4>
<p>
  <code>autoplay</code> asks the browser to start playing at once.
  Policies differ in detail, but the shared rule is: <b>autoplay with
  sound is blocked</b> until the reader has interacted with the site,
  and <b>muted autoplay is allowed</b>. A background video is written:
</p>
<pre><code>&lt;video autoplay muted loop playsinline width="1280" height="720"
       poster="/media/hero-poster.jpg"&gt;
  &lt;source src="/media/hero.webm" type="video/webm"&gt;
  &lt;source src="/media/hero.mp4" type="video/mp4"&gt;
&lt;/video&gt;</code></pre>
<p>
  Put <code>muted</code> in the HTML, not in a later script, so the
  browser knows at once the request is safe. <code>playsinline</code> is
  for iPhones, where a video may otherwise only play full screen. If
  autoplay is refused, the video waits with its poster, so always give
  one. Muting solves sound but not motion: anything moving by itself for
  more than five seconds must be possible to pause, because movement
  can make reading impossible for some people and cause nausea in
  others. Give a looping video a pause button or <code>controls</code>;
  the CSS chapters show how <code>prefers-reduced-motion</code> can serve
  the poster instead.
</p>

<h3>Media accessibility, collected</h3>
<table>
  <tr><th>Your media</th><th>Provide</th><th>Who it is for</th></tr>
  <tr><td>Video with speech or meaningful sound</td><td>Captions, through <code>track kind="captions"</code></td><td>Deaf and hard-of-hearing viewers, anyone with the sound off</td></tr>
  <tr><td>Audio only, such as a podcast</td><td>A transcript on the page or one link away</td><td>Deaf readers, fast readers, search engines</td></tr>
  <tr><td>Video showing important things it never says</td><td>Audio description, or a text version</td><td>Blind and low-vision viewers</td></tr>
  <tr><td>Sound that plays by itself</td><td>Avoid it; otherwise stop within 3 seconds or offer pause or volume control</td><td>Screen reader users, who are drowned out</td></tr>
  <tr><td>Motion lasting over 5 seconds</td><td>A way to pause, stop or hide it</td><td>Readers distracted or made unwell by motion</td></tr>
</table>
<p>
  Prefer the native <code>controls</code> to a custom player you would
  have to make accessible yourself, and say in a heading or sentence
  what the video is: <code>video</code> has no <code>alt</code>.
</p>

<h3>Interview questions</h3>
<p>
  Links and images are quick checks of whether you write HTML with care.
  Each answer below fits in under a minute.
</p>

<h4>1. Absolute, root-relative and relative URLs: when do you use each?</h4>
<p>
  <b>Model answer.</b> "An absolute URL has a scheme and host: I use it
  for other sites and anything copied out of the page, like emails. A
  root-relative URL starts with a slash and keeps the origin, so it
  points at the same file from any page, right for shared assets. A
  path-relative URL is resolved from the page's folder, after dropping
  the last path segment, so it suits files that move with the page."
</p>
<p>
  <b>Follow-up: why would images load on <code>/docs/</code> but break
  on <code>/docs</code>?</b> "Resolution drops everything after the last
  slash of the base path. On <code>/docs/</code> the folder is
  <code>/docs/</code>; on <code>/docs</code>, <code>docs</code> is
  treated as a file name and dropped, so <code>img/a.png</code> becomes
  <code>/img/a.png</code>. Redirect one form to the other, or use
  root-relative URLs."
</p>

<h4>2. What should go in an image's alt attribute?</h4>
<p>
  <b>Model answer.</b> "Words that do the image's job on that page: the
  action for a link or button image, the text for an image of text, what
  the reader should learn for an informative image, a short summary with
  the data nearby for a complex chart, and an empty alt for decoration
  so screen readers skip it. Never the file name, never 'image of'."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  "If an image is decorative, leave out the alt attribute." That is
  backwards. A missing alt means nobody decided, and screen readers often
  read the file name aloud. Decoration is marked with an <em>empty</em>
  alt, <code>alt=""</code>.
</div>
<p>
  <b>Follow-up: a logo inside a link to the home page has
  <code>alt=""</code>. What is wrong?</b> "The image is the link's only
  content, so its alt is the link's name. Empty, the link has no name,
  and a screen reader says just 'link' or reads the URL. The alt should
  name the destination, such as the site name and 'home'."
</p>

<h4>3. Why add rel="noopener" to target="_blank" links? Is it still needed?</h4>
<p>
  <b>Model answer.</b> "A page opened in a new tab used to get
  <code>window.opener</code> and could navigate the original tab to a
  phishing page: reverse tabnabbing. <code>noopener</code> removes the
  handle. The HTML standard now makes <code>target="_blank"</code> imply
  <code>noopener</code>, and current browsers follow it, so it is no
  longer strictly needed, though many teams still write it."
</p>
<p>
  <b>Follow-up: what does <code>noreferrer</code> add?</b> "It implies
  <code>noopener</code> too, and also stops the <code>Referer</code>
  header, so the destination cannot see which page linked to it. I use
  it for links out of private pages whose URLs should not leak, such as
  an admin tool."
</p>

<h4>4. Why put width and height on an image when CSS sets its size?</h4>
<p>
  <b>Model answer.</b> "So the browser can reserve space before the file
  arrives. It computes the aspect ratio from the attributes, and with
  <code>max-width: 100%</code> and <code>height: auto</code> it reserves
  the right height at whatever width the layout gives. Without them the
  image starts at zero height and pushes content down when it loads."
</p>
<p>
  <b>Follow-up: should every image be <code>loading="lazy"</code>?</b>
  "No. It helps images far down the page. The hero image should load
  normally: a lazy image starts downloading only once layout shows it is
  near the screen, so the page's most important image would arrive
  later."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>Assets that work on one URL or locally and 404 on another: a relative URL resolved from a different base.</li>
  <li>An audit saying "image has no alt", "link has no discernible text" or "identical links go to different places".</li>
  <li>Content that jumps as images load, or a poor layout shift score.</li>
  <li>A background video that will not start: a missing <code>muted</code>, or <code>playsinline</code> on an iPhone.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Every
  <code>href</code> and <code>src</code> is resolved against the page's
  base: keep what is left of where the reference starts, and for a path,
  drop the file name first. Link text makes sense on its own. Every image
  gets an <code>alt</code>, empty only for decoration, plus
  <code>width</code> and <code>height</code> so nothing jumps. Video gets
  captions and autoplays only muted."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the five parts of a URL and the one never sent to the server.</li>
    <li>Resolve <code>../img/a.png</code>, <code>/img/a.png</code>, <code>?p=2</code> and <code>#top</code> by hand against <code>https://x.example/blog/post.html?id=1</code>.</li>
    <li>Explain why <code>/docs</code> and <code>/docs/</code> resolve relative URLs differently, and what <code>base</code> does to <code>href="#reviews"</code>.</li>
    <li>Rewrite "click here" links so they make sense in a list of links.</li>
    <li>Explain reverse tabnabbing, <code>noopener</code>, <code>noreferrer</code> and today's default for <code>target="_blank"</code>.</li>
    <li>Say when <code>download</code> is ignored, and how to encode a <code>mailto:</code> subject.</li>
    <li>Choose alt text for a search icon, a logo link, a divider and a sales chart, and say why missing alt differs from empty alt.</li>
    <li>Explain how <code>width</code> and <code>height</code> prevent layout shift, and why the hero image is not lazy.</li>
    <li>Write a video with two sources, a poster, English captions and a fallback link, and say when autoplay is allowed.</li>
  </ul>
</div>`,
};
