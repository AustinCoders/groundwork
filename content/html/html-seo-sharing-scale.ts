import type { Chapter } from "../types";

export const htmlSeoSharingScale: Chapter = {
  id: "html-seo-sharing-scale",
  num: "A7",
  title: "HTML for SEO & sharing at scale",
  short: "SEO & sharing at scale",
  levels: ["advanced"],
  prerequisites: ["html-meta-head", "html-structured-data", "html-performance", "html-progressive-enhancement"],
  practice: [
    "ex-htmlseo-canonical-url",
    "ex-htmlseo-robots-match",
    "ex-htmlseo-hreflang-cluster",
    "ex-htmlseo-split-sitemaps",
  ],
  ready: true,
  subtitle:
    "One page, a hundred URLs, ten languages and a dozen crawlers. At scale, SEO is telling every machine which address is real, what it may fetch, and what it should show.",
  body: `<h3>How a search engine sees a site</h3>
<p>
  <a href="/html/html-meta-head">Meta tags &amp; the document head</a>
  covered the tags one page carries: the title, the description,
  <code>robots</code>, <code>canonical</code>, <code>hreflang</code> and
  the Open Graph basics. On two million pages the hard problems move up
  a level: the crawler cannot fetch everything, one content shows up
  under thousands of addresses, and a template bug repeats on every
  page at once.
</p>
<p>A search engine works in stages, each with its own way to fail:</p>
<ol>
  <li><b>Discover.</b> The engine learns that a URL exists: from a link on a page it already fetched, from a sitemap, or from a redirect.</li>
  <li><b>Crawl.</b> Before fetching, it checks the site's <code>robots.txt</code>. If the URL is allowed, it requests it and reads the status code and the HTML.</li>
  <li><b>Render.</b> For a page that may be indexed, Google runs it in a headless Chromium so that content and links added by JavaScript count. Links found in the rendered page go back to step 1.</li>
  <li><b>Index.</b> The engine groups pages that are duplicates of one another, picks one <b>canonical</b> URL per group, and stores that one. The others are known but not shown.</li>
  <li><b>Serve.</b> At query time it ranks indexed canonicals and builds the result: title link, snippet, perhaps an AI answer citation.</li>
</ol>

<figure>
  <svg viewBox="0 0 680 460" class="dg" role="img" aria-label="Pipeline from discovery to serving. A discovered URL meets the robots.txt check; if disallowed it is not fetched, though the bare URL may still be listed. If allowed it is crawled. A noindex in the fetched HTML drops it before rendering. Otherwise it waits in the render queue, is rendered, and new links found there go back to discovery. Rendered pages are clustered by duplicate content, one canonical per cluster is indexed, and indexed canonicals are served in results and AI answers.">
    <g class="rough">
      <rect class="box" x="20" y="20" width="200" height="50" rx="8" />
      <rect class="boxy" x="20" y="110" width="200" height="50" rx="8" />
      <rect class="box" x="20" y="200" width="200" height="50" rx="8" />
      <rect class="boxy" x="20" y="290" width="200" height="50" rx="8" />
      <rect class="box" x="260" y="290" width="180" height="50" rx="8" />
      <rect class="box" x="480" y="290" width="180" height="50" rx="8" />
      <rect class="boxg" x="480" y="380" width="180" height="50" rx="8" />
      <rect class="boxg" x="260" y="380" width="180" height="50" rx="8" />
      <rect class="boxr" x="260" y="110" width="200" height="50" rx="8" />
      <rect class="boxr" x="20" y="380" width="200" height="50" rx="8" />
    </g>
    <line class="ln" x1="120" y1="70" x2="120" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="120" y1="160" x2="120" y2="196" marker-end="url(#arrow)" />
    <line class="ln" x1="120" y1="250" x2="120" y2="286" marker-end="url(#arrow)" />
    <line class="lnr" x1="120" y1="340" x2="120" y2="376" marker-end="url(#arrow)" />
    <line class="ln" x1="220" y1="315" x2="256" y2="315" marker-end="url(#arrow)" />
    <line class="ln" x1="440" y1="315" x2="476" y2="315" marker-end="url(#arrow)" />
    <line class="ln" x1="570" y1="340" x2="570" y2="376" marker-end="url(#arrow)" />
    <line class="ln" x1="480" y1="405" x2="444" y2="405" marker-end="url(#arrow)" />
    <line class="lnr" x1="220" y1="135" x2="256" y2="135" marker-end="url(#arrow)" />
    <path class="lng dash" d="M 570 290 L 570 45 L 224 45" fill="none" marker-end="url(#arrow)" />
    <text class="lbl" x="120" y="50" text-anchor="middle">URL discovered</text>
    <text class="lbl" x="120" y="140" text-anchor="middle">robots.txt allows it?</text>
    <text class="lbl" x="120" y="230" text-anchor="middle">crawl: status + HTML</text>
    <text class="lbl" x="120" y="320" text-anchor="middle">noindex in the HTML?</text>
    <text class="lbl" x="350" y="320" text-anchor="middle">render queue</text>
    <text class="lbl" x="570" y="320" text-anchor="middle">render (Chromium)</text>
    <text class="lbl" x="570" y="410" text-anchor="middle">cluster duplicates</text>
    <text class="lbl" x="350" y="410" text-anchor="middle">index the canonical</text>
    <text class="lbl" x="360" y="140" text-anchor="middle">not fetched</text>
    <text class="sm" x="360" y="178" text-anchor="middle">the bare URL may still be listed</text>
    <text class="lbl" x="120" y="410" text-anchor="middle">dropped, not rendered</text>
    <text class="sm" x="238" y="127" text-anchor="middle">no</text>
    <text class="sm" x="136" y="186">yes</text>
    <text class="sm" x="136" y="366">yes</text>
    <text class="sm" x="238" y="307" text-anchor="middle">no</text>
    <text class="sm" x="400" y="62" text-anchor="middle">links found in the rendered page</text>
    <text class="sm" x="350" y="452" text-anchor="middle">then served: result links, snippets, AI answers</text>
  </svg>
  <figcaption>Each gate is a different control. robots.txt stops the fetch, noindex stops indexing after the fetch, and canonicals decide which member of a duplicate group is stored. Using the wrong gate is the most common large-site SEO bug.</figcaption>
</figure>

<p>
  Every control in this chapter acts on one stage.
  <code>robots.txt</code> acts on crawling, <code>noindex</code> on
  indexing (only if the page was crawled), <code>rel="canonical"</code>
  on clustering, sitemaps and links on discovery. When "SEO broke", the
  first question is: at which stage?
</p>

<h3>Crawl budget</h3>
<p>
  A crawler cannot fetch every URL every day. Google describes the
  amount it will crawl on one site as the result of two forces:
</p>
<ul>
  <li><b>Crawl capacity.</b> How hard it can hit your servers without hurting them. Fast, healthy responses raise it. Slow responses, timeouts and a run of <code>5xx</code> or <code>429</code> errors lower it, because the crawler backs off.</li>
  <li><b>Crawl demand.</b> How much it wants your URLs: popular pages and pages that change are recrawled more often; URLs it has learned are low value are visited less.</li>
</ul>
<p>
  Google's guide says this matters mainly for very large sites, roughly
  a million pages or more, or tens of thousands that change daily. The
  symptom is that new pages take weeks to appear and Search Console
  lists many URLs as <i>Discovered, currently not indexed</i>: known,
  never fetched. The fix is to stop wasting crawls, and the big leaks
  are URL spaces with no end:
</p>
<ul>
  <li><b>Faceted navigation:</b> 12 colours, 8 sizes, 5 brands and 4 sort orders give thousands of filter URLs per category, almost all of them near duplicates.</li>
  <li><b>Session IDs and tracking parameters</b> written into internal links, so every visit mints new URLs.</li>
  <li><b>Infinite spaces:</b> a calendar with a "next month" link that never stops, or search result pages linked from other search result pages.</li>
  <li><b>Soft errors:</b> missing products that return <code>200</code> with a "not found" message, and chains of redirects.</li>
</ul>
<p>
  The rest of the chapter plugs them: one canonical form per page,
  <code>robots.txt</code> for spaces that should never be fetched,
  sitemaps that list only what matters, and status codes that tell the
  truth.
</p>

<h3>JavaScript pages and the rendering queue</h3>
<p>
  A client-rendered app sends an empty shell; its content and links
  appear only after JavaScript runs. Google's documentation describes a
  separate step for this: pages that return <code>200</code> and are not
  marked <code>noindex</code> are queued for rendering, a headless,
  regularly updated Chromium runs them, and the rendered HTML is indexed
  and its links crawled. The wait is often seconds, but Google says it
  can be longer and promises no bound.
</p>
<p>Five consequences follow, and each one has bitten a real site:</p>
<ol>
  <li><b>A <code>noindex</code> in the served HTML wins.</b> Google says that when it sees <code>noindex</code> before running JavaScript, it may skip rendering, so script that removes the tag later never runs. Never ship <code>noindex</code> in a shell and plan to take it out on the client.</li>
  <li><b>Blocked resources break rendering.</b> If <code>robots.txt</code> disallows <code>/static/js/</code>, the renderer cannot fetch the bundle, and the page renders as the empty shell.</li>
  <li><b>Links must be links.</b> Google follows <code>&lt;a href="/kettles/steel"&gt;</code>. It does not click a <code>&lt;div onclick&gt;</code> or a button that calls <code>router.push</code>, and it ignores the part of a URL after <code>#</code>, so hash-based routes look like one page.</li>
  <li><b>The renderer is not a person.</b> It does not click "Load more" or keep cookies and local storage between page loads, so content behind an interaction is not seen.</li>
  <li><b>Status codes still come from the server.</b> A client-side router that draws "Not found" on a <code>200</code> page creates a <b>soft 404</b>. Return a real <code>404</code> from the server, or have the client navigate to a URL that does, or add <code>noindex</code> on that error view.</li>
</ol>
<p>
  That is Google. Many link-preview bots and AI crawlers do not run
  scripts at all. So the safe rule is the one
  <a href="/html/html-progressive-enhancement">Progressive enhancement</a>
  argues for anyway: put the content, the links and the head tags in
  the HTML the server sends, and let JavaScript improve it.
</p>

<h3>Canonicalization at scale</h3>
<p>
  Two strings that differ by one character are two URLs, even when the
  server returns the same bytes for both. The engine must cluster them
  and choose one; you want to make that choice for it, the same way
  everywhere.
</p>

<h4>Where duplicates come from</h4>
<table>
  <tr><th>Source</th><th>Example pair</th><th>Usual fix</th></tr>
  <tr><td>Protocol and host</td><td><code>http://www.shop.example/a</code> and <code>https://shop.example/a</code></td><td>301 redirect to one origin</td></tr>
  <tr><td>Trailing slash</td><td><code>/kettles</code> and <code>/kettles/</code></td><td>Pick one style, 301 the other</td></tr>
  <tr><td>Path case</td><td><code>/Kettles</code> and <code>/kettles</code></td><td>301 to lower case if the server ignores case</td></tr>
  <tr><td>Tracking parameters</td><td><code>?utm_source=mail</code>, <code>?gclid=...</code></td><td>Canonical without them; never in internal links</td></tr>
  <tr><td>Presentation parameters</td><td><code>?sort=price</code>, <code>?view=grid</code></td><td>Canonical without them</td></tr>
  <tr><td>Parameter order</td><td><code>?a=1&amp;b=2</code> and <code>?b=2&amp;a=1</code></td><td>Always emit one order in links</td></tr>
  <tr><td>Default values</td><td><code>?page=1</code> and no parameter</td><td>Drop the default</td></tr>
  <tr><td>Fragments</td><td><code>#reviews</code></td><td>Nothing: engines ignore fragments</td></tr>
</table>
<p>
  A URL parser settles some of these for you, and only some:
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const a = new URL("HTTPS://Shop.Example:443/kettles/./steel/?b=2&amp;a=1#reviews");
console.log(a.host);
console.log(a.pathname);
console.log(a.search);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Shop.Example:443, /kettles/./steel/, ?b=2&amp;a=1</code></li>
    <li data-choice="b"><code>shop.example, /kettles/steel/, ?b=2&amp;a=1</code></li>
    <li data-choice="c"><code>shop.example, /kettles/steel, ?a=1&amp;b=2</code></li>
    <li data-choice="d"><code>shop.example:443, /kettles/steel/, ?a=1&amp;b=2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The parser lower-cases the scheme and host, drops
      <code>:443</code> because it is the default for https, and removes
      the <code>./</code> dot segment. It keeps the trailing slash and
      the parameter order, because both could mean something to the
      server. Those are policy decisions, so your code makes them.
    </p>
  </div>
</div>

<h4>The signals, from strongest to weakest</h4>
<p>
  Google treats canonicalization as a vote among signals. A <b>301 or
  308 redirect</b> is the strongest. <b><code>rel="canonical"</code></b>
  (in the head, or an HTTP <code>Link</code> header for PDFs) is a strong
  hint. <b>Sitemap inclusion</b> is a weak one. Internal links and a
  preference for https count too. When signals disagree, the engine
  decides, and URL Inspection in Search Console shows the
  <i>user-declared</i> and the <i>Google-selected</i> canonical side by
  side. Make the canonical tag, the sitemap and the internal links name
  the same URL, and the hint is almost always followed.
</p>
<p>
  The canonical must be an absolute URL. A relative one resolves against
  the page's address like any link, and a missing scheme is a classic
  template bug:
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const page = "https://shop.example/en/kettles/steel?colour=red";
<span class="c">// three ways a template might write the canonical's href</span>
console.log(new URL("/kettles/steel", page).pathname);
console.log(new URL("steel", page).pathname);
console.log(new URL("shop.example/kettles/steel", page).pathname);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>/kettles/steel, /kettles/steel, /kettles/steel</code></li>
    <li data-choice="b"><code>/kettles/steel, /en/kettles/steel/steel, /kettles/steel</code></li>
    <li data-choice="c"><code>/kettles/steel, /en/kettles/steel, /en/kettles/shop.example/kettles/steel</code></li>
    <li data-choice="d"><code>/en/kettles/steel, /en/kettles/steel, /shop.example/kettles/steel</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A leading slash resolves from the root. A bare name replaces the
      last path segment, so <code>steel</code> lands on
      <code>/en/kettles/steel</code>. Without a scheme,
      <code>shop.example/...</code> is not a host at all: it is a
      relative path, appended to <code>/en/kettles/</code>. Two million
      pages would then declare canonicals that return 404. Always emit
      <code>https://</code> and the host.
    </p>
  </div>
</div>

<h4>Pagination</h4>
<p>
  Page 2 of a category holds different products from page 1, so it is
  not a duplicate; pointing its canonical at page 1 asks the engine to
  drop products found only on page 2. Give every page a self canonical,
  link the pages with real <code>&lt;a href&gt;</code> links, and drop
  <code>page=1</code>. Google said in 2019 that it no longer uses
  <code>rel="next"</code> and <code>rel="prev"</code> for indexing. An
  infinite-scroll list still needs paginated URLs behind it, or the
  crawler sees only the first screen.
</p>

<h4>Faceted navigation</h4>
<p>
  A page filtered to red kettles shows fewer products than the category,
  so it is not a duplicate either. Canonicalising it to the category
  may be ignored, and the crawl is spent anyway. Decide per facet:
</p>
<ul>
  <li><b>Facets with search demand</b> ("red kettles") become real landing pages: clean URL, self canonical, internal links, a sitemap entry.</li>
  <li><b>Facets with no demand</b> (sorted by newest, 1.5 to 1.7 litres) should not be crawled: disallow their parameter in <code>robots.txt</code>, or keep the filter state after a <code>#</code>, which crawlers ignore.</li>
  <li><b>Combinations that return nothing</b> should answer <code>404</code>, not an empty <code>200</code>.</li>
</ul>

<h4>Dry run: picking canonicals for nine URLs</h4>
<p>
  A shop's policy, written down once and applied by one function in
  every template: https, no <code>www</code>, no fragment, no trailing
  slash except the root, drop <code>utm_*</code> and
  <code>sort</code>, drop <code>page=1</code>, keep the remaining
  parameters sorted by name. Only the <code>colour</code> facet is
  indexable; any other facet makes the page non-indexable. The server
  treats path case as insignificant and redirects to lower case. Here
  are nine URLs from the crawl logs:
</p>
<table>
  <tr><th>#</th><th>URL as crawled</th><th>Rules that fire</th><th>Normal form</th><th>Decision</th></tr>
  <tr><td>1</td><td><code>https://shop.example/kettles?colour=red</code></td><td>none</td><td><code>/kettles?colour=red</code></td><td>canonical of cluster A</td></tr>
  <tr><td>2</td><td><code>http://www.shop.example/kettles/?colour=red&amp;utm_source=mail</code></td><td>https, drop www, drop slash, drop utm</td><td><code>/kettles?colour=red</code></td><td>A: redirect host, canonical to 1</td></tr>
  <tr><td>3</td><td><code>.../kettles?sort=price&amp;colour=red</code></td><td>drop sort</td><td><code>/kettles?colour=red</code></td><td>A: canonical to 1</td></tr>
  <tr><td>4</td><td><code>.../kettles?colour=red#reviews</code></td><td>drop fragment</td><td><code>/kettles?colour=red</code></td><td>A: the same URL to a crawler</td></tr>
  <tr><td>5</td><td><code>.../kettles?colour=red&amp;page=2</code></td><td>none</td><td><code>/kettles?colour=red&amp;page=2</code></td><td>canonical of cluster B</td></tr>
  <tr><td>6</td><td><code>.../kettles?page=2&amp;colour=red&amp;sort=price</code></td><td>drop sort, sort params</td><td><code>/kettles?colour=red&amp;page=2</code></td><td>B: canonical to 5</td></tr>
  <tr><td>7</td><td><code>.../kettles?page=1&amp;colour=red</code></td><td>drop page=1</td><td><code>/kettles?colour=red</code></td><td>A: canonical to 1</td></tr>
  <tr><td>8</td><td><code>.../kettles?colour=red&amp;size=large</code></td><td>none</td><td><code>/kettles?colour=red&amp;size=large</code></td><td>own content: not a duplicate, so noindex or block, not canonical</td></tr>
  <tr><td>9</td><td><code>.../Kettles?colour=red</code></td><td>path case</td><td><code>/Kettles?colour=red</code></td><td>301 to 1, then A</td></tr>
</table>
<p class="sub">
  Nine URLs collapse into two clusters and one outsider. Row 8 is the
  lesson: it shows different products, so no normalising makes it a
  duplicate, and the facet policy decides instead of a canonical. Row 9
  needs a redirect, because no string rule knows that
  <code>/Kettles</code> and <code>/kettles</code> are the same page;
  only the server does. Exercise 1 turns this table into a function.
</p>

<h3>robots.txt, noindex or canonical</h3>
<p>
  Three controls, three stages, often reached for interchangeably.
</p>

<h4>How robots.txt rules match</h4>
<p>
  <code>robots.txt</code> lives at the root of each origin (scheme, host
  and port) and is standardised as RFC 9309. It is made of
  <b>groups</b>: one or more <code>User-agent</code> lines followed by
  <code>Allow</code> and <code>Disallow</code> rules.
</p>
<pre><code>User-agent: *
Disallow: /search
Allow: /search/help
Disallow: /*?sort=
Disallow: /*.pdf$

User-agent: Googlebot
Disallow: /tmp/

Sitemap: https://shop.example/sitemap-index.xml</code></pre>
<p>Four rules decide what a crawler may fetch:</p>
<ol>
  <li><b>A crawler obeys one group.</b> It picks the group naming its own token and ignores the <code>*</code> group entirely. In the file above, Googlebot may crawl <code>/search</code>, because its group says nothing about it. This surprises people constantly.</li>
  <li><b>Rules match from the start of the path</b>, query string included. <code>*</code> matches any run of characters and a final <code>$</code> anchors the end.</li>
  <li><b>The longest matching rule wins</b>, counted in characters of the rule.</li>
  <li><b>On a tie, <code>Allow</code> wins.</b> No matching rule means allowed.</li>
</ol>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function matches(pattern, path) {
  const anchored = pattern.endsWith("$");
  const parts = (anchored ? pattern.slice(0, -1) : pattern).split("*");
  if (!path.startsWith(parts[0])) return false;
  let pos = parts[0].length;
  if (parts.length === 1) return !anchored || path.length === pos;
  for (let i = 1; i &lt; parts.length - 1; i++) {
    const at = path.indexOf(parts[i], pos);
    if (at === -1) return false;
    pos = at + parts[i].length;
  }
  const tail = parts[parts.length - 1];
  if (anchored) return path.endsWith(tail) &amp;&amp; path.length - tail.length &gt;= pos;
  return path.indexOf(tail, pos) !== -1;
}

function decide(rules, path) {
  let best = null;
  for (const rule of rules) {
    if (!matches(rule.pattern, path)) continue;
    const longer = !best || rule.pattern.length &gt; best.pattern.length;
    const tie = best &amp;&amp; rule.pattern.length === best.pattern.length;
    if (longer || (tie &amp;&amp; rule.allow)) best = rule;
  }
  return best &amp;&amp; !best.allow ? "blocked" : "allowed";
}

const rules = [
  { allow: false, pattern: "/search" },
  { allow: true, pattern: "/search/help" },
  { allow: false, pattern: "/*?sort=" },
  { allow: false, pattern: "/*.pdf$" },
];
const paths = ["/search?q=kettle", "/search/help", "/kettles?colour=red&amp;sort=price", "/guide.pdf?v=2"];
console.log(paths.map((p) =&gt; decide(rules, p)).join(", "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>blocked, blocked, blocked, blocked</code></li>
    <li data-choice="b"><code>blocked, allowed, blocked, blocked</code></li>
    <li data-choice="c"><code>allowed, allowed, blocked, allowed</code></li>
    <li data-choice="d"><code>blocked, allowed, allowed, allowed</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>/search?q=kettle</code> matches only <code>/search</code>.
      <code>/search/help</code> matches both, and the 12-character allow
      beats the 7-character disallow. The other two are the bugs:
      <code>/*?sort=</code> needs the literal text <code>?sort=</code>,
      and here <code>sort</code> follows an <code>&amp;</code>, so the
      rule misses it (you need <code>/*&amp;sort=</code> as well). And
      <code>$</code> means the path must end in <code>.pdf</code>, which
      <code>.pdf?v=2</code> does not.
    </p>
  </div>
</div>

<p>
  Three more facts. Google reads at most 500 KiB of the file and caches
  it, typically for up to a day. A <code>404</code> for
  <code>robots.txt</code> means "no rules", but a server error is
  treated for a while as "crawl nothing", so a broken robots endpoint
  can stop crawling of a healthy site. And the file is a request, not a
  lock: nothing enforces it, and listing a secret path advertises it.
</p>

<h4>Which to use when</h4>
<table>
  <tr><th>You want</th><th>Use</th><th>Why not the others</th></tr>
  <tr><td>A duplicate to fold into its original</td><td>301 redirect if users need not see it; otherwise <code>rel="canonical"</code></td><td><code>noindex</code> throws its signals away instead of passing them on; a block hides the canonical tag</td></tr>
  <tr><td>A real page kept out of results</td><td><code>noindex</code> (meta or <code>X-Robots-Tag</code>), crawlable</td><td>A <code>robots.txt</code> block hides the <code>noindex</code>, and the bare URL can still be listed from links</td></tr>
  <tr><td>An endless URL space never fetched</td><td><code>robots.txt</code> <code>Disallow</code></td><td>Canonical and noindex both require fetching every URL first, which is the cost you wanted to avoid</td></tr>
  <tr><td>A page gone for good</td><td><code>404</code> or <code>410</code></td><td>A noindexed <code>200</code> keeps being crawled</td></tr>
  <tr><td>Private content</td><td>Authentication</td><td>None of the three is access control</td></tr>
</table>
<p>
  The rule underneath the table: <b>a control can only act if the
  crawler reaches the stage where it is read.</b> A canonical tag on a
  disallowed URL is never read. A <code>noindex</code> on a disallowed
  URL is never read. And do not put <code>noindex</code> and a canonical
  pointing elsewhere on the same page: one says "drop this", the other
  says "this is a copy of that, merge it", and Google advises against
  sending both.
</p>

<h3>XML sitemaps at scale</h3>
<p>
  A sitemap lists URLs you want crawled, in the sitemaps.org format. It
  does not force indexing, but on a large site it is the fastest way to
  announce new and changed pages, especially ones few links reach.
</p>
<pre><code>&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;
  &lt;url&gt;&lt;loc&gt;https://shop.example/kettles/steel&lt;/loc&gt;&lt;lastmod&gt;2026-12-01&lt;/lastmod&gt;&lt;/url&gt;
  &lt;url&gt;&lt;loc&gt;https://shop.example/kettles?colour=red&amp;amp;page=2&lt;/loc&gt;&lt;/url&gt;
&lt;/urlset&gt;</code></pre>
<p>The protocol's limits shape everything at scale:</p>
<ul>
  <li><b>50,000 URLs and 50 MB uncompressed</b> per file, whichever comes first. Gzip is allowed for transfer, but the limit applies to the uncompressed size.</li>
  <li><b>A sitemap index</b> lists sitemap files, up to 50,000 of them, with the same size limit. An index may not list other indexes.</li>
  <li><b>URLs are absolute and XML-escaped</b>: the <code>&amp;</code> in a query string is written <code>&amp;amp;</code>. A raw ampersand makes the whole file invalid XML.</li>
  <li><b>One host per file.</b> A sitemap may list URLs only from its own host and path, unless it is submitted for each host in Search Console or referenced from each host's <code>robots.txt</code>.</li>
</ul>
<p>
  Of the optional tags, only <code>lastmod</code> matters to Google,
  which has said it ignores <code>priority</code> and
  <code>changefreq</code> and uses <code>lastmod</code> when it is
  consistently accurate. So <b>lastmod must be honest</b>: the date the
  main content last changed. A build script that stamps today's date on
  every URL teaches the crawler that your dates mean nothing, and the
  one signal that could have fast-tracked real changes is ignored for
  the whole site.
</p>
<p>
  List only URLs that are canonical, indexable and return
  <code>200</code>. Redirects and noindexed pages in a sitemap send
  conflicting signals and ruin it as a measuring tool: Search Console
  reports indexing per sitemap, so one clean sitemap per page type
  (products, categories, articles) shows which template has a problem.
</p>
<div class="try">
  <pre><code><span class="c">// How many files does a 2.3 million URL shop need?</span>
const urls = 2300000;
const avgLocBytes = 70;
const wrapper = "  &lt;url&gt;&lt;loc&gt;&lt;/loc&gt;&lt;lastmod&gt;2026-12-01&lt;/lastmod&gt;&lt;/url&gt;\\n".length;
const perEntry = wrapper + avgLocBytes;

const byCount = 50000;
const byBytes = Math.floor((50 * 1024 * 1024 - 200) / perEntry);
const perFile = Math.min(byCount, byBytes);
const files = Math.ceil(urls / perFile);

console.log("bytes per entry:", perEntry);
console.log("the binding limit:", byCount &lt;= byBytes ? "50,000 URLs" : "50 MB");
console.log("sitemap files:", files);
console.log("index files:", Math.ceil(files / 50000));</code></pre>
</div>
<p class="sub">
  With ordinary URLs the count limit binds long before the size limit:
  50,000 entries of about 125 bytes is only about 6 MB. Try
  <code>avgLocBytes = 1200</code> to see when bytes take over. Exercise
  4 builds the files and the index for real, measuring each entry in
  UTF-8 bytes.
</p>
<p>
  Google retired its sitemap "ping" endpoint in 2023. Point to the index
  from <code>robots.txt</code> and submit it once in Search Console;
  crawlers refetch it on their own schedule. Bing and some other engines
  also accept <b>IndexNow</b>, a protocol for pushing changed URLs to
  them as they change.
</p>

<h3>International sites and hreflang clusters</h3>
<p>
  A <b>cluster</b> is the set of pages that are the same content for
  different languages or regions: the English, British, French and
  Brazilian versions of one product. Every member carries the same list,
  naming every member, itself included, and usually an
  <code>x-default</code> for users who match none.
</p>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="An hreflang cluster of four pages: en, en-GB, fr and pt-BR. Solid arrows run both ways between en, en-GB and fr. The pt-BR page is linked from en but has no arrow back, drawn dashed in red, so that pair is ignored. x-default points to the en page.">
    <g class="rough">
      <rect class="boxg" x="270" y="20" width="140" height="50" rx="8" />
      <rect class="box" x="40" y="130" width="140" height="50" rx="8" />
      <rect class="box" x="500" y="130" width="140" height="50" rx="8" />
      <rect class="boxr" x="270" y="230" width="140" height="50" rx="8" />
      <rect class="boxy" x="40" y="20" width="140" height="50" rx="8" />
    </g>
    <line class="lng" x1="285" y1="70" x2="170" y2="128" marker-end="url(#arrow)" />
    <line class="lng" x1="160" y1="130" x2="272" y2="74" marker-end="url(#arrow)" />
    <line class="lng" x1="395" y1="70" x2="510" y2="128" marker-end="url(#arrow)" />
    <line class="lng" x1="520" y1="130" x2="408" y2="74" marker-end="url(#arrow)" />
    <line class="lng" x1="180" y1="150" x2="496" y2="150" marker-end="url(#arrow)" />
    <line class="lng" x1="500" y1="162" x2="184" y2="162" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="70" x2="340" y2="226" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="356" y1="230" x2="356" y2="74" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="45" x2="266" y2="45" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="50" text-anchor="middle">en</text>
    <text class="lbl" x="110" y="160" text-anchor="middle">en-GB</text>
    <text class="lbl" x="570" y="160" text-anchor="middle">fr</text>
    <text class="lbl" x="340" y="260" text-anchor="middle">pt-BR</text>
    <text class="lbl" x="110" y="50" text-anchor="middle">x-default</text>
    <text class="sm" x="430" y="200">no return link: ignored</text>
    <text class="sm" x="340" y="296" text-anchor="middle">every member lists every member, itself included</text>
  </svg>
  <figcaption>A cluster is a complete graph: each page links to every other and to itself. A one-way link is ignored, so the pt-BR page drops out of the cluster even though en names it.</figcaption>
</figure>

<p>The rules that a validator checks:</p>
<ul>
  <li><b>Codes:</b> a language (ISO 639-1, like <code>en</code>), optionally a region (ISO 3166-1 alpha-2, like <code>GB</code>). A region alone is invalid, and so is <code>en-UK</code>: the country code for the United Kingdom is <code>GB</code>. Values are case-insensitive.</li>
  <li><b>Return links:</b> if A names B, B must name A, so no site can claim another's page as its translation.</li>
  <li><b>Self links</b> on every member, and no code used twice in one list.</li>
  <li><b>Canonical targets:</b> each link points at a canonical URL, and each version is its own canonical. A French page canonicalised to the English one has asked to be dropped, hreflang and all.</li>
</ul>
<p>
  The list can live in head <code>&lt;link&gt;</code> elements, an HTTP
  <code>Link</code> header (for PDFs), or <code>xhtml:link</code> entries
  in the sitemap. With 20 languages, the sitemap keeps every page's HTML
  small and the cluster in one generated place. Pick one method.
</p>
<div class="try">
  <pre><code>const pages = {
  "https://s.example/en": ["https://s.example/en", "https://s.example/fr", "https://s.example/br"],
  "https://s.example/fr": ["https://s.example/fr", "https://s.example/en"],
  "https://s.example/br": ["https://s.example/br"],
};

for (const [url, targets] of Object.entries(pages)) {
  for (const target of targets) {
    if (target === url) continue;
    const back = pages[target] || [];
    if (!back.includes(url)) console.log(url, "-&gt;", target, ": no return link");
  }
}</code></pre>
</div>
<p class="sub">
  That loop is the heart of the check. Exercise 3 adds the code rules,
  duplicates, self links, unknown pages and non-canonical targets.
</p>
<p>
  Two decisions sit outside the tags. Country domains, subdomains and
  folders (<code>shop.example/fr/</code>) all work as URL structures; a
  language chosen by a cookie on one URL does not, because a crawler
  needs a distinct URL per version. And <b>do not force-redirect by IP
  address or <code>Accept-Language</code></b>: Googlebot crawls mostly
  from the United States, so a forced redirect can hide the other
  versions from it. Suggest a version with a banner instead.
</p>

<h3>Internal linking and anchor text</h3>
<p>
  Internal links are how crawlers discover pages, how importance flows
  outward from the home page, and how an engine learns what a page is
  about from the words that link to it.
</p>
<ul>
  <li><b>Crawlable means <code>&lt;a href&gt;</code>.</b> Pages reached only through a search box, a select element or script are effectively orphans.</li>
  <li><b>Anchor text describes the target.</b> "Steel kettles" beats "click here", for crawlers and for screen-reader users browsing a list of links alike.</li>
  <li><b>Depth matters.</b> A product reachable only through 30 pages of pagination is fetched rarely. Hubs, breadcrumbs and "related products" put deep pages a few clicks away.</li>
  <li><b>Link to the canonical form.</b> If templates link to <code>/kettles/?sort=popular</code> while the canonical says <code>/kettles</code>, your own links vote against your own tag.</li>
  <li><b>Do not use <code>rel="nofollow"</code> to sculpt your own links.</b> It is a hint about links you do not vouch for (alongside <code>sponsored</code> and <code>ugc</code>), not a crawl block.</li>
</ul>
<p>
  Crawl your own site with a crawler tool and compare what it finds
  with your sitemap: URLs in one list but not the other are the bugs.
</p>

<h3>Rendering strategies for SEO</h3>
<p>
  The rendering queue makes one choice central: which HTML does the
  server send?
</p>
<table>
  <tr><th>Strategy</th><th>First HTML contains</th><th>For crawlers</th><th>Cost</th></tr>
  <tr><td>Static generation (SSG)</td><td>Full content, built ahead</td><td>Best: fast, complete, cacheable</td><td>Rebuilds for changes; awkward for millions of pages unless built on demand</td></tr>
  <tr><td>Server rendering (SSR)</td><td>Full content, built per request</td><td>Complete, always fresh</td><td>Server work per request; slow TTFB lowers crawl capacity</td></tr>
  <tr><td>Incremental or on-demand static</td><td>Full content, cached after first request</td><td>Like SSG at scale</td><td>Stale windows to reason about</td></tr>
  <tr><td>Client rendering (CSR)</td><td>An empty shell</td><td>Google after the render queue; many other crawlers never</td><td>Late content, late links, previews that all look the same</td></tr>
</table>
<p>
  Server-rendered pages still ship JavaScript to <b>hydrate</b>; its
  cost to users is covered in
  <a href="/html/html-progressive-enhancement">Progressive enhancement</a>
  and <a href="/html/html-performance">Performance</a>. For crawlers,
  content, links, status code and head tags must be in the server's
  response. Serving crawlers a separate pre-rendered version ("dynamic
  rendering") is now described by Google as a workaround it does not
  recommend.
</p>

<h3>Link previews at scale</h3>
<p>
  The head chapter's Open Graph tags make one good card. At scale,
  every page needs its own image, a machine must draw it, and the
  platforms cache what they saw.
</p>
<h4>One image per page, generated</h4>
<p>
  Nobody designs two million images. The usual pattern is an endpoint
  such as <code>/og/kettles/steel.png</code> that draws a card from page
  data (photo, title, price) with a headless browser or an SVG-to-image
  library. <code>og:image</code> names that absolute URL, with
  <code>og:image:width</code>, <code>og:image:height</code> and
  <code>og:image:alt</code>. Keep the file to a few hundred kilobytes at
  most: some apps give up on large images.
</p>
<p>
  Serve it fast from a CDN, since a crawler that times out shows no
  image, and keep it public: preview bots arrive without cookies, and
  bot protection that challenges them silently kills every card. The
  tags themselves must be in the server's HTML.
</p>
<h4>Caches and cache busting</h4>
<p>
  Platforms cache the card per page URL and the image per image URL,
  each on their own schedule. Two rules follow:
</p>
<ul>
  <li><b>Version the image URL.</b> Put a content hash in it (<code>/og/kettles/steel.3f9a2c.png</code>) or a version parameter. A new image under the old URL may never be refetched, while a new URL is a new cache key everywhere.</li>
  <li><b>Use the platform's tool for the page card.</b> Facebook's Sharing Debugger and LinkedIn's Post Inspector fetch the page again. Elsewhere the cache expires on its own. Facebook treats <code>og:url</code> as the identity of the object, so changing the shared URL's query string does not reliably force a refetch there.</li>
</ul>
<h4>Platform differences you can rely on</h4>
<p>
  Behaviour changes often and is thinly documented, so rely only on the
  broad strokes. The major platforms all read Open Graph. X picks its
  layout from <code>twitter:card</code> and falls back to Open Graph for
  the rest. Slack also reads oEmbed and Twitter card tags. WhatsApp
  builds the preview on the sender's phone. Test each platform you care
  about with a real share, per template.
</p>

<h3>Monitoring with Search Console</h3>
<p>
  At scale you look at reports, not pages, and Search Console is where
  Google shows what it did:
</p>
<ul>
  <li><b>Page indexing</b> groups every known URL by why it is or is not indexed. The statuses map onto the pipeline: <i>Blocked by robots.txt</i> (crawl), <i>Discovered, currently not indexed</i> (never fetched), <i>Crawled, currently not indexed</i> (fetched, judged not worth indexing yet), <i>Excluded by noindex tag</i>, <i>Soft 404</i>, <i>Alternate page with proper canonical tag</i> (working as intended) and <i>Duplicate, Google chose different canonical than user</i> (your hint lost).</li>
  <li><b>URL Inspection</b> shows one URL as Google sees it: both canonicals, the last crawl, and a live test with the rendered HTML, a screenshot and the resources that failed to load.</li>
  <li><b>Sitemaps</b> shows each submitted file's status, and Page indexing can be filtered to one sitemap, which is why one sitemap per page type pays off.</li>
  <li><b>Crawl stats</b>, under Settings, shows requests per day, response codes, file types, average response time and host problems such as a failing <code>robots.txt</code> fetch.</li>
  <li><b>Performance</b> shows clicks, impressions, average position and click-through rate by query, page, country and device.</li>
</ul>
<p>
  Watch trends, not single URLs: a template change that drops 40,000
  products into "Crawled, currently not indexed" shows as a step in a
  chart before traffic falls. Pair the reports with server logs, which
  show every crawler request in real time. Anyone can send a Googlebot
  user agent, so verify real Googlebot by reverse DNS (a host in
  <code>googlebot.com</code> or <code>google.com</code>) confirmed by a
  forward lookup, or against Google's published IP ranges. Bing
  Webmaster Tools gives the same kind of view for Bing.
</p>

<h3>AI search and answer engines</h3>
<p>
  Results now contain generated answers with citations, and assistants
  fetch pages to answer questions. How they choose sources is not well
  documented, so this section sticks to what operators have stated.
</p>
<ul>
  <li><b>Google's AI features use the normal index.</b> Google says no special markup is needed: a page must be indexed and eligible to show a snippet to appear as a supporting link. The snippet controls, <code>nosnippet</code>, <code>max-snippet</code> and the <code>data-nosnippet</code> attribute, apply to these features too.</li>
  <li><b>Several crawl purposes, several tokens.</b> Operators publish separate user-agent tokens for training crawls and for search or retrieval, so <code>robots.txt</code> can allow one and refuse the other. OpenAI documents <code>GPTBot</code> and <code>OAI-SearchBot</code>; Google documents <code>Google-Extended</code>, a token that controls use of content for its AI models without affecting Search. Check each operator's page for the current list before writing rules.</li>
  <li><b>Many of these crawlers do not run JavaScript.</b> What they can use is what is in the HTML response. Server-rendered text with real headings, lists and tables is the most widely readable form there is.</li>
  <li><b>Accuracy travels.</b> An answer engine that quotes a stale price or a wrong date from your page repeats the mistake with your name next to it. Visible dates, consistent structured data and one canonical version of each fact matter more, not less.</li>
</ul>
<p>
  You may meet <code>llms.txt</code>, a proposed Markdown file listing a
  site's key pages for language models. It is a proposal, not a
  standard, the major search engines have not said they use it, and it
  is no substitute for crawlable HTML.
</p>

<h3>Interview questions</h3>
<p>
  These come as "the site is big and something is wrong" problems; the
  skill tested is locating the stage.
</p>

<h4>1. We have two million product URLs and most show "Discovered, currently not indexed". Where do you start?</h4>
<p>
  <b>Model answer.</b> "Google knows the URLs but has not fetched them,
  so this is a crawl problem. I check Crawl stats for slow or failing
  responses, which lower crawl capacity, then the logs for waste:
  faceted URLs, tracking parameters in links, soft 404s. I cut that with
  canonical links, <code>robots.txt</code> rules for endless spaces and
  real 404s, and sitemaps of canonical URLs with honest
  <code>lastmod</code>."
</p>
<p>
  <b>Follow-up: how would you prove it worked?</b> "Sitemaps split by
  page type give indexed counts per template. I expect the share of
  Googlebot requests to canonical product URLs in the logs to rise, the
  Discovered count to fall, and new products to be crawled within days.
  Logs move first; the indexing report lags."
</p>

<h4>2. Our filter pages are flooding the index. robots.txt, noindex or canonical?</h4>
<p>
  <b>Model answer.</b> "Filters with demand, like a colour, become real
  landing pages with self canonicals. Filters nobody searches for should
  not be crawled, so I disallow those parameters in
  <code>robots.txt</code> or move them behind a fragment. Canonical is
  for duplicates, and a filtered list is not one."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "all three, to be safe". Disallowing a URL means its
  <code>noindex</code> and canonical are never read, and noindex plus a
  canonical pointing elsewhere are contradictory. If the filter URLs are
  already indexed, they must stay crawlable with <code>noindex</code>
  until they drop out, and only then be disallowed. Order matters.
</div>
<p>
  <b>Follow-up: write the robots.txt rule for a sort parameter.</b>
  "<code>Disallow: /*?sort=</code> and <code>Disallow:
  /*&amp;sort=</code>, because the parameter can come first or later. I
  test both against real URLs from the logs, and check that no
  Googlebot-specific group makes Googlebot ignore these <code>*</code>
  rules."
</p>

<h4>3. Our British page ranks in the United States instead of the American one. What do you check?</h4>
<p>
  <b>Model answer.</b> "The hreflang cluster: the full list with self
  links on both pages, valid codes (<code>en-GB</code>, not
  <code>en-UK</code>), return links both ways, and each version its own
  canonical. Then that we do not redirect by IP, since Googlebot crawls
  mostly from the US."
</p>
<p>
  <b>Follow-up: the two pages are nearly identical. Is that a
  problem?</b> "They may be clustered as duplicates with one canonical.
  hreflang still helps show the right URL per country, but local prices,
  currency and delivery details make it far more reliable. URL
  Inspection shows which canonical Google selected for each."
</p>

<h4>4. We rebuilt the site as a client-rendered app. Traffic and link previews both got worse. Why?</h4>
<p>
  <b>Model answer.</b> "Every URL now returns the same empty shell.
  Google sees content only after the render queue, missing pages are
  soft 404s, and preview and many AI crawlers never run the script, so
  every share shows one generic card. I would server-render or
  statically generate public pages, so content, links, status codes and
  head tags are in the first response."
</p>
<p>
  <b>Follow-up: how do you check what Google saw?</b> "URL Inspection's
  live test shows the rendered HTML, a screenshot and failed resources.
  If content is missing, I look for scripts blocked by robots.txt,
  content behind interactions and console errors. For previews I fetch
  the page with curl and read the head."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>"Indexed, though blocked by robots.txt", or a noindex that "does not work": a crawl control used for an indexing job.</li>
  <li>"Duplicate, Google chose different canonical than user": signals disagree; compare canonical, sitemap and internal links.</li>
  <li>New pages taking weeks to appear on a big site: crawl budget leaks.</li>
  <li>The wrong country's page in results: an hreflang cluster with a broken return link or a bad code.</li>
  <li>Every shared link showing the same card: client-rendered head tags.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "First I find the
  stage: discovery, crawl, render, index or serve. robots.txt controls
  crawling, noindex controls indexing, canonical controls which
  duplicate is kept, and a control only works if the crawler reaches the
  stage where it is read. At scale, I fix templates and rules, not
  pages, and I watch Search Console and logs for the trend."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the five stages and say which stage robots.txt, noindex, canonical and sitemaps act on.</li>
    <li>Say why a noindex in a client-rendered shell can stop the page being rendered at all.</li>
    <li>Normalise a URL by hand under a written policy, and say which differences a URL parser fixes and which it cannot.</li>
    <li>Work out by hand which robots.txt rule wins for a path, including the crawler-group rule and the tie rule.</li>
    <li>Pick robots.txt, noindex, canonical, a redirect or a 404 for a given goal, and say why the others fail.</li>
    <li>State the sitemap limits and why lastmod must be honest.</li>
    <li>Validate an hreflang cluster: codes, self links, return links, canonical targets and x-default.</li>
    <li>Describe a generated Open Graph image pipeline and how to bust platform caches.</li>
    <li>Say what Search Console's Page indexing, URL Inspection and Crawl stats each show.</li>
    <li>Say what is known about how AI crawlers read pages, and what robots.txt can and cannot do about them.</li>
  </ul>
</div>`,
};
