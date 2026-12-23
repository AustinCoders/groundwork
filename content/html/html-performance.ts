import type { Chapter } from "../types";

export const htmlPerformance: Chapter = {
  id: "html-performance",
  num: "A2",
  title: "Performance",
  short: "Performance",
  levels: ["advanced"],
  prerequisites: ["html-meta-head", "html-links-images-media", "html-embedded-content"],
  practice: [
    "ex-htmlperf-rate-vitals",
    "ex-htmlperf-cls-windows",
    "ex-htmlperf-plan-hints",
    "ex-htmlperf-audit-images",
  ],
  ready: true,
  subtitle:
    "The browser can only fetch what it has found. Most HTML performance work is making the important things findable early, and getting everything else out of the way.",
  body: `<h3>From bytes to pixels</h3>
<p>
  A page is slow for one of two reasons: the browser is waiting for
  something, or it is busy. HTML decides most of the waiting, because
  the markup decides <em>what</em> the browser knows it needs and
  <em>when</em> it finds out. Follow one page from the network to the
  screen:
</p>
<ol>
  <li><b>Connect and request.</b> A new origin needs a DNS lookup, a TCP connection and a TLS handshake, each at least one round trip. With a 100 ms round trip that is a few hundred milliseconds before anything is asked for.</li>
  <li><b>Bytes arrive.</b> The wait for the first byte of HTML is <b>time to first byte</b> (TTFB); the rest streams in after it.</li>
  <li><b>Parse into the DOM.</b> The parser turns bytes into tokens and tokens into nodes, <b>incrementally</b>: the top of the file becomes DOM while the bottom is still on the wire. <a href="/html/html-parsing-algorithm">The HTML parsing algorithm</a> has the rules.</li>
  <li><b>Parse CSS into the CSSOM.</b></li>
  <li><b>Style, layout, paint.</b> Rules are matched to elements, boxes are sized and placed, pixels are drawn and composited. Only then does anything appear.</li>
</ol>
<p>
  Every stylesheet, script, font and image starts as a URL somewhere in
  this flow, and the browser can request it only once it has
  <em>seen</em> that URL. A URL in the HTML is seen while parsing; one
  inside a stylesheet, only after that stylesheet arrives and is
  applied; one built by a script, only after the script runs. That is
  the first idea of this chapter, <b>discovery time</b>: a resource found
  late starts late, however fast the network is.
</p>

<figure>
  <svg viewBox="0 0 720 240" class="dg" role="img" aria-label="The rendering pipeline. HTML bytes become tokens and then the DOM. CSS bytes become the CSSOM. DOM and CSSOM feed style, then layout, then paint. A classic script pauses the step from tokens to DOM, and waits for any stylesheet above it. Painting cannot start until the CSSOM is ready.">
    <g class="rough">
      <rect class="box" x="10" y="20" width="100" height="36" />
      <rect class="box" x="150" y="20" width="100" height="36" />
      <rect class="boxg" x="290" y="20" width="100" height="36" />
      <rect class="box" x="10" y="110" width="100" height="36" />
      <rect class="boxg" x="290" y="110" width="100" height="36" />
      <rect class="boxy" x="420" y="65" width="80" height="36" />
      <rect class="boxy" x="520" y="65" width="80" height="36" />
      <rect class="boxy" x="620" y="65" width="90" height="36" />
      <rect class="boxr" x="150" y="180" width="120" height="36" />
    </g>
    <text class="lbl" x="60" y="43" text-anchor="middle">HTML bytes</text>
    <text class="lbl" x="200" y="43" text-anchor="middle">tokens</text>
    <text class="lbl" x="340" y="43" text-anchor="middle">DOM</text>
    <text class="lbl" x="60" y="133" text-anchor="middle">CSS bytes</text>
    <text class="lbl" x="340" y="133" text-anchor="middle">CSSOM</text>
    <text class="lbl" x="460" y="88" text-anchor="middle">style</text>
    <text class="lbl" x="560" y="88" text-anchor="middle">layout</text>
    <text class="lbl" x="665" y="88" text-anchor="middle">paint</text>
    <text class="lbl" x="210" y="203" text-anchor="middle">classic script</text>
    <line class="ln" x1="110" y1="38" x2="148" y2="38" marker-end="url(#arrow)" />
    <line class="ln" x1="250" y1="38" x2="288" y2="38" marker-end="url(#arrow)" />
    <line class="ln" x1="390" y1="40" x2="418" y2="72" marker-end="url(#arrow)" />
    <line class="ln" x1="110" y1="128" x2="288" y2="128" marker-end="url(#arrow)" />
    <line class="ln" x1="390" y1="126" x2="418" y2="96" marker-end="url(#arrow)" />
    <line class="ln" x1="500" y1="83" x2="518" y2="83" marker-end="url(#arrow)" />
    <line class="ln" x1="600" y1="83" x2="618" y2="83" marker-end="url(#arrow)" />
    <line class="lnr" x1="230" y1="180" x2="268" y2="44" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="320" y1="146" x2="272" y2="190" marker-end="url(#arrow)" />
    <text class="sm rd" x="148" y="100">pauses the parser</text>
    <text class="sm" x="150" y="122">fetched, then parsed</text>
    <text class="sm rd" x="300" y="176">waits for CSS above it</text>
    <text class="sm rd" x="420" y="128">render-blocking: no paint</text>
    <text class="sm rd" x="420" y="144">until the CSSOM is ready</text>
    <text class="sm gr" x="520" y="160">composite on the GPU</text>
    <text class="sm gr" x="520" y="176">after paint</text>
  </svg>
  <figcaption>Two trees feed the render steps. A classic script stops the HTML tree from growing, and a stylesheet in the head stops the first paint. Every resource is requested only when its URL appears somewhere in this flow.</figcaption>
</figure>

<h3>What blocks what</h3>
<p>
  <b>Stylesheets block rendering.</b> The parser keeps building the DOM
  past a <code>&lt;link rel="stylesheet"&gt;</code>, but nothing is
  painted until the CSSOM is ready; painting first would flash unstyled
  text. A stylesheet whose <code>media</code> does not match still
  downloads but does not block.
</p>
<p>
  <b>Classic scripts block parsing.</b> A <code>&lt;script src&gt;</code>
  without <code>defer</code>, <code>async</code> or
  <code>type="module"</code> stops the parser until it has downloaded and
  run, and it also waits for every stylesheet above it, in case it reads
  a computed style. So a slow stylesheet plus a blocking script stops
  painting <em>and</em> parsing. The rules for <code>defer</code>,
  <code>async</code> and modules, with their own dry run, are in
  <a href="/html/html-meta-head">Meta tags &amp; the document head</a>.
</p>

<h4>The preload scanner</h4>
<p>
  So that a blocked parser does not hide everything below it, browsers
  run a <b>preload scanner</b>: a second, simple pass over the raw HTML
  that reads ahead, builds no DOM, and starts downloads for URLs it finds
  in markup such as <code>&lt;img src&gt;</code>,
  <code>&lt;link href&gt;</code> and <code>&lt;script src&gt;</code>. It
  is why plain markup is fast, and its blind spots explain most slow
  pages. It cannot see:
</p>
<ul>
  <li><b>URLs inside CSS</b>: background images, <code>@font-face</code> fonts, <code>@import</code>. Images and fonts are requested only once an element using them has been styled.</li>
  <li><b>URLs created by JavaScript</b>: injected script tags, an image whose address waits in <code>data-src</code>, anything rendered on the client.</li>
  <li><b>Lazy images</b>, which wait for layout on purpose.</li>
</ul>
<p>
  The rule: <b>put the important URLs in the HTML, as plain
  attributes</b>. Most fixes in this chapter apply that rule when a
  resource cannot sit in an ordinary tag.
</p>

<h3>The critical rendering path</h3>
<p>
  The <b>critical rendering path</b> is the work that must finish before
  the first useful paint: the HTML, every render-blocking stylesheet,
  every parser-blocking script, and what they wait on. It is measured by
  the number of critical resources, their bytes, and the <b>path
  length</b>: round trips in a row. An <code>@import</code> adds one,
  because the second URL appears only when the first file arrives. The
  work is to shorten the chain, move items off it, and start the rest
  sooner.
</p>

<h4>Dry run: one page, before and after</h4>
<p>
  A simple model: the HTML's origin already has a connection; a new
  origin costs 300 ms to connect; each file's time includes its round
  trip; downloads do not slow each other; parsing the head takes 10 ms
  and the body 40 ms; <code>app.js</code> runs for 50 ms; style, layout
  and paint take 10 ms. The font uses <code>font-display: swap</code>,
  so text first paints in a fallback.
</p>
<pre><code><span class="c">&lt;!-- Before --&gt;</span>
&lt;head&gt;
  &lt;link rel="stylesheet" href="/css/main.css"&gt;   <span class="c">&lt;!-- 200 ms; holds @font-face for https://fonts.example/inter.woff2 (150 ms) --&gt;</span>
  &lt;script src="/js/app.js"&gt;&lt;/script&gt;              <span class="c">&lt;!-- 300 ms, blocking --&gt;</span>
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Monsoon sale&lt;/h1&gt;
  &lt;div class="hero"&gt;&lt;/div&gt;   <span class="c">&lt;!-- main.css: .hero { background-image: url(/img/hero.jpg) }, 400 ms --&gt;</span>
&lt;/body&gt;

<span class="c">&lt;!-- After --&gt;</span>
&lt;head&gt;
  &lt;link rel="preconnect" href="https://fonts.example" crossorigin&gt;
  &lt;link rel="stylesheet" href="/css/main.css"&gt;
  &lt;script src="/js/app.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Monsoon sale&lt;/h1&gt;
  &lt;img src="/img/hero.jpg" alt="Umbrellas on a rainy street" width="1200" height="600" fetchpriority="high"&gt;
&lt;/body&gt;</code></pre>
<p>
  Before: HTML lands at 100. At 110 the parser requests
  <code>main.css</code> (ready 310) and <code>app.js</code> (ready 410)
  and stops at the script. The scanner reads ahead and finds nothing,
  since the hero and the font live in CSS. The script runs 410 to 460,
  the body is parsed by 500, and only then does style see that
  <code>.hero</code> needs an image and the heading needs a font. The
  hero lands at 900; the font needs a connection first:
  500 + 300 + 150 = 950.
</p>
<p>
  After: nothing stops the parser. It meets the <code>img</code> at about
  120 and the body is parsed by 150. The preconnect opens the font
  origin from 110 to 410. CSS lands at 310 and style finds the font, but
  its request waits for the connection: 410 + 150 = 560. The deferred
  script runs once both parsing and its download are done, 410 to 460.
</p>
<table>
  <thead><tr><th>Step</th><th>Before (ms)</th><th>After (ms)</th><th>Why it moved</th></tr></thead>
  <tbody>
    <tr><td>First HTML bytes</td><td>100</td><td>100</td><td>Same server.</td></tr>
    <tr><td>main.css arrives</td><td>310</td><td>310</td><td>Requested at 110 both times.</td></tr>
    <tr><td>Body parsed</td><td>500</td><td>150</td><td>The parser no longer waits for <code>app.js</code>.</td></tr>
    <tr><td>hero.jpg requested</td><td>500</td><td>120</td><td>An <code>img</code> is found while parsing; a CSS background only after style.</td></tr>
    <tr><td>Font requested</td><td>500, then a 300 ms connection</td><td>410, when the preconnected connection is ready</td><td>Found when style first runs (500, then 310); preconnect paid for the connection in parallel.</td></tr>
    <tr><td>First contentful paint</td><td>510</td><td>320</td><td>Now waits only for the CSS.</td></tr>
    <tr><td>Hero painted (LCP)</td><td>910</td><td>530</td><td>Requested 380 ms earlier, at high priority.</td></tr>
    <tr><td>Font swapped in</td><td>960</td><td>570</td><td>The connection was already being made.</td></tr>
    <tr><td><code>app.js</code> has run</td><td>460</td><td>460</td><td>Same download; it stopped blocking.</td></tr>
  </tbody>
</table>
<p>
  Three small edits took the largest paint from 910 ms to 530 ms without
  making any file smaller. That is HTML performance work: rearranging
  discovery and priority. Real downloads share bandwidth, so a
  high-priority image slows others a little; the model ignores that.
</p>

<figure>
  <svg viewBox="0 0 720 400" class="dg" role="img" aria-label="Two request waterfalls for the same page. Before: the parser waits for app.js until 460 ms, the hero image and the font are requested at 500 ms, first contentful paint is at 510 and LCP at 910. After: the body is parsed by 150, the hero is requested at 120, the font connection opens from 110, first contentful paint is at 320 and LCP at 530.">
    <g class="rough">
      <rect class="boxy" x="130" y="40" width="56" height="14" />
      <rect class="boxg" x="186" y="40" width="5.6" height="14" />
      <rect class="boxg" x="387.6" y="40" width="22.4" height="14" />
      <rect class="boxy" x="191.6" y="62" width="112" height="14" />
      <rect class="boxy" x="191.6" y="84" width="168" height="14" />
      <rect class="boxr" x="359.6" y="84" width="28" height="14" />
      <rect class="boxy" x="410" y="106" width="224" height="14" />
      <rect class="box" x="410" y="128" width="168" height="14" />
      <rect class="boxy" x="578" y="128" width="84" height="14" />
      <rect class="boxy" x="130" y="200" width="56" height="14" />
      <rect class="boxg" x="186" y="200" width="28" height="14" />
      <rect class="boxy" x="191.6" y="222" width="112" height="14" />
      <rect class="boxy" x="191.6" y="244" width="168" height="14" />
      <rect class="boxr" x="359.6" y="244" width="28" height="14" />
      <rect class="boxy" x="197.2" y="266" width="224" height="14" />
      <rect class="box" x="191.6" y="288" width="168" height="14" />
      <rect class="boxy" x="359.6" y="288" width="84" height="14" />
      <rect class="boxy" x="130" y="378" width="14" height="12" />
      <rect class="boxg" x="250" y="378" width="14" height="12" />
      <rect class="boxr" x="370" y="378" width="14" height="12" />
      <rect class="box" x="480" y="378" width="14" height="12" />
    </g>
    <text class="lbl" x="10" y="30">Before</text>
    <text class="sm" x="10" y="51">HTML</text>
    <text class="sm" x="10" y="73">main.css</text>
    <text class="sm" x="10" y="95">app.js</text>
    <text class="sm" x="10" y="117">hero.jpg</text>
    <text class="sm" x="10" y="139">font</text>
    <line class="ln dash" x1="415.6" y1="36" x2="415.6" y2="150" />
    <text class="sm rd" x="418.6" y="162">FCP 510</text>
    <line class="ln dash" x1="639.6" y1="36" x2="639.6" y2="150" />
    <text class="sm rd" x="642.6" y="162">LCP 910</text>
    <text class="lbl" x="10" y="190">After</text>
    <text class="sm" x="10" y="211">HTML</text>
    <text class="sm" x="10" y="233">main.css</text>
    <text class="sm" x="10" y="255">app.js</text>
    <text class="sm" x="10" y="277">hero.jpg</text>
    <text class="sm" x="10" y="299">font</text>
    <line class="ln dash" x1="309.2" y1="196" x2="309.2" y2="310" />
    <text class="sm rd" x="312.2" y="322">FCP 320</text>
    <line class="ln dash" x1="426.8" y1="196" x2="426.8" y2="310" />
    <text class="sm rd" x="429.8" y="322">LCP 530</text>
    <text class="sm" x="232" y="51">parser waits for app.js</text>
    <text class="sm" x="421" y="139">connect</text>
    <text class="sm" x="210" y="299">preconnect</text>
    <line class="ln" x1="130" y1="352" x2="690" y2="352" />
    <text class="sm" x="130" y="366" text-anchor="middle">0</text>
    <text class="sm" x="242" y="366" text-anchor="middle">200</text>
    <text class="sm" x="354" y="366" text-anchor="middle">400</text>
    <text class="sm" x="466" y="366" text-anchor="middle">600</text>
    <text class="sm" x="578" y="366" text-anchor="middle">800</text>
    <text class="sm" x="690" y="366" text-anchor="middle">1000</text>
    <text class="sm" x="690" y="346" text-anchor="end">ms</text>
    <text class="sm" x="150" y="388">download</text>
    <text class="sm" x="270" y="388">parse</text>
    <text class="sm" x="390" y="388">run script</text>
    <text class="sm" x="500" y="388">connect</text>
  </svg>
  <figcaption>The same five requests before and after the three edits. Nothing got smaller; the hero and the font simply started earlier, and the parser stopped waiting for the script.</figcaption>
</figure>

<h3>Core Web Vitals</h3>
<p>
  Google's <b>Core Web Vitals</b> are three field metrics, one for each
  question a visitor feels: is the main content there, does the page
  answer me, and does it hold still?
</p>
<table>
  <thead><tr><th>Metric</th><th>Measures</th><th>Good</th><th>Poor</th></tr></thead>
  <tbody>
    <tr><td><b>LCP</b>, Largest Contentful Paint</td><td>When the largest image or text block in the viewport was painted, from the start of the navigation</td><td>&le; 2.5 s</td><td>&gt; 4 s</td></tr>
    <tr><td><b>INP</b>, Interaction to Next Paint</td><td>How long the page takes to paint a response to clicks, taps and key presses, roughly the slowest of the visit</td><td>&le; 200 ms</td><td>&gt; 500 ms</td></tr>
    <tr><td><b>CLS</b>, Cumulative Layout Shift</td><td>How much visible content moves without the user causing it</td><td>&le; 0.1</td><td>&gt; 0.25</td></tr>
  </tbody>
</table>
<p>
  In between is "needs improvement". INP replaced First Input Delay
  (FID) in March 2024: FID timed only the wait before the first
  interaction's handler started, INP covers every interaction until the
  next frame is painted. First contentful paint (FCP) and TTFB appear in
  reports too; they explain LCP but are not Core Web Vitals.
</p>
<p>
  A page is judged at the <b>75th percentile</b> of real loads,
  separately for phones and desktops: it passes when at least three loads
  in four are good. Not the mean, which lets a fast majority hide a slow
  quarter; not the worst case, which one broken network would decide.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const lcp = [900, 1000, 1100, 1200, 1300, 2900, 3100, 3300];
const mean = lcp.reduce((a, b) =&gt; a + b, 0) / lcp.length;
const sorted = [...lcp].sort((a, b) =&gt; a - b);
const p75 = sorted[Math.ceil(0.75 * sorted.length) - 1];
const rate = (ms) =&gt; (ms &lt;= 2500 ? "good" : ms &lt;= 4000 ? "needs improvement" : "poor");
console.log("mean", mean, rate(mean));
console.log("p75", p75, rate(p75));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>mean 1850 good</code>, then <code>p75 1300 good</code></li>
    <li data-choice="b"><code>mean 2337.5 good</code>, then <code>p75 3100 needs improvement</code></li>
    <li data-choice="c"><code>mean 1850 good</code>, then <code>p75 2900 needs improvement</code></li>
    <li data-choice="d"><code>mean 1850 good</code>, then <code>p75 3300 needs improvement</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The eight values add up to 14,800, so the mean is 1850: good.
      The nearest-rank 75th percentile is the value at position
      ceil(0.75 &times; 8) = 6 in sorted order, which is 2900. The mean
      says the page is fine; the percentile says three visitors in eight
      waited almost three seconds or more. Real tools interpolate or use
      histograms, but the lesson holds: the slow quarter decides.
    </p>
  </div>
</div>

<h3>What moves LCP</h3>
<p>
  LCP candidates are images (including a video's poster), elements with a
  CSS background image, and block-level text. The browser reports a new
  candidate whenever a larger one paints and stops at the first click,
  tap, key press or scroll. An image LCP splits into four parts, each
  with its own HTML fix:
</p>
<ol>
  <li><b>TTFB</b>: server work, caching, streaming (below).</li>
  <li><b>Resource load delay</b>, from TTFB to the image request: discovery. Use an <code>img</code> tag, not CSS or script; never <code>loading="lazy"</code>; no blocking scripts above it.</li>
  <li><b>Resource load duration</b>: the download. A file sized for the screen (<a href="/html/html-responsive-images">Responsive images</a>) and <code>fetchpriority="high"</code>.</li>
  <li><b>Element render delay</b>, from arrival to paint: blocking CSS still loading, or a script that hides content until it runs.</li>
</ol>
<p>
  In the dry run the hero's load delay was 400 ms before (first byte at
  100, request at 500) and 20 ms after. Load delay is what HTML controls
  best, and on many slow pages it is the largest part.
</p>

<h3>What moves CLS and INP</h3>
<p>
  <b>CLS</b> adds up <b>layout shifts</b>: visible elements changing
  position between frames, unless the user just caused it (shifts within
  half a second of a click, tap or key press do not count). Each shift
  scores <b>impact fraction &times; distance fraction</b>: the share of
  the viewport the moving elements cover before and after together,
  times the furthest move divided by the viewport's larger side.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function shiftScore(viewport, before, after) {
  const top = Math.max(0, Math.min(before.top, after.top));
  const bottom = Math.min(viewport.height, Math.max(before.top + before.height, after.top + after.height));
  const impact = (Math.max(0, bottom - top) * before.width) / (viewport.width * viewport.height);
  const distance = Math.abs(after.top - before.top) / Math.max(viewport.width, viewport.height);
  return impact * distance;
}
<span class="c">// a full-width card, 200 px tall at top 100, pushed down 150 px by a banner</span>
const viewport = { width: 800, height: 600 };
const card = { top: 100, height: 200, width: 800 };
console.log(shiftScore(viewport, card, { ...card, top: 250 }).toFixed(3));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>0.109</code></li>
    <li data-choice="b"><code>0.083</code></li>
    <li data-choice="c"><code>0.188</code></li>
    <li data-choice="d"><code>0.250</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Before and after, the card covers the strip from 100 to 450:
      350 &times; 800 of a 600 &times; 800 viewport, an impact fraction of
      0.583. It moved 150 px and the larger side is 800, a distance
      fraction of 0.1875. The product is 0.109: one banner already pushes
      the page past the 0.1 "good" line. Choice c is the distance
      fraction alone; b would divide by the height instead of the larger
      side.
    </p>
  </div>
</div>
<p>
  CLS is not a sum over the whole visit. Shifts are grouped into
  <b>session windows</b> (less than a second apart, at most five seconds
  long) and CLS is the largest window, so an hour-long visit is not
  punished for every small shift, but a burst during load counts in full.
  Exercise 2 implements it. The HTML causes are few:
</p>
<ul>
  <li>Images, videos and iframes without <code>width</code> and <code>height</code> (<a href="/html/html-links-images-media">Links, images &amp; media</a> showed how they become an aspect ratio).</li>
  <li>Ads, embeds and banners inserted above content already on screen. Reserve their space with a sized container.</li>
  <li>A web font swapping in with different metrics. CSS can adjust the fallback; HTML's part is loading the font early.</li>
</ul>

<div class="try" data-run="html">
  <pre><code>&lt;h1&gt;Spring menu&lt;/h1&gt;
&lt;p&gt;Fresh poha, upma and dosa every morning.&lt;/p&gt;
&lt;script&gt;
  new PerformanceObserver((list) =&gt; {
    for (const entry of list.getEntries()) {
      console.log("LCP candidate:", entry.element ? entry.element.tagName : "?", Math.round(entry.size), "px²");
    }
  }).observe({ type: "largest-contentful-paint", buffered: true });

  new PerformanceObserver((list) =&gt; {
    for (const entry of list.getEntries()) {
      console.log("layout shift:", entry.value.toFixed(3));
    }
  }).observe({ type: "layout-shift", buffered: true });

  setTimeout(() =&gt; {
    const banner = document.createElement("p");
    banner.textContent = "Today only: free chai";
    banner.style.cssText = "margin:0;padding:24px;background:#fde68a;font-size:20px";
    document.body.prepend(banner);
  }, 800);
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  These entry types exist in Chromium-based browsers; elsewhere the
  observers may print nothing. In Chrome expect the heading as the LCP
  candidate, then a small layout shift (about 0.02 in a typical preview)
  when the banner lands. Now add
  <code>&lt;div id="slot" style="min-height:80px"&gt;&lt;/div&gt;</code>
  at the top, append the banner to it instead of the body, and run again:
  the shift is gone.
</p>
<p>
  <b>INP</b> is mostly about JavaScript: the main thread busy when input
  arrives, slow handlers, or a slow next frame (<a href="/notes/performance">Performance</a>
  covers long tasks). HTML moves it three ways: a <b>large DOM</b> makes
  every style and layout pass slower; each <b>third-party tag</b> adds
  main-thread work; and <b>native elements</b> such as
  <code>details</code>, <code>dialog</code> and popovers replace script.
</p>

<h3>Resource hints in depth</h3>
<p>
  When a resource cannot sit in an ordinary tag, or its origin is known
  before its URL, a <code>&lt;link&gt;</code> in the head can start work
  early. Each hint spends something now to save time later.
</p>
<table>
  <thead><tr><th>Hint</th><th>What starts now</th><th>Use it for</th><th>Cost if wrong</th></tr></thead>
  <tbody>
    <tr><td><code>preconnect</code></td><td>DNS, TCP and TLS to an origin</td><td>A third-party origin serving a critical resource whose URL is found late</td><td>Sockets and CPU; dropped if unused</td></tr>
    <tr><td><code>dns-prefetch</code></td><td>The DNS lookup only</td><td>Origins that may be used later</td><td>Very little</td></tr>
    <tr><td><code>preload</code></td><td>The fetch of one URL, at the priority its <code>as</code> implies</td><td>A critical file the scanner cannot see</td><td>Bandwidth taken from files that mattered more; a double download if attributes mismatch</td></tr>
    <tr><td><code>modulepreload</code></td><td>Fetch, parse and compile of a module</td><td>Modules deep in an <code>import</code> chain</td><td>As preload</td></tr>
    <tr><td><code>prefetch</code></td><td>A low-priority fetch into the HTTP cache</td><td>What a likely next page needs</td><td>Wasted data</td></tr>
  </tbody>
</table>

<h4>preconnect and dns-prefetch</h4>
<pre><code>&lt;link rel="preconnect" href="https://img.cdn.example"&gt;
&lt;link rel="preconnect" href="https://fonts.example" crossorigin&gt;
&lt;link rel="dns-prefetch" href="https://widgets.example"&gt;</code></pre>
<p>
  Browsers keep <b>separate connections</b> for credentialed requests and
  for anonymous CORS-mode requests. Fonts are always fetched in CORS mode,
  so a font origin's preconnect needs <code>crossorigin</code>, or it
  opens a connection the font will not use. Keep preconnects to the few
  origins on the critical path: each costs a handshake, competes with
  needed connections, and is closed if nothing uses it within several
  seconds. <code>dns-prefetch</code> is cheap enough for "maybe later".
</p>

<h4>preload and its attributes</h4>
<pre><code>&lt;link rel="preload" href="/img/hero.avif" as="image" fetchpriority="high"&gt;
&lt;link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin&gt;
&lt;link rel="preload" href="/js/late-widget.js" as="script"&gt;</code></pre>
<p>
  <code>preload</code> fetches and caches; it never applies or runs
  anything. The file is used only when a real tag or CSS rule asks for
  the same URL, and only if the requests match:
</p>
<ul>
  <li><b><code>as</code></b> is required. It sets priority, the <code>Accept</code> header and the CSP directive. Missing or wrong, the copy does not match and the file downloads twice.</li>
  <li><b><code>crossorigin</code></b> must match the real request's mode: for fonts, always present, even on your own origin. Missing it is the classic double download.</li>
  <li><b><code>type</code></b> lets a browser skip a format it cannot use; <code>media</code> limits the preload to matching screens; <code>imagesrcset</code> and <code>imagesizes</code> mirror a responsive image.</li>
</ul>
<p>
  Preloads jump the queue, so five of them make the render-blocking CSS
  share its bandwidth. Chromium warns in the console when a preload goes
  unused for a few seconds after load. Preloading a URL already in a tag
  near the top gains nothing; the scanner finds it anyway. The same hint
  can come as an HTTP header,
  <code>Link: &lt;/fonts/inter.woff2&gt;; rel=preload; as=font; crossorigin</code>,
  added by a server or CDN.
</p>

<h4>modulepreload and prefetch</h4>
<p>
  A module graph is a discovery chain: <code>main.js</code> imports
  <code>cart.js</code>, which imports <code>money.js</code>, three round
  trips in a row. <code>&lt;link rel="modulepreload" href="/js/money.js"&gt;</code>
  fetches deep modules in parallel, parses them and stores them in the
  module map. <code>preload as="script"</code> is the wrong tool: modules
  are fetched in CORS mode and classic preloads are not, so the copy would
  not match. Bundlers emit these tags for split chunks.
</p>
<p>
  <code>&lt;link rel="prefetch" href="/js/checkout.js"&gt;</code> is a bet
  on the <em>next</em> page: a low-priority download kept in the HTTP
  cache. Prefetching the one page most visitors open next wins;
  prefetching ten spends their data. Support is not universal, so treat
  it as a bonus; for whole pages, speculation rules (below) do more.
</p>

<h3>fetchpriority</h3>
<p>
  Browsers rank requests themselves: blocking CSS and scripts high,
  images usually low until layout shows they are in the viewport. That
  guess is made before layout and is often wrong about the one image that
  matters. <code>fetchpriority</code> corrects it:
</p>
<pre><code>&lt;img src="/img/hero.jpg" alt="..." width="1200" height="600" fetchpriority="high"&gt;
&lt;img src="/img/slide-2.jpg" alt="..." width="1200" height="600" fetchpriority="low"&gt;
&lt;script src="/js/chat-widget.js" async fetchpriority="low"&gt;&lt;/script&gt;</code></pre>
<p>
  The values are <code>high</code>, <code>low</code> and
  <code>auto</code> (the default, also used for any unknown value). It is
  a hint, on <code>img</code>, <code>link</code> and <code>script</code>,
  and <code>fetch()</code> has a matching <code>priority</code> option.
  Lowering is as useful as raising: hidden carousel slides and
  below-the-fold widgets should not compete with the hero.
</p>
<div class="warn">
  <span class="ttl">&#9888; One high, not ten</span>
  Priority is relative. Mark every image <code>high</code> and none of
  them is. Raise the element that is your LCP, and check which one that
  is on phones: it is often not the desktop one.
</div>

<h3>Lazy loading and decoding</h3>
<p>
  <code>loading="lazy"</code> on an <code>img</code> or
  <code>iframe</code> holds the request until the element nears the
  viewport, at a distance the browser picks (larger on slow connections).
  The rules that make it a speed-up:
</p>
<ul>
  <li><b>Never lazy-load the LCP image</b>, or anything visible on arrival. A lazy image is requested only after layout places it, so it skips the scanner by design. A template that adds <code>loading="lazy"</code> to every image turns the hero into the slowest request: a very common regression.</li>
  <li><b>Always give width and height</b>: a lazy image arrives mid-scroll, the worst moment for a jump.</li>
  <li><b>Lazy-load embeds below the fold.</b> A map or video player can outweigh the rest of the page; <code>loading="lazy"</code> is the cheapest fix, a facade (<a href="/html/html-embedded-content">Embedded content</a>) the strongest.</li>
  <li><b>No script, no lazy.</b> The standard loads lazy elements normally when scripting is disabled, so scroll-triggered requests cannot track readers.</li>
</ul>
<p>
  <code>decoding="async"</code> lets the browser present other content
  without waiting for this image to decode, <code>sync</code> asks to
  present them together, and <code>auto</code> leaves it to the browser.
  Browsers already decode most images off the main thread, so the effect
  is usually small. In script, <code>await img.decode()</code> waits for
  decoding before inserting an image.
</p>

<h3>Fonts from the HTML</h3>
<p>
  A web font ends the longest chain on most pages: HTML, then the
  stylesheet with <code>@font-face</code>, then style (a font is
  requested only when visible text uses it), often on another origin.
</p>
<pre><code>&lt;!-- Self-hosted: preload the one file the first screen needs --&gt;
&lt;link rel="preload" href="/fonts/inter-latin-600.woff2" as="font" type="font/woff2" crossorigin&gt;

&lt;!-- Hosted elsewhere: at least connect early --&gt;
&lt;link rel="preconnect" href="https://fonts.example" crossorigin&gt;</code></pre>
<p>
  Preload one or two fonts used above the fold; six preloaded weights
  are six high-priority downloads. Self-hosting removes an origin. What
  text does <em>while</em> the font loads is CSS's <code>font-display</code>:
  <code>swap</code> shows a fallback at once (possible shift),
  <code>optional</code> uses the font only if it is there almost at once,
  <code>block</code> hides text briefly. See
  <a href="/css/css-performance">CSS performance</a>.
</p>

<h3>Script strategies</h3>
<p>
  Seen through the critical path, the question for each script is: must
  it run before the first paint?
</p>
<ul>
  <li><b>Almost never.</b> Application code is a module or <code>defer</code>: parallel download, run after parsing, in order.</li>
  <li><b>Independent third parties</b> get <code>async</code>, often with <code>fetchpriority="low"</code>. Each is someone else's code on your main thread, which is where INP is lost.</li>
  <li><b>A tiny inline script</b> fits work that must precede paint, such as applying a saved theme. It costs no request but is resent with every page and cached with nothing, so keep it to a few lines. <b>Inline critical CSS</b> is the same trade: a round trip saved on the first visit, bytes wasted on every repeat.</li>
  <li><b>Module chains</b> need <code>modulepreload</code> or bundling.</li>
</ul>
<p>
  A snippet that creates and appends a script element avoids blocking
  but hides the URL until the snippet runs; a plain
  <code>&lt;script async src&gt;</code> does the same job and is found early.
</p>

<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict what the console shows</p>
  <pre><code>&lt;script&gt;
  const parsed = document.currentScript;
  const made = document.createElement("script");
  console.log(parsed.async, made.async);
  made.async = false;
  console.log(made.async, made.hasAttribute("async"));
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>false false</code>, then <code>false false</code></li>
    <li data-choice="b"><code>true true</code>, then <code>false false</code></li>
    <li data-choice="c"><code>false true</code>, then <code>true false</code></li>
    <li data-choice="d"><code>false true</code>, then <code>false false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A script the parser created has no <code>async</code> attribute, so
      its <code>async</code> property is false. A script made with
      <code>createElement</code> starts with an internal "force async"
      flag, so it reports true without any attribute: injected scripts
      run whenever they arrive, never in a guaranteed order. Setting
      <code>async = false</code> clears the flag, which is how loaders
      make injected scripts run in insertion order; no attribute appears.
    </p>
  </div>
</div>

<h3>HTML size and DOM size</h3>
<p>
  <b>Transfer size.</b> Compress HTML with Brotli or gzip, and watch what
  bloats it: an inline SVG icon repeated in every row (use a sprite),
  base64 <code>data:</code> images (bigger and uncacheable), large JSON
  state for hydration. A rough, widely quoted rule puts the head and the
  start of the body in the first 14 KB or so, about what a fresh TCP
  connection can send before its first acknowledgement. The figure
  varies; the direction does not: the earlier a critical URL appears in
  the file, the earlier it starts.
</p>
<p>
  <b>DOM size.</b> Style and layout work grows with the elements they
  touch, so ten thousand nodes (wrapper <code>div</code>s, hidden copies
  of a menu) make every update slower and INP worse. Lighthouse has long
  flagged pages over about 1,400 elements. Paginate or virtualise long
  lists, drop wrappers and duplicates, and let CSS skip off-screen work
  with <code>content-visibility</code>.
</p>

<h3>Streaming HTML and Early Hints</h3>
<p>
  Because parsing is incremental, a server that sends the head
  <em>before</em> the body is ready lets the browser fetch CSS, fonts and
  the hero while the server is still querying its database. This is
  <b>streaming</b> or early flush: chunked encoding in HTTP/1.1, frames in
  HTTP/2 and HTTP/3, a streaming mode in most server-rendering
  frameworks. The catch: once bytes are sent, so are the status and
  headers, and a later error cannot become a 500 or a redirect. Some
  proxies and compression set-ups buffer the whole response, so check in
  the waterfall that the head really arrives early.
</p>
<p>
  <b>103 Early Hints</b> starts even earlier: an informational response
  with <code>Link</code> headers, sent before the real one.
</p>
<pre><code>HTTP/1.1 103 Early Hints
Link: &lt;/css/main.css&gt;; rel=preload; as=style
Link: &lt;https://fonts.example&gt;; rel=preconnect; crossorigin

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8</code></pre>
<p>
  The browser starts those fetches during the server's think time. It
  applies to navigations, and support differs: Chromium-based browsers act
  on preconnect and preload there, others on less. Keep the same hints in
  the HTML. Many CDNs send 103s for you.
</p>

<h3>Speculation rules</h3>
<p>
  The fastest navigation is one that already happened. With the
  <b>Speculation Rules API</b> a page declares which next pages the
  browser may prefetch, or prerender in full in a hidden tab:
</p>
<pre><code>&lt;script type="speculationrules"&gt;
{
  "prerender": [
    { "source": "document", "where": { "href_matches": "/products/*" }, "eagerness": "moderate" }
  ],
  "prefetch": [
    { "source": "list", "urls": ["/checkout"], "eagerness": "eager" }
  ]
}
&lt;/script&gt;</code></pre>
<p>
  <code>"list"</code> names URLs; <code>"document"</code> matches links
  on the page. <code>eagerness</code> runs from <code>immediate</code> and
  <code>eager</code> (soon after the rules are seen) through
  <code>moderate</code> (the pointer rests on a link) to
  <code>conservative</code> (the press starts). A prerendered page appears
  almost at once, and its LCP counts from that moment. It ships in
  Chromium-based browsers; others ignore the unknown script type, so it
  is a safe enhancement (test with
  <code>HTMLScriptElement.supports("speculationrules")</code>). It replaces
  <code>&lt;link rel="prerender"&gt;</code>. The costs:
</p>
<ul>
  <li><b>Prerendering runs scripts.</b> Analytics count views that never happen unless they check <code>document.prerendering</code> and wait for <code>prerenderingchange</code>.</li>
  <li><b>Every speculation is a real request.</b> Prefer <code>moderate</code> or <code>conservative</code> for broad rules; never match URLs with side effects, such as <code>/logout</code>.</li>
  <li><b>It is a permission, not a guarantee.</b> The browser limits speculations and skips them under data saver or low memory.</li>
</ul>

<h3>Measuring: lab and field</h3>
<p>
  <b>Lab data</b> is one load on a simulated device and network.
  <b>Lighthouse</b> (in DevTools, the command line or CI) produces it:
  LCP, CLS, FCP and findings such as render-blocking requests, a lazy LCP
  image or a large DOM. A page load has no interactions, so it cannot
  measure INP and reports Total Blocking Time, the main-thread time lost
  to long tasks, instead. Lab data is reproducible: use it for before and
  after.
</p>
<p>
  <b>Field data</b> is what real visitors got. The <b>Chrome UX
  Report</b> (CrUX) collects it from opted-in Chrome users over a rolling
  28 days, at the 75th percentile. <b>PageSpeed Insights</b> shows the
  CrUX assessment on top (given enough traffic) and a Lighthouse run
  below. When they disagree, the field wins: a score of 98 beside a
  failed assessment means real phones and networks are slower than the
  simulation, or the slow part comes after load.
</p>
<p>
  The DevTools <b>Performance panel</b> finds the cause: record a
  throttled load and see the waterfall with each request's priority, the
  main thread, the FCP and LCP markers, and which elements shifted; recent
  versions also show your own LCP, CLS and INP live. For your own field
  data, the <b>web-vitals</b> library measures the three as CrUX does:
</p>
<pre><code>import { onLCP, onINP, onCLS } from "web-vitals";

function send(metric) {
  <span class="c">// metric.name is "LCP", "INP" or "CLS"; rating is "good", "needs-improvement" or "poor"</span>
  const body = JSON.stringify({ name: metric.name, value: metric.value, rating: metric.rating, id: metric.id, page: location.pathname });
  navigator.sendBeacon("/analytics/vitals", body);
}

onLCP(send);
onINP(send);
onCLS(send);</code></pre>
<p>
  Values are often final only when the page is hidden, hence
  <code>sendBeacon</code>, which survives the page closing. Its
  attribution build names the LCP element and its four parts.
  <a href="/notes/browser-observability">Browser observability</a> covers
  collecting and reporting.
</p>

<h3>Mistakes collected</h3>
<ul>
  <li><code>loading="lazy"</code> on the hero; the LCP image as a CSS background or injected by script.</li>
  <li>A blocking head script; stylesheet chains through <code>@import</code>.</li>
  <li>A font preload without <code>crossorigin</code>; many preloads, or preloads of URLs already in the HTML.</li>
  <li><code>fetchpriority="high"</code> on everything; preconnects to a dozen origins.</li>
  <li>Media, iframes and ad slots without reserved space.</li>
  <li>Prerendering pages with side effects, or counting prerenders as views.</li>
  <li>Trusting a Lighthouse score over field data.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. Our LCP is 4.2 s at the 75th percentile on phones. How do you find and fix it?</h4>
<p>
  <b>Model answer.</b> "First I find the LCP element on phones, from
  field attribution or a throttled Performance recording. Then I split
  the time into TTFB, load delay, load duration and render delay. Long
  load delay means late discovery: a CSS background, an injected or lazy
  image, a blocking script above it. I move it into an <code>img</code>,
  make it eager with <code>fetchpriority="high"</code>, and preload only
  if it cannot be in the markup. Long duration means the file is too big
  for the screen. Long render delay points at blocking CSS or script.
  Slow TTFB is the server, which streaming or Early Hints can partly hide."
</p>
<p>
  <b>Follow-up: Lighthouse shows 1.9 s. Who is right?</b> "The field
  data, for what users feel. Lighthouse is one simulated cold load; the
  4.2 s is 28 days of real phones and networks. They differ when devices
  are slower than the simulation, when real visitors get a different LCP
  element, such as a cookie banner, or when some regions are far from
  the server. I test fixes in the lab and confirm them in the field."
</p>

<h4>2. What is the difference between preload, prefetch and preconnect?</h4>
<p>
  <b>Model answer.</b> "<code>preconnect</code> opens a connection to an
  origin without fetching anything, for a critical third-party origin
  whose URLs are found late. <code>preload</code> fetches one file now,
  for this page, at the priority its <code>as</code> sets, for critical
  files the scanner cannot see, like a font in CSS. <code>prefetch</code>
  fetches at low priority for a likely next navigation. All three spend
  resources on a guess, so I use them for the few things measurement
  shows are late."
</p>
<p>
  <b>Follow-up: our font preload downloads twice. Why?</b> "It probably
  lacks <code>crossorigin</code>. Fonts are fetched in CORS mode, so the
  CSS request looks for a response made in that mode; a preload without
  the attribute was made in no-CORS mode and does not match. A wrong or
  missing <code>as</code> does the same. Chromium warns in the console
  when a preload goes unused."
</p>

<h4>3. Should we add loading="lazy" to every image?</h4>
<p>
  <b>Model answer.</b> "To every image not visible when the page opens.
  Lazy loading waits until layout shows the image near the viewport. Below
  the fold that saves data and lets important requests go first. For the
  hero it is a delay by design: the scanner skips it, it is requested
  after layout, and it is usually the LCP element."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  "Yes, lazy loading always helps" is wrong, and so is "the hero is
  near the top, so it loads soon anyway". It still waits for CSS and
  layout, later than an eager image would start, so LCP gets worse.
  Platforms that shipped lazy-by-default had to exclude the first images
  afterwards.
</div>
<p>
  <b>Follow-up: which images count as above the fold when screens
  differ?</b> "I make the first one or two content images eager in the
  template, since they are near the top on every screen, give the hero
  <code>fetchpriority="high"</code>, and lazy-load the rest. Then I check
  the field LCP element per device type and adjust the template if
  phones show a different one."
</p>

<h4>4. What replaced First Input Delay, and how can HTML affect it?</h4>
<p>
  <b>Model answer.</b> "Interaction to Next Paint, since March 2024. FID
  timed only the delay before the first handler started; INP looks at
  every click, tap and key press and measures until the next paint, so it
  includes handlers and rendering. Good is 200 ms or less at the 75th
  percentile. It is mostly about the main thread, but a huge DOM makes
  every update's style and layout slower, every third-party tag adds
  work, and native elements like <code>dialog</code> avoid script."
</p>
<p>
  <b>Follow-up: why can Lighthouse not report INP?</b> "A lab page load
  has no interactions. Lighthouse reports Total Blocking Time instead,
  which tracks input delay during load but misses slow handlers and later
  interactions. INP needs field data, from CrUX or web-vitals, or a
  recorded interaction in the Performance panel."
</p>

<p><b>How to recognise a performance question in the wild:</b></p>
<ul>
  <li>"White for a second, then everything at once": render-blocking CSS or a blocking head script.</li>
  <li>"The hero pops in last": late discovery, lazy loading or low priority.</li>
  <li>"The button moved as I tapped": CLS from unsized media, ads or a late banner.</li>
  <li>"Lighthouse is green but Search Console says poor": lab versus field.</li>
  <li>A waterfall with a file requested twice, or a request starting long after the HTML arrived.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The browser can only
  fetch what it has found, in the order it thinks matters. So I put
  critical URLs in the HTML where the preload scanner sees them, keep
  scripts out of the parser's way, give the LCP image high priority and
  never lazy-load it, reserve space for everything, and hint only what
  measurement shows is late. Then I check field data at the 75th
  percentile, because that is what users feel."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain render-blocking versus parser-blocking, with one example of each.</li>
    <li>Name three kinds of URL the preload scanner cannot see, and the HTML fix for each.</li>
    <li>Redo the dry run's "after" column with the font self-hosted and preloaded.</li>
    <li>Give the good and poor thresholds of LCP, INP and CLS, and say why the 75th percentile is used.</li>
    <li>Compute a layout shift score from its two fractions.</li>
    <li>Write a font preload that will not download twice, and justify each attribute.</li>
    <li>Say when preconnect, preload, modulepreload and prefetch fit, and what each costs when wrong.</li>
    <li>Say which images get <code>loading="lazy"</code>, which get <code>fetchpriority="high"</code>, and why never both.</li>
    <li>Say what streaming and 103 Early Hints each gain, and what streaming gives up.</li>
    <li>Name two risks of prerendering and how to handle them.</li>
    <li>Explain a high Lighthouse score beside a failed Core Web Vitals assessment.</li>
  </ul>
</div>`,
};
