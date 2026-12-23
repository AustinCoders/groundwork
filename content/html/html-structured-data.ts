import type { Chapter } from "../types";

export const htmlStructuredData: Chapter = {
  id: "html-structured-data",
  num: "I6",
  title: "Microdata & structured data",
  short: "Structured data",
  levels: ["intermediate"],
  prerequisites: ["html-attributes", "html-meta-head", "html-landmarks", "functions-basics", "objects-arrays-basics"],
  practice: [
    "ex-htmlsd-breadcrumbs",
    "ex-htmlsd-script-tag",
    "ex-htmlsd-required",
    "ex-htmlsd-dangling-ids",
    "ex-htmlsd-consistency",
  ],
  ready: true,
  subtitle:
    "A second copy of the page's facts, labelled so programs can read them: schema.org types, JSON-LD, microdata, and how to test it.",
  body: `<h3>What structured data is for</h3>
<p>
  A product page says <b>Steel kettle, 1.7 litres</b>, then
  <b>&#8377;2,499</b>, then <b>In stock</b>. A person reads that in a
  second. A program sees three runs of characters. It can guess that
  the one with a currency sign is a price, but not whether it belongs to
  this kettle, to a mug in the sidebar, or to an old price struck
  through.
</p>
<p>
  Structured data removes the guess. Next to the visible page you
  publish a second, machine-readable copy of its main facts, with every
  fact labelled from a shared vocabulary: <i>this</i> is a
  <code>Product</code>, its <code>name</code> is "Steel kettle, 1.7
  litres", it has an <code>offers</code> whose <code>price</code> is
  2499.00 and whose <code>priceCurrency</code> is INR. Because the
  labels are agreed in advance, any program that knows the vocabulary
  reads the same meaning out of any site.
</p>
<p>Who reads it:</p>
<ul>
  <li>
    <b>Search engines.</b> Google, Bing and others use it to understand
    a page and to decide whether it can get a <b>rich result</b>: a
    search listing with extras such as a price, review stars, a
    breadcrumb trail, an article's date and image, or a site's name and
    logo.
  </li>
  <li>
    <b>Assistants and other tools that read pages.</b> Anything that
    wants facts rather than prose can read the same labels. How much
    each one relies on them is mostly undocumented, so treat this as a
    likely benefit, not a promise.
  </li>
  <li>
    <b>Link previews.</b> Chat apps and social sites build their
    preview cards mostly from a different, simpler vocabulary, Open
    Graph, covered below and in
    <a href="/html/html-meta-head">Meta tags &amp; the document head</a>.
  </li>
</ul>
<p>
  One expectation to set straight away. Markup makes a page
  <b>eligible</b> for a feature; it does not make the feature appear.
  Google's documentation says plainly that valid markup does not
  guarantee a rich result. Structured data is a way to be understood
  correctly, not a switch you flip for more traffic.
</p>
<p>
  Underneath every syntax sits the same model: a small <b>graph</b> of
  nodes, each with a <b>type</b> and <b>properties</b>, where a
  property's value is plain data or another node. The kettle is a node of type <code>Product</code>; its
  <code>offers</code> property points at a second node of type
  <code>Offer</code>; that node holds the price. Learn to see that graph
  and the syntaxes become three spellings of one idea.
</p>

<h3>The schema.org vocabulary</h3>
<p>
  The shared vocabulary almost everyone uses is
  <b>schema.org</b>, started in 2011 by Google, Microsoft and Yahoo and
  joined soon after by Yandex, now developed in the open by a community
  group. It defines hundreds of types; you will use perhaps a dozen.
</p>
<p>A few rules hold everywhere:</p>
<ul>
  <li><b>Types are capitalised</b> (<code>Product</code>, <code>Offer</code>, <code>BreadcrumbList</code>) and <b>properties start lower case</b> (<code>name</code>, <code>priceCurrency</code>, <code>datePublished</code>). Both are case sensitive: <code>product</code> or <code>Price</code> are simply unknown words to a reader.</li>
  <li><b>Every type has a page</b> at <code>https://schema.org/</code> plus its name, listing its properties and the values each expects. That page is the reference.</li>
  <li><b>Types form a hierarchy.</b> Every type descends from <code>Thing</code>, and a type inherits every property of its ancestors.</li>
</ul>

<h4>The type hierarchy</h4>
<p>
  <code>Thing</code> has properties such as <code>name</code>,
  <code>description</code>, <code>url</code>, <code>image</code> and
  <code>sameAs</code>. Because every type descends from it, every type
  has those properties too. <code>Product</code> adds
  <code>sku</code>, <code>brand</code> and <code>offers</code>.
  <code>CreativeWork</code> adds <code>author</code> and
  <code>datePublished</code>; <code>Article</code>, below it, adds
  <code>articleBody</code>; <code>NewsArticle</code> and
  <code>BlogPosting</code> sit lower still.
</p>
<figure>
  <svg viewBox="0 0 680 430" class="dg" role="img" aria-label="Part of the schema.org type tree. Thing at the top. Under it CreativeWork, with Article, NewsArticle, BlogPosting, WebSite and WebPage; Organization with LocalBusiness; and Product, Person, Intangible with Offer, ItemList, BreadcrumbList and ListItem, and Place. LocalBusiness is also a Place.">
    <g class="rough">
      <rect class="boxy" x="290" y="16" width="100" height="34" rx="8" />
      <rect class="box" x="60" y="84" width="140" height="28" rx="6" />
      <rect class="box" x="100" y="124" width="140" height="28" rx="6" />
      <rect class="boxg" x="140" y="164" width="140" height="28" rx="6" />
      <rect class="boxg" x="140" y="204" width="140" height="28" rx="6" />
      <rect class="box" x="100" y="244" width="140" height="28" rx="6" />
      <rect class="box" x="100" y="284" width="140" height="28" rx="6" />
      <rect class="box" x="60" y="324" width="140" height="28" rx="6" />
      <rect class="boxg" x="100" y="364" width="140" height="28" rx="6" />
      <rect class="boxg" x="400" y="84" width="140" height="28" rx="6" />
      <rect class="box" x="400" y="124" width="140" height="28" rx="6" />
      <rect class="box" x="400" y="164" width="140" height="28" rx="6" />
      <rect class="boxg" x="440" y="204" width="140" height="28" rx="6" />
      <rect class="box" x="440" y="244" width="140" height="28" rx="6" />
      <rect class="boxg" x="480" y="284" width="140" height="28" rx="6" />
      <rect class="box" x="440" y="324" width="140" height="28" rx="6" />
      <rect class="box" x="400" y="364" width="140" height="28" rx="6" />
    </g>
    <line class="ln" x1="340" y1="50" x2="340" y2="70" />
    <line class="ln" x1="40" y1="70" x2="380" y2="70" />
    <line class="ln" x1="40" y1="70" x2="40" y2="338" />
    <line class="ln" x1="40" y1="98" x2="60" y2="98" />
    <line class="ln" x1="40" y1="338" x2="60" y2="338" />
    <line class="ln" x1="80" y1="112" x2="80" y2="298" />
    <line class="ln" x1="80" y1="138" x2="100" y2="138" />
    <line class="ln" x1="80" y1="258" x2="100" y2="258" />
    <line class="ln" x1="80" y1="298" x2="100" y2="298" />
    <line class="ln" x1="120" y1="152" x2="120" y2="218" />
    <line class="ln" x1="120" y1="178" x2="140" y2="178" />
    <line class="ln" x1="120" y1="218" x2="140" y2="218" />
    <line class="ln" x1="80" y1="352" x2="80" y2="378" />
    <line class="ln" x1="80" y1="378" x2="100" y2="378" />
    <line class="ln" x1="380" y1="70" x2="380" y2="378" />
    <line class="ln" x1="380" y1="98" x2="400" y2="98" />
    <line class="ln" x1="380" y1="138" x2="400" y2="138" />
    <line class="ln" x1="380" y1="178" x2="400" y2="178" />
    <line class="ln" x1="380" y1="378" x2="400" y2="378" />
    <line class="ln" x1="420" y1="192" x2="420" y2="338" />
    <line class="ln" x1="420" y1="218" x2="440" y2="218" />
    <line class="ln" x1="420" y1="258" x2="440" y2="258" />
    <line class="ln" x1="420" y1="338" x2="440" y2="338" />
    <line class="ln" x1="460" y1="272" x2="460" y2="298" />
    <line class="ln" x1="460" y1="298" x2="480" y2="298" />
    <path class="ln dash" d="M 240 386 C 300 414, 420 414, 470 394" fill="none" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="38" text-anchor="middle">Thing</text>
    <text class="lbl" x="130" y="103" text-anchor="middle">CreativeWork</text>
    <text class="lbl" x="170" y="143" text-anchor="middle">Article</text>
    <text class="lbl" x="210" y="183" text-anchor="middle">NewsArticle</text>
    <text class="lbl" x="210" y="223" text-anchor="middle">BlogPosting *</text>
    <text class="lbl" x="170" y="263" text-anchor="middle">WebSite</text>
    <text class="lbl" x="170" y="303" text-anchor="middle">WebPage</text>
    <text class="lbl" x="130" y="343" text-anchor="middle">Organization</text>
    <text class="lbl" x="170" y="383" text-anchor="middle">LocalBusiness</text>
    <text class="lbl" x="470" y="103" text-anchor="middle">Product</text>
    <text class="lbl" x="470" y="143" text-anchor="middle">Person</text>
    <text class="lbl" x="470" y="183" text-anchor="middle">Intangible</text>
    <text class="lbl" x="510" y="223" text-anchor="middle">Offer</text>
    <text class="lbl" x="510" y="263" text-anchor="middle">ItemList</text>
    <text class="lbl" x="550" y="303" text-anchor="middle">BreadcrumbList</text>
    <text class="lbl" x="510" y="343" text-anchor="middle">ListItem</text>
    <text class="lbl" x="470" y="383" text-anchor="middle">Place</text>
    <text class="sm" x="350" y="424" text-anchor="middle">also a Place</text>
  </svg>
  <figcaption>A slice of the schema.org tree, enough for this chapter. Green boxes are the types the worked examples use. * BlogPosting sits under Article through one more level, SocialMediaPosting. The dashed arrow shows that a type can have two parents: LocalBusiness is both an Organization and a Place.</figcaption>
</figure>
<p>
  The hierarchy gives you the most useful rule for choosing a type:
  <b>use the most specific type that is true</b>. A blog post is a
  <code>BlogPosting</code>, which is still an <code>Article</code> and
  a <code>CreativeWork</code>, so a reader that only understands
  <code>Article</code> can still treat it as one. Going the other way
  loses information: calling the post a <code>CreativeWork</code> is
  true but says almost nothing. And never pick a type for a feature
  you want: a category page is not a <code>Product</code>.
</p>

<h4>What a property's value can be</h4>
<p>
  Each property lists its <b>expected types</b>.
  <code>author</code> expects a <code>Person</code> or an
  <code>Organization</code>. <code>offers</code> expects an
  <code>Offer</code>. <code>price</code> expects a
  <code>Number</code> or <code>Text</code>. <code>datePublished</code>
  expects a <code>Date</code> or <code>DateTime</code>. The basic data
  types are written as plain JSON values or strings: text, numbers,
  booleans, URLs, and dates in ISO 8601 form such as
  <code>2026-12-20</code> or <code>2026-12-20T09:30:00+05:30</code>.
</p>
<p>
  When a property expects another type, its value is a nested node. The
  schema.org data model is lenient here: it says readers should expect
  plain text where a node was expected, so <code>"author": "Asha
  Rao"</code> is not wrong. A nested <code>Person</code> with a
  <code>name</code> and <code>url</code> says more, and search features
  ask for the node.
</p>
<p>
  Some properties expect one value from a fixed list, an
  <b>enumeration</b>. <code>availability</code> expects an
  <code>ItemAvailability</code>, whose members are written as schema.org
  URLs: <code>https://schema.org/InStock</code>,
  <code>https://schema.org/OutOfStock</code>,
  <code>https://schema.org/PreOrder</code> and a few more, never
  <code>"in stock"</code>.
</p>

<h3>Three syntaxes, one graph</h3>
<p>
  Three syntaxes attach the vocabulary to a page. They differ in where
  the facts live, not in what they say.
</p>

<h4>JSON-LD: a data block in a script element</h4>
<p>
  <b>JSON-LD</b> (JSON for Linked Data, a W3C standard) writes the graph
  as an ordinary JSON object inside a script element whose type is
  <code>application/ld+json</code>:
</p>
<pre><code>&lt;script type="application/ld+json"&gt;
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Steel kettle, 1.7 litres",
  "image": "https://shop.example/img/kettle-steel.jpg",
  "brand": { "@type": "Brand", "name": "Chai Co" },
  "offers": {
    "@type": "Offer",
    "price": "2499.00",
    "priceCurrency": "INR",
    "availability": "https://schema.org/InStock"
  }
}
&lt;/script&gt;</code></pre>
<p>Three things carry the meaning:</p>
<ul>
  <li><b><code>@context</code></b> says which vocabulary the bare names come from. With <code>"https://schema.org"</code>, <code>name</code> means schema.org's <code>name</code>. Nested nodes inherit it, so it appears once at the top.</li>
  <li><b><code>@type</code></b> gives a node its type.</li>
  <li><b>A nested object is a nested node.</b> <code>brand</code> and <code>offers</code> hold whole nodes with their own types and properties. This is the graph from the first section, written as nesting.</li>
</ul>
<p>
  Why does a script element work as a container? The HTML standard
  says a script whose type is not a JavaScript type (and not
  <code>module</code>) is a <b>data block</b>: the browser does not run
  it and does not render it. The text just sits in the DOM, where any
  program that fetches the page can read it. The block can go in the
  head or the body, and a page can have several.
</p>
<p>
  Google recommends JSON-LD, and most sites use it. It is separate
  from the visible markup, so a template redesign cannot silently break
  it. It is ordinary JSON, so you build it from the same data object
  that renders the page and test it like any other output.
</p>

<div class="try">
  <pre><code>const kettle = {
  name: "Steel kettle, 1.7 litres",
  sku: "KT-17-ST",
  brand: "Chai Co",
  pricePaise: 249900,
  currency: "INR",
  stock: 12,
  url: "https://shop.example/kettles/steel",
  image: "https://shop.example/img/kettle-steel.jpg",
};

function productJsonLd(p) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    image: [p.image],
    brand: { "@type": "Brand", name: p.brand },
    offers: {
      "@type": "Offer",
      url: p.url,
      price: (p.pricePaise / 100).toFixed(2),
      priceCurrency: p.currency,
      availability: p.stock &gt; 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
}

console.log(JSON.stringify(productJsonLd(kettle), null, 2));</code></pre>
</div>
<p class="sub">
  The function reads the same record the page template would. Set
  <code>stock</code> to 0 and run it again: availability is computed,
  not typed. Prices are stored as whole paise and formatted once.
</p>

<p>
  Because a JSON-LD block is JSON, it fails the way JSON fails. Every
  habit that JavaScript object literals forgive, JSON rejects.
</p>
<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const blocks = [
  '{"@type": "Product", "name": "Kettle"}',
  '{"@type": "Product", "name": "Kettle",}',
  "{'@type': 'Product', 'name': 'Kettle'}",
  '{"@type": "Product", /* draft */ "name": "Kettle"}',
];

for (const text of blocks) {
  try {
    JSON.parse(text);
    console.log("ok");
  } catch (err) {
    console.log(err.name);
  }
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>ok, ok, ok, ok</code></li>
    <li data-choice="b"><code>ok, SyntaxError, ok, SyntaxError</code></li>
    <li data-choice="c"><code>ok, SyntaxError, SyntaxError, SyntaxError</code></li>
    <li data-choice="d"><code>ok, ok, SyntaxError, SyntaxError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      JSON allows no trailing comma, no single-quoted strings and no
      comments, all three of which a JavaScript object literal would
      accept. One stray comma makes the whole block unreadable, which
      is why the first check in any pipeline is <code>JSON.parse</code>
      on every block.
    </p>
  </div>
</div>

<h4>Microdata: attributes on the visible markup</h4>
<p>
  <b>Microdata</b> is defined in the HTML standard itself. Instead of a
  separate copy, you annotate the elements that already show the facts,
  using five global attributes:
</p>
<ul>
  <li><b><code>itemscope</code></b> starts a new item (a node).</li>
  <li><b><code>itemtype</code></b> gives the item's type as a full URL, such as <code>https://schema.org/Product</code>.</li>
  <li><b><code>itemprop</code></b> names a property. It belongs to the <b>nearest ancestor with <code>itemscope</code></b>.</li>
  <li><b><code>itemid</code></b> gives the item a global identifier, and <b><code>itemref</code></b> pulls in properties from elements elsewhere on the page by id. Both are rarely needed.</li>
</ul>
<p>The same kettle, marked up where it is shown:</p>
<pre><code>&lt;div itemscope itemtype="https://schema.org/Product"&gt;
  &lt;h1 itemprop="name"&gt;Steel kettle, 1.7 litres&lt;/h1&gt;
  &lt;img itemprop="image" src="https://shop.example/img/kettle-steel.jpg" alt="A brushed steel kettle"&gt;
  &lt;p&gt;By
    &lt;span itemprop="brand" itemscope itemtype="https://schema.org/Brand"&gt;
      &lt;span itemprop="name"&gt;Chai Co&lt;/span&gt;
    &lt;/span&gt;
  &lt;/p&gt;
  &lt;div itemprop="offers" itemscope itemtype="https://schema.org/Offer"&gt;
    &lt;data itemprop="price" value="2499.00"&gt;&amp;#8377;2,499&lt;/data&gt;
    &lt;meta itemprop="priceCurrency" content="INR"&gt;
    &lt;link itemprop="availability" href="https://schema.org/InStock"&gt;In stock
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p>
  Two ideas make microdata readable. First, an element with both
  <code>itemprop</code> and <code>itemscope</code> does double duty: it
  is a property of the outer item <i>and</i> the start of a new item,
  which becomes that property's value. That is how nesting is spelled.
  Second, <b>the value of a property depends on the element</b>. The
  HTML standard gives the rules:
</p>
<table>
  <tr><th>Element carrying <code>itemprop</code></th><th>The property's value is</th></tr>
  <tr><td>Has <code>itemscope</code> too</td><td>The new item it starts</td></tr>
  <tr><td><code>meta</code></td><td>Its <code>content</code> attribute</td></tr>
  <tr><td><code>a</code>, <code>link</code>, <code>area</code></td><td>Its <code>href</code>, resolved to an absolute URL</td></tr>
  <tr><td><code>img</code>, <code>audio</code>, <code>video</code>, <code>source</code>, <code>iframe</code>, <code>embed</code>, <code>track</code></td><td>Its <code>src</code>, resolved to an absolute URL</td></tr>
  <tr><td><code>data</code>, <code>meter</code></td><td>Its <code>value</code> attribute</td></tr>
  <tr><td><code>time</code></td><td>Its <code>datetime</code> attribute if present, otherwise its text</td></tr>
  <tr><td>Anything else</td><td>Its text content</td></tr>
</table>
<p>
  The table explains the odd lines in the example. The visible price
  "&#8377;2,499" is not a clean number, so a <code>data</code> element
  carries <code>2499.00</code> while showing the friendly text. The
  currency is not shown as a word, so a <code>meta</code> carries it; the
  standard allows <code>meta</code> and <code>link</code> in the body
  when they have an <code>itemprop</code>. Older examples use
  <code>&lt;span itemprop="price" content="2499.00"&gt;</code>; search
  engines accept it, but <code>content</code> is not valid on a span, and
  <code>data</code> does the job correctly.
</p>

<h4>Dry run: reading the microdata into a graph</h4>
<p>
  Walk the kettle markup top to bottom, the way an extractor does. For
  each element with a microdata attribute, find the nearest
  <code>itemscope</code> ancestor (the item it belongs to) and apply the
  value rule.
</p>
<table>
  <tr><th>Element</th><th>Belongs to</th><th>What happens</th><th>Graph so far</th></tr>
  <tr><td><code>div itemscope</code> Product</td><td>nothing (no <code>itemprop</code>)</td><td>A top-level item, call it item 1</td><td>1: Product</td></tr>
  <tr><td><code>h1 itemprop="name"</code></td><td>item 1</td><td>Value is the text</td><td>1.name = "Steel kettle, 1.7 litres"</td></tr>
  <tr><td><code>img itemprop="image"</code></td><td>item 1</td><td>Value is the absolute <code>src</code></td><td>1.image = "https://shop.example/img/kettle-steel.jpg"</td></tr>
  <tr><td><code>span itemprop="brand" itemscope</code></td><td>item 1</td><td>Starts item 2 (Brand), which becomes the value</td><td>1.brand = item 2</td></tr>
  <tr><td><code>span itemprop="name"</code></td><td><b>item 2</b>, the nearest scope</td><td>Value is the text</td><td>2.name = "Chai Co" (item 1's name is untouched)</td></tr>
  <tr><td><code>div itemprop="offers" itemscope</code></td><td>item 1</td><td>Starts item 3 (Offer)</td><td>1.offers = item 3</td></tr>
  <tr><td><code>data itemprop="price"</code></td><td>item 3</td><td>Value is <code>value</code>, not the text</td><td>3.price = "2499.00"</td></tr>
  <tr><td><code>meta itemprop="priceCurrency"</code></td><td>item 3</td><td>Value is <code>content</code></td><td>3.priceCurrency = "INR"</td></tr>
  <tr><td><code>link itemprop="availability"</code></td><td>item 3</td><td>Value is the absolute <code>href</code></td><td>3.availability = "https://schema.org/InStock"</td></tr>
</table>
<p class="sub">
  The finished graph is exactly the JSON-LD object from earlier: a
  Product whose brand is a Brand and whose offers is an Offer. The row
  that trips people is the fifth: the inner <code>name</code> belongs to
  the Brand, because the Brand's <code>itemscope</code> is closer. Put
  the brand's <code>itemscope</code> one element too high and the brand
  swallows the product's name. Every microdata value is a string;
  JSON-LD can also say <code>2499</code> as a number.
</p>
<p>
  Browsers offer no built-in API that reads microdata, so the preview
  below walks the attributes itself. Move an <code>itemscope</code> and
  run it again.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;div itemscope itemtype="https://schema.org/Product"&gt;
  &lt;h1 itemprop="name"&gt;Steel kettle, 1.7 litres&lt;/h1&gt;
  &lt;p&gt;By
    &lt;span itemprop="brand" itemscope itemtype="https://schema.org/Brand"&gt;
      &lt;span itemprop="name"&gt;Chai Co&lt;/span&gt;
    &lt;/span&gt;
  &lt;/p&gt;
  &lt;div itemprop="offers" itemscope itemtype="https://schema.org/Offer"&gt;
    &lt;data itemprop="price" value="2499.00"&gt;&amp;#8377;2,499&lt;/data&gt;
    &lt;meta itemprop="priceCurrency" content="INR"&gt;
    &lt;link itemprop="availability" href="https://schema.org/InStock"&gt;In stock
  &lt;/div&gt;
&lt;/div&gt;

&lt;script&gt;
  function valueOf(el) {
    if (el.hasAttribute("itemscope")) return readItem(el);
    if (el.tagName === "META") return el.getAttribute("content");
    if (el.tagName === "DATA" || el.tagName === "METER") return el.getAttribute("value");
    if (el.tagName === "TIME") return el.getAttribute("datetime") || el.textContent.trim();
    if (el.hasAttribute("href")) return el.href;
    if (el.hasAttribute("src")) return el.src;
    return el.textContent.trim();
  }

  function readItem(scope) {
    const item = { "@type": scope.getAttribute("itemtype").split("/").pop() };
    function walk(parent) {
      for (const child of parent.children) {
        const name = child.getAttribute("itemprop");
        if (name) item[name] = valueOf(child);
        if (!child.hasAttribute("itemscope")) walk(child);
      }
    }
    walk(scope);
    return item;
  }

  for (const top of document.querySelectorAll("[itemscope]:not([itemprop])")) {
    console.log(JSON.stringify(readItem(top), null, 2));
  }
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  The walk stops at every nested <code>itemscope</code>, because the
  properties inside belong to that inner item; the recursive
  <code>readItem</code> call collects them. A real extractor also turns
  repeated properties into lists (this one keeps the last) and handles
  <code>itemref</code>.
</p>

<h4>RDFa, briefly</h4>
<p>
  <b>RDFa</b> is a W3C standard for the same job, also written as
  attributes on visible markup. Its small subset, RDFa Lite, uses
  <code>vocab</code>, <code>typeof</code>, <code>property</code>,
  <code>resource</code> and <code>prefix</code>:
</p>
<pre><code>&lt;div vocab="https://schema.org/" typeof="Product"&gt;
  &lt;h1 property="name"&gt;Steel kettle, 1.7 litres&lt;/h1&gt;
&lt;/div&gt;</code></pre>
<p>
  You will rarely write RDFa by hand, but you already use its idea:
  Open Graph's <code>&lt;meta property="og:title"&gt;</code> uses the
  RDFa <code>property</code> attribute. RDFa mostly appears where a CMS
  emits it for you.
</p>

<h4>Choosing between them</h4>
<table>
  <tr><th></th><th>JSON-LD</th><th>Microdata</th><th>RDFa</th></tr>
  <tr><td>Where the facts live</td><td>A separate script block</td><td>Attributes on the visible elements</td><td>Attributes on the visible elements</td></tr>
  <tr><td>Can drift from the visible page</td><td>Yes, if built from different data</td><td>Hard: the values are the shown text, unless you use <code>meta</code> or <code>content</code></td><td>Hard, for the same reason</td></tr>
  <tr><td>Breaks when the template is redesigned</td><td>No</td><td>Easily: move an <code>itemscope</code> and the graph changes</td><td>Easily</td></tr>
  <tr><td>Built from a data object and unit tested</td><td>Naturally</td><td>Only by rendering and extracting</td><td>Only by rendering and extracting</td></tr>
  <tr><td>Google's position</td><td>Recommended</td><td>Supported</td><td>Supported</td></tr>
</table>
<p>
  Pick JSON-LD by default. Microdata's one real advantage is the drift
  row: when the facts <i>are</i> the visible text, they cannot disagree.
  Do not mark up one item in two syntaxes: if they differ, you have
  published two contradicting descriptions.
</p>

<h3>Worked examples</h3>
<p>
  Each pattern below shows what schema.org allows and what search
  engines commonly ask for. Which properties a feature
  <i>requires</i> is set by each search engine's documentation and
  changes over time, so check the current page before promising a
  result.
</p>

<h4>Article</h4>
<pre><code>{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Why landmarks still matter",
  "image": ["https://chai.example/img/landmarks-1200x675.jpg"],
  "datePublished": "2026-12-20T09:30:00+05:30",
  "dateModified": "2026-12-22T18:05:00+05:30",
  "author": {
    "@type": "Person",
    "name": "Asha Rao",
    "url": "https://chai.example/authors/asha"
  }
}</code></pre>
<ul>
  <li><b>Type:</b> <code>Article</code>, or the more specific <code>NewsArticle</code> or <code>BlogPosting</code> when true.</li>
  <li><b><code>headline</code></b> should match the visible title of the post, not a keyword-stuffed variant.</li>
  <li><b>Dates</b> carry a time zone, and <code>dateModified</code> changes when the content does, not on every deploy.</li>
  <li><b><code>author</code></b> is a <code>Person</code> or <code>Organization</code> with a name and ideally a <code>url</code>. One node per author, not two names in one string.</li>
</ul>

<h4>Product with an Offer</h4>
<pre><code>{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Steel kettle, 1.7 litres",
  "description": "Boils 1.7 litres in about three minutes.",
  "sku": "KT-17-ST",
  "image": ["https://shop.example/img/kettle-steel.jpg"],
  "brand": { "@type": "Brand", "name": "Chai Co" },
  "offers": {
    "@type": "Offer",
    "url": "https://shop.example/kettles/steel",
    "price": "2499.00",
    "priceCurrency": "INR",
    "availability": "https://schema.org/InStock",
    "itemCondition": "https://schema.org/NewCondition"
  }
}</code></pre>
<ul>
  <li><b>The Product is the thing; the Offer is the deal.</b> Several offers (new and refurbished, several sellers) go in an array.</li>
  <li><b><code>price</code></b> is a number or numeric string with a dot for decimals: no currency sign, no separators. <b><code>priceCurrency</code></b> is an ISO 4217 code such as <code>INR</code>.</li>
  <li><b>Ratings and reviews</b> go in only when real reviews are shown on the page. Google treats invented or hidden ratings as spam, and does not show stars for reviews a business writes about itself.</li>
</ul>
<p>
  For Google's product results, a Product needs a <code>name</code>
  plus at least one of <code>offers</code>, <code>review</code> or
  <code>aggregateRating</code>; listings that show a price need an
  <code>offers</code> with a <code>price</code>. Exercise 3 encodes
  rules of that shape.
</p>

<h4>BreadcrumbList</h4>
<p>
  The visible breadcrumb trail, the
  <code>&lt;nav aria-label="Breadcrumb"&gt;</code> from
  <a href="/html/html-landmarks">Semantic landmarks</a>, gets a twin in
  the graph. A <code>BreadcrumbList</code> is a kind of
  <code>ItemList</code>, so its entries sit in
  <code>itemListElement</code>, each a <code>ListItem</code> with a
  <code>position</code> (counting from 1), a <code>name</code> and an
  <code>item</code> (the URL):
</p>
<pre><code>{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://shop.example/" },
    { "@type": "ListItem", "position": 2, "name": "Kettles", "item": "https://shop.example/kettles" },
    { "@type": "ListItem", "position": 3, "name": "Steel kettle" }
  ]
}</code></pre>
<p>
  The last entry is the current page, so Google lets it leave out
  <code>item</code> and uses the page's URL. Mark up the trail the
  reader sees. It usually follows the URL path, so it is easy to
  generate, which is exercise 1.
</p>

<h4>Organization and WebSite</h4>
<p>
  Who runs the site, and the site itself; usually on the home page only.
</p>
<pre><code>{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://shop.example/#organization",
      "name": "Chai Co",
      "url": "https://shop.example/",
      "logo": "https://shop.example/img/logo-512.png",
      "sameAs": [
        "https://www.instagram.com/chaico.example",
        "https://www.linkedin.com/company/chaico-example"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://shop.example/#website",
      "name": "Chai Co",
      "alternateName": "Chai Co Kettles",
      "url": "https://shop.example/",
      "publisher": { "@id": "https://shop.example/#organization" }
    }
  ]
}</code></pre>
<ul>
  <li><b><code>Organization</code></b> gives the official name, URL and logo; <code>sameAs</code> lists its own profiles elsewhere. A shop with an address is a <code>LocalBusiness</code> or a subtype.</li>
  <li><b><code>WebSite</code></b> with <code>name</code> and <code>alternateName</code> is what Google reads to pick the site name shown in results.</li>
  <li>Older guides add a <code>potentialAction</code> of type <code>SearchAction</code> to <code>WebSite</code> for a search box inside the result. Google has stopped showing that box, so the property no longer buys anything there.</li>
</ul>
<p>
  The next section explains <code>@id</code> and <code>@graph</code>.
</p>

<h4>FAQPage and HowTo: what changed</h4>
<p>
  For years, adding <code>FAQPage</code> markup (a list of
  <code>Question</code> nodes, each with an <code>acceptedAnswer</code>)
  made Google show expandable questions under a result, and
  <code>HowTo</code> markup showed steps. Sites added FAQ blocks to
  every page to take up more space. In 2023 Google changed course: it
  said FAQ rich results would be shown only for well-known,
  authoritative government and health websites, and it stopped showing
  HowTo rich results altogether.
</p>
<p>
  The types are still valid schema.org, and markup that matches real
  content does no harm. What changed is the expectation: do not add FAQ
  sections hoping for search space. The wider lesson is that rich
  result features change and are retired. Google keeps the current list
  in its Search Gallery; check it rather than memory.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const offer = {
  "@type": "Offer",
  price: Number("2,499"),
  priceCurrency: "INR",
  priceValidUntil: new Date(Date.UTC(2027, 0, 31)),
  sku: undefined,
};

console.log(JSON.stringify(offer));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>{"@type":"Offer","price":2499,"priceCurrency":"INR","priceValidUntil":"2027-01-31T00:00:00.000Z"}</code></li>
    <li data-choice="b"><code>{"@type":"Offer","price":null,"priceCurrency":"INR","priceValidUntil":"2027-01-31T00:00:00.000Z"}</code></li>
    <li data-choice="c"><code>{"@type":"Offer","price":null,"priceCurrency":"INR","priceValidUntil":{},"sku":null}</code></li>
    <li data-choice="d"><code>{"@type":"Offer","price":"NaN","priceCurrency":"INR","priceValidUntil":"2027-01-31","sku":null}</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Number("2,499")</code> is <code>NaN</code>, because the
      comma is not part of a number, and <code>JSON.stringify</code>
      writes <code>NaN</code> as <code>null</code>. A property whose
      value is <code>undefined</code> is left out entirely. A
      <code>Date</code> becomes its ISO string through its
      <code>toJSON</code> method. The block is valid JSON with a silent
      hole where the price should be: build prices from clean data,
      never from display text.
    </p>
  </div>
</div>

<h3>Nesting, @id references and @graph</h3>
<p>
  Nesting suits a tree: a product owns its offer. Real pages are not
  trees. On a blog, one organisation publishes the site and every post.
  Nest everything and you repeat its name, logo and profiles many
  times, and the copies drift. JSON-LD solves this the way a database
  does: give a node an identifier once and refer to it elsewhere.
</p>
<ul>
  <li><b><code>@id</code></b> gives a node a global identifier, an IRI (a URL-like name), conventionally your own URL plus a fragment: <code>https://shop.example/#organization</code>. It is a name, not a link anyone must fetch.</li>
  <li><b>A reference</b> is an object holding only an <code>@id</code>: <code>"publisher": { "@id": "https://shop.example/#organization" }</code>, meaning "the node with this identifier".</li>
  <li><b><code>@graph</code></b> is an array of top-level nodes sharing one <code>@context</code>, so nodes can sit side by side in one block.</li>
  <li><b>Nodes with the same <code>@id</code> are the same node</b>, and their properties are combined. Give different things different identifiers.</li>
</ul>
<figure>
  <svg viewBox="0 0 680 290" class="dg" role="img" aria-label="Six nodes in one graph. WebPage is part of WebSite and has a BreadcrumbList. BlogPosting points to WebPage as its main page, to Organization as publisher and to Person as author. WebSite also points to Organization as publisher.">
    <g class="rough">
      <rect class="box" x="20" y="24" width="170" height="56" rx="8" />
      <rect class="boxy" x="490" y="24" width="170" height="56" rx="8" />
      <rect class="boxg" x="255" y="118" width="170" height="56" rx="8" />
      <rect class="box" x="20" y="214" width="150" height="56" rx="8" />
      <rect class="box" x="270" y="214" width="170" height="56" rx="8" />
      <rect class="box" x="490" y="214" width="170" height="56" rx="8" />
    </g>
    <line class="ln" x1="190" y1="52" x2="486" y2="52" marker-end="url(#arrow)" />
    <line class="ln" x1="425" y1="132" x2="508" y2="84" marker-end="url(#arrow)" />
    <line class="ln" x1="425" y1="160" x2="508" y2="210" marker-end="url(#arrow)" />
    <line class="ln" x1="255" y1="160" x2="150" y2="210" marker-end="url(#arrow)" />
    <line class="ln" x1="95" y1="214" x2="95" y2="84" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="242" x2="266" y2="242" marker-end="url(#arrow)" />
    <text class="lbl" x="105" y="50" text-anchor="middle">WebSite</text>
    <text class="sm" x="105" y="68" text-anchor="middle">#website</text>
    <text class="lbl" x="575" y="50" text-anchor="middle">Organization</text>
    <text class="sm" x="575" y="68" text-anchor="middle">#organization</text>
    <text class="lbl" x="340" y="144" text-anchor="middle">BlogPosting</text>
    <text class="sm" x="340" y="162" text-anchor="middle">#article</text>
    <text class="lbl" x="95" y="240" text-anchor="middle">WebPage</text>
    <text class="sm" x="95" y="258" text-anchor="middle">the page URL</text>
    <text class="lbl" x="355" y="240" text-anchor="middle">BreadcrumbList</text>
    <text class="sm" x="355" y="258" text-anchor="middle">#breadcrumb</text>
    <text class="lbl" x="575" y="240" text-anchor="middle">Person</text>
    <text class="sm" x="575" y="258" text-anchor="middle">#author-asha</text>
    <text class="sm" x="338" y="44" text-anchor="middle">publisher</text>
    <text class="sm" x="478" y="100" text-anchor="middle">publisher</text>
    <text class="sm" x="478" y="198" text-anchor="middle">author</text>
    <text class="sm" x="190" y="176" text-anchor="middle">mainEntityOfPage</text>
    <text class="sm" x="102" y="152">isPartOf</text>
    <text class="sm" x="218" y="234" text-anchor="middle">breadcrumb</text>
  </svg>
  <figcaption>One @graph for a blog post page. Every arrow is a property whose value is only an @id; the reader follows it to the node defined once elsewhere in the graph. The Organization (yellow) is shared by the site and the post without being written twice.</figcaption>
</figure>
<p>In code, the post page from the figure looks like this:</p>
<pre><code>{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://chai.example/#organization",
      "name": "Chai &amp; Code", "logo": "https://chai.example/logo.png" },
    { "@type": "WebSite", "@id": "https://chai.example/#website",
      "name": "Chai &amp; Code", "url": "https://chai.example/",
      "publisher": { "@id": "https://chai.example/#organization" } },
    { "@type": "WebPage", "@id": "https://chai.example/posts/landmarks",
      "isPartOf": { "@id": "https://chai.example/#website" },
      "breadcrumb": { "@id": "https://chai.example/posts/landmarks#breadcrumb" } },
    { "@type": "BlogPosting", "@id": "https://chai.example/posts/landmarks#article",
      "headline": "Why landmarks still matter",
      "mainEntityOfPage": { "@id": "https://chai.example/posts/landmarks" },
      "publisher": { "@id": "https://chai.example/#organization" },
      "author": { "@id": "https://chai.example/#author-asha" } },
    { "@type": "Person", "@id": "https://chai.example/#author-asha", "name": "Asha Rao" },
    { "@type": "BreadcrumbList", "@id": "https://chai.example/posts/landmarks#breadcrumb",
      "itemListElement": [] }
  ]
}</code></pre>
<p class="sub">
  The breadcrumb's entries are left empty here only to keep the listing
  short; on a real page they are the trail from the previous section.
</p>
<p>
  The cost of references is the classic one: a reference that nothing
  defines is a dangling pointer. A typo such as
  <code>#organisation</code> leaves the post with, in effect, no
  publisher, while validators still report the property as present.
  Exercise 4 finds these. In principle an identifier means the same
  thing across script blocks, but not every reader joins blocks, so the
  safe habit is one block per page holding one <code>@graph</code>.
</p>

<h3>Keep it true: markup must match the page</h3>
<p>
  Structured data is a claim about the page, and search engines check
  it against what a visitor sees. Google's general guidelines say, in
  short: mark up content visible to readers, mark up the page's main
  content, keep it accurate and current, and mislead no one. Breaking
  them can bring a <b>manual action</b>, a penalty applied by a person
  at Google that removes eligibility for rich results.
</p>
<p>What "matches" means in practice:</p>
<ul>
  <li><b>Every value you mark up is on the page.</b> The price in the JSON-LD is the price the visitor sees. A rating of 4.8 needs the reviews that produce it shown on the page.</li>
  <li><b>Hidden is not the same as collapsed.</b> Text inside a tab or an expandable section is still content the reader can reach. Text that no visitor can ever reach, such as a <code>display: none</code> block kept only for crawlers, is the kind the guidelines forbid.</li>
  <li><b>The markup describes this page.</b> A sitewide footer that injects the same <code>Product</code> or the company's <code>aggregateRating</code> into every page tells search engines every page is that product.</li>
  <li><b>It stays current.</b> Out-of-stock items say <code>OutOfStock</code>; a sale price ends when the sale does.</li>
</ul>
<p>
  The usual cause of mismatch is not dishonesty but two pipelines: the
  template reads <code>salePrice</code> while an older JSON-LD helper
  reads <code>listPrice</code>, or the two are rendered at different
  times. Build both from the same object in the same render, and add a
  test that compares them, which is exercise 5.
</p>

<h3>Serving it safely</h3>
<p>
  Put the JSON-LD block in the HTML the server sends. Google can read a
  block that client code inserts, because it renders pages, but other
  readers may never run your scripts. As with Open Graph tags in
  <a href="/html/html-meta-head">the document head</a>, facts machines
  need belong in the first response.
</p>

<h4>The one escaping rule that matters</h4>
<p>
  The HTML parser does not understand JSON. Inside a script element it
  looks for the text <code>&lt;/script</code> and ends the element
  there, even in the middle of a JSON string. Any value containing it
  (a headline about HTML, a user's review) cuts the block short.
</p>
<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict what the preview shows, and what the console logs</p>
  <pre><code>&lt;script type="application/ld+json"&gt;
{"@type": "Article", "headline": "Why &lt;/script&gt; ends every script early"}
&lt;/script&gt;

&lt;script&gt;
  const block = document.querySelector('script[type="application/ld+json"]');
  try {
    JSON.parse(block.textContent);
    console.log("parsed");
  } catch (err) {
    console.log(err.name);
  }
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a">An empty page, and the console logs <code>parsed</code></li>
    <li data-choice="b">The text <code>ends every script early"}</code> on the page, and the console logs <code>SyntaxError</code></li>
    <li data-choice="c">An empty page, and the console logs <code>SyntaxError</code></li>
    <li data-choice="d">The whole JSON object as text on the page, and the console logs <code>parsed</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The parser ends the data block at the <code>&lt;/script&gt;</code>
      inside the headline. The block's text is now
      <code>{"@type": "Article", "headline": "Why </code>, which is not
      valid JSON, so <code>JSON.parse</code> throws a
      <code>SyntaxError</code>. The rest of the JSON is ordinary page
      text, so it appears on the page, and the real closing tag is a
      stray end tag the parser ignores. If the leaked text had contained
      a <code>&lt;script&gt;</code> of its own, it would have run: this
      is a script-injection hole, covered in
      <a href="/html/html-security">Security</a>.
    </p>
  </div>
</div>
<p>
  <code>JSON.stringify</code> does not protect you, because
  <code>&lt;</code> is legal in a JSON string. The fix is to escape it
  as the JSON escape <code>\\u003c</code>, which means the same
  character to <code>JSON.parse</code> but is not a
  <code>&lt;</code> to the HTML parser. Escaping <code>&gt;</code> and
  <code>&amp;</code> the same way costs nothing and closes the related
  <code>&lt;!--</code> trick too. Exercise 2 writes the helper.
</p>
<pre><code><span class="c">// The server renders this string into the page</span>
const json = JSON.stringify(data).replace(/&lt;/g, "\\\\u003c");
const tag = '&lt;script type="application/ld+json"&gt;' + json + "&lt;/script&gt;";</code></pre>
<p>
  In React, render the string with <code>dangerouslySetInnerHTML</code>
  on a <code>&lt;script type="application/ld+json"&gt;</code> element;
  the <code>&lt;</code> replacement is what makes that safe. Next.js
  documents the same pattern.
</p>

<h3>Structured data and Open Graph</h3>
<p>
  Open Graph, taught in
  <a href="/html/html-meta-head">Meta tags &amp; the document head</a>,
  is a flat list of <code>og:</code> properties in <code>meta</code>
  tags (title, description, image, URL, type) that builds one preview
  card for chat apps and social sites. schema.org describes a graph of
  things for search engines and other fact-seeking tools. Pages use
  both, generated from the same data, so <code>og:title</code> and
  <code>headline</code>, <code>og:image</code> and <code>image</code>,
  <code>og:url</code> and the canonical URL should agree. Canonical URLs, hreflang and structured data
  across thousands of templated pages belong to
  <a href="/html/html-seo-sharing-scale">HTML for SEO &amp; sharing at scale</a>.
</p>

<h3>Testing it</h3>
<p>
  Test in layers, cheapest first; each tool answers a different
  question.
</p>
<ol>
  <li><b>Your own build.</b> A unit test parses every <code>application/ld+json</code> block and checks the properties your pages promise, on every change. Exercises 3, 4 and 5 are this layer.</li>
  <li><b>The Schema Markup Validator</b> (<code>validator.schema.org</code>), run by schema.org, which took over the general role of Google's retired Structured Data Testing Tool. It extracts JSON-LD, microdata and RDFa, shows the graph, and flags vocabulary errors such as a misspelt type. It knows nothing about search features.</li>
  <li><b>Google's Rich Results Test</b> (<code>search.google.com/test/rich-results</code>), for a URL or pasted code. It reports which Google rich result types it found and whether each is eligible. <b>Errors</b> (a required property missing or invalid) block the feature; <b>warnings</b> (a recommended property missing) do not. It ignores types Google has no feature for, so "no items detected" can still mean valid markup.</li>
  <li><b>Google Search Console</b>, after deploying. Its rich result reports cover the whole site as Google crawls it, and URL Inspection shows what Google saw on one page. This is where a template broken on 4,000 pages shows up.</li>
</ol>
<p>
  None of these tools can tell you whether a result will show. A clean
  report means eligible, nothing more.
</p>

<h3>Common mistakes</h3>
<ul>
  <li><b>Invalid JSON</b>: trailing commas, comments, single or curly quotes, an unescaped double quote.</li>
  <li><b>An unescaped <code>&lt;/script&gt;</code></b> in any value, which cuts the block short and can leak markup into the page.</li>
  <li><b>Marking up hidden or absent content</b>: ratings with no reviews on the page, a FAQ that exists only in the markup, a price the visitor never sees.</li>
  <li><b>Wrong or vague types</b>: <code>Product</code> on a category page that lists twenty products, <code>Article</code> on a product page, <code>Organization</code> where <code>LocalBusiness</code> is true, or a type misspelt in lower case.</li>
  <li><b>Display values in data properties</b>: "&#8377;2,499" in <code>price</code>, "in stock" in <code>availability</code>, "20 Dec" in <code>datePublished</code>.</li>
  <li><b>Relative URLs</b> in <code>url</code>, <code>image</code> and <code>item</code>; write them absolute.</li>
  <li><b>Sitewide copies</b> of one product, rating or article on every page.</li>
  <li><b>Two syntaxes for one item</b> that disagree, typically old microdata left in a template after JSON-LD was added.</li>
  <li><b>Dangling <code>@id</code> references</b> from a typo, which validators accept as present.</li>
  <li><b>Chasing retired features</b> such as FAQ space or the search box.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Structured data comes up in interviews for content-heavy products:
  shops, publishers, marketplaces.
</p>

<h4>1. What is structured data, and why would you add it?</h4>
<p>
  <b>Model answer.</b> "It is a machine-readable description of the
  page's main facts, using a shared vocabulary, almost always
  schema.org. Instead of a crawler guessing that a number near a rupee
  sign is the price, the page says this is a Product, with an Offer whose
  price is 2499.00 INR. Search engines use it to understand pages and to
  decide eligibility for rich results such as prices, ratings and
  breadcrumbs. I write it as JSON-LD built from the same data as the
  page."
</p>
<p>
  <b>Follow-up: does it improve rankings?</b> "Not directly, as far as
  Google has said: it makes a page eligible for search features and
  helps the engine understand it, and it does not guarantee any feature
  will show. A rich result can make a listing more useful and more
  likely to be clicked, which is the real benefit. I would measure it in
  Search Console rather than promise numbers."
</p>

<h4>2. JSON-LD or microdata?</h4>
<p>
  <b>Model answer.</b> "JSON-LD by default. It is a separate block, so
  template changes do not break it; it is plain JSON, so I generate it
  from the same object that renders the page and unit test it; and it
  is what Google recommends. Microdata puts attributes on the visible
  elements, which ties the facts to what is shown but makes the graph
  depend on the DOM structure, where moving one <code>itemscope</code>
  changes which item a property belongs to."
</p>
<p>
  <b>Follow-up: when would microdata be the better call?</b> "When the
  risk is drift rather than breakage: for example a CMS where editors
  change prices in the visible HTML and nothing regenerates a separate
  block. Annotating the element that shows the price means the marked
  value is the shown value. I would never mark one item up in both
  syntaxes."
</p>

<h4>3. Our product markup passes validation, but Google shows no price or stars. What do you check?</h4>
<p>
  <b>Model answer.</b> "First which validator: the Schema Markup
  Validator only checks the vocabulary, so I run the Rich Results Test
  to see whether Google detects a product result and whether it reports
  errors for required properties. Then Search Console, to see what
  Google actually crawled, since a client-rendered block or a cached
  page can differ from what I tested. Then the content rules: are the
  reviews behind the rating visible, does the marked price match the
  shown one, and are these reviews the business wrote about itself.
  If all of that is clean, it is eligible, and whether stars show is
  Google's choice per query."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "the markup is valid, so it is Google's bug". Valid, eligible
  and shown are three different states; the strong answer names all
  three and checks the content guidelines before touching code.
</div>
<p>
  <b>Follow-up: how would you stop this regressing?</b> "A unit test in
  the build that renders each template, parses every JSON-LD block,
  checks required properties and references, and compares name and
  price with the rendered text. Search Console's reports are the
  production alarm."
</p>

<h4>4. How do you add JSON-LD to a React or Next.js page safely?</h4>
<p>
  <b>Model answer.</b> "Build the object from the page's data on the
  server, serialise it with <code>JSON.stringify</code>, replace every
  <code>&lt;</code> with <code>\\u003c</code>, and render it into a
  <code>&lt;script type="application/ld+json"&gt;</code> with
  <code>dangerouslySetInnerHTML</code>, so it is in the HTML the server
  sends. One block per page with an <code>@graph</code>, and
  <code>@id</code> references for shared nodes such as the organisation."
</p>
<p>
  <b>Follow-up: why the replacement?</b> "Because the HTML parser ends
  a script element at the first <code>&lt;/script</code>, even inside a
  JSON string. Any value containing it, such as a review or a product
  description, would cut the block short, break the JSON, and leak the
  rest into the page, where an attacker could place their own script.
  <code>\\u003c</code> means the same character to
  <code>JSON.parse</code> but is invisible to the HTML parser."
</p>

<p><b>How to recognise a structured data question in the wild:</b></p>
<ul>
  <li>"Competitors have prices, stars or breadcrumbs in Google and we do not."</li>
  <li>Search Console reports errors such as a missing field in a Product or Breadcrumb report.</li>
  <li>A template you must change contains <code>application/ld+json</code>, <code>itemscope</code> or <code>itemprop</code>.</li>
  <li>Someone asks to "add schema", "add FAQ markup" or "add rich snippets" to a page.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Structured data is a
  labelled copy of the page's main facts in the schema.org vocabulary,
  written as JSON-LD built from the same data as the page. It has to
  match what the visitor sees. Validators tell me it is readable, the
  Rich Results Test tells me it is eligible, and only the search engine
  decides whether anything is shown."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain structured data as a graph of typed nodes and properties, and say who reads it.</li>
    <li>Use the schema.org hierarchy to pick the most specific true type, and say what a subtype inherits.</li>
    <li>Write a Product with a nested Offer in JSON-LD from memory, with a clean price, an ISO currency code and an availability URL.</li>
    <li>Mark the same product up in microdata, and say which element supplies each value and which item each <code>itemprop</code> belongs to.</li>
    <li>Use <code>@id</code> references and <code>@graph</code> to share one Organization between a site and an article, and explain a dangling reference.</li>
    <li>State the visible-content rule and name two ways markup drifts from the page.</li>
    <li>Explain why <code>&lt;</code> must be escaped in a JSON-LD block and how.</li>
    <li>Say what the Schema Markup Validator, the Rich Results Test and Search Console each check, and why none of them promises a rich result.</li>
  </ul>
</div>`,
};
