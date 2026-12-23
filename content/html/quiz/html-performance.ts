import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlperf-scanner-background",
      chapter: "html-performance",
      level: "advanced",
      skill: "concept",
      section: "what-blocks-what",
      kind: "single",
      prompt:
        '<p>A landing page shows its hero as <code>&lt;div class="hero"&gt;</code>, with <code>.hero { background-image: url(/img/hero.jpg) }</code> in <code>main.css</code>. The waterfall shows <code>hero.jpg</code> requested about 400 ms after the HTML arrived, after <code>main.css</code> had finished. Why did the preload scanner not start it earlier?</p>',
      choices: [
        {
          id: "a",
          text: "The scanner fetches images only after the first paint, so that they never delay any stylesheet.",
          why: "The scanner starts image requests from img tags as soon as it reads them, often long before the first paint. Its limit is what it can see, not when it may act.",
        },
        {
          id: "b",
          text: "The scanner found the URL but waited for main.css to confirm that the .hero rule really matched.",
          why: "The scanner never reads CSS at all, so it never learns the URL. The request starts when style matching, after the stylesheet has arrived, finds an element using the rule.",
        },
        {
          id: "c",
          text: "The scanner reads only URLs in markup; this one is inside CSS and needs a styled element first.",
          why: "Right. A background image is discovered only after main.css arrives and an element that uses it has been styled. Moving the hero into an img tag lets the scanner find it while the HTML is still parsing.",
        },
        {
          id: "d",
          text: "Background images get the lowest possible priority, which the browser schedules after the load event.",
          why: "Priority decides the order among requests already known; it cannot explain a request that starts late. The URL simply was not known until style ran.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlperf-font-double",
      chapter: "html-performance",
      level: "advanced",
      skill: "diagnose",
      section: "resource-hints-in-depth",
      kind: "single",
      prompt:
        '<p>The head contains <code>&lt;link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2"&gt;</code>, and the font is on the page\'s own origin. The waterfall shows <code>inter.woff2</code> downloaded twice, and the console warns that a preloaded resource was not used. What is wrong?</p>',
      choices: [
        {
          id: "a",
          text: "crossorigin is missing; fonts are fetched in CORS mode, so a no-CORS preload copy never matches.",
          why: "Right. Fonts always use CORS mode, even from your own origin. Without crossorigin the preload is made in no-CORS mode, the CSS request cannot reuse it, and the file is fetched again.",
        },
        {
          id: "b",
          text: "font/woff2 is not a type browsers recognise, so they fetch the file a second time to sniff it.",
          why: "font/woff2 is the correct type, and it lets a browser skip formats it cannot use. Browsers do not refetch a file to sniff its type.",
        },
        {
          id: "c",
          text: "A same-origin font must not be preloaded, because the scanner already fetched it out of the CSS.",
          why: "The scanner cannot see URLs inside CSS, which is exactly why fonts are preloaded. Same-origin fonts are a normal use of preload.",
        },
        {
          id: "d",
          text: 'as="font" works only with absolute URLs, so the relative href is fetched again by the stylesheet.',
          why: "Relative URLs are fine in a preload; they are resolved like any other href. The mismatch is in the request mode, not the URL.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlperf-lazy-hero",
      chapter: "html-performance",
      level: "advanced",
      skill: "tradeoff",
      section: "lazy-loading-and-decoding",
      kind: "single",
      prompt:
        '<p>A template change added <code>loading="lazy"</code> to every image to save data. Bytes per product page fell by 30%, but field LCP at the 75th percentile rose by 600 ms. The LCP element is the first product photo. What is the best change?</p>',
      choices: [
        {
          id: "a",
          text: 'Remove loading="lazy" from every image again, since lazy loading turned out to hurt LCP.',
          why: "That fixes LCP but throws away the 30% saving from images that really are below the fold. Only the visible images were hurt.",
        },
        {
          id: "b",
          text: 'Keep lazy below the fold; make the first photo eager and give it fetchpriority="high".',
          why: "Right. Lazy images skip the preload scanner and wait for layout, which is wrong only for what is visible on arrival. Eager plus high priority makes the LCP image an early request again while the saving stays.",
        },
        {
          id: "c",
          text: "Keep lazy everywhere, and add a preload link for every image so that they are all found early.",
          why: "Preloading every image undoes the saving and makes them all compete with the CSS. Preload is for one or two critical files the scanner cannot see.",
        },
        {
          id: "d",
          text: 'Keep lazy everywhere, and add decoding="async" to the first photo so that it can paint sooner.',
          why: "Decoding was not the delay; the request started late because the image was lazy. decoding changes how the bytes become pixels, not when they are fetched.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlperf-shift-estimate",
      chapter: "html-performance",
      level: "advanced",
      skill: "estimate",
      section: "what-moves-cls-and-inp",
      kind: "single",
      prompt:
        "<p>On a phone with a 400 &times; 800 px viewport, a full-width card 300 px tall sits with its top at 200 px. A late banner pushes it down by 100 px. Nothing else moves. What is the layout shift score?</p>",
      choices: [
        {
          id: "a",
          text: "0.125, the 100 px move divided by the 400 px viewport width.",
          why: "The distance fraction divides by the viewport's larger side, 800, not the width, and it is then multiplied by the impact fraction.",
        },
        {
          id: "b",
          text: "0.047, the card's 300 px share of the height times 100 / 800.",
          why: "The impact fraction covers the area before and after the move together: from 200 to 600, so 400 px of 800, not just the card's own 300.",
        },
        {
          id: "c",
          text: "0.5, the share of the viewport covered before and after the move.",
          why: "That is only the impact fraction. The score multiplies it by how far the card moved relative to the viewport's larger side.",
        },
        {
          id: "d",
          text: "0.0625, a 0.5 impact fraction times a 0.125 distance fraction.",
          why: "Right. Before and after, the card spans 200 to 600, half the viewport. It moved 100 px of the larger side's 800, which gives 0.125, and 0.5 times 0.125 is 0.0625.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlperf-lcp-parts",
      chapter: "html-performance",
      level: "advanced",
      skill: "sequence",
      section: "what-moves-lcp",
      kind: "order",
      prompt:
        "<p>An image is the LCP element. Put the four parts of its LCP time in the order they happen, from the start of the navigation to the paint.</p>",
      items: [
        { id: "ttfb", text: "Time to first byte: the server's first bytes of HTML arrive" },
        { id: "delay", text: "Resource load delay: until the browser starts the image request" },
        { id: "duration", text: "Resource load duration: the image downloads" },
        { id: "render", text: "Element render delay: until the downloaded image is painted" },
      ],
      why: "Nothing can be discovered before HTML arrives, so TTFB comes first. The gap until the request starts is discovery, fixed by markup and priority. Then the download, fixed by smaller files. Last, the wait for blocking CSS or scripts before the image can be painted.",
    },
    {
      id: "htmlperf-lab-field",
      chapter: "html-performance",
      level: "advanced",
      skill: "concept",
      section: "measuring-lab-and-field",
      kind: "single",
      prompt:
        "<p>PageSpeed Insights shows a Lighthouse performance score of 97 with a lab LCP of 1.6 s. Above it, the Core Web Vitals assessment says <b>Failed</b>, with LCP 3.4 s. What explains the two numbers?</p>",
      choices: [
        {
          id: "a",
          text: "Lighthouse ran on a warm cache from a previous run, while the assessment always uses a cold one.",
          why: "Lighthouse clears the cache for its run. The difference is not about caching but about whose loads are being measured.",
        },
        {
          id: "b",
          text: "The assessment is the slowest single page load recorded in the last 28 days of real traffic.",
          why: "The assessment uses the 75th percentile, not the worst case, precisely so one visitor on a broken network cannot fail everybody.",
        },
        {
          id: "c",
          text: "The assessment is real Chrome users over 28 days at the 75th percentile; Lighthouse is one simulated load.",
          why: "Right. Field data covers real phones, networks and locations; the lab run is one controlled load. When they disagree, the field data is what visitors felt.",
        },
        {
          id: "d",
          text: "The assessment adds time to first byte to LCP, which Lighthouse leaves out of its own LCP figure.",
          why: "LCP is measured from the start of the navigation in both, so TTFB is inside both numbers. The gap comes from real devices and networks.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlperf-prerender-analytics",
      chapter: "html-performance",
      level: "advanced",
      skill: "diagnose",
      section: "speculation-rules",
      kind: "single",
      prompt:
        '<p>A shop added speculation rules that prerender every <code>/products/*</code> link on category pages with <code>"eagerness": "eager"</code>. Product page views in analytics rose by 40%, but clicks from category pages and sales did not change, and server load went up. What happened, and what is the fix?</p>',
      choices: [
        {
          id: "a",
          text: "Search crawlers follow speculation rules, so their visits count as views; block them in robots.txt.",
          why: "Speculation rules act in visitors' browsers, not crawlers. The extra views come from prerenders that ran the analytics script.",
        },
        {
          id: "b",
          text: "Prerenders run page scripts; record views after prerenderingchange, and use moderate eagerness.",
          why: "Right. A prerendered page executes its scripts, so a view is counted even if it is never shown. Waiting for activation fixes the count, and a less eager rule stops speculating on links nobody points at.",
        },
        {
          id: "c",
          text: "The load event fires twice, once for the prerender and once on activation, so de-duplicate by time.",
          why: "A prerendered page loads once. The problem is that it loads, and runs analytics, for visits that never happen.",
        },
        {
          id: "d",
          text: "Prerender requests are sent without cookies, so every one is a new visitor; add credentials to the rule.",
          why: "Same-origin prerenders carry the user's cookies. The inflation comes from counting pages that were never activated, not from lost identity.",
        },
      ],
      answer: "b",
    },
  ],
};
