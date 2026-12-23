import type { Chapter } from "../types";

export const htmlMetaHead: Chapter = {
  id: "html-meta-head",
  num: "B7",
  title: "Meta tags & the document head",
  short: "Meta & document head",
  levels: ["beginner"],
  prerequisites: ["html-document-structure", "html-links-images-media"],
  practice: ["ex-htmlhead-script-order", "ex-htmlhead-audit", "ex-htmlhead-share-card", "ex-htmlhead-hreflang"],
  ready: true,
  subtitle: "Nobody sees the <head>, but the browser, the phone, the search engine and every chat app read it first.",
  body: `<h3>What the head is for</h3>
<p>
  The body holds what a reader sees. The head holds facts <em>about</em>
  the page: its name, how wide to lay it out on a phone, which
  stylesheets and scripts it needs, which icon to show, which address is
  the real one, and what a chat app should put in a preview card. None
  of it is drawn: the browser's own stylesheet gives <code>head</code>
  <code>display: none</code>, and programs, not people, read it.
</p>
<p>
  <a href="/html/html-document-structure">Document structure &amp; the parser</a>
  built the skeleton and covered three head items you need on every
  page: the doctype, <code>&lt;meta charset="utf-8"&gt;</code> as the
  first thing in the head, and the <code>lang</code> attribute on
  <code>html</code>. It also showed that the parser never goes back to
  the head: a <code>&lt;meta&gt;</code> written after the first
  paragraph lands in <code>body</code>, where it is invalid. This
  chapter fills in the rest.
</p>
<p>
  Only eight elements belong in the head: <code>title</code>,
  <code>base</code>, <code>link</code>, <code>meta</code>,
  <code>style</code>, <code>script</code>, <code>noscript</code> and
  <code>template</code>. Learn them by asking who reads each one: every
  reader wants something different and ignores the rest.
</p>

<figure>
  <svg viewBox="0 0 720 320" class="dg" role="img" aria-label="Six readers of the head around a central head box: the browser tab and history, the parser and renderer, search engines, chat and social crawlers, the phone's home screen, and screen readers, each with the tags it reads">
    <g class="rough">
      <rect class="boxy" x="290" y="130" width="140" height="60" rx="8" />
      <rect class="box" x="20" y="20" width="200" height="70" rx="8" />
      <rect class="box" x="260" y="20" width="200" height="70" rx="8" />
      <rect class="box" x="500" y="20" width="200" height="70" rx="8" />
      <rect class="box" x="20" y="230" width="200" height="70" rx="8" />
      <rect class="box" x="260" y="230" width="200" height="70" rx="8" />
      <rect class="box" x="500" y="230" width="200" height="70" rx="8" />
    </g>
    <text class="lbl" x="360" y="157" text-anchor="middle">&lt;head&gt;</text>
    <text class="sm" x="360" y="176" text-anchor="middle">never drawn</text>
    <line class="ln" x1="320" y1="130" x2="150" y2="94" marker-end="url(#arrow)" />
    <line class="ln" x1="360" y1="130" x2="360" y2="94" marker-end="url(#arrow)" />
    <line class="ln" x1="400" y1="130" x2="570" y2="94" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="190" x2="150" y2="226" marker-end="url(#arrow)" />
    <line class="ln" x1="360" y1="190" x2="360" y2="226" marker-end="url(#arrow)" />
    <line class="ln" x1="400" y1="190" x2="570" y2="226" marker-end="url(#arrow)" />
    <text class="lbl" x="120" y="46" text-anchor="middle">Parser &amp; renderer</text>
    <text class="sm" x="120" y="68" text-anchor="middle">charset, viewport, color-scheme,</text>
    <text class="sm" x="120" y="82" text-anchor="middle">stylesheets, scripts, base</text>
    <text class="lbl" x="360" y="46" text-anchor="middle">Tab, history, bookmarks</text>
    <text class="sm" x="360" y="68" text-anchor="middle">title, icon,</text>
    <text class="sm" x="360" y="82" text-anchor="middle">theme-color</text>
    <text class="lbl" x="600" y="46" text-anchor="middle">Search engines</text>
    <text class="sm" x="600" y="68" text-anchor="middle">title, description, robots,</text>
    <text class="sm" x="600" y="82" text-anchor="middle">canonical, hreflang</text>
    <text class="lbl" x="120" y="256" text-anchor="middle">Chat &amp; social crawlers</text>
    <text class="sm" x="120" y="278" text-anchor="middle">og: and twitter: tags,</text>
    <text class="sm" x="120" y="292" text-anchor="middle">then title as a fallback</text>
    <text class="lbl" x="360" y="256" text-anchor="middle">Phone home screen</text>
    <text class="sm" x="360" y="278" text-anchor="middle">apple-touch-icon,</text>
    <text class="sm" x="360" y="292" text-anchor="middle">manifest</text>
    <text class="lbl" x="600" y="256" text-anchor="middle">Screen readers</text>
    <text class="sm" x="600" y="278" text-anchor="middle">title, read out when</text>
    <text class="sm" x="600" y="292" text-anchor="middle">the page loads</text>
  </svg>
  <figcaption>Every tag in the head has a reader. A tag no reader asks for does nothing, which is why the old keywords meta tag can be deleted from every site.</figcaption>
</figure>

<h3>The title element</h3>
<p>
  <code>&lt;title&gt;</code> is the one head element a normal page must
  have, and it is read in more places than any other: the tab, the
  history list, a bookmark's default name, the headline of a search
  result, the fallback of a share preview, and the first thing a screen
  reader announces. Everywhere, it is seen <em>without the page</em>,
  next to other titles. So the test is: could someone pick this page out
  of twenty tabs, or twenty search results, from the title alone?
</p>
<p>That leads to a few rules:</p>
<ul>
  <li><b>Specific first, brand last.</b> <code>Steel kettle, 1.7 litres | Groundwork Shop</code> beats <code>Groundwork Shop | Products | Kettles | Steel</code>. Tabs and results cut the end off, so the words that tell this page apart go first.</li>
  <li><b>Unique per page.</b> Fifty product pages all titled <code>Groundwork Shop</code> are indistinguishable in tabs and results.</li>
  <li><b>Short enough to survive.</b> Search engines cut titles by display width rather than a fixed count. Something around 50 to 60 characters usually shows in full on a desktop result; past that, assume the tail is lost.</li>
  <li><b>It describes the state.</b> <code>(3) Inbox | Mail</code> or <code>Page not found | Shop</code> tells a screen reader user what happened first.</li>
</ul>
<p>
  Search engines may rewrite a title they judge unhelpful, such as a
  bare brand name. And a single-page app, which changes content without
  loading a new document, must set <code>document.title</code> on every
  route change, or the tab keeps naming the first page.
</p>

<div class="predict" data-answer="c" data-run="html">
  <p class="predict__ask">Predict what the console shows</p>
  <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;
    Kettles   |   Shop
  &lt;/title&gt;
  &lt;title&gt;Checkout&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;script&gt;
    console.log(JSON.stringify(document.title));
    console.log(document.querySelectorAll("title").length);
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>"Checkout"</code> then <code>2</code></li>
    <li data-choice="b"><code>"\n    Kettles   |   Shop\n  "</code> then <code>1</code></li>
    <li data-choice="c"><code>"Kettles | Shop"</code> then <code>2</code></li>
    <li data-choice="d"><code>"Kettles | Shop"</code> then <code>1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The parser keeps both <code>title</code> elements in the head, so
      there are two in the tree. <code>document.title</code> reads only
      the <b>first</b> one, then strips the whitespace at both ends and
      collapses every run of spaces and newlines inside to one space.
      That is why you can wrap a long title over several lines in your
      source. The second title does nothing, and a validator reports it
      as an error.
    </p>
  </div>
</div>

<h3>How meta tags work</h3>
<p>
  <code>&lt;meta&gt;</code> is a void element that carries one fact. It
  comes in four shapes, and the shape tells you who it is for:
</p>
<pre><code>&lt;meta charset="utf-8"&gt;                               <span class="c">&lt;!-- the encoding: see chapter B1 --&gt;</span>
&lt;meta name="description" content="..."&gt;              <span class="c">&lt;!-- name + content: a named fact --&gt;</span>
&lt;meta http-equiv="Content-Security-Policy" content="..."&gt; <span class="c">&lt;!-- acts like an HTTP header --&gt;</span>
&lt;meta property="og:title" content="..."&gt;             <span class="c">&lt;!-- property + content: Open Graph --&gt;</span></code></pre>
<p>
  The <code>name</code> form is the common one. The HTML Standard
  defines a short list of names, among them
  <code>description</code>, <code>application-name</code>,
  <code>author</code>, <code>generator</code>, <code>keywords</code>,
  <code>referrer</code>, <code>theme-color</code> and
  <code>color-scheme</code>. Other names, such as
  <code>viewport</code> and <code>robots</code>, are defined by other
  specifications or by the programs that read them. A name no program
  reads is simply ignored.
</p>
<p>
  <code>http-equiv</code> means "treat this as if the server had sent
  this HTTP header". Only a handful of values are allowed. The two you
  will meet are the Content Security Policy (later in this chapter) and
  <code>refresh</code>, which redirects after a delay. Avoid it: a page
  that moves on its own confuses screen reader users, and a server
  redirect is faster.
</p>
<p>
  Delete <code>&lt;meta name="keywords"&gt;</code> on sight. Stuffed
  keyword lists fooled search engines so often that the major ones
  stopped trusting it; Google says outright that it does not use it.
</p>

<h3>The viewport meta tag</h3>
<p>
  When phones first ran real browsers, almost every site had a fixed
  desktop layout around 960 to 1000 pixels wide. Laid out at a phone's
  own width, about 320 pixels then, every one of them would have broken.
</p>
<p>
  So mobile browsers pretend. They lay the page out on a virtual canvas
  that is desktop-sized, usually <b>980 CSS pixels</b> wide, called the
  <b>layout viewport</b>. Then they shrink the result to fit the
  screen, and the user pinches to zoom. Old sites came out tiny but
  intact.
</p>
<p>
  A modern page has media queries that switch to one column below, say,
  600 pixels. On a phone pretending to be 980 pixels wide they never
  match, and the desktop layout is shrunk to about 40%, with 16px text
  appearing about 6 pixels tall.
</p>
<table>
  <thead><tr><th>Phone 390 CSS px wide</th><th>Layout viewport</th><th>Scale to fit</th><th>16px text looks like</th><th><code>(max-width: 600px)</code></th></tr></thead>
  <tbody>
    <tr><td>No viewport tag</td><td>980px</td><td>390 / 980 &asymp; 0.40</td><td>about 6.4px</td><td>does not match</td></tr>
    <tr><td><code>width=device-width</code></td><td>390px</td><td>1</td><td>16px</td><td>matches</td></tr>
  </tbody>
</table>
<p>The tag that opts out of the pretending is the same on every page:</p>
<pre><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></pre>
<ul>
  <li><b><code>width=device-width</code></b> makes the layout viewport as wide as the screen, measured in CSS pixels. A phone with three device pixels per CSS pixel and 1170 physical pixels across reports 390, so your layout and media queries see 390.</li>
  <li><b><code>initial-scale=1</code></b> starts the page at 100% zoom. Some browsers have handled rotation better with both present, so the pair became the standard line.</li>
</ul>
<p>
  The content is a comma-separated list of <code>key=value</code>
  pairs. Desktop browsers ignore the tag, so a narrowed desktop window
  proves nothing: test in device mode or on a real phone.
</p>

<h4>Do not turn off zoom</h4>
<p>
  The same tag can forbid zooming, as a lot of old code does:
</p>
<pre><code><span class="c">&lt;!-- Do not ship this --&gt;</span>
&lt;meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"&gt;</code></pre>
<p>
  <code>user-scalable=no</code> and <code>maximum-scale=1</code> stop
  people with low vision from enlarging text, which is how many of them
  read the web at all. The accessibility guidelines (WCAG, success
  criterion 1.4.4) ask that text can be resized to 200% without losing
  content, and audit tools flag both settings. Some mobile browsers
  ignore the ban for this reason, Safari on iPhone among them, but you
  cannot count on every browser doing that.
</p>
<p>
  The old reasons no longer hold. The 300 ms tap delay, while the
  browser waited for a possible double-tap zoom, is gone in current
  mobile browsers on pages with <code>width=device-width</code>. And
  the iPhone zooms into a tapped text field when its font is under
  16px; the fix is a 16px font on inputs, not a ban on zoom.
</p>

<h3>Description and robots</h3>
<h4>meta description</h4>
<pre><code>&lt;meta name="description" content="A brushed steel kettle that boils 1.7 litres in about three minutes. Free delivery over 50 euros."&gt;</code></pre>
<p>
  The description is a summary search engines may show under the title
  in a result. Google says it does not use it to rank pages: it wins the
  click once you are listed. And it is a suggestion: the search engine
  often writes its own snippet from the page text, especially when the
  description is vague or the same on every page.
</p>
<p>
  Write one or two plain sentences, specific to this page, with the
  facts that make someone choose it. Long ones are cut to fit the
  screen; around 150 characters usually shows in full. One per page.
</p>

<h4>meta robots</h4>
<p>
  By default a search engine may index any page it can reach and follow
  its links. The robots meta tag changes that, page by page:
</p>
<pre><code>&lt;meta name="robots" content="noindex"&gt;               <span class="c">&lt;!-- keep this page out of results --&gt;</span>
&lt;meta name="robots" content="noindex, nofollow"&gt;     <span class="c">&lt;!-- and do not follow its links --&gt;</span>
&lt;meta name="robots" content="nosnippet"&gt;             <span class="c">&lt;!-- list it, but show no text snippet --&gt;</span>
&lt;meta name="robots" content="max-image-preview:large"&gt; <span class="c">&lt;!-- allow large image previews --&gt;</span>
&lt;meta name="googlebot" content="noindex"&gt;            <span class="c">&lt;!-- one crawler only --&gt;</span></code></pre>
<p>
  <code>none</code> is shorthand for <code>noindex, nofollow</code>.
  Writing <code>index, follow</code> does nothing, because that is
  already the default. <code>noindex</code> suits your own search
  result pages, thank-you pages and staging copies.
</p>
<p>
  A PDF or image has no head, so the server sends the same directives
  in an HTTP header, <code>X-Robots-Tag: noindex</code>.
</p>
<p>
  Robots meta and the <code>robots.txt</code> file do different jobs,
  and mixing them up is a classic bug. <code>robots.txt</code> controls
  <b>crawling</b>: whether the crawler may fetch a URL at all. The meta
  tag controls <b>indexing</b>: what to do with a page it has fetched.
  A crawler that is not allowed to fetch the page never sees the
  <code>noindex</code> written inside it. Interview question 3 comes
  back to this.
</p>
<p>
  Crawl budgets, sitemaps and indexing at the scale of millions of
  pages belong to
  <a href="/html/html-seo-sharing-scale">HTML for SEO &amp; sharing at scale</a>.
</p>

<h3>theme-color and color-scheme</h3>
<p>
  Two meta tags tell the browser about your page's colours before any
  CSS has arrived.
</p>
<pre><code>&lt;meta name="color-scheme" content="light dark"&gt;
&lt;meta name="theme-color" content="#f4f1ea" media="(prefers-color-scheme: light)"&gt;
&lt;meta name="theme-color" content="#1c1b19" media="(prefers-color-scheme: dark)"&gt;</code></pre>
<p>
  <b><code>color-scheme</code></b> says which colour schemes the page
  supports. The browser uses it for everything it draws itself: the
  page's background before your CSS paints it, the default text colour,
  form controls, and scrollbars. With <code>light dark</code> the
  browser follows the user's system setting, so on a dark phone the
  page starts dark and form controls get their dark look. Without it,
  a dark site can show a white screen while its stylesheet loads. CSS
  has a matching <code>color-scheme</code> property; the meta tag's
  advantage is that the browser knows it before any stylesheet arrives.
</p>
<p>
  <b><code>theme-color</code></b> suggests a colour for the browser's
  own interface around the page, such as the address bar on Android or
  the title bar of an installed web app. The <code>media</code>
  attribute lets you give one colour per scheme; the browser uses the
  first tag whose media query matches. Support varies by browser and
  has changed between versions, so treat it as polish: the page must
  look right without it.
</p>

<h3>link: stylesheets and icons</h3>
<p>
  <code>&lt;link&gt;</code> connects the page to another resource, and
  <code>rel</code> names the relationship: space-separated words,
  compared without regard to case. Some make the browser fetch
  something (a stylesheet, an icon); others only state a fact, such as
  the canonical address.
</p>

<h4>rel="stylesheet"</h4>
<pre><code>&lt;link rel="stylesheet" href="/css/main.css"&gt;
&lt;link rel="stylesheet" href="/css/print.css" media="print"&gt;</code></pre>
<p>
  A stylesheet in the head is <b>render-blocking</b>: the browser keeps
  building the DOM, but it does not paint the page until the stylesheet
  has arrived. Painting first would flash unstyled content, then jump.
  The cost is that a slow stylesheet means a blank screen.
</p>
<p>
  The <code>media</code> attribute narrows that cost. A stylesheet
  whose media query does not match right now, like
  <code>print</code> on a screen, is still downloaded (quietly, at low
  priority) but does not block painting.
</p>
<p>
  Stylesheets also hold up classic scripts: a blocking script after a
  stylesheet waits for it, because the script might ask for a computed
  style that would be wrong before the CSS was in.
</p>

<h4>Icons: favicon, apple-touch-icon and the manifest</h4>
<p>
  The small icon in the tab, the history list and bookmarks is the
  favicon. With nothing declared, many browsers request
  <code>/favicon.ico</code> anyway. Declaring icons offers several sizes
  and formats for the browser to choose from:
</p>
<pre><code>&lt;link rel="icon" href="/favicon.ico" sizes="32x32"&gt;
&lt;link rel="icon" href="/icon.svg" type="image/svg+xml"&gt;
&lt;link rel="apple-touch-icon" href="/apple-touch-icon.png"&gt;   <span class="c">&lt;!-- 180 x 180 PNG --&gt;</span>
&lt;link rel="manifest" href="/site.webmanifest"&gt;</code></pre>
<ul>
  <li><b><code>sizes</code></b> lists the pixel sizes the file contains, such as <code>16x16 32x32</code>, or <code>any</code> for a vector file that scales to anything. <b><code>type</code></b> lets a browser skip a format it cannot use without downloading it. With several icons declared, the browser picks the one that best fits the size it needs.</li>
  <li><b>An SVG icon</b> stays sharp at every size. Most current browsers accept one; the <code>.ico</code> covers the rest.</li>
  <li><b><code>apple-touch-icon</code></b> is the picture iPhones and iPads use when someone adds the page to their home screen. A 180 by 180 PNG without transparency is the usual choice.</li>
  <li><b><code>manifest</code></b> points at the web app manifest, a JSON file with the app's name, icons, start URL and colours, which browsers read to install the site as an app.</li>
</ul>

<h3>link: canonical, alternates and hints</h3>
<h4>rel="canonical"</h4>
<p>
  One page often has many addresses. The same kettle can be reached at
  all of these:
</p>
<pre><code>https://shop.example/kettles/steel
https://shop.example/kettles/steel?utm_source=newsletter
https://shop.example/kettles/steel?sort=price&amp;colour=all
https://www.shop.example/kettles/steel/
http://shop.example/kettles/steel</code></pre>
<p>
  To a search engine those are five URLs with one content, and links to
  it are split across copies. The canonical link names the address you
  prefer:
</p>
<pre><code>&lt;link rel="canonical" href="https://shop.example/kettles/steel"&gt;</code></pre>
<p>
  Put the same tag on every variant, the preferred page included (a
  self-referencing canonical). Use an absolute URL, and exactly one:
  conflicting canonicals are usually ignored.
</p>
<p>
  It is a strong hint, not an order, and a search engine overrules it
  when the "duplicate" is different content. So do not point pages 2,
  3 and 4 of a list at page 1: each holds different items.
</p>

<h4>rel="alternate" with hreflang</h4>
<p>
  When the same page exists in several languages or for several
  regions, each version lists <em>all</em> the versions, itself
  included:
</p>
<pre><code>&lt;link rel="alternate" hreflang="en" href="https://shop.example/kettles/steel"&gt;
&lt;link rel="alternate" hreflang="fr" href="https://shop.example/fr/bouilloires/acier"&gt;
&lt;link rel="alternate" hreflang="pt-BR" href="https://shop.example/br/chaleiras/aco"&gt;
&lt;link rel="alternate" hreflang="x-default" href="https://shop.example/kettles/steel"&gt;</code></pre>
<p>
  <code>hreflang</code> takes a language code like the
  <code>lang</code> attribute, optionally with a region
  (<code>pt-BR</code>, <code>en-GB</code>). <code>x-default</code> names
  the page for everyone else, often a language chooser or the main
  version. The links must go <b>both ways</b>: if the English page
  lists the French one but the French page does not list the English
  one back, search engines may ignore the pair; otherwise anyone could
  claim another site's page as a translation. Exercise 4 automates the
  check.
</p>
<p>
  <code>rel="alternate"</code> has other uses too. With a type, it
  advertises a feed:
  <code>&lt;link rel="alternate" type="application/rss+xml" href="/feed.xml"&gt;</code>.
</p>

<h4>Resource hints, in one paragraph</h4>
<p>
  A few <code>rel</code> values ask the browser to start work early.
  <code>preconnect</code> opens the connection to another origin (DNS,
  TCP and TLS) before anything from it is requested;
  <code>dns-prefetch</code> does only the DNS step;
  <code>preload</code> fetches a specific file now, at high priority,
  because you know the page will need it, such as a font or the main
  image (<code>as="font"</code>, <code>as="image"</code>);
  <code>modulepreload</code> does the same for a JavaScript module; and
  <code>prefetch</code> fetches at low priority something the
  <em>next</em> page will need. Too many hints make everything slower,
  so they are chosen by measurement.
  <a href="/html/html-performance">Performance</a> covers how.
</p>

<h3>Scripts: blocking, defer, async and modules</h3>
<p>
  A plain <code>&lt;script src&gt;</code> has a peculiar contract.
  When the parser reaches it, the parser <b>stops</b>, downloads the
  file, runs it, and only then reads the next byte of HTML. That made
  sense in the 1990s: a script could call <code>document.write</code>
  and insert HTML where it stood, so the parser could not know what came
  next until it had run. Old pages still rely on that contract.
</p>
<p>
  A head script that takes 300 ms to download means 300 ms in which no
  body content is parsed. The script also sees a half-built document:
  anything below it does not exist yet. So for years the advice was to
  put scripts at the end of the body, which works, but the browser then
  discovers them late.
</p>
<p>
  Two attributes and one script type fix both problems while keeping
  the tag in the head:
</p>
<ul>
  <li><b><code>defer</code></b>: download in parallel with parsing, and run after parsing has finished, just before the <code>DOMContentLoaded</code> event. Deferred scripts run <b>in document order</b>, so a library and the code that uses it can both be deferred.</li>
  <li><b><code>async</code></b>: download in parallel, and run <b>as soon as the download finishes</b>, pausing the parser for that moment. Async scripts run in arrival order, before or after <code>DOMContentLoaded</code>, which suits independent scripts like analytics.</li>
  <li><b><code>type="module"</code></b>: a JavaScript module. Modules are deferred by default; add <code>async</code> to run one as soon as it and its imports are ready. They also run in strict mode, once per URL, and are fetched with CORS from other origins. <a href="/notes/modules-tooling">Modules &amp; tooling</a> covers the language side.</li>
</ul>
<p>
  <code>defer</code> and <code>async</code> are about downloading, so
  they only apply to classic scripts that have a <code>src</code>. On
  an inline classic script they are silently ignored and the script
  blocks like any other. Inline <em>modules</em> are the exception:
  they are deferred too.
</p>

<figure>
  <svg viewBox="0 0 720 300" class="dg" role="img" aria-label="Timeline of four script kinds. A classic script pauses HTML parsing while it downloads and runs. A deferred script downloads during parsing and runs after parsing ends. An async script downloads during parsing and pauses parsing only while it runs. A module behaves like a deferred script and also fetches its imports.">
    <text class="lbl" x="10" y="56">classic</text>
    <text class="lbl" x="10" y="116">defer</text>
    <text class="lbl" x="10" y="176">async</text>
    <text class="lbl" x="10" y="236">module</text>
    <g class="rough">
      <rect class="boxg" x="110" y="42" width="140" height="18" />
      <rect class="boxy" x="250" y="66" width="120" height="14" />
      <rect class="boxr" x="370" y="42" width="40" height="18" />
      <rect class="boxg" x="410" y="42" width="250" height="18" />
      <rect class="boxg" x="110" y="102" width="390" height="18" />
      <rect class="boxy" x="250" y="126" width="120" height="14" />
      <rect class="boxr" x="500" y="102" width="40" height="18" />
      <rect class="boxg" x="110" y="162" width="260" height="18" />
      <rect class="boxy" x="250" y="186" width="120" height="14" />
      <rect class="boxr" x="370" y="162" width="40" height="18" />
      <rect class="boxg" x="410" y="162" width="130" height="18" />
      <rect class="boxg" x="110" y="222" width="390" height="18" />
      <rect class="boxy" x="250" y="246" width="70" height="14" />
      <rect class="boxy" x="320" y="246" width="70" height="14" />
      <rect class="boxr" x="500" y="222" width="40" height="18" />
    </g>
    <line class="ln dash" x1="250" y1="30" x2="250" y2="270" />
    <line class="ln dash" x1="500" y1="90" x2="500" y2="270" />
    <text class="sm" x="250" y="24" text-anchor="middle">parser reaches the script</text>
    <text class="sm" x="510" y="98">same HTML parsed: ends here</text>
    <text class="sm" x="660" y="37" text-anchor="end">ends later</text>
    <text class="sm" x="268" y="56">parser waits</text>
    <text class="sm" x="396" y="258">imports</text>
    <rect class="boxg" x="110" y="280" width="16" height="12" />
    <text class="sm" x="132" y="291">HTML parsing</text>
    <rect class="boxy" x="240" y="280" width="16" height="12" />
    <text class="sm" x="262" y="291">download</text>
    <rect class="boxr" x="350" y="280" width="16" height="12" />
    <text class="sm" x="372" y="291">run</text>
  </svg>
  <figcaption>The same HTML in each row. Only the classic script stops parsing for its download, so its parsing ends last. Deferred scripts and modules run when parsing ends; an async script interrupts parsing only for the moment it runs.</figcaption>
</figure>

<h4>Dry run: five scripts in one head</h4>
<p>
  Here is a head with five external scripts, and how long each takes to
  download. The parser spends 10 ms reaching the first script, and after
  the last one there is 400 ms of body to parse. Running a script takes
  no time here. (Real browsers also run a <b>preload scanner</b> that
  reads ahead while the parser is stuck and starts later downloads
  early; that changes the timings, not the rules.)
</p>
<pre><code>&lt;script src="analytics.js" async&gt;&lt;/script&gt;    <span class="c">&lt;!-- 300 ms --&gt;</span>
&lt;script src="vendor.js" defer&gt;&lt;/script&gt;       <span class="c">&lt;!-- 200 ms --&gt;</span>
&lt;script src="config.js"&gt;&lt;/script&gt;             <span class="c">&lt;!-- 100 ms, blocking --&gt;</span>
&lt;script src="app.js" type="module"&gt;&lt;/script&gt;  <span class="c">&lt;!--  50 ms --&gt;</span>
&lt;script src="chat.js" async&gt;&lt;/script&gt;         <span class="c">&lt;!--  40 ms --&gt;</span></code></pre>
<table>
  <thead><tr><th>Time</th><th>Parser</th><th>What happens</th><th>Run so far</th></tr></thead>
  <tbody>
    <tr><td>10</td><td>reaches the scripts</td><td>Starts analytics (ready at 310) and vendor (ready at 210). config is blocking: the parser stops.</td><td></td></tr>
    <tr><td>110</td><td>resumes</td><td>config runs. The parser starts app (module, ready at 160) and chat (async, ready at 150) and goes on into the body.</td><td>config</td></tr>
    <tr><td>150</td><td>parsing the body</td><td>chat arrives and, being async, runs now.</td><td>config, chat</td></tr>
    <tr><td>160</td><td>parsing the body</td><td>app arrives; a module waits for the end of parsing.</td><td>config, chat</td></tr>
    <tr><td>210</td><td>parsing the body</td><td>vendor arrives; deferred, it waits too.</td><td>config, chat</td></tr>
    <tr><td>310</td><td>parsing the body</td><td>analytics arrives and runs at once: async.</td><td>config, chat, analytics</td></tr>
    <tr><td>510</td><td>done</td><td>Parsing ends (110 + 400). The deferred list runs in document order, vendor then app, and <code>DOMContentLoaded</code> fires.</td><td>config, chat, analytics, vendor, app, DOMContentLoaded</td></tr>
  </tbody>
</table>
<p>
  The one blocking script cost the page 100 ms of parsing. The async
  scripts ran in arrival order: chat, written last, before analytics.
  And app arrived long before vendor but ran after it, because deferred
  scripts and modules keep document order. Exercise 1 turns these rules
  into a function.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict what the console shows</p>
  <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Timing&lt;/title&gt;
  &lt;script&gt;
    console.log("A", document.readyState, document.getElementById("app") ? "found" : "missing");
  &lt;/script&gt;
  &lt;script defer&gt;
    console.log("B", document.getElementById("app") ? "found" : "missing");
  &lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div id="app"&gt;ready&lt;/div&gt;
  &lt;script&gt;
    console.log("C", document.getElementById("app").textContent);
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>A loading missing</code>, <code>C ready</code>, then <code>B found</code></li>
    <li data-choice="b"><code>A loading missing</code>, <code>B missing</code>, then <code>C ready</code></li>
    <li data-choice="c"><code>A interactive missing</code>, <code>B missing</code>, then <code>C ready</code></li>
    <li data-choice="d"><code>C ready</code>, <code>A loading missing</code>, then <code>B missing</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Script A runs the moment the parser reaches it. The document is
      still <code>loading</code> and the div is further down, so
      <code>getElementById</code> returns <code>null</code>: missing. Script B
      has <code>defer</code>, but it is inline, and <code>defer</code>
      only applies to scripts with a <code>src</code>: it runs at once
      too and also finds nothing. C sits below the div, so the div
      exists. Choice a is what you would get with
      <code>&lt;script defer src="b.js"&gt;</code>.
    </p>
  </div>
</div>

<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict the order of the four lines</p>
  <pre><code>&lt;script type="module"&gt;
  console.log("1 module");
&lt;/script&gt;
&lt;script&gt;
  console.log("2 classic");
  document.addEventListener("DOMContentLoaded", () =&gt; {
    console.log("3 DOMContentLoaded");
  });
&lt;/script&gt;
&lt;p&gt;Some body text.&lt;/p&gt;
&lt;script&gt;
  console.log("4 classic at the end");
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 module</code>, <code>2 classic</code>, <code>4 classic at the end</code>, <code>3 DOMContentLoaded</code></li>
    <li data-choice="b"><code>2 classic</code>, <code>4 classic at the end</code>, <code>3 DOMContentLoaded</code>, <code>1 module</code></li>
    <li data-choice="c"><code>2 classic</code>, <code>1 module</code>, <code>4 classic at the end</code>, <code>3 DOMContentLoaded</code></li>
    <li data-choice="d"><code>2 classic</code>, <code>4 classic at the end</code>, <code>1 module</code>, <code>3 DOMContentLoaded</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The two classic scripts are inline, so each runs when the parser
      reaches it: 2, then 4. The module is inline too, but modules are
      deferred, so it waits until parsing has finished. Deferred
      scripts run <em>before</em> <code>DOMContentLoaded</code> fires,
      which is the guarantee that makes the event useful: by then every
      deferred script and module has run. So the module prints third
      and the event last.
    </p>
  </div>
</div>

<p>
  In short: application code as a module or with <code>defer</code>;
  independent third-party scripts with <code>async</code>; a blocking
  script only when it must run before the first paint, such as a tiny
  inline script that applies a saved dark theme. The event loop behind
  all this is in <a href="/notes/single-thread">JavaScript is single-threaded</a>.
</p>

<h3>The base element</h3>
<p>
  <code>&lt;base href="..."&gt;</code> replaces the page's own address
  as the starting point for every relative URL in the document, and
  <code>&lt;base target="_blank"&gt;</code> sets the default target for
  every link and form. Only the first counts, and it must come before
  anything that uses a URL.
  <a href="/html/html-links-images-media">Links, images &amp; media</a>
  shows its sharp edge: with a base set, even <code>href="#reviews"</code>
  points at another page. Most sites are clearer without it.
</p>

<h3>Share previews: Open Graph and Twitter cards</h3>
<p>
  Paste a link into a chat app and a card appears: title, description,
  image, site name. The platform's crawler fetched your page and built
  the card from tags in its head. The common vocabulary is the
  <b>Open Graph protocol</b>, created by Facebook and read by most
  platforms that show previews:
</p>
<pre><code>&lt;meta property="og:type" content="website"&gt;
&lt;meta property="og:title" content="Steel kettle, 1.7 litres"&gt;
&lt;meta property="og:description" content="Boils 1.7 litres in about three minutes."&gt;
&lt;meta property="og:image" content="https://shop.example/img/kettle-steel-1200x630.jpg"&gt;
&lt;meta property="og:image:alt" content="A brushed steel kettle on a wooden worktop"&gt;
&lt;meta property="og:url" content="https://shop.example/kettles/steel"&gt;
&lt;meta property="og:site_name" content="Groundwork Shop"&gt;

&lt;meta name="twitter:card" content="summary_large_image"&gt;</code></pre>
<ul>
  <li><b>The attribute is <code>property</code>, not <code>name</code></b>, because Open Graph is built on RDFa. Many crawlers accept either.</li>
  <li><b>The four basics</b> are <code>og:title</code>, <code>og:type</code>, <code>og:image</code> and <code>og:url</code>. Description and site name are optional but worth adding.</li>
  <li><b>The image URL must be absolute</b>, since the crawler reads tags out of context. Wide images around 1200 by 630 pixels are the size platforms commonly recommend.</li>
  <li><b><code>og:url</code></b> should match the canonical, so shares of every variant count toward one page.</li>
</ul>
<p>
  X (formerly Twitter) defines <code>twitter:</code> names, written with
  <code>name</code>. The one that matters is <code>twitter:card</code>,
  which picks the layout: <code>summary</code> (small square image) or
  <code>summary_large_image</code>. For title, description and image X
  falls back to the Open Graph tags. With no social tags at all,
  crawlers fall back to <code>&lt;title&gt;</code> and the meta
  description, with no image. Exercise 3 builds that chain of
  fallbacks.
</p>
<p>Two practical traps catch almost everyone once:</p>
<ul>
  <li><b>Most preview crawlers do not run JavaScript.</b> If a single-page app sets og tags in client code, the crawler sees the server's empty shell, and every page shares one generic card. The tags must be in the HTML the server returns.</li>
  <li><b>Previews are cached.</b> Fix an image and the old card can linger for days. Tools such as Facebook's Sharing Debugger and LinkedIn's Post Inspector fetch the page again.</li>
</ul>
<p>
  Telling a search engine that the page is a product with a price and
  reviews is a separate job, done with JSON-LD in
  <a href="/html/html-structured-data">Microdata &amp; structured data</a>.
</p>

<h3>A Content Security Policy in a meta tag</h3>
<p>
  A Content Security Policy (CSP) lists where a page may load scripts,
  styles, images and other resources from, so a script an attacker
  injects can be stopped from running. It is normally an HTTP header,
  but it can also be written in the head:
</p>
<pre><code>&lt;meta http-equiv="Content-Security-Policy"
      content="default-src 'self'; img-src 'self' https://cdn.shop.example"&gt;</code></pre>
<p>
  Three limits come with the meta form. It only governs content that
  comes after it, so it belongs right after the charset, before any
  script or stylesheet. Some directives are ignored in a meta tag,
  among them <code>frame-ancestors</code> (which stops other sites
  framing yours), <code>sandbox</code> and the reporting directives,
  and a report-only policy cannot be set this way. The header is the
  better home. Writing a strict policy that does not break the site is
  the subject of <a href="/html/html-security">Security</a>.
</p>
<p>
  A related head policy is the referrer policy,
  <code>&lt;meta name="referrer" content="strict-origin-when-cross-origin"&gt;</code>,
  controls how much of the current URL other sites receive when a user
  follows a link. The value shown is already the default in current
  major browsers.
</p>

<h3>Putting it in order: a complete head</h3>
<p>
  Here is a full head for a real product page. Order matters in only a
  few places, and the comments say where.
</p>
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  <span class="c">&lt;!-- 1. Must be first: within the first 1024 bytes (chapter B1) --&gt;</span>
  &lt;meta charset="utf-8"&gt;
  <span class="c">&lt;!-- 2. Layout on phones; early so the first layout is right --&gt;</span>
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  <span class="c">&lt;!-- 3. Before any script or stylesheet it should govern --&gt;</span>
  &lt;meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' https://cdn.shop.example"&gt;

  <span class="c">&lt;!-- 4. What the page is --&gt;</span>
  &lt;title&gt;Steel kettle, 1.7 litres | Groundwork Shop&lt;/title&gt;
  &lt;meta name="description" content="A brushed steel kettle that boils 1.7 litres in about three minutes. Free delivery over 50 euros."&gt;
  &lt;link rel="canonical" href="https://shop.example/kettles/steel"&gt;
  &lt;link rel="alternate" hreflang="en" href="https://shop.example/kettles/steel"&gt;
  &lt;link rel="alternate" hreflang="fr" href="https://shop.example/fr/bouilloires/acier"&gt;
  &lt;link rel="alternate" hreflang="x-default" href="https://shop.example/kettles/steel"&gt;

  <span class="c">&lt;!-- 5. Colours the browser can use before CSS arrives --&gt;</span>
  &lt;meta name="color-scheme" content="light dark"&gt;
  &lt;meta name="theme-color" content="#f4f1ea" media="(prefers-color-scheme: light)"&gt;
  &lt;meta name="theme-color" content="#1c1b19" media="(prefers-color-scheme: dark)"&gt;

  <span class="c">&lt;!-- 6. Resources: warm up the image host, then CSS, then JS --&gt;</span>
  &lt;link rel="preconnect" href="https://cdn.shop.example"&gt;
  &lt;link rel="stylesheet" href="/css/main.css"&gt;
  &lt;script src="/js/app.js" type="module"&gt;&lt;/script&gt;
  &lt;script src="/js/analytics.js" async&gt;&lt;/script&gt;

  <span class="c">&lt;!-- 7. Icons and install --&gt;</span>
  &lt;link rel="icon" href="/favicon.ico" sizes="32x32"&gt;
  &lt;link rel="icon" href="/icon.svg" type="image/svg+xml"&gt;
  &lt;link rel="apple-touch-icon" href="/apple-touch-icon.png"&gt;
  &lt;link rel="manifest" href="/site.webmanifest"&gt;

  <span class="c">&lt;!-- 8. Share previews: read by crawlers, order does not matter --&gt;</span>
  &lt;meta property="og:type" content="website"&gt;
  &lt;meta property="og:title" content="Steel kettle, 1.7 litres"&gt;
  &lt;meta property="og:description" content="Boils 1.7 litres in about three minutes."&gt;
  &lt;meta property="og:image" content="https://cdn.shop.example/img/kettle-steel-1200x630.jpg"&gt;
  &lt;meta property="og:url" content="https://shop.example/kettles/steel"&gt;
  &lt;meta property="og:site_name" content="Groundwork Shop"&gt;
  &lt;meta name="twitter:card" content="summary_large_image"&gt;
&lt;/head&gt;</code></pre>
<p>
  The module and the async script sit in the head without blocking
  parsing, and neither waits for the stylesheet the way a blocking
  classic script would. Groups 4, 7 and 8 can go anywhere in the head.
</p>
<p>
  Run a smaller version. The style rule makes the head and title
  visible, proving they are ordinary elements hidden by the default
  stylesheet; the script reads the head back the way a crawler would.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Steel kettle, 1.7 litres | Groundwork Shop&lt;/title&gt;
  &lt;meta name="description" content="A brushed steel kettle that boils 1.7 litres in about three minutes."&gt;
  &lt;link rel="canonical" href="https://shop.example/kettles/steel"&gt;
  &lt;meta property="og:title" content="Steel kettle, 1.7 litres"&gt;
  &lt;meta name="twitter:card" content="summary_large_image"&gt;
  &lt;style&gt;
    head, title { display: block; }
    title { font-weight: bold; border: 1px dashed #888; padding: 4px; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;p&gt;The dashed box above is the title element, made visible with CSS.&lt;/p&gt;
  &lt;script&gt;
    console.log("title:", document.title);
    console.log("charset:", document.characterSet);
    const metas = document.head.querySelectorAll("meta");
    console.log("meta tags:", metas.length);
    for (const m of metas) {
      const key = m.getAttribute("name") || m.getAttribute("property") || "charset";
      console.log("  " + key + " = " + (m.getAttribute("content") || m.getAttribute("charset")));
    }
    console.log("canonical:", document.querySelector('link[rel="canonical"]').href);
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
</div>
<p class="sub">
  You should see the title in a dashed box above the paragraph, and the
  console should list five meta tags. Try adding a second
  <code>&lt;title&gt;</code> and check that <code>document.title</code>
  does not change, or delete the canonical link and read the error the
  last line throws.
</p>

<h3>Common head mistakes</h3>
<ul>
  <li><b>No viewport tag</b>, or one that disables zoom, copied from an old template.</li>
  <li><b>One title and description for every page</b>: a layout file nobody wired to the page data.</li>
  <li><b>A plain <code>&lt;script src&gt;</code> in the head</b>, holding up all parsing below it.</li>
  <li><b><code>defer</code> on an inline script</b>, or two async scripts where one needs the other: both work on a fast machine and fail elsewhere.</li>
  <li><b>noindex behind a robots.txt block</b>, a relative or duplicated canonical, or hreflang that links only one way.</li>
  <li><b>og tags set by client-side JavaScript</b>, invisible to crawlers.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Head questions are quick checks of whether you have shipped a real
  site. These four cover most of them.
</p>

<h4>1. What is the difference between defer, async and type="module"?</h4>
<p>
  <b>Model answer.</b> "A plain script stops the parser while it
  downloads and runs. <code>defer</code> and <code>async</code> both
  download in parallel. Deferred scripts run after parsing, before
  <code>DOMContentLoaded</code>, in document order. An async script runs
  the moment it arrives, in no guaranteed order. Modules are deferred by
  default and accept <code>async</code>. On inline classic scripts both
  attributes are ignored. App code goes in as a module or deferred;
  independent third-party scripts get <code>async</code>."
</p>
<p>
  <b>Follow-up: why not just put every script at the end of the body?</b>
  "It stops them blocking the content, and the DOM exists when they
  run. But the browser discovers them only after parsing the whole
  page, so their downloads start late. A deferred script in the head is
  found at once, downloads while the body is parsed, and runs at the
  same point: the same safety with an earlier start."
</p>

<h4>2. What does the viewport meta tag do, and why do phones need it?</h4>
<p>
  <b>Model answer.</b> "Mobile browsers were built for fixed desktop
  layouts, so by default they lay a page out about 980 CSS pixels wide
  and shrink it to the screen: media queries never match and text looks
  tiny. <code>width=device-width</code> makes the layout viewport the
  screen's width in CSS pixels, and <code>initial-scale=1</code> starts
  at 100% zoom."
</p>
<p>
  <b>Follow-up: a designer asks you to add <code>user-scalable=no</code>
  because inputs zoom on iPhone.</b> "I fix the cause instead: Safari
  zooms into a focused field whose font is under 16px, so inputs get
  16px. Disabling zoom blocks people who need larger text, fails the
  WCAG resize-text criterion, and some browsers ignore it anyway."
</p>

<h4>3. We added a noindex tag, but the page is still in Google months later. Why?</h4>
<p>
  <b>Model answer.</b> "I check <code>robots.txt</code> first. If the
  URL is disallowed, the crawler may not fetch the page, so it never
  reads the noindex, and the URL stays listed from links elsewhere. The
  fix is to allow crawling until the noindex has been seen. I would also
  check the tag is in the server's HTML, not added by JavaScript."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The instinct is to block harder by adding <code>robots.txt</code>
  rules. That makes it worse: <code>robots.txt</code> controls
  crawling, the meta tag controls indexing, and blocking the crawl
  hides the tag that would remove the page. Say both words, crawling
  and indexing.
</div>
<p>
  <b>Follow-up: how do you keep a PDF out of the results?</b> "A PDF has
  no head, so the server sends <code>X-Robots-Tag: noindex</code> as an
  HTTP header on that file's response. The same works for images, and
  the crawler must still be allowed to fetch the file to see it."
</p>

<h4>4. Every product page of our React app shows the same preview in Slack. Why?</h4>
<p>
  <b>Model answer.</b> "Previews come from crawlers that read the og
  tags in the HTML, and most do not run JavaScript. A client-rendered
  app sends the same shell for every URL and fills in the real tags in
  the browser. The fix is to put each page's og tags, with an absolute
  image URL, into the server's HTML, through server rendering, static
  generation or per-route injection."
</p>
<p>
  <b>Follow-up: we fixed it, but old previews still appear.</b> "The
  platforms cache previews per URL. Facebook's Sharing Debugger and
  LinkedIn's Post Inspector refetch the page. Elsewhere the cache
  expires on its own, or a new query string forces a fresh fetch, with
  og:url pointing at the canonical so shares still count together."
</p>

<p><b>How to recognise a head question in the wild:</b></p>
<ul>
  <li>"Tiny on my phone", "media queries do not work on mobile": the viewport tag.</li>
  <li>"Cannot read properties of null" from a head script: it ran before the DOM existed.</li>
  <li>A script that fails at random only on slow connections: async order.</li>
  <li>"Google still shows that page", "the wrong URL", "the English page in France": robots, canonical, hreflang.</li>
  <li>"The preview shows the wrong title or no image": og tags, a relative image URL, or a stale cache.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The head is metadata
  for programs. Charset first, then the viewport so phones lay out at
  device width, then a unique, specific title. Scripts go in the head
  with <code>defer</code> or as modules, so they never block parsing,
  and <code>async</code> only for scripts nothing depends on. Canonical
  names the one real URL, robots controls indexing while robots.txt
  controls crawling, and og tags must be in the server's HTML because
  preview crawlers do not run JavaScript."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the readers of the head and the tags each one reads.</li>
    <li>Write a product page title that passes the "twenty tabs" test.</li>
    <li>Explain the 980-pixel layout viewport, and why disabling zoom is wrong.</li>
    <li>Trace a head with blocking, deferred, async and module scripts, and say when <code>DOMContentLoaded</code> fires.</li>
    <li>Say why <code>defer</code> does nothing on an inline script, and which inline script is deferred anyway.</li>
    <li>Explain <code>robots.txt</code> versus <code>noindex</code>, and why using both backfires.</li>
    <li>Write canonical and hreflang links for English and French versions of a page.</li>
    <li>List the og tags for a share card, and why client-side JavaScript cannot set them.</li>
  </ul>
</div>`,
};
