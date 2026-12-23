import type { Chapter } from "../types";

export const htmlSemanticElements: Chapter = {
  id: "html-semantic-elements",
  num: "B2",
  title: "Text & semantic elements",
  short: "Semantic elements",
  levels: ["beginner"],
  prerequisites: ["html-document-structure", "functions-basics", "objects-arrays-basics"],
  practice: [
    "ex-htmlsem-heading-skips",
    "ex-htmlsem-outline-tree",
    "ex-htmlsem-choose-container",
    "ex-htmlsem-list-numbers",
    "ex-htmlsem-datetime",
  ],
  ready: true,
  subtitle: "Pick each element for what the content is, never for how it looks. CSS handles the looks.",
  body: `<h3>Semantics means the element says what the content is</h3>
<p>
  <a href="/html/html-document-structure">Document structure &amp; the parser</a>
  built the skeleton of a page: the doctype, <code>html</code>,
  <code>head</code> and <code>body</code>, and how the parser turns
  bytes into a tree. This chapter fills the <code>body</code>. The
  question it answers for every piece of content is short: which element
  should this be?
</p>
<p>
  Start with two lines that can be made to look exactly the same:
</p>
<pre><code>&lt;div class="title"&gt;Masala chai, done properly&lt;/div&gt;

&lt;h1&gt;Masala chai, done properly&lt;/h1&gt;</code></pre>
<p>
  With CSS the two can look identical. The difference is what each one
  <em>claims</em>. The HTML standard defines a meaning for every
  element: <code>h1</code> means "the top-level heading of this
  content", while <code>div</code> means nothing at all. Semantic HTML is
  markup where each element is chosen because its defined meaning
  matches the content.
</p>
<p>
  The person looking at the screen is only one reader of your page.
  There are at least four others, and none of them can see your CSS.
</p>
<ul>
  <li>
    <b>The browser.</b> It gives meaningful elements behaviour for free:
    an <code>ol</code> numbers its items, a <code>button</code> can be
    reached with Tab and pressed with Enter. Reader views lean on the
    structure to tell the article from the menu.
  </li>
  <li>
    <b>Assistive technology.</b> The browser turns your elements into a
    second tree that screen readers and other tools read, where each node
    has a role such as "heading, level 2" or "list, 4 items". A screen
    reader user can press one key to jump from heading to heading, or
    pull up a list of every heading on the page and pick one. A page of
    <code>div</code>s gives them nothing to jump to.
    <a href="/html/html-accessibility-fundamentals">Accessibility fundamentals</a>
    looks at that tree in detail.
  </li>
  <li>
    <b>Search engines and other machines.</b> Crawlers, link previews and
    extensions read the markup as clues: which text is the main content,
    what the page is about, which block is the repeated navigation. It is
    not a ranking trick; it removes guesswork.
  </li>
  <li>
    <b>Other developers.</b> <code>&lt;nav&gt;</code> tells the next
    person more than <code>&lt;div class="nav-wrapper-2"&gt;</code>, and
    test tools that find elements by role ("the button called Save") work
    only when the roles are real.
  </li>
</ul>

<figure>
  <svg viewBox="0 0 680 330" class="dg" role="img" aria-label="One piece of markup in the middle, read by four readers: the browser, assistive technology, search engines and tools, and other developers, each taking something different from it">
    <g class="rough">
      <rect class="boxy" x="230" y="125" width="220" height="80" rx="8" />
      <rect class="box" x="20" y="20" width="250" height="70" rx="8" />
      <rect class="box" x="410" y="20" width="250" height="70" rx="8" />
      <rect class="box" x="20" y="240" width="250" height="70" rx="8" />
      <rect class="box" x="410" y="240" width="250" height="70" rx="8" />
    </g>
    <line class="ln" x1="270" y1="125" x2="210" y2="94" marker-end="url(#arrow)" />
    <line class="ln" x1="410" y1="125" x2="470" y2="94" marker-end="url(#arrow)" />
    <line class="ln" x1="270" y1="205" x2="210" y2="236" marker-end="url(#arrow)" />
    <line class="ln" x1="410" y1="205" x2="470" y2="236" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="160" text-anchor="middle" style="font-size:15px">&lt;h2&gt;Steps&lt;/h2&gt;</text>
    <text class="lbl" x="340" y="182" text-anchor="middle" style="font-size:15px">&lt;ol&gt;&lt;li&gt;…&lt;/li&gt;&lt;/ol&gt;</text>
    <text class="lbl" x="145" y="48" text-anchor="middle" style="font-size:15px">Browser</text>
    <text class="sm" x="145" y="70" text-anchor="middle">numbers the steps, styles the heading</text>
    <text class="lbl" x="535" y="48" text-anchor="middle" style="font-size:15px">Assistive technology</text>
    <text class="sm" x="535" y="70" text-anchor="middle">"heading level 2", "list, 4 items"</text>
    <text class="lbl" x="145" y="268" text-anchor="middle" style="font-size:15px">Search engines and tools</text>
    <text class="sm" x="145" y="290" text-anchor="middle">this part is about the steps</text>
    <text class="lbl" x="535" y="268" text-anchor="middle" style="font-size:15px">Other developers</text>
    <text class="sm" x="535" y="290" text-anchor="middle">reads the intent without the CSS</text>
  </svg>
  <figcaption>One piece of markup, five readers counting the person at the screen. Only that person sees the CSS; the other four go by the elements.</figcaption>
</figure>

<p>
  The right element usually removes code, because numbering, keyboard
  handling and roles come with it. The only cost is learning the
  vocabulary, which is what the rest of this chapter does.
</p>
<div class="sticky mint">
  <span class="ttl">Rule</span> Pick the element for what the content
  <em>is</em>, then use CSS for how it should <em>look</em>. Never pick
  <code>h3</code> because it is the right size, or <code>blockquote</code>
  because it indents.
</div>

<h3>Headings build the real outline</h3>
<p>
  HTML has six heading elements, <code>h1</code> to <code>h6</code>. The
  number is the heading's <b>rank</b>. An <code>h2</code> starts a
  subsection of the nearest <code>h1</code> above it, an
  <code>h3</code> starts a subsection of the nearest <code>h2</code>
  above it, and so on. Read only the headings, in order, and you get the
  page's table of contents. That list is the <b>outline</b>, and it is
  exactly what a screen reader's heading list shows: each heading's
  text with its level.
</p>
<pre><code>&lt;h1&gt;Kitchen notes&lt;/h1&gt;
  &lt;h2&gt;Breakfast&lt;/h2&gt;
    &lt;h3&gt;Poha&lt;/h3&gt;
  &lt;h2&gt;Dinner&lt;/h2&gt;
    &lt;h3&gt;Dal&lt;/h3&gt;
    &lt;h3&gt;Rice&lt;/h3&gt;</code></pre>
<p class="sub">
  The indentation is only for you. The browser ignores it: the levels
  alone decide the structure.
</p>

<h4>The outline algorithm that never shipped</h4>
<p>
  For years the HTML specification described a different idea: the
  sectioning elements of the next section (<code>article</code>,
  <code>aside</code>, <code>nav</code>, <code>section</code>) would each
  create a new level, so you could write <code>h1</code> everywhere and
  let the browser work out the depth. Tutorials taught it.
</p>
<p>
  No browser and no screen reader ever implemented it. An
  <code>h1</code> inside three nested sections was always exposed as
  "heading level 1", so those pages gave screen reader users a flat list.
  The algorithm was taken out of the standard, which now says heading
  levels define the structure. A leftover made it worse: default styles
  shrank an <code>h1</code> nested in sectioning elements, so the pattern
  <em>looked</em> right while sounding wrong. Browsers have been removing
  those styles, so do not rely on them either way.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the heading levels a screen reader lists</p>
  <pre><code>&lt;body&gt;
  &lt;h1&gt;Field guide&lt;/h1&gt;
  &lt;section&gt;
    &lt;h1&gt;Birds&lt;/h1&gt;
    &lt;article&gt;
      &lt;h1&gt;Kingfisher&lt;/h1&gt;
    &lt;/article&gt;
  &lt;/section&gt;
&lt;/body&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1, 2, 3</code></li>
    <li data-choice="b"><code>1, 1, 1</code></li>
    <li data-choice="c"><code>1</code> only: the other two are inside sections</li>
    <li data-choice="d"><code>1, 2, 2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The level is the number in the tag, wherever the heading sits.
      Choice a is what the old outline algorithm promised, and it never
      happened. To get 1, 2, 3, write <code>h1</code>, <code>h2</code>,
      <code>h3</code>.
    </p>
  </div>
</div>

<h4>Five rules for headings</h4>
<ol>
  <li>
    <b>Choose the level by position in the outline, not by size.</b>
    Want a small heading? Write the correct level and shrink it in CSS.
  </li>
  <li>
    <b>Do not skip levels on the way down.</b> An <code>h2</code>
    followed by an <code>h4</code> leaves a hole: the listener hears
    "heading level 4" and wonders what they missed. Going back
    <em>up</em> by any amount is fine; it just closes subsections.
  </li>
  <li>
    <b>Use one <code>h1</code> that names the page's main content.</b>
    The standard allows more, but several flatten the outline, and most
    accessibility guidance recommends one. On a recipe page it is the
    recipe's name, not the site's logo.
  </li>
  <li>
    <b>A heading must head something.</b> A tagline or subtitle is a
    <code>p</code>; to keep it with its heading, wrap both in
    <code>hgroup</code>:
    <code>&lt;hgroup&gt;&lt;h1&gt;Chai Corner&lt;/h1&gt;&lt;p&gt;Tea, slowly&lt;/p&gt;&lt;/hgroup&gt;</code>.
  </li>
  <li>
    <b>Reusable pieces take their level from outside.</b> A card cannot
    know whether it sits under an <code>h2</code> or an <code>h3</code>,
    so let the page pass the level in.
  </li>
</ol>

<h4>Dry run: turning a list of headings into an outline</h4>
<p>
  Heading audits, and this chapter's exercises, rebuild the outline with
  a <b>stack</b> of open levels. For each heading: pop every level
  greater than or equal to it (those subsections are closed), the level
  left on top is the parent, then push. Its depth is the number of
  entries below it. Separately, a heading is a <b>skip</b> if its level
  is more than one deeper than the heading before it (the start counts
  as level 0).
</p>
<table>
  <tr><th>Step</th><th>Heading</th><th>Stack before</th><th>Popped</th><th>Parent</th><th>Stack after</th><th>Depth</th><th>Skip?</th></tr>
  <tr><td>1</td><td><code>h1</code> Kitchen notes</td><td>empty</td><td>nothing</td><td>none (root)</td><td>1</td><td>0</td><td>no: 1 = 0 + 1</td></tr>
  <tr><td>2</td><td><code>h2</code> Breakfast</td><td>1</td><td>nothing</td><td>Kitchen notes</td><td>1, 2</td><td>1</td><td>no</td></tr>
  <tr><td>3</td><td><code>h4</code> Poha</td><td>1, 2</td><td>nothing</td><td>Breakfast</td><td>1, 2, 4</td><td>2</td><td><b>yes: 4 &gt; 2 + 1</b></td></tr>
  <tr><td>4</td><td><code>h2</code> Dinner</td><td>1, 2, 4</td><td>4, then 2</td><td>Kitchen notes</td><td>1, 2</td><td>1</td><td>no: going up is fine</td></tr>
  <tr><td>5</td><td><code>h3</code> Dal</td><td>1, 2</td><td>nothing</td><td>Dinner</td><td>1, 2, 3</td><td>2</td><td>no</td></tr>
  <tr><td>6</td><td><code>h3</code> Rice</td><td>1, 2, 3</td><td>3</td><td>Dinner</td><td>1, 2, 3</td><td>2</td><td>no</td></tr>
  <tr><td>7</td><td><code>h2</code> Shopping list</td><td>1, 2, 3</td><td>3, then 2</td><td>Kitchen notes</td><td>1, 2</td><td>1</td><td>no</td></tr>
</table>
<p class="sub">
  Step 3 is the interesting one. Poha still lands under Breakfast at
  depth 2, because the stack ignores the hole. A screen reader does not:
  it announces "heading level 4". The outline survives the skip; the
  listener's experience does not.
</p>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Tree built in the dry run: Kitchen notes at the root, with Breakfast, Dinner and Shopping list as children; Poha under Breakfast, marked as a skip from level 2 to 4; Dal and Rice under Dinner">
    <g class="rough">
      <rect class="boxg" x="250" y="20" width="180" height="44" rx="8" />
      <rect class="box" x="40" y="120" width="170" height="44" rx="8" />
      <rect class="box" x="255" y="120" width="170" height="44" rx="8" />
      <rect class="box" x="470" y="120" width="170" height="44" rx="8" />
      <rect class="boxr" x="40" y="225" width="170" height="44" rx="8" />
      <rect class="box" x="230" y="225" width="100" height="44" rx="8" />
      <rect class="box" x="350" y="225" width="100" height="44" rx="8" />
    </g>
    <line class="ln" x1="300" y1="64" x2="135" y2="116" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="64" x2="340" y2="116" marker-end="url(#arrow)" />
    <line class="ln" x1="380" y1="64" x2="550" y2="116" marker-end="url(#arrow)" />
    <line class="lnr" x1="125" y1="164" x2="125" y2="221" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="164" x2="285" y2="221" marker-end="url(#arrow)" />
    <line class="ln" x1="360" y1="164" x2="395" y2="221" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="47" text-anchor="middle" style="font-size:15px">h1 Kitchen notes</text>
    <text class="lbl" x="125" y="147" text-anchor="middle" style="font-size:15px">h2 Breakfast</text>
    <text class="lbl" x="340" y="147" text-anchor="middle" style="font-size:15px">h2 Dinner</text>
    <text class="lbl" x="555" y="147" text-anchor="middle" style="font-size:15px">h2 Shopping list</text>
    <text class="lbl" x="125" y="252" text-anchor="middle" style="font-size:15px">h4 Poha</text>
    <text class="lbl" x="280" y="252" text-anchor="middle" style="font-size:15px">h3 Dal</text>
    <text class="lbl" x="400" y="252" text-anchor="middle" style="font-size:15px">h3 Rice</text>
    <text class="sm rd" x="140" y="198">skip: 2 to 4</text>
    <text class="sm" x="560" y="210" text-anchor="middle">depth 0: the root</text>
    <text class="sm" x="560" y="228" text-anchor="middle">depth 1: the h2s</text>
    <text class="sm" x="560" y="246" text-anchor="middle">depth 2: their children</text>
  </svg>
  <figcaption>The outline from the dry run. Depth comes from the stack, so the h4 sits at depth 2; the red edge is the skipped level a listener still hears.</figcaption>
</figure>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function depths(levels) {
  const stack = [];
  return levels.map((level) =&gt; {
    while (stack.length &amp;&amp; stack[stack.length - 1] &gt;= level) stack.pop();
    stack.push(level);
    return stack.length - 1;
  });
}

console.log(depths([1, 2, 4, 2, 3, 1]).join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>0 1 3 1 2 0</code></li>
    <li data-choice="b"><code>1 2 4 2 3 1</code></li>
    <li data-choice="c"><code>0 1 2 1 2 0</code></li>
    <li data-choice="d"><code>0 1 2 2 3 0</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Depth counts open headings, not the number in the tag. The
      <code>4</code> sits on a stack holding <code>1, 2</code>, so its
      depth is 2, not 3. The second <code>2</code> pops the
      <code>4</code> and the first <code>2</code>, landing at depth 1
      again, and the final <code>1</code> pops everything and is a new
      root at depth 0.
    </p>
  </div>
</div>

<p>
  Here is the whole audit in a few lines. It prints the outline with one
  indent per depth and marks skips. Change the list and run it again,
  for example by starting with a <code>2</code>.
</p>
<div class="try">
  <pre><code>const headings = [
  [1, "Kitchen notes"], [2, "Breakfast"], [4, "Poha"],
  [2, "Dinner"], [3, "Dal"], [3, "Rice"], [2, "Shopping list"],
];

const stack = [];
let previous = 0;
for (const [level, text] of headings) {
  while (stack.length &amp;&amp; stack[stack.length - 1] &gt;= level) stack.pop();
  const depth = stack.length;
  stack.push(level);
  const skip = level &gt; previous + 1 ? "   &lt;- skipped from h" + previous : "";
  console.log("  ".repeat(depth) + "h" + level + " " + text + skip);
  previous = level;
}</code></pre>
</div>

<h3>Seven elements that mark out regions</h3>
<p>
  Headings give the page an outline. A second group of elements labels
  the <em>regions</em> of the page: the banner at the top, the menu, the
  main content, a sidebar, a footer. Four of them, <code>article</code>,
  <code>aside</code>, <code>nav</code> and <code>section</code>, are
  what the standard calls <b>sectioning content</b>; <code>header</code>,
  <code>footer</code> and <code>main</code> are close relatives that
  describe parts of a page or of a section.
</p>
<table>
  <tr><th>Element</th><th>It means</th><th>Typical content</th><th>Watch out</th></tr>
  <tr><td><code>header</code></td><td>Introductory content for the nearest section, or for the page if it sits directly in <code>body</code></td><td>Site name and logo, search, the main menu; inside an article, its title, author and date</td><td>Not a heading itself, and it cannot contain another <code>header</code> or a <code>footer</code></td></tr>
  <tr><td><code>footer</code></td><td>Information about the nearest section or the page</td><td>Author, copyright, related links, contact details</td><td>It does not have to be at the bottom; it describes, it does not position</td></tr>
  <tr><td><code>main</code></td><td>The dominant content of the page</td><td>Everything that is unique to this page</td><td>Only one visible <code>main</code> per page, and never inside <code>article</code>, <code>aside</code>, <code>header</code>, <code>footer</code> or <code>nav</code></td></tr>
  <tr><td><code>nav</code></td><td>A major block of navigation links</td><td>Site menu, table of contents, breadcrumbs, pagination</td><td>Not every group of links: a few legal links in the footer can stay in the <code>footer</code></td></tr>
  <tr><td><code>article</code></td><td>A self-contained piece that would make sense on its own</td><td>Blog post, news story, comment, forum post, product card</td><td>Test it: could you move it to another page, or share it alone, and still understand it?</td></tr>
  <tr><td><code>section</code></td><td>A thematic group of content, normally with its own heading</td><td>Chapters, the numbered parts of a long page, a "Reviews" area</td><td>Not a generic wrapper for styling: that is what <code>div</code> is for</td></tr>
  <tr><td><code>aside</code></td><td>Content only loosely related to what is around it</td><td>Sidebar, pull quote, glossary box, related links, ads</td><td>Inside an article it relates to that article; outside, to the whole site</td></tr>
</table>
<p>
  Browsers map several of these to <b>landmarks</b>, regions a screen
  reader user can list and jump between: main, navigation,
  complementary, and for a page-level <code>header</code> and
  <code>footer</code>, banner and content-info. The exact rules (a
  <code>header</code> inside an <code>article</code> is not a banner; a
  <code>section</code> is a landmark only when it has a name) belong to
  <a href="/html/html-landmarks">Semantic landmarks</a>. Here, what
  matters is choosing the right element.
</p>

<h4>article or section?</h4>
<p>
  The difference is one word: <b>self-contained</b>. A blog post is an
  article, and so is each comment under it, which is why articles nest.
  A <code>section</code> is a <em>part</em> of something larger: the
  "Ingredients" part of a recipe makes no sense torn out of it. They
  nest both ways, too: a long article splits into sections, and a
  "Latest posts" section holds one article per post. Ask of each block:
  a whole thing, or part of one?
</p>

<h4>When does a section need a heading?</h4>
<p>
  The standard expects every section to be identified, normally by a
  heading, and calls <code>section</code> right when its content would
  be listed in the outline. So: <b>if you cannot write a heading for it,
  it is probably not a section</b>. A box for a background colour, a grid
  of cards or a flex row is a <code>div</code>; wrapper sections add
  nothing, and once named they become landmark noise.
</p>

<figure>
  <svg viewBox="0 0 680 470" class="dg" role="img" aria-label="Decision chart for a block of content: main content of the page gives main; major navigation gives nav; self-contained gives article; loosely related gives aside; a themed group with a heading gives section; otherwise div">
    <g class="rough">
      <rect class="box" x="20" y="20" width="330" height="48" rx="8" />
      <rect class="box" x="20" y="100" width="330" height="48" rx="8" />
      <rect class="box" x="20" y="180" width="330" height="48" rx="8" />
      <rect class="box" x="20" y="260" width="330" height="48" rx="8" />
      <rect class="box" x="20" y="340" width="330" height="48" rx="8" />
      <rect class="boxg" x="440" y="20" width="200" height="48" rx="8" />
      <rect class="boxg" x="440" y="100" width="200" height="48" rx="8" />
      <rect class="boxg" x="440" y="180" width="200" height="48" rx="8" />
      <rect class="boxg" x="440" y="260" width="200" height="48" rx="8" />
      <rect class="boxg" x="440" y="340" width="200" height="48" rx="8" />
      <rect class="boxy" x="20" y="412" width="330" height="48" rx="8" />
    </g>
    <line class="ln" x1="350" y1="44" x2="436" y2="44" marker-end="url(#arrow)" />
    <line class="ln" x1="350" y1="124" x2="436" y2="124" marker-end="url(#arrow)" />
    <line class="ln" x1="350" y1="204" x2="436" y2="204" marker-end="url(#arrow)" />
    <line class="ln" x1="350" y1="284" x2="436" y2="284" marker-end="url(#arrow)" />
    <line class="ln" x1="350" y1="364" x2="436" y2="364" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="68" x2="185" y2="97" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="148" x2="185" y2="177" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="228" x2="185" y2="257" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="308" x2="185" y2="337" marker-end="url(#arrow)" />
    <line class="ln" x1="185" y1="388" x2="185" y2="409" marker-end="url(#arrow)" />
    <text class="lbl" x="185" y="49" text-anchor="middle" style="font-size:15px">The main content of this page?</text>
    <text class="lbl" x="185" y="129" text-anchor="middle" style="font-size:15px">A major block of navigation?</text>
    <text class="lbl" x="185" y="209" text-anchor="middle" style="font-size:15px">Makes sense on its own?</text>
    <text class="lbl" x="185" y="289" text-anchor="middle" style="font-size:15px">Only loosely related to its context?</text>
    <text class="lbl" x="185" y="369" text-anchor="middle" style="font-size:15px">A themed part you can give a heading?</text>
    <text class="lbl" x="540" y="49" text-anchor="middle" style="font-size:15px">main</text>
    <text class="lbl" x="540" y="129" text-anchor="middle" style="font-size:15px">nav</text>
    <text class="lbl" x="540" y="209" text-anchor="middle" style="font-size:15px">article</text>
    <text class="lbl" x="540" y="289" text-anchor="middle" style="font-size:15px">aside</text>
    <text class="lbl" x="540" y="369" text-anchor="middle" style="font-size:15px">section</text>
    <text class="lbl" x="185" y="441" text-anchor="middle" style="font-size:15px">div: a box with no meaning</text>
    <text class="sm" x="393" y="36" text-anchor="middle">yes</text>
    <text class="sm" x="393" y="116" text-anchor="middle">yes</text>
    <text class="sm" x="393" y="196" text-anchor="middle">yes</text>
    <text class="sm" x="393" y="276" text-anchor="middle">yes</text>
    <text class="sm" x="393" y="356" text-anchor="middle">yes</text>
    <text class="sm" x="201" y="88">no</text>
    <text class="sm" x="201" y="168">no</text>
    <text class="sm" x="201" y="248">no</text>
    <text class="sm" x="201" y="328">no</text>
    <text class="sm" x="201" y="404">no</text>
  </svg>
  <figcaption>Ask in order and stop at the first yes. header and footer are not on the chart because they describe the start and end of a region rather than being one.</figcaption>
</figure>

<h3>Text-level semantics</h3>
<p>
  Inside the regions sits the text. A <code>p</code> is a paragraph:
  not a spacer (an empty <code>&lt;p&gt;&lt;/p&gt;</code> for spacing is a
  false claim; use margins). It cannot contain blocks either: when the
  parser meets a <code>div</code> or <code>ul</code> inside an open
  <code>p</code>, it closes the paragraph first, so the list ends up
  <em>after</em> it.
</p>

<h4>em and i, strong and b</h4>
<p>
  HTML has two pairs that look alike on screen, italic and bold, and
  mean different things.
</p>
<ul>
  <li>
    <code>em</code> is <b>stress emphasis</b>: the stress you would put
    on a word when speaking, which changes what the sentence means.
    "I <em>didn't</em> take the last samosa" denies it; "I didn't take the
    last <em>samosa</em>" admits taking something else. Moving the
    <code>em</code> moves the meaning.
  </li>
  <li>
    <code>i</code> is <b>a different voice</b> with no extra stress: a
    technical term, a phrase in another language
    (<code>&lt;i lang="hi"&gt;jugaad&lt;/i&gt;</code>, which also tells a
    screen reader which pronunciation to use), a ship's name, a thought,
    the Latin name of a species.
  </li>
  <li>
    <code>strong</code> is <b>importance</b>, seriousness or urgency:
    "<strong>Do not</strong> pour boiling water into a cold glass."
  </li>
  <li>
    <code>b</code> <b>draws attention</b> without adding importance:
    keywords in a summary, product names in a review, the first words of
    an article set in bold.
  </li>
</ul>
<p>
  <code>b</code> and <code>i</code> are not deprecated: early HTML used
  them for looks, and the current standard gave them the meanings above.
  One caveat: most screen readers, with default settings, do not change
  voice for <code>em</code> or <code>strong</code>, so say critical
  things in words as well: "Warning: ...".
</p>

<h4>The rest of the vocabulary</h4>
<table>
  <tr><th>Element</th><th>Means</th><th>Example</th><th>Not for</th></tr>
  <tr><td><code>small</code></td><td>Side comments and small print</td><td>Copyright lines, legal terms, licence notes</td><td>Making text smaller (that is CSS)</td></tr>
  <tr><td><code>mark</code></td><td>Highlighted because it is relevant right now</td><td>The words that matched a search</td><td>Importance (that is <code>strong</code>)</td></tr>
  <tr><td><code>abbr</code></td><td>An abbreviation; its <code>title</code> holds the expansion</td><td><code>&lt;abbr title="Cascading Style Sheets"&gt;CSS&lt;/abbr&gt;</code></td><td>Relying on the tooltip alone</td></tr>
  <tr><td><code>dfn</code></td><td>The place where a term is defined</td><td>"A <code>&lt;dfn&gt;landmark&lt;/dfn&gt;</code> is a region you can jump to"</td><td>Every later use of the term</td></tr>
  <tr><td><code>time</code></td><td>A date, time or duration, with a machine-readable <code>datetime</code></td><td><code>&lt;time datetime="2026-12-03"&gt;3 Dec&lt;/time&gt;</code></td><td>Text that is not a date or time</td></tr>
  <tr><td><code>code</code></td><td>A fragment of computer code</td><td>"call <code>&lt;code&gt;map()&lt;/code&gt;</code>"; a block is <code>&lt;pre&gt;&lt;code&gt;</code></td><td>Any text you want in monospace</td></tr>
  <tr><td><code>kbd</code></td><td>Input the user types or presses</td><td><code>&lt;kbd&gt;Ctrl&lt;/kbd&gt;</code> + <code>&lt;kbd&gt;P&lt;/kbd&gt;</code></td><td>Output from a program</td></tr>
  <tr><td><code>samp</code></td><td>Sample output from a program</td><td>"it prints <code>&lt;samp&gt;File not found&lt;/samp&gt;</code>"</td><td>Code the user writes</td></tr>
  <tr><td><code>var</code></td><td>A variable in maths or programming prose</td><td>"if <code>&lt;var&gt;n&lt;/var&gt;</code> is even"</td><td>The value of a variable</td></tr>
  <tr><td><code>q</code></td><td>A short inline quotation; the browser adds the quote marks</td><td><code>&lt;q&gt;Less, but better&lt;/q&gt;</code></td><td>Text with quote marks typed by hand around it</td></tr>
  <tr><td><code>blockquote</code></td><td>A longer quotation set apart as a block</td><td>A paragraph quoted from a book or post</td><td>Indenting text</td></tr>
  <tr><td><code>cite</code></td><td>The title of a work</td><td><code>&lt;cite&gt;The Hobbit&lt;/cite&gt;</code>, a film, a paper</td><td>A person's name</td></tr>
  <tr><td><code>sub</code>, <code>sup</code></td><td>Subscript and superscript required by convention</td><td>H<sub>2</sub>O, x<sup>2</sup>, footnote markers</td><td>Moving text up or down for looks</td></tr>
  <tr><td><code>s</code>, <code>del</code>, <code>ins</code></td><td>No longer accurate; removed in an edit; added in an edit</td><td>An old price struck out; a tracked change</td><td>Decorative strike-through</td></tr>
  <tr><td><code>br</code></td><td>A line break that is part of the content</td><td>Lines of a postal address or a poem</td><td>Spacing between paragraphs</td></tr>
  <tr><td><code>wbr</code></td><td>A place where a long word may break</td><td>Inside a long URL or identifier</td><td>Forcing a break (it only allows one)</td></tr>
</table>

<p>
  <b><code>abbr</code> and the <code>title</code> tooltip.</b> The
  tooltip appears only on mouse hover, and screen readers treat
  <code>title</code> inconsistently. Spell the term out on first use,
  "Cascading Style Sheets (CSS)", and keep <code>abbr</code> as a bonus.
</p>
<p>
  <b><code>time</code> and its formats.</b> The <code>datetime</code>
  attribute carries the machine form, so the content can be anything
  readable. Without it, the text inside must itself be a valid format:
</p>
<table>
  <tr><th>What</th><th><code>datetime</code> value</th></tr>
  <tr><td>A date</td><td><code>2026-12-23</code></td></tr>
  <tr><td>A month, or just a year</td><td><code>2026-12</code>, <code>2026</code></td></tr>
  <tr><td>A time of day</td><td><code>18:30</code> or <code>18:30:05</code></td></tr>
  <tr><td>A local date and time</td><td><code>2026-12-23T18:30</code> (a space instead of <code>T</code> is also valid)</td></tr>
  <tr><td>A moment, with its time zone</td><td><code>2026-12-23T13:00Z</code> or <code>2026-12-23T18:30+05:30</code></td></tr>
  <tr><td>A duration</td><td><code>PT2H30M</code> (2 hours 30 minutes)</td></tr>
</table>
<p>
  <b>Quotations and their sources.</b> <code>q</code> and
  <code>blockquote</code> accept a <code>cite</code> <em>attribute</em>:
  a source URL that browsers do not show. The <code>cite</code>
  <em>element</em> is the visible title of a work, and the standard says
  a person's name is not a title, so a quote's author is plain text,
  placed next to the quote rather than inside it.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;p&gt;
  I &lt;em&gt;never&lt;/em&gt; said the chai was bad.
  The &lt;i lang="hi"&gt;adrak&lt;/i&gt; was just &lt;strong&gt;far too strong&lt;/strong&gt;.
&lt;/p&gt;
&lt;p&gt;
  Press &lt;kbd&gt;Ctrl&lt;/kbd&gt; + &lt;kbd&gt;P&lt;/kbd&gt; to print. If you see
  &lt;samp&gt;No printer found&lt;/samp&gt;, check the cable.
&lt;/p&gt;
&lt;p&gt;
  Posted &lt;time datetime="2026-12-03"&gt;3 December&lt;/time&gt;, in
  &lt;abbr title="Indian Standard Time"&gt;IST&lt;/abbr&gt;.
  Search matched: &lt;mark&gt;cardamom&lt;/mark&gt;.
&lt;/p&gt;
&lt;p&gt;
  As &lt;cite&gt;The Tea Book&lt;/cite&gt; puts it, &lt;q&gt;water first, then patience&lt;/q&gt;.
  Water is H&lt;sub&gt;2&lt;/sub&gt;O; this is note&lt;sup&gt;1&lt;/sup&gt;.
&lt;/p&gt;
&lt;p&gt;&lt;small&gt;Recipe text licensed for personal use.&lt;/small&gt;&lt;/p&gt;</code></pre>
</div>
<p class="sub">
  Run it and see what the browser does with no CSS: quote marks for
  <code>q</code>, monospace for <code>kbd</code>, a highlighted
  <code>mark</code>. Then change the <code>em</code> to a
  <code>span</code>: the stress, and the meaning, disappear.
</p>

<h3>Lists: when order and pairing matter</h3>
<p>
  HTML has three kinds of list, and the choice between them answers two
  questions: does the order matter, and is each entry a pair?
</p>
<ul>
  <li>
    <b><code>ul</code>, an unordered list,</b> when shuffling the items
    would not change the meaning: ingredients, features, the links in a
    menu.
  </li>
  <li>
    <b><code>ol</code>, an ordered list,</b> when it would: steps of a
    recipe, a ranking, the chapters of a book.
  </li>
  <li>
    <b><code>dl</code>, a description list,</b> when each entry is a
    name with one or more values: a glossary, the metadata of a post
    ("Author", "Published"), the specification table of a product.
  </li>
</ul>
<p>
  Choose <code>ul</code> or <code>ol</code> by the shuffle test, not the
  look; CSS can add or remove numbers. Screen readers announce a list's
  size and each item's position, "list, 5 items", "3 of 5", which is why
  a menu is usually a <code>ul</code> inside a <code>nav</code>. One
  wrinkle: Safari has been known to drop the list role from a list
  styled <code>list-style: none</code>; authors add
  <code>role="list"</code> back.
</p>
<p>
  Only <code>li</code> elements may be direct children of
  <code>ul</code> and <code>ol</code>, so a nested list goes
  <em>inside</em> an <code>li</code>, after its text.
</p>

<h4>Numbering an ol</h4>
<p>
  Three attributes control the numbers, and the browser does all the
  counting.
</p>
<ul>
  <li><code>start="5"</code> makes the first item number 5.</li>
  <li>
    <code>reversed</code> counts down instead of up. Without a
    <code>start</code>, a reversed list starts at the number of items, so
    three items show 3, 2, 1.
  </li>
  <li>
    <code>value="10"</code> on an <code>li</code> sets that item's
    number; the items after it continue from there, up or down.
  </li>
</ul>
<p>
  There is also <code>type</code> (<code>1</code>, <code>a</code>,
  <code>A</code>, <code>i</code>, <code>I</code>). Use it only when the
  kind of numbering is part of the meaning, as in a legal text that
  refers to "clause b"; otherwise pick the style in CSS.
</p>

<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict the numbers shown</p>
  <pre><code>&lt;ol reversed&gt;
  &lt;li&gt;Bronze&lt;/li&gt;
  &lt;li&gt;Silver&lt;/li&gt;
  &lt;li&gt;Gold&lt;/li&gt;
&lt;/ol&gt;

&lt;ol start="3"&gt;
  &lt;li&gt;Boil water&lt;/li&gt;
  &lt;li value="7"&gt;Add tea&lt;/li&gt;
  &lt;li&gt;Add milk&lt;/li&gt;
&lt;/ol&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 2 3</code> and <code>3 4 5</code></li>
    <li data-choice="b"><code>3 2 1</code> and <code>3 7 4</code></li>
    <li data-choice="c"><code>0 -1 -2</code> and <code>3 7 8</code></li>
    <li data-choice="d"><code>3 2 1</code> and <code>3 7 8</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A reversed list with no <code>start</code> begins at its item
      count, 3, and counts down. In the second list the first item is
      3, the <code>value</code> attribute sets the second to 7, and the
      third continues from 7, so it is 8. A <code>value</code> moves the
      count for every item after it, not just one.
    </p>
  </div>
</div>

<h4>Description lists</h4>
<p>
  A <code>dl</code> holds groups. Each group is one or more names
  (<code>dt</code>) followed by one or more values (<code>dd</code>).
  Several <code>dt</code> elements can share a value (synonyms), and one
  <code>dt</code> can have several values (a recipe with two authors).
  For styling, each group may be wrapped in a <code>div</code>, the one
  place a <code>div</code> is allowed directly inside a list.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;h2&gt;Masala chai&lt;/h2&gt;
&lt;dl&gt;
  &lt;div&gt;
    &lt;dt&gt;Serves&lt;/dt&gt;
    &lt;dd&gt;2&lt;/dd&gt;
  &lt;/div&gt;
  &lt;div&gt;
    &lt;dt&gt;Authors&lt;/dt&gt;
    &lt;dd&gt;Meera&lt;/dd&gt;
    &lt;dd&gt;Arjun&lt;/dd&gt;
  &lt;/div&gt;
  &lt;div&gt;
    &lt;dt&gt;Ready in&lt;/dt&gt;
    &lt;dd&gt;&lt;time datetime="PT15M"&gt;15 minutes&lt;/time&gt;&lt;/dd&gt;
  &lt;/div&gt;
&lt;/dl&gt;

&lt;h3&gt;Steps&lt;/h3&gt;
&lt;ol&gt;
  &lt;li&gt;Boil the water with ginger and cardamom.
    &lt;ul&gt;
      &lt;li&gt;Crush the cardamom first.&lt;/li&gt;
      &lt;li&gt;Slice the ginger thin.&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/li&gt;
  &lt;li&gt;Add the tea and simmer.&lt;/li&gt;
  &lt;li&gt;Add milk and sugar, bring to a boil, strain.&lt;/li&gt;
&lt;/ol&gt;</code></pre>
</div>
<p class="sub">
  Try adding <code>reversed</code> or <code>start="4"</code> to the
  <code>ol</code>, and notice that the nested <code>ul</code> sits
  inside the first <code>li</code>, after its text.
</p>

<h3>figure, figcaption and address</h3>
<p>
  A <code>figure</code> is a self-contained piece of content that the
  main text refers to and that could be moved, to the side or to an
  appendix, without breaking the flow: a diagram, a chart, a photo, a
  code listing, a poem, a quotation. Its optional
  <code>figcaption</code>, placed as the first or last child, captions
  the whole figure, and browsers use it to name the figure for
  assistive technology.
</p>
<p>
  Not every image is a figure. An icon inside a button or a decorative
  photo is just an image. And a caption is not alt text: the
  <code>alt</code> of an image replaces the picture for someone who
  cannot see it, while a <code>figcaption</code> is shown to everyone,
  so the two should say different things.
  <a href="/html/html-links-images-media">Links, images &amp; media</a>
  covers <code>img</code> and <code>alt</code> properly.
</p>
<p>
  A figure also answers "where does a quote's author go?": the quotation
  in the <code>blockquote</code>, the attribution in the caption, because
  the author's name is not part of what they said:
</p>
<pre><code>&lt;figure&gt;
  &lt;blockquote cite="https://example.com/notes"&gt;
    &lt;p&gt;Boil the water first. Everything else can wait.&lt;/p&gt;
  &lt;/blockquote&gt;
  &lt;figcaption&gt;Meera, in &lt;cite&gt;Notes from a Chai Stall&lt;/cite&gt;&lt;/figcaption&gt;
&lt;/figure&gt;</code></pre>
<p>
  <code>address</code> is narrower than its name suggests. It holds
  <b>contact information</b> for its nearest <code>article</code>, or for
  the page: an email, a profile link, a phone number, a postal address
  when that is how to reach the people behind it. A delivery address on
  an order page, or a museum's address in a travel story, is a plain
  <code>p</code> with <code>br</code> between the lines. An
  <code>address</code> cannot contain headings, sectioning elements,
  <code>header</code> or <code>footer</code>.
</p>

<h3>div and span: the honest fallback</h3>
<p>
  After all those meanings, two elements deliberately have none.
  <code>div</code> is a block container and <code>span</code> is an
  inline one. They exist for the many jobs that are about layout,
  styling or scripting rather than meaning: a grid wrapper, a flex row, a
  hook for a class, an element your JavaScript fills in.
</p>
<p>
  They are not a failure. A <code>div</code> makes no claim, so it can
  never make a false one, and <b>no meaning is better than the wrong
  meaning</b>. Compare the damage done by borrowed elements:
</p>
<ul>
  <li>A <code>blockquote</code> used to indent text tells a screen reader user that a quotation starts.</li>
  <li>An <code>h4</code> used for small bold text adds a fake entry to the outline that people will jump to.</li>
  <li>A <code>table</code> used for layout announces rows and columns that hold no data. <a href="/html/html-tables">Tables</a> covers when a table is the right tool.</li>
  <li>A <code>section</code> used as a wrapper, once named, becomes another landmark to wade through.</li>
  <li>A <code>ul</code> around things that are not a list announces "list, 1 item".</li>
</ul>
<p>
  The opposite mistake hurts most: a <code>div</code> where a
  meaningful element exists. The fake button,
  <code>&lt;div class="btn" onclick="save()"&gt;Save&lt;/div&gt;</code>,
  works with a mouse but cannot be reached with Tab, ignores Enter and
  Space, and is announced as plain text. Write
  <code>&lt;button&gt;</code> and get all three. The W3C's ARIA guidance
  puts this first: use the native element instead of adding roles to a
  generic one, because a role changes what is announced, not how it
  behaves.
  <a href="/html/html-forms-basics">Forms basics</a> covers
  <code>button</code> in full.
</p>

<h3>Worked refactor: from div soup to semantic markup</h3>
<p>
  "Div soup" is a page built almost entirely from <code>div</code> and
  <code>span</code> with class names that carry all the meaning. Here is
  a small recipe page written that way. It renders fine.
</p>
<pre><code>&lt;div class="header"&gt;
  &lt;div class="logo"&gt;&lt;a href="/"&gt;Chai Corner&lt;/a&gt;&lt;/div&gt;
  &lt;div class="menu"&gt;
    &lt;div class="menu-item"&gt;&lt;a href="/"&gt;Home&lt;/a&gt;&lt;/div&gt;
    &lt;div class="menu-item"&gt;&lt;a href="/recipes"&gt;Recipes&lt;/a&gt;&lt;/div&gt;
  &lt;/div&gt;
&lt;/div&gt;
&lt;div class="content"&gt;
  &lt;div class="big-title"&gt;Masala chai, done properly&lt;/div&gt;
  &lt;div class="meta"&gt;Posted 3 Dec 2026 by Meera&lt;/div&gt;
  &lt;div class="text"&gt;Chai is &lt;span class="bold"&gt;not&lt;/span&gt; tea with milk added later.&lt;/div&gt;
  &lt;div class="subtitle"&gt;You will need&lt;/div&gt;
  &lt;div&gt;- 2 cups water&lt;br&gt;- 1 cup milk&lt;br&gt;- 2 tsp tea&lt;/div&gt;
  &lt;div class="subtitle"&gt;Steps&lt;/div&gt;
  &lt;div&gt;1. Boil the water with ginger.&lt;/div&gt;
  &lt;div&gt;2. Add the tea, then the milk.&lt;/div&gt;
  &lt;div class="note"&gt;Tip: press &lt;span class="key"&gt;Ctrl&lt;/span&gt; + &lt;span class="key"&gt;P&lt;/span&gt; to print.&lt;/div&gt;
&lt;/div&gt;
&lt;div class="sidebar"&gt;
  &lt;div class="subtitle"&gt;More recipes&lt;/div&gt;
  &lt;div&gt;&lt;a href="/recipes/ginger-tea"&gt;Ginger tea&lt;/a&gt;&lt;/div&gt;
&lt;/div&gt;
&lt;div class="footer"&gt;© 2026 Chai Corner · hello@chaicorner.example&lt;/div&gt;</code></pre>
<p>
  To a screen reader this page has no headings, lists, landmarks or
  emphasis. The refactor takes five steps.
</p>
<ol>
  <li><b>Read it as plain text</b> and say what each piece is: "a site banner", "the recipe's title", "a list of ingredients".</li>
  <li><b>Write the outline first.</b> The recipe title is the <code>h1</code>; "You will need", "Steps" and "More recipes" are <code>h2</code>.</li>
  <li><b>Mark the regions</b> with the decision chart from earlier.</li>
  <li><b>Fix the text</b>: lists, emphasis, keys, dates.</li>
  <li><b>Keep any <code>div</code> that is only there for layout.</b> Semantic does not mean div-free.</li>
</ol>
<pre><code>&lt;header&gt;
  &lt;a href="/"&gt;Chai Corner&lt;/a&gt;
  &lt;nav&gt;
    &lt;ul&gt;
      &lt;li&gt;&lt;a href="/"&gt;Home&lt;/a&gt;&lt;/li&gt;
      &lt;li&gt;&lt;a href="/recipes"&gt;Recipes&lt;/a&gt;&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/nav&gt;
&lt;/header&gt;
&lt;div class="layout"&gt;
  &lt;main&gt;
    &lt;article&gt;
      &lt;header&gt;
        &lt;h1&gt;Masala chai, done properly&lt;/h1&gt;
        &lt;p&gt;Posted &lt;time datetime="2026-12-03"&gt;3 Dec 2026&lt;/time&gt; by Meera&lt;/p&gt;
      &lt;/header&gt;
      &lt;p&gt;Chai is &lt;em&gt;not&lt;/em&gt; tea with milk added later.&lt;/p&gt;
      &lt;h2&gt;You will need&lt;/h2&gt;
      &lt;ul&gt;
        &lt;li&gt;2 cups water&lt;/li&gt;
        &lt;li&gt;1 cup milk&lt;/li&gt;
        &lt;li&gt;2 tsp tea&lt;/li&gt;
      &lt;/ul&gt;
      &lt;h2&gt;Steps&lt;/h2&gt;
      &lt;ol&gt;
        &lt;li&gt;Boil the water with ginger.&lt;/li&gt;
        &lt;li&gt;Add the tea, then the milk.&lt;/li&gt;
      &lt;/ol&gt;
      &lt;p&gt;&lt;b&gt;Tip:&lt;/b&gt; press &lt;kbd&gt;Ctrl&lt;/kbd&gt; + &lt;kbd&gt;P&lt;/kbd&gt; to print.&lt;/p&gt;
    &lt;/article&gt;
  &lt;/main&gt;
  &lt;aside&gt;
    &lt;h2&gt;More recipes&lt;/h2&gt;
    &lt;ul&gt;
      &lt;li&gt;&lt;a href="/recipes/ginger-tea"&gt;Ginger tea&lt;/a&gt;&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/aside&gt;
&lt;/div&gt;
&lt;footer&gt;
  &lt;p&gt;&lt;small&gt;© 2026 Chai Corner&lt;/small&gt;&lt;/p&gt;
  &lt;address&gt;&lt;a href="mailto:hello@chaicorner.example"&gt;hello@chaicorner.example&lt;/a&gt;&lt;/address&gt;
&lt;/footer&gt;</code></pre>
<table>
  <tr><th>Before</th><th>After</th><th>Why</th></tr>
  <tr><td><code>div.header</code></td><td><code>header</code> in <code>body</code></td><td>Introductory content for the whole page, so it becomes the banner</td></tr>
  <tr><td><code>div.logo</code></td><td>a plain link</td><td>The logo is not this page's title; making it the <code>h1</code> would put the site name above the recipe in every outline</td></tr>
  <tr><td><code>div.menu</code> of <code>div</code>s</td><td><code>nav</code> holding a <code>ul</code></td><td>Major navigation, and the list tells listeners how many links there are</td></tr>
  <tr><td><code>div.content</code></td><td><code>main</code> holding an <code>article</code></td><td>The page's unique content; the recipe would make sense shared on its own</td></tr>
  <tr><td><code>div.big-title</code></td><td><code>h1</code> inside the article's <code>header</code></td><td>It names the main content</td></tr>
  <tr><td><code>div.meta</code></td><td><code>p</code> with <code>time</code></td><td>A sentence, with a date machines can read</td></tr>
  <tr><td><code>span.bold</code> on "not"</td><td><code>em</code></td><td>Spoken stress that changes the meaning; the class only said how it looked</td></tr>
  <tr><td><code>div.subtitle</code></td><td><code>h2</code></td><td>Each one heads a part of the page</td></tr>
  <tr><td>dashes and <code>br</code></td><td><code>ul</code></td><td>Order does not matter for ingredients; typed dashes are not a list</td></tr>
  <tr><td>typed "1." and "2."</td><td><code>ol</code></td><td>Order matters, and the browser numbers it</td></tr>
  <tr><td><code>span.key</code></td><td><code>kbd</code></td><td>Keys the user presses</td></tr>
  <tr><td><code>div.sidebar</code></td><td><code>aside</code> with an <code>h2</code></td><td>Related to the site, not part of the recipe</td></tr>
  <tr><td><code>div.footer</code></td><td><code>footer</code> with <code>small</code> and <code>address</code></td><td>Small print, plus contact details for the page</td></tr>
</table>
<p>
  The page can look exactly the same; only the CSS selectors change.
  One <code>div</code> stayed, <code>div.layout</code>, because it only
  places the content and sidebar side by side. A screen reader user
  gains five landmarks to jump between, a heading list of four entries,
  lists with their sizes, and one stressed word.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;article&gt;
  &lt;header&gt;
    &lt;h1&gt;Masala chai, done properly&lt;/h1&gt;
    &lt;p&gt;Posted &lt;time datetime="2026-12-03"&gt;3 Dec 2026&lt;/time&gt; by Meera&lt;/p&gt;
  &lt;/header&gt;
  &lt;p&gt;Chai is &lt;em&gt;not&lt;/em&gt; tea with milk added later.&lt;/p&gt;
  &lt;h2&gt;You will need&lt;/h2&gt;
  &lt;ul&gt;
    &lt;li&gt;2 cups water&lt;/li&gt;
    &lt;li&gt;1 cup milk&lt;/li&gt;
    &lt;li&gt;2 tsp tea&lt;/li&gt;
  &lt;/ul&gt;
  &lt;h2&gt;Steps&lt;/h2&gt;
  &lt;ol&gt;
    &lt;li&gt;Boil the water with ginger.&lt;/li&gt;
    &lt;li&gt;Add the tea, then the milk.&lt;/li&gt;
  &lt;/ol&gt;
  &lt;p&gt;&lt;b&gt;Tip:&lt;/b&gt; press &lt;kbd&gt;Ctrl&lt;/kbd&gt; + &lt;kbd&gt;P&lt;/kbd&gt; to print.&lt;/p&gt;
&lt;/article&gt;</code></pre>
</div>
<p class="sub">
  The refactored article with no CSS already reads well. Try adding a
  "Variations" part with an <code>h2</code> and a list.
</p>

<h3>Mistakes that look fine on screen</h3>
<ul>
  <li><b>Heading levels picked by size</b>, or skipped because the <code>h4</code> "looked right".</li>
  <li><b>An <code>h1</code> in every section</b>, or the logo as every page's <code>h1</code>.</li>
  <li><b><code>section</code> as a styling wrapper</b> with nothing to name it by.</li>
  <li><b>Two visible <code>main</code> elements</b>, or <code>main</code> inside an <code>article</code>.</li>
  <li><b>Typed bullets or numbers</b> instead of a list; <code>br</code> between paragraphs.</li>
  <li><b><code>strong</code> or <code>em</code> chosen for looks</b>; <code>b</code> and <code>i</code> avoided as "deprecated".</li>
  <li><b><code>cite</code> around a person's name</b>; <code>address</code> around any postal address.</li>
  <li><b>A <code>div</code> with a click handler</b> where a <code>button</code> belongs.</li>
</ul>

<h3>Interview questions</h3>
<p>
  These often open a front-end interview: the answer shows quickly
  whether someone thinks beyond how the page looks.
</p>

<h4>1. What is semantic HTML, and why does it matter?</h4>
<p>
  <b>Model answer.</b> "Choosing elements by what the content is, not
  how it looks: a heading is an <code>h2</code>, a list is a
  <code>ul</code>. Sighted users are not the only readers. Browsers give
  those elements behaviour for free, screen readers expose headings,
  lists and landmarks to jump between, search engines and tools use them
  to understand the page, and the next developer reads the intent. It
  usually means less code, not more."
</p>
<p>
  <b>Follow-up: can't you just add ARIA roles to divs?</b> "You can
  change what is announced, but a role adds no behaviour: a
  <code>div</code> with <code>role="button"</code> still needs
  <code>tabindex</code>, Enter and Space handling and focus styles that a
  real <code>button</code> has built in. That is why the first rule of
  using ARIA is to use the native element when one exists. ARIA is for
  the gaps HTML does not cover, like a custom tab widget."
</p>

<h4>2. When would you use section, article or div?</h4>
<p>
  <b>Model answer.</b> "<code>article</code> for something self-contained
  that would make sense on its own, like a post, a comment or a product
  card. <code>section</code> for a themed part of something bigger that
  has its own heading, like the 'Reviews' part of a product page.
  <code>div</code> when the box exists only for layout or styling. My
  test for <code>section</code> is whether I can write a heading for it;
  if not, it is a <code>div</code>."
</p>
<p>
  <b>Follow-up: can an article contain sections, and the other way
  round?</b> "Yes, both. A long article splits into sections, each with
  an <code>h2</code>, and a 'Latest posts' section holds one article per
  post. Comments are articles nested inside the post's article. What
  matters is whether a block is a whole thing or part of one."
</p>

<h4>3. Can a page have more than one h1?</h4>
<p>
  <b>Model answer.</b> "The standard allows it, but I use one
  <code>h1</code> for the page's subject and rank everything below it.
  Levels alone define the outline: an <code>h1</code> is level 1 wherever
  it sits, so several flatten it, and skipped levels leave holes
  listeners notice."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "it's fine to use <code>h1</code> in every
  <code>section</code>, because sections create their own outline
  level". That was the HTML5 outline algorithm. No browser or screen
  reader ever implemented it, and it was removed from the standard.
  Every one of those headings is announced as level 1.
</div>
<p>
  <b>Follow-up: what about a reusable card that appears at different
  depths?</b> "The card cannot know its depth, so the page tells it. I
  give it a heading-level prop with a sensible default and render
  <code>h2</code> to <code>h6</code> from that. A hard-coded level is
  guaranteed to be wrong somewhere."
</p>

<h4>4. What is the difference between em and i, and between strong and b?</h4>
<p>
  <b>Model answer.</b> "<code>em</code> is stress that changes a
  sentence's meaning; <code>i</code> is a different voice, like a
  foreign word, without stress. <code>strong</code> is importance or
  urgency; <code>b</code> draws attention without importance, like
  keywords in a summary. I choose by meaning and style with CSS."
</p>
<p>
  <b>Follow-up: aren't b and i deprecated?</b> "No. They were purely
  presentational in old HTML, and HTML5 redefined them with meanings
  instead of removing them. What is gone are elements like
  <code>font</code> and <code>center</code>, which only ever described
  appearance."
</p>

<p><b>How to recognise a semantics question in the wild:</b></p>
<ul>
  <li>A screen reader or an automated audit reports "no headings", "heading levels should only increase by one" or "no main landmark".</li>
  <li>Class names doing the work of elements: <code>.title</code>, <code>.menu</code>, <code>.list-item</code>, <code>.btn</code> on a <code>div</code>.</li>
  <li>A review comment asking "why is this a section?" or "should this be a list?".</li>
  <li>Something clickable that does nothing when you Tab to it and press Enter.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "I pick elements for
  what the content is and leave the looks to CSS. Heading levels are the
  outline, so one <code>h1</code> and no skipped levels. Regions get
  <code>header</code>, <code>nav</code>, <code>main</code>,
  <code>aside</code> and <code>footer</code>; something self-contained is
  an <code>article</code>; a part with its own heading is a
  <code>section</code>; anything else is a <code>div</code>, because no
  meaning beats the wrong meaning."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the four readers of a page besides the person looking at it, and one thing each gets from semantic markup.</li>
    <li>Explain why an <code>h1</code> inside nested sections is still level 1, and what the old outline algorithm promised.</li>
    <li>Build the outline of a list of heading levels by hand with a stack, and spot a skipped level.</li>
    <li>Choose between <code>main</code>, <code>nav</code>, <code>article</code>, <code>aside</code>, <code>section</code> and <code>div</code> for a block, in that order of questions.</li>
    <li>Say what <code>em</code>, <code>i</code>, <code>strong</code>, <code>b</code>, <code>small</code>, <code>mark</code> and <code>cite</code> each mean.</li>
    <li>Write a <code>time</code> element for a date, a local date and time, and a duration.</li>
    <li>Work out the numbers of an <code>ol</code> with <code>start</code>, <code>reversed</code> and <code>value</code>.</li>
    <li>Refactor a block of div soup and justify each element you chose, including any <code>div</code> you kept.</li>
  </ul>
</div>`,
};
