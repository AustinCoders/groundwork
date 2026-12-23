import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlseo-pipeline-order",
      chapter: "html-seo-sharing-scale",
      level: "advanced",
      skill: "sequence",
      section: "how-a-search-engine-sees-a-site",
      kind: "order",
      prompt:
        "<p>A new product page on a client-rendered shop is linked from a category page. Put the steps Google goes through, from first hearing of the URL to showing it in results, in order.</p>",
      items: [
        { id: "a", text: "Finds the URL in a link on a page it already fetched" },
        { id: "b", text: "Checks robots.txt and fetches the HTML and status code" },
        { id: "c", text: "Waits in the render queue, then runs the page's JavaScript" },
        { id: "d", text: "Clusters the page with duplicates and picks one canonical" },
        { id: "e", text: "Ranks the indexed canonical and builds the result for a query" },
      ],
      why: "Discovery comes first, then the robots.txt check and the fetch. Only a fetched 200 page without noindex is queued and rendered. Clustering and canonical selection happen at indexing time, on the rendered content, and ranking happens only when someone searches.",
    },
    {
      id: "htmlseo-blocked-noindex",
      chapter: "html-seo-sharing-scale",
      level: "advanced",
      skill: "diagnose",
      section: "robots-txt-noindex-or-canonical",
      kind: "single",
      prompt:
        '<p>Thousands of old filter URLs such as <code>/kettles?size=large</code> were indexed. On the same day the team added <code>&lt;meta name="robots" content="noindex"&gt;</code> to those pages and <code>Disallow: /*?size=</code> to robots.txt. Months later Search Console still lists many as <i>Indexed, though blocked by robots.txt</i>. Why?</p>',
      choices: [
        {
          id: "a",
          text: "The crawler may no longer fetch the pages, so it never reads their new noindex and keeps the old entries.",
          why: "Right. robots.txt acts at the crawl stage, before the HTML is read. Remove the Disallow until the noindex has been seen and the URLs drop out, then add it back if crawling them is still a waste.",
        },
        {
          id: "b",
          text: "A noindex in a meta tag only applies to Bing; Google needs it sent as an X-Robots-Tag header instead.",
          why: "Google reads the robots meta tag as well as the header. The header exists for files with no head, such as PDFs, not because the meta tag is ignored.",
        },
        {
          id: "c",
          text: "robots.txt rules take about six months to apply, so the pages will drop out once that delay has passed.",
          why: "Google caches robots.txt for about a day, not months. The rule is already in force, and that is exactly what hides the noindex.",
        },
        {
          id: "d",
          text: "The wildcard rule /*?size= is invalid syntax, so it is ignored and the pages are being indexed normally.",
          why: "The rule is valid and is working: the status itself says the URLs are blocked. The problem is that blocking stops the crawler from reading the tag.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlseo-shell-noindex",
      chapter: "html-seo-sharing-scale",
      level: "advanced",
      skill: "diagnose",
      section: "javascript-pages-and-the-rendering-queue",
      kind: "single",
      prompt:
        '<p>A client-rendered shop serves every URL with <code>&lt;meta name="robots" content="noindex"&gt;</code> in the shell. Once the product data loads, a script removes the tag on real products, leaving it on missing ones. In a browser it works, but no product page is ever indexed. What happened?</p>',
      choices: [
        {
          id: "a",
          text: "Google indexes the first HTML it fetched and never renders JavaScript, so any client-side change to the head is lost.",
          why: "Google does render JavaScript pages, through the render queue. The problem is narrower: a noindex seen in the served HTML can stop the page from being queued at all.",
        },
        {
          id: "b",
          text: "Google may skip rendering when the served HTML says noindex, so the script that would remove it never runs.",
          why: "Right. The decision to render is made on the fetched HTML. Ship the page without noindex and add it on the client only for missing products, or better, return a real 404 from the server.",
        },
        {
          id: "c",
          text: "Removing a meta element from the DOM has no effect, because robots directives are read only once, at parse time.",
          why: "A rendered DOM without the tag would be indexed normally. The trouble is that rendering never happens, not that removal is ignored.",
        },
        {
          id: "d",
          text: "The script removed the tag too late: Google waits only a fixed 500 ms for scripts before taking its snapshot.",
          why: "Google publishes no such fixed timeout, and timing is not the cause here: with noindex in the served HTML the page may never reach the renderer.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlseo-agent-group",
      chapter: "html-seo-sharing-scale",
      level: "advanced",
      skill: "diagnose",
      section: "robots-txt-noindex-or-canonical",
      kind: "single",
      prompt:
        "<p>robots.txt contains a <code>User-agent: *</code> group with <code>Disallow: /search</code>, followed by a <code>User-agent: Googlebot</code> group with only <code>Disallow: /tmp/</code>. Logs show Googlebot fetching thousands of <code>/search?q=...</code> URLs. Why?</p>",
      choices: [
        {
          id: "a",
          text: "Disallow: /search matches only the exact path /search, so URLs with a query string are not covered.",
          why: "Rules match from the start of the path, so /search covers /search?q=kettle. In the * group it would have worked for any crawler that obeys that group.",
        },
        {
          id: "b",
          text: "The later group overrides the earlier one for every crawler, so the /search rule was cancelled site-wide.",
          why: "Groups do not override each other by position. Each crawler obeys its own group, and crawlers with no named group still obey the * group, /search rule included.",
        },
        {
          id: "c",
          text: "Googlebot obeys only the group naming it, so the rules in the * group do not apply to it at all.",
          why: "Right. A crawler uses the most specific group that matches it and ignores *. Repeat Disallow: /search in the Googlebot group, or drop that group if it is not needed.",
        },
        {
          id: "d",
          text: "Googlebot ignores robots.txt for URLs it found in sitemaps, and the search pages were listed in one.",
          why: "A sitemap does not override robots.txt; a disallowed URL in a sitemap is reported as blocked. The cause here is the group selection rule.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlseo-pagination-canonical",
      chapter: "html-seo-sharing-scale",
      level: "advanced",
      skill: "tradeoff",
      section: "canonicalization-at-scale",
      kind: "single",
      prompt:
        '<p>A category has 40 pages of products at <code>/kettles?page=2</code> to <code>?page=40</code>. A colleague wants every page\'s canonical to be <code>/kettles</code>, to "concentrate signals". What should the canonicals be, and why?</p>',
      choices: [
        {
          id: "a",
          text: "All /kettles: the pages share one template and one title, so the engine will treat them as duplicates anyway.",
          why: "Pages with different products are not duplicates. Declaring them so asks the engine to drop the products only reachable from later pages, and it may ignore the hint anyway.",
        },
        {
          id: "b",
          text: "Each page names itself, page 1 has no page parameter, and the pages link to each other with real a href links.",
          why: "Right. Each page holds different products, so each is its own canonical. Dropping page=1 gives the first page one URL, and crawlable links let the crawler reach every page.",
        },
        {
          id: "c",
          text: "None at all, plus rel=next and rel=prev links, which Google uses to merge the series into a single page.",
          why: "Google said in 2019 that it no longer uses rel=next and rel=prev as an indexing signal. Self canonicals and plain links do the job.",
        },
        {
          id: "d",
          text: "All /kettles plus noindex on pages 2 to 40, so that only the first page can be shown in results.",
          why: "noindex plus a canonical pointing elsewhere sends contradictory signals, and noindexed list pages are crawled less over time, which hides the products deeper in the list.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlseo-sitemap-count",
      chapter: "html-seo-sharing-scale",
      level: "advanced",
      skill: "estimate",
      section: "xml-sitemaps-at-scale",
      kind: "single",
      prompt:
        "<p>A site has 1,200,000 canonical URLs. Each sitemap entry, with its <code>loc</code> and <code>lastmod</code>, is about 130 bytes. Under the sitemap protocol's limits, what is the smallest valid setup?</p>",
      choices: [
        {
          id: "a",
          text: "3 sitemap files of about 50 MB each, since 1.2 million entries of 130 bytes is about 156 MB in total.",
          why: "The byte limit allows that, but each file may also hold at most 50,000 URLs. With entries this small, the count limit binds first.",
        },
        {
          id: "b",
          text: "1 sitemap file, gzipped, because compression brings 156 MB under the 50 MB limit for a single file.",
          why: "The 50 MB limit applies to the uncompressed file, and one file still may not list more than 50,000 URLs.",
        },
        {
          id: "c",
          text: "24 sitemap files of 50,000 URLs each, about 6.5 MB apiece, and 1 sitemap index listing them.",
          why: "Right. 1,200,000 / 50,000 = 24 files. 50,000 x 130 bytes is about 6.5 MB, well under 50 MB. One index can list up to 50,000 sitemaps.",
        },
        {
          id: "d",
          text: "24 sitemap files and 24 index files, because each index file is allowed to list only one sitemap.",
          why: "An index file can list up to 50,000 sitemap files, so a single index covers all 24.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlseo-hreflang-canonical",
      chapter: "html-seo-sharing-scale",
      level: "advanced",
      skill: "diagnose",
      section: "international-sites-and-hreflang-clusters",
      kind: "single",
      prompt:
        '<p>Every page of a cluster lists <code>en</code>, <code>fr</code> and <code>x-default</code> correctly, with return links. To "avoid duplicate content", the French page also has <code>&lt;link rel="canonical" href="https://s.example/en"&gt;</code>. French users are now shown the English page. Why?</p>',
      choices: [
        {
          id: "a",
          text: "x-default overrides every language code, so all users are sent to the page that x-default names.",
          why: "x-default applies only to users who match no listed language or region. French users match fr.",
        },
        {
          id: "b",
          text: "The French page asked to be folded into the English one, so it drops out and its hreflang goes with it.",
          why: "Right. A translation is not a duplicate. Each language version must be its own canonical, and hreflang must point at those canonical URLs.",
        },
        {
          id: "c",
          text: "hreflang only works for regions, so fr must be written fr-FR before it can match French users.",
          why: "A language code alone is valid and is the usual choice when one French page serves every French-speaking country.",
        },
        {
          id: "d",
          text: "Return links are required in both the head and the sitemap, and this cluster declares them only in the head.",
          why: "One method is enough. Head links, HTTP headers and sitemap entries are alternatives, and mixing them is discouraged.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlseo-og-cache",
      chapter: "html-seo-sharing-scale",
      level: "advanced",
      skill: "diagnose",
      section: "link-previews-at-scale",
      kind: "single",
      prompt:
        "<p>The design team replaced the file at <code>https://shop.example/og/kettle.png</code> with a new card image. Two days later, new shares on several platforms still show the old image. What is the most reliable fix?</p>",
      choices: [
        {
          id: "a",
          text: "Add Cache-Control: no-store to the image response, so that every platform is forced to fetch it again next time.",
          why: "Platforms keep their own caches of what they fetched and do not ask your server again just because a header changed. The old copy is already stored under that URL.",
        },
        {
          id: "b",
          text: "Change og:url on every page to a new URL, so that every platform treats each page as a brand-new object.",
          why: "That splits each page's share history and does nothing about the cached image, which is keyed by the image URL.",
        },
        {
          id: "c",
          text: "Publish the image under a new, versioned URL and use the platforms' debug tools to refetch pages that matter.",
          why: "Right. A new image URL is a new cache key everywhere, and Facebook's Sharing Debugger or LinkedIn's Post Inspector refetch the page card itself.",
        },
        {
          id: "d",
          text: "Move the og:image tag below the body content, because crawlers re-read the head only when it changes.",
          why: "Preview crawlers read the head, and some read only the start of the document, so tags belong early. Their position does not decide caching.",
        },
      ],
      answer: "c",
    },
  ],
};
