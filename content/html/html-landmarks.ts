import type { Chapter } from "../types";

export const htmlLandmarks: Chapter = {
  id: "html-landmarks",
  num: "I1",
  title: "Semantic landmarks & document outline",
  short: "Landmarks",
  levels: ["intermediate"],
  prerequisites: [
    "html-document-structure",
    "html-semantic-elements",
    "html-forms-basics",
    "functions-basics",
    "objects-arrays-basics",
  ],
  practice: ["ex-htmlland-role", "ex-htmlland-duplicates", "ex-htmlland-list", "ex-htmlland-skip"],
  ready: true,
  subtitle:
    "Regions a screen reader can list and jump to: which elements become landmarks, how to name them, and how to check.",
  body: `<h3>A landmark is a region you can jump to</h3>
<p>
  Almost every website repeats the same regions on every page: a strip
  across the top with the logo and the menu, the content unique to the
  page, perhaps a sidebar, and a footer of small links. A sighted
  visitor sees them at a glance and skips to the part they want.
  Someone listening through a screen reader cannot glance. Without
  help, the page arrives as one long stream, and the menu has to be
  stepped past again on every page.
</p>
<p>
  A <b>landmark</b> is the help. It is a region of the page that the
  browser announces by its job, such as "navigation" or "main", and
  that a screen reader user can list and jump to directly. Screen
  readers offer two ways in. The first is a <b>landmark key</b>: in
  NVDA on Windows, pressing <kbd>D</kbd> moves to the next landmark and
  <kbd>Shift</kbd>+<kbd>D</kbd> to the previous one, and JAWS has its
  own region keys. The second is a <b>list of landmarks</b>: NVDA's
  elements list, or VoiceOver's rotor on a Mac or an iPhone, shows every
  landmark on the page, and choosing one moves the reading position
  there.
</p>
<p>
  <a href="/html/html-semantic-elements">Text &amp; semantic elements</a>
  taught which element fits each region and why headings form the
  page's one real outline. This chapter is the other half: which of
  those elements become landmarks, how each gets a name, how a page
  with three menus stays usable, and how to check the result the way a
  screen reader user meets it.
</p>
<p>
  The browser does not hand your HTML to the screen reader. It builds a
  second tree alongside the DOM, the <b>accessibility tree</b>, where
  each node has a <b>role</b> (what it is: a link, a heading, a
  navigation region) and an <b>accessible name</b> (what it is called).
  Screen readers read that tree. A landmark is a node whose role is one
  of eight <b>landmark roles</b> defined by WAI-ARIA, the standard for
  roles and states:
</p>
<table>
  <tr><th>Landmark role</th><th>Region it marks</th><th>Usual HTML element</th></tr>
  <tr><td><code>banner</code></td><td>The site-wide strip at the top</td><td><code>header</code> at page level</td></tr>
  <tr><td><code>navigation</code></td><td>A major group of links</td><td><code>nav</code></td></tr>
  <tr><td><code>search</code></td><td>Search or filter controls</td><td><code>search</code></td></tr>
  <tr><td><code>main</code></td><td>The content this page exists for</td><td><code>main</code></td></tr>
  <tr><td><code>complementary</code></td><td>Supporting content, such as a sidebar</td><td><code>aside</code></td></tr>
  <tr><td><code>region</code></td><td>A named part worth listing</td><td><code>section</code> with a name</td></tr>
  <tr><td><code>form</code></td><td>A named group of form controls</td><td><code>form</code> with a name</td></tr>
  <tr><td><code>contentinfo</code></td><td>Site-wide information at the end</td><td><code>footer</code> at page level</td></tr>
</table>
<p>
  The tree itself, and every role that is not a landmark, belongs to
  <a href="/html/html-accessibility-fundamentals">Accessibility fundamentals</a>.
  Here you need only this: a landmark is a role plus, sometimes, a
  name, and you get it almost entirely by choosing the right element.
</p>

<figure>
  <svg viewBox="0 0 700 450" class="dg" role="img" aria-label="Wireframe of a blog page with every landmark marked, beside the landmark list a screen reader shows for it. The header is the banner and holds the Primary navigation and a search landmark. The main holds a Breadcrumb navigation, an article that is not a landmark, and a region named Comments holding a form named Leave a reply. A top-level aside is the complementary landmark Related posts. The footer is the contentinfo and holds the Footer navigation.">
    <g class="rough">
      <rect class="boxg" x="20" y="20" width="420" height="78" rx="8" />
      <rect class="box" x="32" y="50" width="196" height="36" rx="6" />
      <rect class="box" x="238" y="50" width="190" height="36" rx="6" />
      <rect class="boxg" x="20" y="110" width="292" height="232" rx="8" />
      <rect class="box" x="32" y="138" width="268" height="30" rx="6" />
      <rect class="box dash" x="32" y="178" width="268" height="62" rx="6" />
      <rect class="boxy" x="32" y="250" width="268" height="82" rx="6" />
      <rect class="box" x="44" y="284" width="244" height="38" rx="6" />
      <rect class="boxg" x="324" y="110" width="116" height="232" rx="8" />
      <rect class="boxg" x="20" y="354" width="420" height="78" rx="8" />
      <rect class="box" x="32" y="384" width="196" height="36" rx="6" />
      <rect class="box" x="470" y="20" width="210" height="412" rx="8" />
    </g>
    <text class="sm" x="32" y="40">header &#8594; banner</text>
    <text class="sm" x="130" y="73" text-anchor="middle">nav &#8594; navigation "Primary"</text>
    <text class="sm" x="333" y="73" text-anchor="middle">search &#8594; search</text>
    <text class="sm" x="32" y="130">main &#8594; main</text>
    <text class="sm" x="166" y="158" text-anchor="middle">nav &#8594; navigation "Breadcrumb"</text>
    <text class="sm" x="166" y="202" text-anchor="middle">article: not a landmark</text>
    <text class="sm" x="166" y="224" text-anchor="middle">its header and footer: none</text>
    <text class="sm" x="166" y="272" text-anchor="middle">section &#8594; region "Comments"</text>
    <text class="sm" x="166" y="308" text-anchor="middle">form &#8594; form "Leave a reply"</text>
    <text class="sm" x="382" y="200" text-anchor="middle">aside &#8594;</text>
    <text class="sm" x="382" y="220" text-anchor="middle">complementary</text>
    <text class="sm" x="382" y="240" text-anchor="middle">"Related posts"</text>
    <text class="sm" x="32" y="374">footer &#8594; contentinfo</text>
    <text class="sm" x="130" y="407" text-anchor="middle">nav &#8594; navigation "Footer"</text>
    <text class="lbl" x="575" y="50" text-anchor="middle">The landmark list</text>
    <text class="sm" x="486" y="90">banner</text>
    <text class="sm" x="506" y="120">navigation "Primary"</text>
    <text class="sm" x="506" y="150">search</text>
    <text class="sm" x="486" y="180">main</text>
    <text class="sm" x="506" y="210">navigation "Breadcrumb"</text>
    <text class="sm" x="506" y="240">region "Comments"</text>
    <text class="sm" x="526" y="270">form "Leave a reply"</text>
    <text class="sm" x="486" y="300">complementary</text>
    <text class="sm" x="506" y="320">"Related posts"</text>
    <text class="sm" x="486" y="350">contentinfo</text>
    <text class="sm" x="506" y="380">navigation "Footer"</text>
  </svg>
  <figcaption>The page on the left, the landmark list a screen reader builds from it on the right. Green regions are top-level landmarks; the dashed article is not a landmark at all, and indentation in the list shows a landmark nested inside another.</figcaption>
</figure>

<h3>From element to landmark role</h3>
<p>
  Three elements map to one role every time: <code>main</code>,
  <code>nav</code> and <code>search</code>. Five depend on where they
  sit or on having a name, and those five cause nearly every landmark
  bug. The rules come from HTML-AAM, the W3C standard for how each HTML
  element appears in the accessibility tree:
</p>
<table>
  <tr><th>Element</th><th>Landmark role</th><th>Condition</th></tr>
  <tr><td><code>main</code></td><td><code>main</code></td><td>Always</td></tr>
  <tr><td><code>nav</code></td><td><code>navigation</code></td><td>Always</td></tr>
  <tr><td><code>search</code></td><td><code>search</code></td><td>Always</td></tr>
  <tr><td><code>header</code></td><td><code>banner</code></td><td>Only when it is not inside <code>article</code>, <code>aside</code>, <code>main</code>, <code>nav</code> or <code>section</code></td></tr>
  <tr><td><code>footer</code></td><td><code>contentinfo</code></td><td>The same condition as <code>header</code></td></tr>
  <tr><td><code>aside</code></td><td><code>complementary</code></td><td>When it is not inside <code>article</code>, <code>aside</code>, <code>nav</code> or <code>section</code>, or when it has a name</td></tr>
  <tr><td><code>section</code></td><td><code>region</code></td><td>Only when it has an accessible name</td></tr>
  <tr><td><code>form</code></td><td><code>form</code></td><td>Only when it has an accessible name</td></tr>
  <tr><td><code>article</code>, <code>div</code></td><td>none</td><td><code>article</code> has a role, but it is not a landmark</td></tr>
</table>

<h4>Why header and footer depend on where they sit</h4>
<p>
  A <code>header</code> is "introductory content for the nearest
  section". Directly in <code>body</code>, that is the whole page, so
  it is the banner. Inside an <code>article</code>, it introduces only
  the article: title, author, date. If every article header on a blog
  index became a banner, the list would show twenty banners and the
  word would stop meaning "the top of the site". So a
  <code>header</code> or <code>footer</code> is a page landmark only
  when no ancestor is one of the five scoping elements
  <code>article</code>, <code>aside</code>, <code>main</code>,
  <code>nav</code> and <code>section</code>.
</p>
<p>
  <code>div</code> is not on that list: wrapping the site header in
  <code>&lt;div class="top"&gt;</code> for styling leaves it the
  banner. <code>main</code> is on it: a <code>header</code> inside
  <code>main</code> holding the page title introduces the main region,
  and is not a second banner. Chrome's tree shows such a header with a
  newer role, <code>sectionheader</code>, which is not a landmark.
</p>
<p>
  <code>aside</code> follows the same idea with a twist. A sidebar at
  page level, or inside <code>main</code>, is complementary. A pull
  quote inside an article relates only to that article, so it is not
  a landmark unless you name it, which says "this one is worth
  listing".
</p>

<div class="try">
  <pre><code>const SCOPING = ["article", "aside", "main", "nav", "section"];

<span class="c">// ancestors: the element's ancestors' tag names, nearest first</span>
function landmarkRole(tag, ancestors, name) {
  const scoped = ancestors.some((a) =&gt; SCOPING.includes(a));
  if (tag === "header") return scoped ? null : "banner";
  if (tag === "footer") return scoped ? null : "contentinfo";
  if (tag === "main") return "main";
  if (tag === "nav") return "navigation";
  if (tag === "section") return name ? "region" : null;
  return null;
}

console.log(landmarkRole("header", ["body"], ""));
console.log(landmarkRole("header", ["div", "body"], ""));
console.log(landmarkRole("header", ["article", "main", "body"], ""));
console.log(landmarkRole("footer", ["section", "body"], ""));
console.log(landmarkRole("section", ["main", "body"], ""));
console.log(landmarkRole("section", ["main", "body"], "Reviews"));</code></pre>
</div>
<p class="sub">
  It prints <code>banner</code>, <code>banner</code>, <code>null</code>,
  <code>null</code>, <code>null</code> and <code>region</code>: the
  <code>div</code> does not scope, the <code>article</code> and
  <code>section</code> do, and a section needs a name. Add the
  <code>aside</code>, <code>form</code> and <code>search</code> rules
  from the table, then check your version against the first exercise.
</p>

<h4>Names that turn a section or form into a landmark</h4>
<p>
  Many pages use <code>section</code> for every band and every group of
  cards. If each were a landmark, the list would be as long as the page
  and as useless as no list. So a <code>section</code> becomes a
  <code>region</code> only when you name it, and the name says this
  part is worth jumping to: "Reviews", "Pricing", "Comments". An
  unnamed <code>section</code> still groups its content; it just stays
  out of the landmark list.
</p>
<p>
  A <code>form</code> follows the same rule: a page can hold a dozen
  small forms (a newsletter box, a quantity picker), and only the
  important ones should be listed. The standard maps only a named
  <code>form</code> to the landmark, but browsers have not all followed
  it: Chrome still shows an unnamed <code>form</code> with role
  <code>form</code> in its tree. Name a form you want listed, and do not
  count on an unnamed one either appearing or staying out. Forms
  themselves are in <a href="/html/html-forms-basics">Forms basics</a>.
</p>

<h4>search, the newest landmark element</h4>
<p>
  For years the only way to mark a search area was
  <code>&lt;form role="search"&gt;</code>. The <code>search</code>
  element, added to the HTML standard in 2023, maps to the
  <code>search</code> landmark on its own. It wraps the controls; the
  <code>form</code> inside still does the submitting:
</p>
<pre><code>&lt;search&gt;
  &lt;form action="/search"&gt;
    &lt;label for="q"&gt;Search posts&lt;/label&gt;
    &lt;input id="q" name="q" type="search"&gt;
    &lt;button&gt;Search&lt;/button&gt;
  &lt;/form&gt;
&lt;/search&gt;</code></pre>
<p>
  Use it for filters too: the standard describes it as content for
  "performing a search or filtering operation", so a shop's facet panel
  belongs in one. A browser too old to know the element gives it no
  role, so the region is simply not listed there; teams supporting such
  browsers sometimes still write <code>role="search"</code> on the form.
</p>

<h3>Naming a landmark</h3>
<p>
  The role says what kind of region it is; the <b>accessible name</b>
  says which one. A screen reader announces both together, so a nav
  named "Breadcrumb" is read as something like "Breadcrumb,
  navigation", and in a landmark list the name is the only way to tell
  two navigation regions apart. A landmark can be named three ways,
  and when more than one is present the browser uses the first that
  gives a non-empty result:
</p>
<ol>
  <li><b><code>aria-labelledby</code></b>: one or more ids,
  separated by spaces. The name is the text of those elements, joined
  with spaces. It points at text already on the page, usually the
  region's own heading.</li>
  <li><b><code>aria-label</code></b>: a string written straight into
  the attribute. Use it when there is no visible text to point at, as
  with a menu that has no heading.</li>
  <li><b><code>title</code></b>: works as a last resort, but it also
  shows a hover tooltip, so it is rarely what you want.</li>
</ol>
<pre><code>&lt;section aria-labelledby="reviews-title"&gt;
  &lt;h2 id="reviews-title"&gt;Reviews&lt;/h2&gt;       <span class="c">&lt;!-- name: "Reviews" --&gt;</span>
  ...
&lt;/section&gt;

&lt;nav aria-label="Breadcrumb"&gt;              <span class="c">&lt;!-- name: "Breadcrumb" --&gt;</span>
  &lt;ol&gt;...&lt;/ol&gt;
&lt;/nav&gt;</code></pre>
<p>
  Prefer <code>aria-labelledby</code> whenever the region has a visible
  heading: the name matches what sighted users read, follows edits to
  the heading, and is translated with the page. An
  <code>aria-label</code> is invisible, so nobody notices when it goes
  stale, and some automatic translators skip attribute values.
</p>
<p>
  Keep names short. Do not put the role in the name: the screen reader
  already says "navigation", so <code>aria-label="Main navigation"</code>
  is heard as "Main navigation, navigation". Write
  <code>"Primary"</code>. And name the region, not its contents:
  "Related posts", not "A list of five posts you might like".
</p>
<p>
  One failure gives no error at all. If <code>aria-labelledby</code>
  points at an id that does not exist, the reference yields no text and
  the browser falls back to the next source as if the attribute were
  absent. A <code>section</code> with nothing else then has no name, and
  silently stops being a landmark.
</p>
<p>
  The predictions in this chapter end with a <b>lister</b> script:
  about thirty lines that apply this chapter's mapping and naming rules
  to the page above it and print the landmark list, indented by
  nesting. It is a simplified copy of what the browser computes (it
  ignores <code>role</code> attributes and CSS hiding), and you can
  predict without reading it.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict what the lister prints for these three regions</p>
  <pre><code>&lt;nav aria-label="Main navigation"&gt;&lt;a href="/"&gt;Home&lt;/a&gt;&lt;/nav&gt;
&lt;section aria-labelledby="reviews-title"&gt;
  &lt;h2 id="reviews-heading"&gt;Reviews&lt;/h2&gt;
&lt;/section&gt;
&lt;section aria-label="Shipping" aria-labelledby="ship-title"&gt;
  &lt;h2 id="ship-title"&gt;Delivery&lt;/h2&gt;
&lt;/section&gt;
&lt;script&gt;
// The landmark lister: the mapping rules from this chapter, as code
const SCOPE = "article, aside, main, nav, section";
function nameOf(el) {
  const ids = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
  const text = ids
    .map((id) =&gt; document.getElementById(id))
    .filter(Boolean)
    .map((ref) =&gt; ref.textContent.trim())
    .join(" ");
  return text || (el.getAttribute("aria-label") || el.title || "").trim();
}
function roleOf(el) {
  const named = nameOf(el) !== "";
  const scoped = el.parentElement.closest(SCOPE) !== null;
  switch (el.localName) {
    case "header": return scoped ? null : "banner";
    case "footer": return scoped ? null : "contentinfo";
    case "main": return "main";
    case "nav": return "navigation";
    case "search": return "search";
    case "aside":
      return named || !el.parentElement.closest("article, aside, nav, section") ? "complementary" : null;
    case "section": return named ? "region" : null;
    case "form": return named ? "form" : null;
    default: return null;
  }
}
function list(parent, depth) {
  for (const el of parent.children) {
    if (el.hidden) continue;
    const role = roleOf(el);
    if (role) {
      const name = nameOf(el);
      console.log("  ".repeat(depth) + role + (name ? ' "' + name + '"' : ""));
    }
    list(el, role ? depth + 1 : depth);
  }
}
list(document.body, 0);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>navigation "Main navigation"</code>, <code>region "Reviews"</code>, <code>region "Shipping"</code></li>
    <li data-choice="b"><code>navigation "Main navigation"</code>, <code>region "Delivery"</code></li>
    <li data-choice="c"><code>navigation "Main navigation"</code>, <code>region "Shipping"</code></li>
    <li data-choice="d"><code>navigation "Main navigation"</code>, <code>region</code>, <code>region "Delivery"</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The first section points at <code>reviews-title</code>, but the
      heading's id is <code>reviews-heading</code>. The reference finds
      nothing, there is no <code>aria-label</code> or
      <code>title</code> to fall back to, so the section has no name and
      is not a region at all: it vanishes from the list without any
      warning. The second section has both attributes, and
      <code>aria-labelledby</code> wins, so its name is the heading text
      "Delivery", not "Shipping". The nav is listed, but a screen reader
      would say "Main navigation, navigation": the role word belongs out
      of the name. Chrome's own accessibility tree gives the same three
      answers.
    </p>
  </div>
</div>

<h3>Several landmarks of the same kind</h3>
<p>
  A typical article page has four menus: the primary menu, a
  breadcrumb trail, a table of contents and a footer menu. All four are
  <code>nav</code>, so with no names the landmark list reads
  "navigation" four times, and the user must visit each to learn which
  is which. The fix: <b>when a role appears more than once, name each
  one, and make every role-and-name pair unique</b>. A landmark alone
  of its kind can stay unnamed; "main" or "search" is already clear.
</p>
<pre><code>&lt;header&gt;
  &lt;nav aria-label="Primary"&gt;...&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
  &lt;nav aria-label="Breadcrumb"&gt;...&lt;/nav&gt;
  &lt;article&gt;
    &lt;nav aria-labelledby="toc-title"&gt;
      &lt;h2 id="toc-title"&gt;On this page&lt;/h2&gt;
      ...
    &lt;/nav&gt;
  &lt;/article&gt;
&lt;/main&gt;
&lt;footer&gt;
  &lt;nav aria-label="Footer"&gt;...&lt;/nav&gt;
&lt;/footer&gt;</code></pre>
<p>
  The same goes for any repeated role: a site search and a table
  filter become "Site" and "Orders". Automated checkers such as axe have
  a rule for it: landmarks should have a unique role or a unique
  combination of role and name.
</p>
<p>
  The opposite mistake is as real. A <code>nav</code> is for a
  <em>major</em> block of links; three legal links in a footer or the
  tags under a post are fine as plain lists. Each extra landmark
  lengthens the list until users stop using it. A good page has a
  handful to a dozen landmarks, each somewhere a user might really want
  to go.
</p>

<h3>One main, one banner, one contentinfo</h3>
<p>
  Three landmarks describe the whole page, so a page has one of each.
  The HTML standard says a document must not have more than one
  <code>main</code> that is not hidden, and WAI-ARIA asks the same of
  <code>banner</code> and <code>contentinfo</code>. "Jump to main" is
  the landmark move people use most, and it only works with exactly one
  place to jump to.
</p>
<p>
  <code>main</code> also has a rule about position: its ancestors may
  only be <code>html</code>, <code>body</code>, <code>div</code>, an
  unnamed <code>form</code> and custom elements. The page's main
  content cannot be part of a sidebar, an article or the site header,
  so in practice <code>main</code> is a child of <code>body</code> or
  of one layout wrapper <code>div</code>.
</p>
<p>
  Single-page applications sometimes keep several views in the page and
  show one at a time. That is allowed if every <code>main</code> but
  one has the <code>hidden</code> attribute:
</p>
<pre><code>&lt;main id="inbox"&gt;...&lt;/main&gt;
&lt;main id="settings" hidden&gt;...&lt;/main&gt;   <span class="c">&lt;!-- not rendered, not in the tree --&gt;</span></code></pre>
<p>
  <code>display: none</code> also removes an element from the
  accessibility tree, but the standard's rule names the
  <code>hidden</code> attribute, so validators accept only that. Pages
  built from components, each with its own header, are already handled
  by the scoping rule: those headers sit inside an <code>article</code>
  or <code>section</code>. An <code>iframe</code> is the real exception:
  it holds a separate document, which may have its own
  <code>main</code> and <code>banner</code>.
</p>

<div class="predict" data-answer="a" data-run="html">
  <p class="predict__ask">Predict how many banner and contentinfo landmarks the lister finds</p>
  <pre><code>&lt;header&gt;&lt;a href="/"&gt;Shop&lt;/a&gt;&lt;/header&gt;
&lt;main&gt;
  &lt;header&gt;&lt;h1&gt;Your orders&lt;/h1&gt;&lt;/header&gt;
  &lt;article&gt;
    &lt;header&gt;&lt;h2&gt;Order 1042&lt;/h2&gt;&lt;/header&gt;
    &lt;p&gt;2 items&lt;/p&gt;
    &lt;footer&gt;Shipped on 20 December&lt;/footer&gt;
  &lt;/article&gt;
  &lt;footer&gt;Showing 1 of 1 orders&lt;/footer&gt;
&lt;/main&gt;
&lt;div class="page-end"&gt;
  &lt;footer&gt;&amp;copy; Shop&lt;/footer&gt;
&lt;/div&gt;
&lt;script&gt;
// The landmark lister: the mapping rules from this chapter, as code
const SCOPE = "article, aside, main, nav, section";
function nameOf(el) {
  const ids = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
  const text = ids
    .map((id) =&gt; document.getElementById(id))
    .filter(Boolean)
    .map((ref) =&gt; ref.textContent.trim())
    .join(" ");
  return text || (el.getAttribute("aria-label") || el.title || "").trim();
}
function roleOf(el) {
  const named = nameOf(el) !== "";
  const scoped = el.parentElement.closest(SCOPE) !== null;
  switch (el.localName) {
    case "header": return scoped ? null : "banner";
    case "footer": return scoped ? null : "contentinfo";
    case "main": return "main";
    case "nav": return "navigation";
    case "search": return "search";
    case "aside":
      return named || !el.parentElement.closest("article, aside, nav, section") ? "complementary" : null;
    case "section": return named ? "region" : null;
    case "form": return named ? "form" : null;
    default: return null;
  }
}
function list(parent, depth) {
  for (const el of parent.children) {
    if (el.hidden) continue;
    const role = roleOf(el);
    if (role) {
      const name = nameOf(el);
      console.log("  ".repeat(depth) + role + (name ? ' "' + name + '"' : ""));
    }
    list(el, role ? depth + 1 : depth);
  }
}
list(document.body, 0);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>banner</code>, <code>main</code>, <code>contentinfo</code>: one of each</li>
    <li data-choice="b"><code>banner</code>, <code>main</code>: the footer inside a <code>div</code> is not a landmark</li>
    <li data-choice="c">Two banners and two contentinfo landmarks, because <code>main</code> does not scope them</li>
    <li data-choice="d">Three banners and three contentinfo landmarks, one for each header and footer</li>
  </ul>
  <div class="predict__why">
    <p>
      Only the first <code>header</code> has no scoping ancestor, so it
      is the one banner. The header and footer inside
      <code>main</code> and the pair inside the <code>article</code> are
      all scoped and map to no landmark. The last footer sits in a
      <code>div</code>, which is not a scoping element, so it is still
      the page's contentinfo. Wrapping for layout is safe; nesting in
      <code>main</code>, <code>article</code> or <code>section</code>
      is what changes the role.
    </p>
  </div>
</div>

<h3>A page template with every landmark labelled</h3>
<p>
  Put the rules together and a typical content page falls into the
  same shape every time. This is the blog page from the figure, written
  out in full, with the same lister script under it, so you can change
  the markup and watch the landmark list change.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;a class="skip" href="#content"&gt;Skip to main content&lt;/a&gt;
&lt;header&gt;
  &lt;a href="/"&gt;Chai &amp;amp; Code&lt;/a&gt;
  &lt;nav aria-label="Primary"&gt;
    &lt;ul&gt;&lt;li&gt;&lt;a href="/posts"&gt;Posts&lt;/a&gt;&lt;/li&gt;&lt;li&gt;&lt;a href="/about"&gt;About&lt;/a&gt;&lt;/li&gt;&lt;/ul&gt;
  &lt;/nav&gt;
  &lt;search&gt;
    &lt;form action="/search"&gt;
      &lt;label for="q"&gt;Search posts&lt;/label&gt;
      &lt;input id="q" name="q" type="search"&gt;
    &lt;/form&gt;
  &lt;/search&gt;
&lt;/header&gt;
&lt;main id="content" tabindex="-1"&gt;
  &lt;nav aria-label="Breadcrumb"&gt;
    &lt;ol&gt;&lt;li&gt;&lt;a href="/"&gt;Home&lt;/a&gt;&lt;/li&gt;&lt;li&gt;&lt;a href="/posts"&gt;Posts&lt;/a&gt;&lt;/li&gt;&lt;/ol&gt;
  &lt;/nav&gt;
  &lt;article&gt;
    &lt;header&gt;
      &lt;h1&gt;Why landmarks still matter&lt;/h1&gt;
      &lt;p&gt;By Asha, 21 December&lt;/p&gt;
    &lt;/header&gt;
    &lt;p&gt;Body text.&lt;/p&gt;
    &lt;footer&gt;&lt;p&gt;Tagged: accessibility&lt;/p&gt;&lt;/footer&gt;
  &lt;/article&gt;
  &lt;section aria-labelledby="comments-title"&gt;
    &lt;h2 id="comments-title"&gt;Comments&lt;/h2&gt;
    &lt;form aria-labelledby="reply-title"&gt;
      &lt;h3 id="reply-title"&gt;Leave a reply&lt;/h3&gt;
      &lt;label for="msg"&gt;Comment&lt;/label&gt;
      &lt;textarea id="msg"&gt;&lt;/textarea&gt;
      &lt;button&gt;Post&lt;/button&gt;
    &lt;/form&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;aside aria-labelledby="related-title"&gt;
  &lt;h2 id="related-title"&gt;Related posts&lt;/h2&gt;
  &lt;ul&gt;&lt;li&gt;&lt;a href="/posts/skip-links"&gt;Skip links&lt;/a&gt;&lt;/li&gt;&lt;/ul&gt;
&lt;/aside&gt;
&lt;footer&gt;
  &lt;nav aria-label="Footer"&gt;
    &lt;a href="/privacy"&gt;Privacy&lt;/a&gt; &lt;a href="/contact"&gt;Contact&lt;/a&gt;
  &lt;/nav&gt;
  &lt;p&gt;&amp;copy; 2026 Chai &amp;amp; Code&lt;/p&gt;
&lt;/footer&gt;
&lt;script&gt;
// The landmark lister: the mapping rules from this chapter, as code
const SCOPE = "article, aside, main, nav, section";
function nameOf(el) {
  const ids = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
  const text = ids
    .map((id) =&gt; document.getElementById(id))
    .filter(Boolean)
    .map((ref) =&gt; ref.textContent.trim())
    .join(" ");
  return text || (el.getAttribute("aria-label") || el.title || "").trim();
}
function roleOf(el) {
  const named = nameOf(el) !== "";
  const scoped = el.parentElement.closest(SCOPE) !== null;
  switch (el.localName) {
    case "header": return scoped ? null : "banner";
    case "footer": return scoped ? null : "contentinfo";
    case "main": return "main";
    case "nav": return "navigation";
    case "search": return "search";
    case "aside":
      return named || !el.parentElement.closest("article, aside, nav, section") ? "complementary" : null;
    case "section": return named ? "region" : null;
    case "form": return named ? "form" : null;
    default: return null;
  }
}
function list(parent, depth) {
  for (const el of parent.children) {
    if (el.hidden) continue;
    const role = roleOf(el);
    if (role) {
      const name = nameOf(el);
      console.log("  ".repeat(depth) + role + (name ? ' "' + name + '"' : ""));
    }
    list(el, role ? depth + 1 : depth);
  }
}
list(document.body, 0);
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Run it, then break it on purpose: delete
  <code>aria-label="Footer"</code>, move the <code>aside</code> inside
  the <code>article</code>, or remove the <code>aria-labelledby</code>
  from the comments section, and watch which entries disappear, lose their names or move.
</p>
<p>
  Each choice has a reason. The skip link comes first, for keyboard
  users. The primary <code>nav</code> and the <code>search</code> sit in
  the <code>header</code>, so they nest under the banner. The breadcrumb
  is inside <code>main</code> because it belongs to this page. The
  article's <code>header</code> holds the <code>h1</code>. The comments
  section and its reply form are named by their visible headings. The
  sidebar is a sibling of <code>main</code>, not a child, which keeps
  "Related posts" out of the main content. The footer menu is named
  because the page now has three navigation landmarks.
</p>

<h4>Dry run: the landmark list of the template</h4>
<p>
  Walk the template in source order. For each element, find the
  ancestors that scope it, work out its name, apply the mapping table,
  and note how many landmarks it is nested inside. That count is its
  indentation in the list.
</p>
<table>
  <tr><th>Element</th><th>Scoping ancestors</th><th>Accessible name</th><th>Role</th><th>Depth</th></tr>
  <tr><td><code>a.skip</code></td><td>none</td><td>(a link)</td><td>not a landmark</td><td>&mdash;</td></tr>
  <tr><td><code>header</code></td><td>none</td><td>none</td><td><code>banner</code></td><td>0</td></tr>
  <tr><td><code>nav</code> in header</td><td>none (<code>header</code> does not scope)</td><td>"Primary" from <code>aria-label</code></td><td><code>navigation</code></td><td>1</td></tr>
  <tr><td><code>search</code></td><td>none</td><td>none</td><td><code>search</code></td><td>1</td></tr>
  <tr><td><code>form</code> in search</td><td>none</td><td>none</td><td>none, as it is unnamed (Chrome still shows <code>form</code>)</td><td>&mdash;</td></tr>
  <tr><td><code>main</code></td><td>none</td><td>none</td><td><code>main</code></td><td>0</td></tr>
  <tr><td><code>nav</code> in main</td><td><code>main</code></td><td>"Breadcrumb"</td><td><code>navigation</code> (nav always maps)</td><td>1</td></tr>
  <tr><td><code>article</code></td><td><code>main</code></td><td>none</td><td><code>article</code>, not a landmark</td><td>&mdash;</td></tr>
  <tr><td><code>header</code> in article</td><td><code>article</code>, <code>main</code></td><td>none</td><td>none</td><td>&mdash;</td></tr>
  <tr><td><code>footer</code> in article</td><td><code>article</code>, <code>main</code></td><td>none</td><td>none</td><td>&mdash;</td></tr>
  <tr><td><code>section</code></td><td><code>main</code></td><td>"Comments" from its <code>h2</code></td><td><code>region</code></td><td>1</td></tr>
  <tr><td><code>form</code> in section</td><td><code>section</code>, <code>main</code></td><td>"Leave a reply" from its <code>h3</code></td><td><code>form</code></td><td>2</td></tr>
  <tr><td><code>aside</code></td><td>none</td><td>"Related posts" from its <code>h2</code></td><td><code>complementary</code></td><td>0</td></tr>
  <tr><td><code>footer</code></td><td>none</td><td>none</td><td><code>contentinfo</code></td><td>0</td></tr>
  <tr><td><code>nav</code> in footer</td><td>none</td><td>"Footer"</td><td><code>navigation</code></td><td>1</td></tr>
</table>
<p class="sub">
  Ten landmarks, four at the top level. The lister prints exactly these
  ten, and Chrome's accessibility tree shows the same ten plus the
  unnamed search form. Two rows show the rules doing real work: the
  article's header and footer drop out because they are scoped, and
  the breadcrumb stays in even though it is scoped, because
  <code>nav</code> maps unconditionally.
</p>

<h3>The list follows source order</h3>
<p>
  A landmark list is built from the accessibility tree, and the tree
  follows the DOM. CSS can put a sidebar on the left, move the menu to
  the bottom on phones, or reorder grid areas, but the list (and the
  order a screen reader reads in, and the order the Tab key visits)
  stays in source order. That is usually fine, and sometimes it is a
  trap: when visual order and source order disagree, a sighted
  keyboard user watching the focus ring sees it jump around the screen.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">The filters draw on the left. Predict the landmark list</p>
  <pre><code>&lt;style&gt;
  .layout { display: flex; flex-direction: row-reverse; gap: 16px; }
  .layout &gt; * { border: 1px solid #99a; padding: 8px; }
&lt;/style&gt;
&lt;div class="layout"&gt;
  &lt;main&gt;&lt;h1&gt;Phones&lt;/h1&gt;&lt;p&gt;24 results&lt;/p&gt;&lt;/main&gt;
  &lt;aside aria-label="Filters"&gt;&lt;p&gt;Brand, price&lt;/p&gt;&lt;/aside&gt;
&lt;/div&gt;
&lt;script&gt;
// The landmark lister: the mapping rules from this chapter, as code
const SCOPE = "article, aside, main, nav, section";
function nameOf(el) {
  const ids = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
  const text = ids
    .map((id) =&gt; document.getElementById(id))
    .filter(Boolean)
    .map((ref) =&gt; ref.textContent.trim())
    .join(" ");
  return text || (el.getAttribute("aria-label") || el.title || "").trim();
}
function roleOf(el) {
  const named = nameOf(el) !== "";
  const scoped = el.parentElement.closest(SCOPE) !== null;
  switch (el.localName) {
    case "header": return scoped ? null : "banner";
    case "footer": return scoped ? null : "contentinfo";
    case "main": return "main";
    case "nav": return "navigation";
    case "search": return "search";
    case "aside":
      return named || !el.parentElement.closest("article, aside, nav, section") ? "complementary" : null;
    case "section": return named ? "region" : null;
    case "form": return named ? "form" : null;
    default: return null;
  }
}
function list(parent, depth) {
  for (const el of parent.children) {
    if (el.hidden) continue;
    const role = roleOf(el);
    if (role) {
      const name = nameOf(el);
      console.log("  ".repeat(depth) + role + (name ? ' "' + name + '"' : ""));
    }
    list(el, role ? depth + 1 : depth);
  }
}
list(document.body, 0);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>complementary "Filters"</code> then <code>main</code>, in the order they are drawn</li>
    <li data-choice="b"><code>main</code> then <code>complementary "Filters"</code>, in source order</li>
    <li data-choice="c">Only <code>main</code>, because an <code>aside</code> inside a <code>div</code> is not top-level</li>
    <li data-choice="d"><code>main</code> with <code>complementary "Filters"</code> nested inside it</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>row-reverse</code> moves the boxes on screen but not in the
      DOM, and the list follows the DOM: <code>main</code> first. The
      <code>div</code> is not a landmark, so it does not nest anything,
      and an <code>aside</code> with no scoping ancestor is
      complementary whatever wrapper it sits in. Whether "main first,
      filters second" is the right reading order is a design decision;
      making it is fine, but make it in the source, not with CSS.
    </p>
  </div>
</div>

<h3>Headings inside landmarks</h3>
<p>
  Landmarks and headings are two maps of the same page. Landmarks are
  coarse: "where is the main content, where is the menu". Headings are
  fine: "where in the main content is the part about refunds". Surveys
  of screen reader users regularly find headings the most used way to
  find content, ahead of landmarks, so a page needs good headings first
  and landmarks on top. Four rules fit the maps together.
</p>
<ul>
  <li><b>The <code>h1</code> goes in <code>main</code>.</b> It is the
  title of this page, and "jump to main, read the first heading" is how
  many users orient themselves. The site name in the banner is usually
  a link, not the <code>h1</code>.</li>
  <li><b>Landmarks do not restart heading levels.</b> The
  <a href="/html/html-semantic-elements">semantic elements chapter</a>
  showed that the outline is built from heading levels alone; an
  <code>h2</code> inside an <code>aside</code> is still an
  <code>h2</code> in the page's one outline. Number headings by their
  place in the whole page.</li>
  <li><b>Name a region by its heading.</b> When a <code>section</code>,
  <code>aside</code> or <code>form</code> starts with a heading,
  <code>aria-labelledby</code> pointing at it gives one name that
  serves both maps.</li>
  <li><b>Navigation regions rarely need headings.</b> A menu named with
  <code>aria-label</code> is already findable; a visually hidden
  <code>h2</code> "Site menu" for heading users is a reasonable extra,
  not a requirement.</li>
</ul>
<p>
  This is what the <b>document outline</b> means today. The outline
  algorithm that promised to compute heading levels from nested
  sections was never implemented by browsers, so the outline users get
  is these two lists: headings, built from levels, and landmarks, built
  from roles and names.
</p>

<h3>Skip links still matter</h3>
<p>
  If landmarks let screen reader users jump past the menu, why do good
  sites still start with a "Skip to main content" link? Because
  landmarks only help people whose software exposes them. A sighted
  keyboard user, tabbing because of a motor disability, an injury or
  preference, has no landmark keys: browsers do not offer landmark
  navigation themselves, and few people install extensions that add
  it. For them, a header with thirty links means thirty presses of
  <kbd>Tab</kbd> on every page.
</p>
<p>
  WCAG, the guidelines most accessibility laws point to, makes this a
  Level A requirement, success criterion 2.4.1 Bypass Blocks: there
  must be a way to skip blocks repeated on many pages. Landmarks,
  headings or a skip link can meet it, but only the skip link helps
  the keyboard-only user, so offer both.
</p>
<p>
  A skip link is an ordinary in-page link, placed as the first
  focusable element in <code>body</code>, pointing at the id of
  <code>main</code>:
</p>
<ul>
  <li><b>First in the source</b>, so the first <kbd>Tab</kbd> on the
  page reaches it.</li>
  <li><b>Hidden until focused, never removed.</b> Move it off-screen
  or above the viewport and bring it back on <code>:focus</code>.
  <code>display: none</code> or <code>visibility: hidden</code> would
  take it out of the Tab order, which defeats the point.</li>
  <li><b>Pointing at <code>main</code></b>, not at the
  <code>h1</code> or the first paragraph, so it survives redesigns of
  the content.</li>
  <li><b>Optionally <code>tabindex="-1"</code> on the target.</b>
  Current browsers move the "where Tab continues from" point to
  <code>main</code> even without it. With it, <code>main</code> really
  receives focus, so a screen reader announces the jump, and older
  browsers that only scrolled move focus too.</li>
</ul>

<div class="try" data-run="html">
  <pre><code>&lt;style&gt;
  .skip { position: absolute; left: 8px; top: 8px; padding: 6px 10px;
          background: #fff; border: 2px solid #335; transform: translateY(-200%); }
  .skip:focus { transform: none; }
&lt;/style&gt;
&lt;a class="skip" href="#content"&gt;Skip to main content&lt;/a&gt;
&lt;header&gt;
  &lt;nav aria-label="Primary"&gt;
    &lt;a href="#a"&gt;Posts&lt;/a&gt; &lt;a href="#b"&gt;Talks&lt;/a&gt; &lt;a href="#c"&gt;About&lt;/a&gt; &lt;a href="#d"&gt;Contact&lt;/a&gt;
  &lt;/nav&gt;
&lt;/header&gt;
&lt;main id="content" tabindex="-1"&gt;
  &lt;h1&gt;Welcome&lt;/h1&gt;
  &lt;p&gt;Read the &lt;a href="#e"&gt;first post&lt;/a&gt;.&lt;/p&gt;
&lt;/main&gt;
&lt;script&gt;
  document.addEventListener("focusin", (event) =&gt; {
    const el = event.target;
    console.log("focus:", el.localName + (el.id ? "#" + el.id : ""), "-", el.textContent.trim().split("\n")[0]);
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Click inside the preview near the top, then press <kbd>Tab</kbd>: the
  hidden link slides in. Press <kbd>Enter</kbd>, then <kbd>Tab</kbd>
  again, and focus lands on "first post", skipping the four menu links.
  The console shows each step. Remove <code>tabindex="-1"</code> from <code>main</code>
  and run again: <code>main</code> no longer reports focus, but the next
  <kbd>Tab</kbd> still lands on "first post".
</p>
<p>
  Extra skip links ("Skip to search") are one more stop for every
  keyboard user, so add them only when a second region is visited
  often; the link to <code>main</code> is the one that matters.
</p>

<h3>Testing landmarks</h3>
<p>
  Landmarks are invisible, so they break silently: a refactor wraps the
  page in a <code>section</code>, a typo breaks an
  <code>aria-labelledby</code>, and nothing looks different. Test at
  three levels.
</p>
<p>
  <b>1. The browser's accessibility tree.</b> In Chrome and Edge,
  select an element in the Elements panel and open the Accessibility
  pane: it shows the computed role and name, and an option there
  switches to a full-page tree. Firefox has an Accessibility tab with
  the whole tree; Safari shows role and name in the Elements sidebar.
  This is the ground truth the screen reader receives.
</p>
<p>
  <b>2. A screen reader's landmark list.</b> The tree tells you what
  is exposed; a screen reader tells you what it is like to use. NVDA on
  Windows (free): press
  <kbd>Insert</kbd>+<kbd>F7</kbd> for the elements list and choose
  Landmarks, or press <kbd>D</kbd> to move landmark by landmark.
  VoiceOver on a Mac: turn it on with <kbd>Command</kbd>+<kbd>F5</kbd>,
  open the rotor with <kbd>Control</kbd>+<kbd>Option</kbd>+<kbd>U</kbd>
  and arrow to Landmarks. Read the list as a stranger would: can you
  tell every entry apart, and is every region you would want in it?
</p>
<p>
  <b>3. Automated checks.</b> Tools built on axe-core (the axe
  extension, and Lighthouse's accessibility audit, which uses it) check
  the mechanical rules: one main landmark, no duplicate banner or
  contentinfo, both at the top level, unique role-and-name pairs, and
  all content inside some landmark. They cannot judge whether
  "Primary" is a good name; the screen reader pass is for that.
</p>
<p>
  A short checklist for any page: one <code>main</code>; the banner and
  contentinfo directly in <code>body</code> (or a plain wrapper);
  every repeated role named, with no role word in the names; every
  named <code>section</code> genuinely worth jumping to; nothing
  important left outside all landmarks; and a skip link that works
  with the keyboard alone.
</p>

<h3>Common mistakes</h3>
<p>
  <b>Everything in a section.</b> A page builder wraps every band in
  <code>section</code>, then someone names each one "for
  accessibility", and the list fills with "Hero", "Features", "Logos".
  Unnamed, those were harmless wrappers; named, they bury the landmarks
  that matter. Name a section only if it would go in a table of
  contents.
</p>
<p>
  <b>Landmark roles on <code>div</code> when an element exists.</b>
  <code>&lt;div role="navigation"&gt;</code> works, and older code is
  full of it from before HTML had these elements. Today the first rule
  of ARIA applies: if a native element has the meaning, use it. It is
  shorter, needs no ARIA knowledge from the next developer, and brings
  its scoping rules. <code>&lt;nav role="navigation"&gt;</code> is
  harmless but redundant. ARIA roles in general are the subject of
  <a href="/html/html-accessibility-depth">Accessibility in depth</a>.
</p>
<p>
  <b>Duplicate unlabelled navs.</b> Three <code>nav</code> elements and
  no names give a list of three identical entries. Name every one as
  soon as there are two.
</p>
<p>
  <b>The role word in the name.</b>
  <code>aria-label="Primary navigation"</code> on a <code>nav</code> is
  heard as "Primary navigation, navigation". Drop the role word.
</p>
<p>
  <b>The banner nested in main.</b> A layout renders
  <code>&lt;main&gt;&lt;header&gt;...</code> and the site loses its
  banner, because a header inside <code>main</code> is scoped.
</p>
<p>
  <b>Two visible mains.</b> A framework layout renders
  <code>main</code> and a page component inside it renders another.
  Keep one; make the inner one a <code>div</code>.
</p>
<p>
  <b>Content outside every landmark.</b> A promo strip or announcement
  placed straight in <code>body</code> belongs to no region, and a user
  moving by landmarks never hears it. Put it inside the region it
  belongs to, or give it a named region of its own.
</p>
<p>
  <b>A name with no visible counterpart.</b>
  <code>aria-label="Products"</code> on a section headed "Our range"
  gives sighted and blind users different words for one thing. Point
  at the heading instead.
</p>

<h3>Interview questions</h3>
<p>
  Landmarks come up in front-end interviews under "how do you make a
  page accessible", usually as one of these.
</p>

<h4>1. What is a landmark, and how do you create one?</h4>
<p>
  <b>Model answer.</b> "A region whose role marks it as a navigation
  target, such as banner, navigation, main, complementary or
  contentinfo. Screen reader users list landmarks or jump between them
  with a key, <kbd>D</kbd> in NVDA. I create them with native elements:
  <code>header</code>, <code>nav</code>, <code>main</code>,
  <code>aside</code>, <code>footer</code> and <code>search</code>, plus
  <code>section</code> or <code>form</code> with an accessible name.
  ARIA roles on a <code>div</code> work too, but only where the element
  cannot be used."
</p>
<p>
  <b>Follow-up: is every <code>header</code> a banner?</b> "No, only
  one with no <code>article</code>, <code>aside</code>,
  <code>main</code>, <code>nav</code> or <code>section</code> ancestor.
  Inside those it introduces just that part, so it maps to no landmark.
  The same rule decides whether a <code>footer</code> is contentinfo. A
  wrapper <code>div</code> does not count, so layout wrappers are
  safe."
</p>

<h4>2. A page has three nav elements. What do you do?</h4>
<p>
  <b>Model answer.</b> "Give each a unique accessible name, or the
  landmark list says navigation three times. With a visible heading I
  use <code>aria-labelledby</code>; otherwise <code>aria-label</code>,
  with short names like Primary, Breadcrumb and Footer, leaving out the
  word navigation, which the screen reader already says. I also check
  all three are major navigation; small groups of links do not need
  <code>nav</code>."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates answer "add <code>role="navigation"</code>" or name
  each one "... navigation". The first adds a role that is already
  there; the second makes the screen reader say the word twice. The
  question is about names, unique ones.
</div>
<p>
  <b>Follow-up: why prefer <code>aria-labelledby</code> over
  <code>aria-label</code>?</b> "It reuses visible text, so everyone
  gets the same words, the name follows edits to the heading, and it is
  translated with the page. <code>aria-label</code> is hidden text that
  goes stale unnoticed, and some translators skip attributes. A missing
  id makes the name fall back silently, so I check it in the
  accessibility tree."
</p>

<h4>3. If landmarks exist, why add a skip link?</h4>
<p>
  <b>Model answer.</b> "Landmarks help only users whose software
  exposes them, mainly screen reader users. A sighted keyboard user has
  no landmark keys in the browser, so without a skip link they tab
  through every menu link on every page. WCAG 2.4.1 Bypass Blocks
  accepts landmarks, but the skip link is what serves keyboard users:
  the first focusable element, visible on focus, pointing at
  <code>main</code>'s id."
</p>
<p>
  <b>Follow-up: how do you hide it?</b> "Move it out of view until it
  has focus, with a transform or off-screen position that
  <code>:focus</code> undoes. Never <code>display: none</code> or
  <code>visibility: hidden</code>, which remove it from the Tab order.
  I add <code>tabindex="-1"</code> to <code>main</code> so focus really
  moves there and a screen reader announces it."
</p>

<h4>4. How many main elements can a page have?</h4>
<p>
  <b>Model answer.</b> "One visible one. The standard allows more only
  if all but one have the <code>hidden</code> attribute, as single-page
  apps do for views. It also may not sit inside <code>article</code>,
  <code>aside</code>, <code>header</code>, <code>footer</code>,
  <code>nav</code> or <code>section</code>; it belongs in
  <code>body</code> or a plain wrapper. Banner and contentinfo follow
  the same one-per-page idea."
</p>
<p>
  <b>Follow-up: how would you check a large site?</b> "Run axe-core in
  the test suite or CI: it checks for one main, no duplicate banner or
  contentinfo, top-level placement and unique landmark names. Then
  spot-check each template with NVDA's elements list or the VoiceOver
  rotor, because no tool can judge whether a name makes sense."
</p>

<p><b>How to recognise a landmark question in the wild:</b></p>
<ul>
  <li>An audit reports "document should have one main landmark", "landmarks should have a unique role or role/label combination" or "all page content should be contained by landmarks".</li>
  <li>A screen reader user says they cannot find the menu, or that the page has "too many regions".</li>
  <li>The landmark list shows several identical "navigation" entries.</li>
  <li>Code with <code>div role="main"</code>, <code>div role="navigation"</code> or <code>form role="search"</code>: written before the elements existed, and a candidate for updating.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Landmarks are the
  regions a screen reader can list and jump to. I get them from native
  elements: one <code>main</code>, a <code>header</code> and
  <code>footer</code> directly in body for banner and contentinfo,
  <code>nav</code>, <code>aside</code> and <code>search</code>, and
  <code>section</code> or <code>form</code> only when I name them.
  Every repeated role gets a unique name, preferably from a visible
  heading, without the role word. And I still add a skip link, because
  keyboard users have no landmark keys."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>List the eight landmark roles and the HTML element that produces each one.</li>
    <li>Say exactly when a <code>header</code> is a banner and a <code>footer</code> is contentinfo, and why a wrapper <code>div</code> does not change it.</li>
    <li>Explain why <code>section</code> and <code>form</code> need a name to become landmarks, and what goes wrong when every section is named.</li>
    <li>Name a landmark three ways, say which wins, and say what happens when <code>aria-labelledby</code> points at a missing id.</li>
    <li>Label four <code>nav</code> elements on one page so the landmark list is clear, without repeating the role word.</li>
    <li>State the rules for <code>main</code>: how many, where it may sit, and how single-page apps keep extra views.</li>
    <li>Build a skip link that is hidden until focused, and explain why landmarks do not make it unnecessary.</li>
    <li>Check a page's landmarks in the browser's accessibility tree and in one screen reader's landmark list.</li>
  </ul>
</div>
`,
};
