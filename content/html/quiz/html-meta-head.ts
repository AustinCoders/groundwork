import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlhead-viewport-media",
      chapter: "html-meta-head",
      level: "beginner",
      skill: "diagnose",
      section: "the-viewport-meta-tag",
      kind: "single",
      prompt:
        "<p>A responsive page switches to one column with <code>@media (max-width: 600px)</code>. In a desktop browser window narrowed to 400 pixels it works. On a real phone the page shows the full desktop layout, shrunk so small the text is hard to read. What is the most likely cause?</p>",
      choices: [
        {
          id: "a",
          text: "The head has no viewport meta tag, so the phone lays the page out about 980 CSS pixels wide.",
          why: "Right. Without width=device-width the layout viewport stays desktop-sized, the 600px query never matches, and the result is scaled down to fit the screen.",
        },
        {
          id: "b",
          text: "Phones report their physical pixel width, over a thousand on dense screens, to every media query.",
          why: "Media queries are measured in CSS pixels, not device pixels. A phone with three device pixels per CSS pixel still reports about 390 once the viewport tag is set.",
        },
        {
          id: "c",
          text: "Mobile browsers skip media queries in external stylesheets until the user zooms, to save battery.",
          why: "No browser delays media queries like this. The query is evaluated normally; it simply does not match a 980-pixel layout viewport.",
        },
        {
          id: "d",
          text: "The stylesheet arrives late on mobile networks, so the browser paints its own desktop fallback first.",
          why: "Browsers have no desktop fallback layout, and a stylesheet in the head blocks painting until it arrives. A slow network delays the page; it does not change its layout.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlhead-input-zoom",
      chapter: "html-meta-head",
      level: "beginner",
      skill: "tradeoff",
      section: "the-viewport-meta-tag",
      kind: "single",
      prompt:
        "<p>On iPhone, tapping the email field of a sign-up form zooms the page in, and the designer wants it to stop. The inputs use a 14px font. Which change fixes it without harming anyone?</p>",
      choices: [
        {
          id: "a",
          text: "Add maximum-scale=1 to the viewport tag, which stops the zoom on focus but still allows pinch zoom.",
          why: "maximum-scale=1 caps all zooming at 100%, pinch zoom included, which locks out readers who need larger text. Audit tools flag it.",
        },
        {
          id: "b",
          text: "Give the inputs a font size of at least 16px, so Safari has no reason to zoom into them.",
          why: "Right. Safari zooms into focused fields whose text is smaller than 16px. Fix the cause and pinch zoom stays available for everyone who relies on it.",
        },
        {
          id: "c",
          text: "Add user-scalable=no, since the resize-text rule in WCAG does not apply to form fields.",
          why: "WCAG 1.4.4 covers all text on the page, and user-scalable=no blocks zoom everywhere. Some browsers ignore it for exactly this reason.",
        },
        {
          id: "d",
          text: "Remove the viewport tag on the form page, so the wider layout makes the inputs look bigger.",
          why: "Without the tag the page is laid out 980 pixels wide and shrunk, so the inputs look smaller and the zoom gets worse, along with every mobile style.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlhead-script-choice",
      chapter: "html-meta-head",
      level: "beginner",
      skill: "tradeoff",
      section: "scripts-blocking-defer-async-and-modules",
      kind: "single",
      prompt:
        "<p>A page loads three external scripts from its head: <code>chart-lib.js</code>, a library; <code>dashboard.js</code>, which calls the library and reads elements in the body; and <code>analytics.js</code>, which nothing else uses. None of them must run before the first paint. Which attributes fit best?</p>",
      choices: [
        {
          id: "a",
          text: "async on all three, so every file downloads in parallel and each one runs the moment it arrives.",
          why: "async gives no order, so dashboard.js can run before chart-lib.js, or before the body has been parsed, and fail at random on slow connections.",
        },
        {
          id: "b",
          text: "No attributes on the library, async on dashboard.js after it, and defer on analytics.js.",
          why: "The library would block parsing for nothing, and async on dashboard.js gives no promise that the body exists yet. Analytics needs no ordering at all.",
        },
        {
          id: "c",
          text: "defer on the library and on dashboard.js, in that order, and async on analytics.js.",
          why: "Right. Deferred scripts run after parsing, in document order, so the library is ready and the DOM exists. Analytics is independent, so async suits it.",
        },
        {
          id: "d",
          text: "defer on all three, with analytics.js copied inline so that it saves a request.",
          why: "defer is ignored on an inline classic script, so the inline analytics code would block parsing in the head, the opposite of the goal.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlhead-noindex-blocked",
      chapter: "html-meta-head",
      level: "beginner",
      skill: "diagnose",
      section: "description-and-robots",
      kind: "single",
      prompt:
        "<p>Staging pages started appearing in search results. The team added <code>Disallow: /</code> to the staging site's <code>robots.txt</code> and a <code>noindex</code> robots meta tag to every page. Weeks later the URLs are still listed, with no snippet text. Why?</p>",
      choices: [
        {
          id: "a",
          text: "noindex is only honoured once the page is listed in a submitted sitemap, and staging has none.",
          why: "No sitemap is needed. A crawler honours noindex on any page it fetches; the problem is that it is not allowed to fetch these pages.",
        },
        {
          id: "b",
          text: "Google only obeys a tag named googlebot; the generic robots name is for smaller search engines.",
          why: "The robots name applies to all crawlers, Google included. A googlebot tag only narrows a rule to one crawler.",
        },
        {
          id: "c",
          text: "The pages copy production's canonical links, and a canonical link cancels any noindex.",
          why: "Mixing the two sends a confusing signal, but it does not explain URLs listed with no snippet. The crawler has not read these pages at all.",
        },
        {
          id: "d",
          text: "robots.txt stops the crawler fetching the pages, so it never reads the noindex inside them.",
          why: "Right. robots.txt controls crawling and the meta tag controls indexing. The URLs stay listed from links elsewhere until crawling is allowed and the noindex is seen.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlhead-preview-spa",
      chapter: "html-meta-head",
      level: "beginner",
      skill: "diagnose",
      section: "share-previews-open-graph-and-twitter-cards",
      kind: "single",
      prompt:
        "<p>A client-rendered React blog sets each article's <code>og:title</code> and <code>og:image</code> with JavaScript after the page loads. DevTools shows the right tags in the head. Yet every article pasted into a chat app gets the home page's title and image. What is going on?</p>",
      choices: [
        {
          id: "a",
          text: "The app writes og tags with property, but chat crawlers read only meta tags that use name.",
          why: "property is the documented attribute for Open Graph, and crawlers read it. The tags the crawler saw were the home page's, so the attribute is not the problem.",
        },
        {
          id: "b",
          text: "The crawler reads the HTML the server sent and does not run the app, so it sees the shell's tags.",
          why: "Right. Most preview crawlers do not execute JavaScript. The per-article tags must be in the server's HTML, through server rendering or static generation.",
        },
        {
          id: "c",
          text: "Chat apps ignore og tags unless twitter:card is also present, so they fall back to site defaults.",
          why: "twitter:card picks a layout on X. Other platforms read og tags without it, and the card shown here clearly came from og tags, just the wrong ones.",
        },
        {
          id: "d",
          text: "The og tags are added after the title element, and crawlers stop reading the head at the title.",
          why: "Crawlers read the whole head, and order does not matter for og tags. The tags simply were not in the HTML the crawler received.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlhead-canonical-variants",
      chapter: "html-meta-head",
      level: "beginner",
      skill: "concept",
      section: "link-canonical-alternates-and-hints",
      kind: "single",
      prompt:
        "<p>A product page is reachable at <code>https://shop.example/kettles/steel</code>, and also with <code>?utm_source=newsletter</code> and <code>?sort=price</code> added. Every variant shows the same content. What canonical markup should the page have?</p>",
      choices: [
        {
          id: "a",
          text: "A canonical on the variants with query strings only; the clean page must not have one.",
          why: "A self-referencing canonical on the preferred page is recommended. It costs nothing and protects against variants you have not thought of.",
        },
        {
          id: "b",
          text: "On each variant, a canonical pointing at that variant itself, so each URL keeps its own place.",
          why: "That tells search engines the duplicates are separate pages, which is the split you wanted to avoid. All variants should name the one preferred URL.",
        },
        {
          id: "c",
          text: "On every variant, clean URL included, one absolute canonical to the clean URL.",
          why: "Right. Every copy names the same preferred address, the preferred page names itself, and an absolute URL cannot be misread when the page is copied or served elsewhere.",
        },
        {
          id: "d",
          text: "A relative canonical to /kettles/steel on every variant, so it survives a change of domain.",
          why: "Relative canonicals are easy to break, for example when the site is served on a second host. An absolute URL is the documented recommendation.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlhead-run-order",
      chapter: "html-meta-head",
      level: "beginner",
      skill: "sequence",
      section: "scripts-blocking-defer-async-and-modules",
      kind: "order",
      prompt:
        '<p>The head holds <code>&lt;script src="lib.js" defer&gt;</code> (takes 300 ms to download), <code>&lt;script type="module" src="app.js"&gt;</code> (50 ms) and <code>&lt;script src="ads.js" async&gt;</code> (20 ms). The body takes 500 ms to parse and ends with an inline <code>&lt;script&gt;</code> called footer. Put these in the order they happen.</p>',
      items: [
        { id: "ads", text: "ads.js runs" },
        { id: "footer", text: "The inline footer script runs" },
        { id: "lib", text: "lib.js runs" },
        { id: "app", text: "app.js runs" },
        { id: "dcl", text: "DOMContentLoaded fires" },
      ],
      why: "ads.js is async and arrives after 20 ms, while the body is still being parsed, so it runs first. The inline footer script runs when the parser reaches it at the end of the body. Then the deferred list runs in document order, lib.js before app.js even though app.js arrived first, and DOMContentLoaded fires after both.",
    },
  ],
};
