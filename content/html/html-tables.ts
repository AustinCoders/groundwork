import type { Chapter } from "../types";

export const htmlTables: Chapter = {
  id: "html-tables",
  num: "B5",
  title: "Tables",
  short: "Tables",
  levels: ["beginner"],
  prerequisites: ["html-document-structure", "html-semantic-elements", "functions-basics", "objects-arrays-basics"],
  practice: ["ex-htmltable-grid", "ex-htmltable-headers-for", "ex-htmltable-sort", "ex-htmltable-markup"],
  ready: true,
  subtitle:
    "A table is a grid where every cell is answered by a row and a column. Mark up both, and it reads as well as it looks.",
  body: `<h3>A table is for data you read in two directions</h3>
<p>
  <a href="/html/html-semantic-elements">Text &amp; semantic elements</a>
  picked an element for each kind of content: a heading for a heading, a
  list for a list. This chapter is about the one kind of content that has
  two dimensions. In a table, a single value only makes sense when you
  know both the row it sits in and the column it sits under.
</p>
<p>
  Take a train fare. The number <code>₹435</code> means nothing alone.
  Read across, and its row says "Mumbai to Pune". Read up, and its column
  says "AC chair car". The cell is answered by two questions at once.
  That is the test for a table, and it is worth saying as a rule:
</p>
<div class="bx">
  <span class="ttl">The table test</span>
  For every cell, can you name a column header above it and (usually) a
  row header beside it, and would a reader ever want to compare cells
  down a column or across a row? If yes, it is tabular data and a
  <code>table</code> is the right element. If a cell only needs one
  label, or none, it is not.
</div>
<p>
  A few cases, sorted by that test:
</p>
<ul>
  <li><b>Table:</b> a timetable (day by period), a price comparison (plan by feature), exam marks (student by subject), a bank statement (transaction by date, description, amount).</li>
  <li><b>A list:</b> product cards. Each has a name, a price and a button, but nobody compares one card's price with another's button. Use a <code>ul</code> of <code>article</code> elements.</li>
  <li><b>A description list:</b> a spec sheet of labels and values ("Weight: 1.2 kg"). Each value has one label, which a <code>dl</code> says exactly. (A two-column table is not wrong, just a looser fit.)</li>
  <li><b>Layout:</b> a logo beside a menu, or form labels lined up with inputs. Boxes side by side; nothing is compared.</li>
</ul>

<h4>Why layout tables are wrong, not just old</h4>
<p>
  Before CSS could place boxes, tables were the only way to put things
  side by side, so whole sites were built from nested tables. The HTML
  Standard now says plainly that tables must not be used as layout aids,
  and the reasons are practical, not a matter of taste:
</p>
<ul>
  <li>A table tells assistive technology "this is a grid of data", so a screen reader may announce "table, 1 row, 3 columns" over a logo, a menu and a search box. Browsers and screen readers try to guess when a table is only layout, but a guess can be wrong either way.</li>
  <li>The reading order is locked to the cell order, row by row, and cannot rearrange for a narrow screen; CSS grid and flexbox can.</li>
  <li>The markup is heavy: moving one box means rewriting rows and spans.</li>
</ul>
<p>
  If you inherit a layout table you cannot rewrite yet, adding
  <code>role="presentation"</code> (or its newer spelling
  <code>role="none"</code>) to the <code>table</code> removes the table
  meaning, so the content is read as plain boxes. That is a patch, not a
  design. For new work, lay things out with CSS; the CSS topic covers it
  in <a href="/css/css-flexbox">Flexbox</a> and
  <a href="/css/css-grid">Grid</a>.
</p>
<p>
  The opposite mistake is just as real: a data grid built from
  <code>div</code>s looks like a table and announces as a pile of text.
  Tables were never bad. Tables <em>for layout</em> were.
</p>

<h3>Four elements: table, tr, th and td</h3>
<p>
  The core of every table is four elements:
</p>
<ul>
  <li><code>table</code> wraps the whole thing.</li>
  <li><code>tr</code> is one <b>table row</b>.</li>
  <li><code>th</code> is a <b>header cell</b>: a label for other cells.</li>
  <li><code>td</code> is a <b>data cell</b>: a value.</li>
</ul>
<pre><code>&lt;table&gt;
  &lt;tr&gt;
    &lt;th&gt;Route&lt;/th&gt;
    &lt;th&gt;Sleeper&lt;/th&gt;
    &lt;th&gt;AC chair car&lt;/th&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;th&gt;Mumbai to Pune&lt;/th&gt;
    &lt;td&gt;₹140&lt;/td&gt;
    &lt;td&gt;₹435&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;</code></pre>
<p>
  Notice what is missing: no element holds a column. Tables are written
  <b>row by row</b>, and columns exist only because each row's cells
  line up: first cells form the first column, and so on. That fact
  explains much of this chapter: why spans need a grid to work out, why
  a missing cell shifts the rest of its row, and why <code>col</code>
  can style a column but never contain one.
</p>
<p>
  Choose <code>th</code> or <code>td</code> by what the cell
  <em>is</em>. Browsers draw <code>th</code> bold and centred, but the
  real difference is that a <code>th</code> is exposed as a header, and
  data cells are announced with their headers. Making a
  <code>td</code> bold with CSS gives you the look and none of that. A
  header cell can sit anywhere: across the top for column headers, down
  the left for row headers, or both.
</p>
<p>
  The empty top-left corner of a two-way table is worth a decision. If it
  is a <code>th</code> with no text, it is an empty header, which helps
  nobody. Either give it real text that labels the first column
  ("Route", "Time") or make it a <code>td</code>.
</p>

<h3>caption: the table's name</h3>
<p>
  A <code>caption</code> is the table's title, and it must be the first
  child of the <code>table</code>:
</p>
<pre><code>&lt;table&gt;
  &lt;caption&gt;Second-class fares from Mumbai, December 2026&lt;/caption&gt;
  &lt;tr&gt;...&lt;/tr&gt;
&lt;/table&gt;</code></pre>
<p>
  A heading or a paragraph placed above the table looks the same, so why
  bother? Because the caption is tied to the table itself. It becomes
  the table's <b>accessible name</b>: the name assistive technology
  reads when a user lands on the table or pulls up a list of the tables
  on a page. A screen reader user jumping between tables hears "table,
  Second-class fares from Mumbai, December 2026, 5 rows, 3 columns"
  instead of "table, 5 rows, 3 columns" three times in a row and no clue
  which is which. (Accessible names in general are covered in
  <a href="/html/html-accessibility-fundamentals">Accessibility fundamentals</a>.)
</p>
<p>Three rules of thumb:</p>
<ul>
  <li>Write it as a title: "Exam marks, term 2", not "This table shows the exam marks".</li>
  <li>If a heading right above already names the table, <code>aria-labelledby</code> on the table can point at it instead.</li>
  <li>Notes on how to read the table can follow the title inside the caption. The old <code>summary</code> attribute is obsolete.</li>
</ul>
<p>
  The caption sits above the table by default. CSS's
  <code>caption-side: bottom</code> moves it below without changing the
  markup or its meaning.
</p>

<h3>Row groups: thead, tbody and tfoot</h3>
<p>
  Rows can be gathered into three kinds of group:
</p>
<ul>
  <li><code>thead</code> holds the header rows, usually one.</li>
  <li><code>tbody</code> holds the body rows. A table may have several <code>tbody</code> elements, one per group of related rows.</li>
  <li><code>tfoot</code> holds summary rows such as totals.</li>
</ul>
<p>
  The full order inside a <code>table</code> is: an optional
  <code>caption</code>, any <code>colgroup</code> elements (covered
  below), an optional <code>thead</code>, then either
  <code>tbody</code> elements or bare <code>tr</code> rows, then an
  optional <code>tfoot</code>. Older HTML wanted <code>tfoot</code>
  before the body; browsers still accept that order and draw the footer
  at the bottom either way, because the footer group is displayed last
  whatever its position in the source.
</p>
<p>
  The groups give CSS a hook (a sticky header, shaded totals), give
  scripts <code>table.tHead</code>, <code>table.tBodies</code> and
  <code>table.tFoot</code>, and in many browsers repeat the header rows
  on every printed page. What a screen reader says about each cell comes
  from headers, the next section.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;style&gt;
  table { border-collapse: collapse; }
  th, td { border: 1px solid #99a; padding: 4px 10px; text-align: left; }
  tfoot { font-weight: bold; }
&lt;/style&gt;
&lt;table&gt;
  &lt;caption&gt;Grocery bill, 21 December&lt;/caption&gt;
  &lt;thead&gt;
    &lt;tr&gt;&lt;th scope="col"&gt;Item&lt;/th&gt;&lt;th scope="col"&gt;Qty&lt;/th&gt;&lt;th scope="col"&gt;Amount&lt;/th&gt;&lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Rice, 5 kg&lt;/th&gt;&lt;td&gt;1&lt;/td&gt;&lt;td&gt;₹420&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Milk, 1 L&lt;/th&gt;&lt;td&gt;3&lt;/td&gt;&lt;td&gt;₹198&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Tea leaves&lt;/th&gt;&lt;td&gt;1&lt;/td&gt;&lt;td&gt;₹260&lt;/td&gt;&lt;/tr&gt;
  &lt;/tbody&gt;
  &lt;tfoot&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Total&lt;/th&gt;&lt;td&gt;&lt;/td&gt;&lt;td&gt;₹878&lt;/td&gt;&lt;/tr&gt;
  &lt;/tfoot&gt;
&lt;/table&gt;
&lt;script&gt;
  const table = document.querySelector("table");
  console.log("caption:", table.caption.textContent);
  console.log("body rows:", table.tBodies[0].rows.length);
  console.log("all rows:", table.rows.length);
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  This is the complete pattern for a simple table, and most tables you
  write should look like it. Run it: <code>table.rows</code> counts the
  header and footer rows too, five in all, while the body has three. Try
  moving the <code>tfoot</code> above the <code>tbody</code>: the total
  still draws at the bottom.
</p>

<h4>The tbody you never wrote</h4>
<p>
  Write a table with bare <code>tr</code> rows and no <code>tbody</code>,
  then inspect it in the browser's developer tools. A
  <code>tbody</code> is there anyway. This is the parser repairing
  markup, the same mechanism
  <a href="/html/html-document-structure">Document structure &amp; the parser</a>
  showed for a missing <code>head</code> or <code>body</code>: when the
  parser meets a <code>tr</code> start tag directly inside a
  <code>table</code>, it first inserts a <code>tbody</code> and puts the
  row inside it. The source you wrote is valid (the standard allows bare
  rows); the tree it produces simply has one more element in it.
</p>
<div class="predict" data-answer="c" data-run="html">
  <p class="predict__ask">Predict what the console prints</p>
  <pre><code>&lt;table&gt;
  &lt;caption&gt;Marks&lt;/caption&gt;
  &lt;tr&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Maths&lt;/th&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;td&gt;Asha&lt;/td&gt;&lt;td&gt;91&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;
&lt;script&gt;
  const table = document.querySelector("table");
  console.log(Array.from(table.children, (el) =&gt; el.tagName).join(" "));
  console.log(document.querySelectorAll("table &gt; tr").length);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>CAPTION TR TR</code> then <code>2</code></li>
    <li data-choice="b"><code>CAPTION THEAD TBODY</code> then <code>0</code></li>
    <li data-choice="c"><code>CAPTION TBODY</code> then <code>0</code></li>
    <li data-choice="d"><code>TBODY</code> then <code>0</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The parser wraps both rows in one <code>tbody</code> it creates
      itself, so the table's children are the caption and that
      <code>tbody</code>. It never invents a <code>thead</code>, even
      though the first row holds only header cells: the parser cannot
      know that row is meant as a header group. Because no
      <code>tr</code> is a direct child of <code>table</code>, the
      selector <code>table &gt; tr</code> matches nothing.
    </p>
  </div>
</div>
<p>
  The implied <code>tbody</code> bites in three places:
</p>
<ul>
  <li><b>CSS.</b> A rule written as <code>table &gt; tr</code> never matches parsed markup. Write <code>table tr</code>, or <code>tbody &gt; tr</code>.</li>
  <li><b>Scripts.</b> <code>table.firstElementChild</code> is the <code>tbody</code> (or the caption), not the first row. Use <code>table.rows[0]</code>, which looks through the row groups for you.</li>
  <li><b>Building tables with DOM methods.</b> The repair belongs to the parser, so it only happens when text is parsed. Setting <code>table.innerHTML</code> to rows goes through the parser and gets a <code>tbody</code>; calling <code>table.appendChild(tr)</code> does not, and leaves a bare row. <code>table.insertRow()</code> on an empty table does create a <code>tbody</code> for its first row. Mixed approaches leave some rows in a group and some outside, which breaks <code>tbody tr</code> selectors.</li>
</ul>
<p>
  A second repair: text or elements inside a <code>table</code> but
  outside any cell are moved to just <em>before</em> the table, called
  <b>foster parenting</b>. That is why a stray word written inside a
  table shows up above it.
  <a href="/html/html-parsing-algorithm">The HTML parsing algorithm</a>
  covers the insertion modes that do this.
</p>

<h3>scope: which way a header points</h3>
<p>
  A <code>th</code> says "I am a header". It does not say which cells it
  is the header <em>for</em>. In the fares table, "Sleeper" labels the
  cells below it and "Mumbai to Pune" labels the cells to its right. The
  <code>scope</code> attribute says which:
</p>
<table>
  <tr><th>Value</th><th>The header applies to</th><th>Typical use</th></tr>
  <tr><td><code>scope="col"</code></td><td>the cells below it in its column</td><td>the header row</td></tr>
  <tr><td><code>scope="row"</code></td><td>the cells after it in its row</td><td>the first cell of each body row</td></tr>
  <tr><td><code>scope="colgroup"</code></td><td>the rest of its column group</td><td>a header spanning several columns that are grouped with <code>colgroup</code></td></tr>
  <tr><td><code>scope="rowgroup"</code></td><td>the rest of its row group (its <code>tbody</code>)</td><td>a header that opens a group of rows</td></tr>
</table>
<p>
  Leave <code>scope</code> off and it is in its <b>auto</b> state: the
  browser guesses from the table's shape, usually treating a
  <code>th</code> in the first row as a column header and one starting a
  later row as a row header. That works for simple tables. Write
  <code>scope</code> anyway once headers run in both directions:
  explicit beats guessed, for one attribute.
</p>
<p>
  How does a header then reach a cell? The standard describes it as an
  algorithm, and the simple version is enough to reason with: for a data
  cell, look <b>up</b> its column for <code>th</code> cells that point
  down (column headers), and look <b>left</b> along its row for
  <code>th</code> cells that point across (row headers). Those are its
  headers. A header with a <code>colspan</code> covers every column it
  spans, so a header across two columns is found from both.
</p>

<h3>How a screen reader reads a table</h3>
<p>
  To see why all this matters, follow what a screen reader does. When a
  user reaches a table, it typically announces the role, the name from
  the caption and the size: "table, Class 7B timetable, 4 rows, 4
  columns". The user can then move cell by cell with table navigation
  keys (in NVDA and JAWS on Windows, Ctrl+Alt with the arrow keys;
  VoiceOver and others have their own). As they move, the screen reader
  reads the new cell's content and, crucially, the headers that
  <em>changed</em>:
</p>
<ul>
  <li>Moving <b>right</b> along a row changes the column, so it announces the new column header, then the cell: "Wed, PE".</li>
  <li>Moving <b>down</b> a column changes the row, so it announces the new row header: "10:00, PE".</li>
</ul>
<figure>
  <svg viewBox="0 0 640 300" class="dg" role="img" aria-label="A four by four timetable grid. The PE cell, in the 10:00 row and the Wed column, has an arrow up to the Wed column header and an arrow left to the 10:00 row header.">
    <g class="rough">
      <rect class="boxy" x="40" y="30" width="120" height="50" />
      <rect class="boxy" x="160" y="30" width="120" height="50" />
      <rect class="boxy" x="280" y="30" width="120" height="50" />
      <rect class="boxg" x="400" y="30" width="120" height="50" />
      <rect class="boxy" x="40" y="80" width="120" height="50" />
      <rect class="box" x="160" y="80" width="120" height="100" />
      <rect class="box" x="280" y="80" width="240" height="50" />
      <rect class="boxg" x="40" y="130" width="120" height="50" />
      <rect class="box" x="280" y="130" width="120" height="50" />
      <rect class="boxr" x="400" y="130" width="120" height="50" />
      <rect class="boxy" x="40" y="180" width="120" height="50" />
      <rect class="box" x="160" y="180" width="360" height="50" />
    </g>
    <text class="lbl" x="100" y="60" text-anchor="middle">Time</text>
    <text class="lbl" x="220" y="60" text-anchor="middle">Mon</text>
    <text class="lbl" x="340" y="60" text-anchor="middle">Tue</text>
    <text class="lbl" x="460" y="60" text-anchor="middle">Wed</text>
    <text class="lbl" x="100" y="110" text-anchor="middle">9:00</text>
    <text class="lbl" x="220" y="135" text-anchor="middle">Maths</text>
    <text class="lbl" x="400" y="110" text-anchor="middle">Art</text>
    <text class="lbl" x="100" y="160" text-anchor="middle">10:00</text>
    <text class="lbl" x="340" y="160" text-anchor="middle">Music</text>
    <text class="lbl" x="460" y="160" text-anchor="middle">PE</text>
    <text class="lbl" x="100" y="210" text-anchor="middle">11:00</text>
    <text class="lbl" x="340" y="210" text-anchor="middle">Lunch</text>
    <line class="lnr" x1="490" y1="132" x2="490" y2="84" marker-end="url(#arrow)" />
    <line class="lnr" x1="402" y1="172" x2="164" y2="172" marker-end="url(#arrow)" />
    <text class="sm rd" x="570" y="100" text-anchor="middle">column</text>
    <text class="sm rd" x="570" y="115" text-anchor="middle">header</text>
    <text class="sm rd" x="100" y="252" text-anchor="middle">row header</text>
    <text class="sm" x="320" y="292" text-anchor="middle">Yellow and green cells are th (green: the headers PE is read with); white cells are td.</text>
  </svg>
  <figcaption>The PE cell is read as "10:00, Wed, PE": one header from up its column, one from along its row. Maths spans two rows and Art two columns; the next section works out where every cell lands.</figcaption>
</figure>
<p>
  A sighted reader glances up and left. A screen reader user cannot
  glance, so the markup does it for them. Without <code>th</code>
  elements the table reads "PE", "Music", "Lunch": values with no
  labels, decoded by counting columns in your head. "It looks fine" is
  no test for a table.
</p>
<p>
  The browser builds this into its accessibility tree (table, rows,
  column and row headers, cells, with the caption as the name), and
  screen readers read that tree, not your CSS.
</p>

<h3>colspan and rowspan</h3>
<p>
  A cell can stretch over more than one slot of the grid.
  <code>colspan="2"</code> makes a cell two columns wide;
  <code>rowspan="2"</code> makes it two rows tall. The values are
  limited: <code>colspan</code> must be at least 1 and browsers clamp it
  to 1000, and <code>rowspan</code> is clamped to 65534. A
  <code>rowspan</code> of <code>0</code> is special: it means "to the end
  of this row group".
</p>
<p>
  Here is the timetable from the figure:
</p>
<pre><code>&lt;table&gt;
  &lt;caption&gt;Class 7B timetable&lt;/caption&gt;
  &lt;tr&gt;&lt;th scope="col"&gt;Time&lt;/th&gt;&lt;th scope="col"&gt;Mon&lt;/th&gt;&lt;th scope="col"&gt;Tue&lt;/th&gt;&lt;th scope="col"&gt;Wed&lt;/th&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;th scope="row"&gt;9:00&lt;/th&gt;&lt;td rowspan="2"&gt;Maths&lt;/td&gt;&lt;td colspan="2"&gt;Art&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;th scope="row"&gt;10:00&lt;/th&gt;&lt;td&gt;Music&lt;/td&gt;&lt;td&gt;PE&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;th scope="row"&gt;11:00&lt;/th&gt;&lt;td colspan="3"&gt;Lunch&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;</code></pre>
<p>
  Look at the 10:00 row. It has only three cells, yet the table has four
  columns, and "Music" is the second cell written but lands under Tue,
  the third column. Nothing in the 10:00 row says that. The browser knows
  because Maths, written in the row above, already took the Mon slot of
  this row. That is the thing to understand about spans: <b>where a cell
  lands depends on the rows above it</b>. The browser works it out with a
  simple procedure, and you should be able to run it by hand.
</p>
<p>
  The procedure keeps a grid of slots, all empty at first, and a
  <b>cursor</b>: the column where the next cell of the current row will
  start.
</p>
<ol>
  <li>At the start of each row, set the cursor to column 0.</li>
  <li>For each cell in the row, in source order: while the slot at (this row, cursor) is already taken, move the cursor right by one.</li>
  <li>Place the cell there. It fills every slot from (row, cursor) to (row + rowspan − 1, cursor + colspan − 1).</li>
  <li>Move the cursor right by the cell's <code>colspan</code>, and carry on with the next cell.</li>
</ol>
<p>
  Step 2 is the whole trick. Slots filled by a <code>rowspan</code> from
  above are already taken when a later row reaches them, so that row's
  cells flow around them.
</p>

<h4>Dry run: placing the timetable's cells in a grid</h4>
<p>
  Slots are written (row, column), both counted from 0.
</p>
<table>
  <tr><th>Row</th><th>Cell</th><th>Cursor at start</th><th>Taken slots skipped</th><th>Slots it fills</th><th>Cursor after</th></tr>
  <tr><td>0</td><td>Time, Mon, Tue, Wed</td><td>0, 1, 2, 3</td><td>none</td><td>(0,0) (0,1) (0,2) (0,3)</td><td>4</td></tr>
  <tr><td>1</td><td>9:00</td><td>0</td><td>none</td><td>(1,0)</td><td>1</td></tr>
  <tr><td>1</td><td>Maths, rowspan 2</td><td>1</td><td>none</td><td>(1,1) and (2,1)</td><td>2</td></tr>
  <tr><td>1</td><td>Art, colspan 2</td><td>2</td><td>none</td><td>(1,2) (1,3)</td><td>4</td></tr>
  <tr><td>2</td><td>10:00</td><td>0</td><td>none</td><td>(2,0)</td><td>1</td></tr>
  <tr><td>2</td><td>Music</td><td>1</td><td>(2,1), taken by Maths</td><td>(2,2)</td><td>3</td></tr>
  <tr><td>2</td><td>PE</td><td>3</td><td>none</td><td>(2,3)</td><td>4</td></tr>
  <tr><td>3</td><td>11:00</td><td>0</td><td>none</td><td>(3,0)</td><td>1</td></tr>
  <tr><td>3</td><td>Lunch, colspan 3</td><td>1</td><td>none</td><td>(3,1) (3,2) (3,3)</td><td>4</td></tr>
</table>
<p class="sub">
  The only interesting row is 2: its cursor hits Maths's second slot and
  slides one column right, which is how Music ends up under Tue and PE
  under Wed. The table is four columns wide because the widest row
  reaches column 3. Every row fills exactly four slots, so the grid has
  no holes and no overlaps.
</p>
<p>
  The same procedure as code. Each cell is an object with its text and
  spans; the result is the grid, with each slot holding the text of the
  cell that covers it.
</p>
<div class="try">
  <pre><code>function placeCells(rows) {
  const grid = [];
  rows.forEach((row, r) =&gt; {
    grid[r] = grid[r] || [];
    let cursor = 0;
    for (const cell of row) {
      while (grid[r][cursor] !== undefined) cursor++;      <span class="c">// skip slots taken from above</span>
      const colspan = cell.colspan || 1;
      const rowspan = cell.rowspan || 1;
      for (let dr = 0; dr &lt; rowspan; dr++) {
        grid[r + dr] = grid[r + dr] || [];
        for (let dc = 0; dc &lt; colspan; dc++) grid[r + dr][cursor + dc] = cell.text;
      }
      cursor += colspan;
    }
  });
  return grid;
}

const timetable = [
  [{ text: "Time" }, { text: "Mon" }, { text: "Tue" }, { text: "Wed" }],
  [{ text: "9:00" }, { text: "Maths", rowspan: 2 }, { text: "Art", colspan: 2 }],
  [{ text: "10:00" }, { text: "Music" }, { text: "PE" }],
  [{ text: "11:00" }, { text: "Lunch", colspan: 3 }],
];

for (const row of placeCells(timetable)) console.log(row.join(" | "));</code></pre>
</div>
<p class="sub">
  Run it and compare each line with the dry run. Then change Maths to
  <code>rowspan: 3</code> and watch the 11:00 row: Lunch slides right and
  pokes out past Wed, because the grid grows a fifth column to hold it.
  The first exercise asks you to make this function robust.
</p>
<p>
  The DOM has a property that looks like it answers "which column is
  this cell in?", and does not.
</p>
<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict what the console prints</p>
  <pre><code>&lt;table&gt;
  &lt;tr&gt;&lt;th&gt;Time&lt;/th&gt;&lt;th&gt;Mon&lt;/th&gt;&lt;th&gt;Tue&lt;/th&gt;&lt;th&gt;Wed&lt;/th&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;th&gt;9:00&lt;/th&gt;&lt;td rowspan="2"&gt;Maths&lt;/td&gt;&lt;td colspan="2"&gt;Art&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;th&gt;10:00&lt;/th&gt;&lt;td&gt;Music&lt;/td&gt;&lt;td&gt;PE&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;
&lt;script&gt;
  for (const cell of document.querySelector("table").rows[2].cells) {
    console.log(cell.textContent, cell.cellIndex);
  }
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>10:00 0</code>, <code>Music 2</code>, <code>PE 3</code></li>
    <li data-choice="b"><code>10:00 0</code>, <code>Music 1</code>, <code>PE 2</code></li>
    <li data-choice="c"><code>Maths 1</code>, <code>10:00 0</code>, <code>Music 2</code>, <code>PE 3</code></li>
    <li data-choice="d"><code>10:00 0</code>, <code>Maths 1</code>, <code>Music 2</code>, <code>PE 3</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>cells</code> lists only the cells written in that
      <code>tr</code>, and <code>cellIndex</code> is a cell's position in
      that list. Maths belongs to row 1, so it is not in row 2's
      <code>cells</code> at all, even though it covers a slot there.
      Music is the second cell written, index 1, while it sits in grid
      column 2. To get real column numbers, run the placement procedure.
    </p>
  </div>
</div>

<h4>When spans go wrong</h4>
<p>
  Spans make two errors possible, and neither shows up as a parse error.
  The browser draws something and moves on.
</p>
<ul>
  <li><b>Ragged rows.</b> A row that fills fewer slots than the widest leaves holes at its end; one that fills more widens the table. Every cell after the mistake reads under the wrong header.</li>
  <li><b>Overlaps.</b> A <code>rowspan</code> from above and a <code>colspan</code> in the current row can both claim one slot. The standard calls that a table model error; browsers still render it, with the cells drawn on top of each other.</li>
</ul>
<p>
  The placement procedure catches both: every row should fill the same
  number of slots, and no slot should be claimed twice.
</p>

<h3>Complex tables: headers and id, and how to avoid them</h3>
<p>
  <code>scope</code> works whenever a cell's headers sit straight up its
  column or straight left along its row. Some tables break that. Take
  costs for two trips, each with a planned and an actual column:
</p>
<pre><code>&lt;table&gt;
  &lt;caption&gt;Trip costs&lt;/caption&gt;
  &lt;tr&gt;
    &lt;td&gt;&lt;/td&gt;
    &lt;th id="goa" colspan="2"&gt;Goa&lt;/th&gt;
    &lt;th id="manali" colspan="2"&gt;Manali&lt;/th&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;td&gt;&lt;/td&gt;
    &lt;th id="goa-plan"&gt;Plan&lt;/th&gt;&lt;th id="goa-actual"&gt;Actual&lt;/th&gt;
    &lt;th id="manali-plan"&gt;Plan&lt;/th&gt;&lt;th id="manali-actual"&gt;Actual&lt;/th&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;th id="travel"&gt;Travel&lt;/th&gt;
    &lt;td headers="travel goa goa-plan"&gt;₹6,000&lt;/td&gt;
    &lt;td headers="travel goa goa-actual"&gt;₹7,450&lt;/td&gt;
    &lt;td headers="travel manali manali-plan"&gt;₹9,000&lt;/td&gt;
    &lt;td headers="travel manali manali-actual"&gt;₹8,200&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;</code></pre>
<p>
  The cell ₹7,450 needs three headers to make sense: Travel, Goa and
  Actual. The <code>headers</code> attribute lists them explicitly: it
  holds the <code>id</code>s of the header cells that apply, separated by
  spaces, and every one must be a <code>th</code> in the same table. When
  a cell has <code>headers</code>, that list is used instead of the
  look-up-and-left search.
</p>
<p>
  It works, and it is the right tool for a truly irregular table. But
  every data cell carries a hand-kept list, a typo in one
  <code>id</code> silently drops a header, and screen reader support
  for complex tables has been less consistent than for simple ones. (In this particular table, <code>scope="col"</code> on all the
  headers would also be correct, since a spanning header covers both
  columns below it; it is the multi-level shape itself that some screen
  readers handle poorly.)
</p>
<p>
  So before reaching for <code>headers</code>, ask whether the table can
  be simpler. Usually it can:
</p>
<ul>
  <li><b>Split it.</b> Two tables, "Goa trip costs" and "Manali trip costs", each with one header row (Plan, Actual) and row headers down the side. Each is a simple two-way table, and a caption names each.</li>
  <li><b>Flatten the header.</b> One header row: "Goa plan", "Goa actual", "Manali plan", "Manali actual". Slightly longer labels, one level, nothing to keep in sync.</li>
  <li><b>Move a level into a row group.</b> If the grouping is by rows, give each group its own <code>tbody</code> with a first row whose <code>th</code> has <code>scope="rowgroup"</code>.</li>
</ul>
<p>
  If a table needs a legend to explain how to read it, it is too complex
  for everyone, not just for screen readers.
</p>

<h3>colgroup and col</h3>
<p>
  Since cells live in rows, there is no element that <em>contains</em> a
  column. <code>colgroup</code> and <code>col</code> are the next best
  thing: empty elements, placed after the caption and before any rows,
  that describe the columns so they can be styled or grouped.
</p>
<pre><code>&lt;table&gt;
  &lt;caption&gt;Trip costs&lt;/caption&gt;
  &lt;colgroup&gt;&lt;col&gt;&lt;/colgroup&gt;          <span class="c">&lt;!-- column 1: the row headers --&gt;</span>
  &lt;colgroup span="2" class="goa"&gt;&lt;/colgroup&gt;   <span class="c">&lt;!-- columns 2 and 3 --&gt;</span>
  &lt;colgroup&gt;
    &lt;col&gt;
    &lt;col class="highlight"&gt;              <span class="c">&lt;!-- column 5 alone --&gt;</span>
  &lt;/colgroup&gt;
  ...
&lt;/table&gt;</code></pre>
<p>
  Only a few CSS properties apply to a column: <code>background</code>,
  <code>border</code> (when borders collapse), <code>width</code> and
  <code>visibility</code>. Text colour or alignment cannot be set this
  way, because cells do not inherit from columns. Use columns for
  widths, a highlighted column, or a group for
  <code>scope="colgroup"</code> to point at; use a class on the cells
  for anything else.
</p>

<h3>Wide tables on narrow screens</h3>
<p>
  A table with eight columns does not fit a phone. Shrinking the text or
  splitting it into one tiny table per row makes it worse. The robust
  fix is to keep the table's shape and let its container scroll
  sideways, and the markup for that matters as much as the CSS.
</p>
<pre><code>&lt;div class="table-scroll" role="region" aria-labelledby="fares-caption" tabindex="0"&gt;
  &lt;table&gt;
    &lt;caption id="fares-caption"&gt;Fares by class, all routes&lt;/caption&gt;
    ...
  &lt;/table&gt;
&lt;/div&gt;</code></pre>
<p>
  Each attribute on the wrapper has a job:
</p>
<ul>
  <li><b><code>tabindex="0"</code></b> puts the box in the tab order. A keyboard user can only scroll a focused box, and a table of plain text has nothing else to focus. Some browsers now make scrollable boxes focusable themselves, but not all.</li>
  <li><b><code>role="region"</code></b> with a name makes the box a labelled section, so a screen reader user who tabs onto it hears what it is, not an unnamed group.</li>
  <li><b><code>aria-labelledby</code></b> gives the region its name by pointing at the caption, so the box is announced as "Fares by class, all routes, region" with no repeated words.</li>
</ul>
<p>
  The CSS is one line on the wrapper, <code>overflow-x: auto</code>, plus
  a visible focus style so keyboard users can see where they are. The
  CSS topic's <a href="/css/css-responsive-basics">Responsive basics</a>
  covers overflow. One warning is about meaning: recipes that restyle
  table elements with <code>display: block</code> or flex to stack cells
  as cards have, in some browser and screen reader combinations, removed
  the table semantics. If you do it, test with a screen reader, or put
  the roles back with ARIA
  (<code>role="table"</code>, <code>"row"</code>, <code>"cell"</code>,
  <code>"columnheader"</code>, <code>"rowheader"</code>).
</p>

<h3>Sortable tables and aria-sort</h3>
<p>
  A sortable table lets the user click a column header to reorder the
  rows. The sorting is JavaScript; the HTML part is making the control
  usable and the result announced. Two pieces do it:
</p>
<ul>
  <li><b>A real <code>button</code> inside each sortable <code>th</code>.</b> Putting a click handler on the <code>th</code> itself makes it clickable with a mouse only: a header cell cannot take focus or respond to Enter. A button does both, and it is announced as a button.</li>
  <li><b><code>aria-sort</code> on the <code>th</code></b> of the column currently sorted, with the value <code>ascending</code> or <code>descending</code> (<code>none</code> and <code>other</code> exist too). Put it on one header at a time and remove it from the others when the sort changes, so the user can ask "what is this sorted by?" and get one answer.</li>
</ul>
<p>
  The attribute describes the column, so it goes on the header, not the
  button. Sorting itself has a trap: cell text is text.
</p>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const prices = ["₹900", "₹1,200", "₹80"];
console.log([...prices].sort().join(" | "));

const amount = (s) =&gt; Number(s.replace(/[^0-9.]/g, ""));
console.log([...prices].sort((a, b) =&gt; amount(a) - amount(b)).join(" | "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>₹1,200 | ₹80 | ₹900</code> then <code>₹80 | ₹900 | ₹1,200</code></li>
    <li data-choice="b"><code>₹80 | ₹900 | ₹1,200</code> then <code>₹80 | ₹900 | ₹1,200</code></li>
    <li data-choice="c"><code>₹900 | ₹80 | ₹1,200</code> then <code>₹80 | ₹900 | ₹1,200</code></li>
    <li data-choice="d"><code>₹1,200 | ₹80 | ₹900</code> then <code>₹1,200 | ₹900 | ₹80</code></li>
  </ul>
  <div class="predict__why">
    <p>
      With no compare function, <code>sort</code> compares strings
      character by character. All three start with ₹, then
      <code>"1"</code> sorts before <code>"8"</code>, which sorts before
      <code>"9"</code>, so ₹1,200 comes first. The second sort strips
      everything but digits and the decimal point and compares numbers,
      which is the order a reader expects. A sortable table needs a
      number per cell, not the displayed text.
    </p>
  </div>
</div>
<p>
  A common way to keep the display text and the sort value apart is a
  <code>data-</code> attribute on the cell, such as
  <code>&lt;td data-value="1200"&gt;₹1,200&lt;/td&gt;</code>. The try
  block puts it all together. (Event listeners are covered in
  <a href="/notes/dom-events">DOM &amp; events</a>.)
</p>
<div class="try" data-run="html">
  <pre><code>&lt;style&gt;
  table { border-collapse: collapse; }
  th, td { border: 1px solid #99a; padding: 4px 10px; text-align: left; }
  th button { font: inherit; font-weight: bold; border: 0; background: none; padding: 0; cursor: pointer; }
&lt;/style&gt;
&lt;table&gt;
  &lt;caption&gt;Phones under ₹30,000&lt;/caption&gt;
  &lt;thead&gt;
    &lt;tr&gt;
      &lt;th scope="col"&gt;&lt;button&gt;Model&lt;/button&gt; &lt;span aria-hidden="true"&gt;&lt;/span&gt;&lt;/th&gt;
      &lt;th scope="col"&gt;&lt;button&gt;Price&lt;/button&gt; &lt;span aria-hidden="true"&gt;&lt;/span&gt;&lt;/th&gt;
      &lt;th scope="col"&gt;&lt;button&gt;Battery (mAh)&lt;/button&gt; &lt;span aria-hidden="true"&gt;&lt;/span&gt;&lt;/th&gt;
    &lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Nimbus 5&lt;/th&gt;&lt;td data-value="24999"&gt;₹24,999&lt;/td&gt;&lt;td data-value="5000"&gt;5,000&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Comet A2&lt;/th&gt;&lt;td data-value="9499"&gt;₹9,499&lt;/td&gt;&lt;td data-value="6000"&gt;6,000&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Orbit X&lt;/th&gt;&lt;td data-value="17990"&gt;₹17,990&lt;/td&gt;&lt;td data-value="4500"&gt;4,500&lt;/td&gt;&lt;/tr&gt;
  &lt;/tbody&gt;
&lt;/table&gt;
&lt;script&gt;
  const table = document.querySelector("table");
  const headers = Array.from(table.tHead.rows[0].cells);

  headers.forEach((th, col) =&gt; {
    th.querySelector("button").addEventListener("click", () =&gt; {
      const next = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
      for (const other of headers) {
        other.removeAttribute("aria-sort");
        other.querySelector("span").textContent = "";
      }
      th.setAttribute("aria-sort", next);
      th.querySelector("span").textContent = next === "ascending" ? "▲" : "▼";

      const key = (row) =&gt; row.cells[col].dataset.value ?? row.cells[col].textContent;
      const rows = Array.from(table.tBodies[0].rows);
      rows.sort((a, b) =&gt; {
        const x = key(a), y = key(b);
        const order = isNaN(x) || isNaN(y) ? x.localeCompare(y) : x - y;
        return next === "ascending" ? order : -order;
      });
      table.tBodies[0].append(...rows);
      console.log(th.querySelector("button").textContent + ": " + next);
    });
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Click Price, then Price again, then Model, and watch the console. The
  arrow is hidden from screen readers with <code>aria-hidden</code>
  because <code>aria-sort</code> already says the same thing to them.
  <code>append</code> moves existing rows rather than copying them, so
  sorting never duplicates anything.
</p>
<p>
  A sortable table is still a plain table. ARIA's <code>role="grid"</code>
  is for spreadsheet-like widgets where arrow keys move focus between
  cells; adding it to a data table promises keyboard behaviour you then
  have to build.
</p>

<h3>Mistakes that look fine on screen</h3>
<ul>
  <li><b>Layout tables, and data tables built from divs.</b> One announces a data grid that is not there; the other hides one that is.</li>
  <li><b>Bold <code>td</code> instead of <code>th</code>.</b> Looks like a header, is never announced as one.</li>
  <li><b>No caption, or no row headers.</b> Tables become indistinguishable, and moving down a column reads bare numbers.</li>
  <li><b>An empty <code>th</code> in the corner.</b> Give it text or make it a <code>td</code>.</li>
  <li><b><code>table &gt; tr</code> or <code>table.firstElementChild</code></b> in code that expects a row. The parser's <code>tbody</code> is in the way.</li>
  <li><b>A ragged row.</b> One missing cell shifts every later cell in its row under the wrong header.</li>
  <li><b>A click handler on a <code>th</code></b> for sorting, which no keyboard can reach.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Tables test judgement: when to use one, and what makes it readable
  without sight.
</p>

<h4>1. When should you use a table, and when should you not?</h4>
<p>
  <b>Model answer.</b> "When the content is tabular: each value is
  defined by a row and a column, and people compare along rows or down
  columns, like a timetable, a pricing comparison or a statement. Not for
  layout, because the table element tells assistive technology there is
  a data grid, locks the reading order to the cell order, and cannot
  reflow for small screens. Layout is CSS grid or flexbox. And not for
  one-dimensional data: a list of cards is a list, label and value pairs
  are a description list."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "tables are outdated, I build everything with divs and CSS
  grid". Tables for <em>layout</em> are outdated. For data, a
  <code>table</code> is the only element that gives you rows, columns,
  header association and table navigation for free; a
  <code>div</code> grid gives a screen reader user a stream of unlabelled
  values. The interviewer is checking that you know the difference.
</div>
<p>
  <b>Follow-up: you inherited a layout table you cannot rewrite this
  sprint. What do you do?</b> "Add <code>role="presentation"</code> to
  the table so assistive technology treats the cells as plain containers
  rather than a data grid, make sure the source order still reads
  sensibly from top to bottom, and file the rewrite to CSS layout. The
  role removes the table meaning, but not the layout problems, so it is
  a stopgap."
</p>

<h4>2. How does a screen reader know which header belongs to a data cell?</h4>
<p>
  <b>Model answer.</b> "From <code>th</code> elements. For each data
  cell the browser looks up its column for column headers and along its
  row for row headers; <code>scope="col"</code> or
  <code>scope="row"</code> tells it which way each header points instead
  of leaving it to a guess. The browser puts that in the accessibility
  tree, and as the user moves between cells the screen reader announces
  whichever header changed, then the content. For an irregular table, the
  <code>headers</code> attribute on a cell lists the header ids
  explicitly."
</p>
<p>
  <b>Follow-up: would you use headers and id?</b> "Only if I cannot
  simplify the table. They are verbose, every cell has to be kept in
  sync by hand, a wrong id fails silently, and complex tables are where
  screen reader support is weakest. Most multi-level tables read better
  as two simple tables with their own captions, or with one flattened
  header row. If a sighted reader needs a legend to read it, it is too
  complex."
</p>

<h4>3. Your script does table.firstElementChild and gets a tbody you never wrote. Why?</h4>
<p>
  <b>Model answer.</b> "The parser inserts it. When it sees a
  <code>tr</code> start tag directly inside a <code>table</code>, it
  creates a <code>tbody</code> first and puts the row inside, so the DOM
  differs from the source. That also means <code>table &gt; tr</code>
  never matches parsed markup. I use <code>table.rows</code>, which
  collects rows from every group, or <code>table.tBodies[0].rows</code>."
</p>
<p>
  <b>Follow-up: does appendChild do the same?</b> "No. The repair is
  part of parsing, so <code>innerHTML</code> gets a <code>tbody</code>
  but <code>table.appendChild(tr)</code> leaves the row directly under
  the table. <code>insertRow()</code> on an empty table does create one.
  Mixing approaches gives some rows inside a group and some outside, so
  I pick one, usually creating the <code>tbody</code> myself."
</p>

<h4>4. How would you make a wide data table usable on a phone?</h4>
<p>
  <b>Model answer.</b> "Keep it a real table and let a wrapper scroll
  sideways with <code>overflow-x: auto</code>. The wrapper gets
  <code>tabindex="0"</code> so keyboard users can focus and scroll it,
  and <code>role="region"</code> with <code>aria-labelledby</code>
  pointing at the caption so that focus lands on something with a name.
  If the first column is the row header, I would make it sticky so rows
  stay identifiable while scrolling."
</p>
<p>
  <b>Follow-up: why not restyle the cells as stacked cards?</b> "It can
  work visually, but changing <code>display</code> on table elements has
  been known to strip their table semantics in some browsers, so headers
  stop being announced. If the design really needs cards, I would test
  with a screen reader and restore the roles with ARIA, or render a
  genuinely different list layout for small screens from the same data."
</p>

<p><b>How to recognise a table question in the wild:</b></p>
<ul>
  <li>A design shows a grid where you compare values across and down: comparison, schedule, statement, leaderboard.</li>
  <li>A bug report says a screen reader reads "a list of numbers" or the wrong column name for a cell.</li>
  <li>Code walks <code>row.cells</code> or uses <code>cellIndex</code> on a table that has spans.</li>
  <li>A selector like <code>table &gt; tr</code> or a script expecting <code>table.firstChild</code> to be a row.</li>
  <li>A "responsive table" ticket, or a table that scrolls sideways with no way to reach it by keyboard.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A table is for data
  where every cell is answered by a row and a column. I give it a caption
  for its name, <code>th</code> with <code>scope</code> for the headers in
  both directions, and row groups for structure. Screen readers announce
  each cell with its headers, so if the headers are right, the table
  reads as well as it looks. If it needs <code>headers</code> and
  <code>id</code>, I first try to make it simpler."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Apply the table test to a timetable, a set of product cards and a spec sheet, and say which element each needs.</li>
    <li>Write a simple table from memory with a caption, <code>thead</code>, <code>tbody</code>, <code>tfoot</code> and <code>scope</code> on every header.</li>
    <li>Explain where the implied <code>tbody</code> comes from, and why <code>appendChild</code> does not create one.</li>
    <li>Say what a screen reader announces when moving right, and when moving down, through a table with headers in both directions.</li>
    <li>Place the cells of a table with <code>colspan</code> and <code>rowspan</code> into a grid by hand, and say why <code>cellIndex</code> is not the column.</li>
    <li>Say when <code>headers</code>/<code>id</code> are needed and two ways to simplify a table so they are not.</li>
    <li>Put <code>aria-sort</code> and a sort button in the right places, and explain why a numeric column needs its own sort key.</li>
  </ul>
</div>`,
};
