import type { Chapter } from "../types";

export const operatorsFlow: Chapter = {
  id: "operators-flow",
  num: "B9",
  title: "Operators & flow",
  short: "Operators & flow",
  levels: ["beginner"],
  prerequisites: ["types-values", "var-let-const"],
  practice: ["ex-defaults-nullish", "ex-loose-equals", "ex-days-in-month", "ex-find-seats"],
  ready: true,
  subtitle: "Where the invisible parentheses go, what == really does, and which value a condition actually sees.",
  body: `<h3>An operator is a small function with unusual syntax</h3>
<p>
  <code>a + b</code> is a call in disguise. It takes two values, the
  <b>operands</b>, runs a fixed procedure from the language
  specification, and produces one new value. Almost every surprise in
  this chapter is one of those steps doing something you did not expect:
  converting a value, skipping an operand, or handing back an operand
  instead of a boolean.
</p>
<p>
  Three questions settle what any expression does:
</p>
<ol>
  <li><b>Grouping.</b> Where do the invisible parentheses go? That is
    precedence and associativity.</li>
  <li><b>Order.</b> Which operands run, and when? Left to right, unless
    an operator short-circuits and skips one.</li>
  <li><b>Conversion.</b> What happens to each operand first?
    <code>-</code> wants numbers, <code>==</code> converts until the types
    match, <code>if</code> wants a boolean.</li>
</ol>
<p>
  The second half is control flow: <code>if</code>, <code>switch</code>,
  the loops, and the keywords that leave them early. Each starts by
  evaluating an expression, so the first half is its foundation.
</p>

<h3>Precedence and associativity: where the parentheses go</h3>
<p>
  <code>1 + 2 * 3</code> is <code>7</code> because <code>*</code> has
  higher <b>precedence</b> than <code>+</code>: the parser groups it as
  <code>1 + (2 * 3)</code>. When two operators have the same precedence,
  <b>associativity</b> breaks the tie. Most binary operators are
  left-associative, so <code>10 - 4 - 3</code> is
  <code>(10 - 4) - 3</code>, which is <code>3</code>. A few are
  right-associative: exponentiation, assignment and the ternary.
</p>
<table>
  <tr><th>Highest to lowest (simplified)</th><th>Associativity</th></tr>
  <tr><td>grouping <code>( )</code>; member access <code>.</code> <code>?.</code> <code>[ ]</code>; calls; <code>new</code></td><td>left to right</td></tr>
  <tr><td>postfix <code>x++</code> <code>x--</code></td><td>not applicable</td></tr>
  <tr><td>prefix and unary: <code>!</code> <code>~</code> <code>+x</code> <code>-x</code> <code>++x</code> <code>--x</code> <code>typeof</code> <code>void</code> <code>delete</code> <code>await</code></td><td>right to left</td></tr>
  <tr><td><code>**</code></td><td>right to left</td></tr>
  <tr><td><code>*</code> <code>/</code> <code>%</code></td><td>left to right</td></tr>
  <tr><td><code>+</code> <code>-</code></td><td>left to right</td></tr>
  <tr><td>shifts <code>&lt;&lt;</code> <code>&gt;&gt;</code> <code>&gt;&gt;&gt;</code></td><td>left to right</td></tr>
  <tr><td><code>&lt;</code> <code>&lt;=</code> <code>&gt;</code> <code>&gt;=</code> <code>in</code> <code>instanceof</code></td><td>left to right</td></tr>
  <tr><td><code>==</code> <code>!=</code> <code>===</code> <code>!==</code></td><td>left to right</td></tr>
  <tr><td><code>&amp;</code>, then <code>^</code>, then <code>|</code></td><td>left to right</td></tr>
  <tr><td><code>&amp;&amp;</code></td><td>left to right</td></tr>
  <tr><td><code>||</code> and <code>??</code> (which may not be mixed)</td><td>left to right</td></tr>
  <tr><td><code>? :</code></td><td>right to left</td></tr>
  <tr><td><code>=</code> <code>+=</code> <code>&amp;&amp;=</code> <code>||=</code> <code>??=</code> and the other assignments; <code>=&gt;</code>; <code>yield</code></td><td>right to left</td></tr>
  <tr><td>comma <code>,</code></td><td>left to right</td></tr>
</table>
<p>
  Four facts from the table carry most code: arithmetic beats comparison,
  comparison beats <code>&amp;&amp;</code>, <code>&amp;&amp;</code> beats
  <code>||</code>, and assignment comes almost last. So
  <code>x &gt; 0 &amp;&amp; y &gt; 0 || z</code> means
  <code>((x &gt; 0) &amp;&amp; (y &gt; 0)) || z</code>. For anything
  else, write the parentheses; they save the reader a lookup.
</p>

<h4>Right-associative: ** and assignment</h4>
<p>
  <code>2 ** 3 ** 2</code> is <code>2 ** 9</code>, <code>512</code>, as
  mathematicians read a tower of exponents. Assignment is
  right-associative so that <code>a = b = 5</code> means
  <code>a = (b = 5)</code>: the inner assignment's value, <code>5</code>,
  is what <code>a</code> receives.
</p>
<p>
  <code>-2 ** 2</code> is a <code>SyntaxError</code>: it could mean
  <code>-(2<sup>2</sup>)</code> or <code>(-2)<sup>2</sup></code>, and
  JavaScript refuses to guess. Write the parentheses.
</p>

<h4>Comparisons do not chain</h4>
<div class="try">
  <pre><code>console.log(1 &lt; 2 &lt; 3);   <span class="c">// (1 &lt; 2) &lt; 3  is  true &lt; 3</span>
console.log(3 &gt; 2 &gt; 1);   <span class="c">// (3 &gt; 2) &gt; 1  is  true &gt; 1</span>
console.log(2 ** 3 ** 2);
console.log((2 ** 3) ** 2);</code></pre>
</div>
<p class="sub">
  The first prints <code>true</code> and the second <code>false</code>.
  Each <code>&lt;</code> sees exactly two operands; the first comparison
  becomes the boolean <code>true</code>, and the second comparison
  converts that boolean to the number <code>1</code>. So
  <code>1 &lt; 3</code> is true but <code>1 &gt; 1</code> is false. To test
  a range, write <code>lo &lt; x &amp;&amp; x &lt; hi</code>.
</p>

<h4>Grouping is not the same as order</h4>
<p>
  Precedence decides how the expression is <em>grouped</em>, not the
  order its operands are <em>evaluated</em>, which is always left to
  right. In <code>a() + b() * c()</code>, <code>a()</code> is called
  first, then <code>b()</code> and <code>c()</code>, and only then is
  anything multiplied. That matters whenever operands have side effects.
</p>
<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const seen = [];
const v = (n) =&gt; { seen.push(n); return n; };

const r = v(1) + v(2) * v(3);
console.log(seen.join(" "));
console.log(r);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>2 3 1</code>, then <code>7</code></li>
    <li data-choice="b"><code>1 2 3</code>, then <code>7</code></li>
    <li data-choice="c"><code>1 2 3</code>, then <code>9</code></li>
    <li data-choice="d"><code>2 3 1</code>, then <code>9</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The operands are evaluated left to right, so <code>v</code> records
      1, 2, 3 in that order. Only after all three values exist does the
      engine apply the grouping <code>1 + (2 * 3)</code>, giving
      <code>7</code>. Even right-associative <code>**</code> evaluates
      its operands left to right.
    </p>
  </div>
</div>

<h3>Arithmetic, and why + is the odd one out</h3>
<p>
  <code>-</code>, <code>*</code>, <code>/</code>, <code>%</code> and
  <code>**</code> have one job, so they convert both operands to numbers:
  <code>"6" * "2"</code> is <code>12</code>. <code>+</code> both adds and
  joins, so it has to decide:
</p>
<ol>
  <li>Turn both operands into primitives (objects go through the
    <code>ToPrimitive</code> protocol from
    <a href="/notes/types-values">Types &amp; values</a>).</li>
  <li>If either primitive is a string, convert the other to a string and
    join them.</li>
  <li>Otherwise convert both to numbers and add.</li>
</ol>
<table>
  <tr><th>Expression</th><th>Result</th><th>Why</th></tr>
  <tr><td><code>5 + "2"</code></td><td><code>"52"</code></td><td>one side is a string, so join</td></tr>
  <tr><td><code>5 - "2"</code></td><td><code>3</code></td><td><code>-</code> only subtracts</td></tr>
  <tr><td><code>1 + 2 + "3"</code></td><td><code>"33"</code></td><td>left to right: <code>3 + "3"</code></td></tr>
  <tr><td><code>"1" + 2 + 3</code></td><td><code>"123"</code></td><td>once a string, it stays one</td></tr>
  <tr><td><code>[] + []</code></td><td><code>""</code></td><td>each array becomes <code>""</code></td></tr>
  <tr><td><code>[] + {}</code></td><td><code>"[object Object]"</code></td><td><code>"" + "[object Object]"</code></td></tr>
  <tr><td><code>"b" + "a" + +"a" + "a"</code></td><td><code>"baNaNa"</code></td><td>unary <code>+"a"</code> is <code>NaN</code></td></tr>
</table>
<p>
  Unary plus, <code>+x</code>, converts like <code>Number(x)</code>
  (except that <code>+1n</code> throws where <code>Number(1n)</code>
  gives 1), which is why the last row spells a fruit. The famous <code>{} + []</code>
  giving <code>0</code> happens only when <code>{}</code> starts a
  statement: the parser reads it as an empty block, leaving the statement
  <code>+[]</code>. Inside an expression it is an object again.
</p>
<p>
  <code>%</code> is the remainder, not a modulo: its sign follows the left
  operand, so <code>-7 % 3</code> is <code>-1</code>. That is why
  <code>n % 2 === 1</code> misses negative odd numbers; test
  <code>n % 2 !== 0</code> instead. Rounding, <code>NaN</code> and
  floating point belong to
  <a href="/notes/strings-numbers-math">Strings, numbers &amp; Math</a>.
</p>

<h3>Increment and decrement</h3>
<p>
  <code>x++</code> is shorthand for a small procedure, and writing it out
  removes all the mystery:
</p>
<pre><code><span class="c">// x++  (postfix)                 ++x  (prefix)</span>
const old = Number(x);           x = Number(x) + 1;
x = old + 1;                     <span class="c">// the expression's value is the new x</span>
<span class="c">// the expression's value is old</span></code></pre>
<p>
  Both change <code>x</code> the same way; they differ only in the value
  handed back, from before or from after. On a line of its own,
  <code>i++</code> equals <code>++i</code>. The traps appear when the
  value is used:
</p>
<ul>
  <li><code>x = x++</code> leaves <code>x</code> unchanged. The right side
    saves the old value, increments <code>x</code>, then hands back the
    old value, which the assignment writes over the increment.</li>
  <li><code>let i = 1; i++ + ++i</code> is <code>4</code>: the left
    operand gives 1 and leaves <code>i</code> at 2, the right operand
    makes it 3 and gives 3. Legal, defined, and unkind to reviewers.</li>
  <li><code>++</code> converts first. A string <code>"5"</code> becomes
    the number <code>6</code>; <code>undefined</code> becomes
    <code>NaN</code>. That is the bug in
    <code>counts[word]++</code> on a key that does not exist yet: the
    count is <code>NaN</code> forever. Start the count first, or write
    <code>counts[word] = (counts[word] ?? 0) + 1</code> once you have met
    <code>??</code> below.</li>
  <li><code>++</code> assigns, so it throws a <code>TypeError</code> on a
    <code>const</code>.</li>
</ul>

<h3>Equality: === first, then the == algorithm</h3>
<p>
  <code>===</code>, strict equality, never converts. Different types are
  unequal; same-type primitives compare by value; objects compare by
  identity. Its two odd cases, <code>NaN !== NaN</code> and
  <code>0 === -0</code>, are covered with <code>Object.is</code> in
  <a href="/notes/types-values">Types &amp; values</a>.
</p>
<p>
  <code>==</code>, loose equality, is <code>===</code> plus a conversion
  loop: a short algorithm the specification calls
  <b>IsLooselyEqual</b>. For <code>x == y</code> it asks these questions
  in order and stops at the first that applies:
</p>
<ol>
  <li>Same type? Return <code>x === y</code>. No conversion at all.</li>
  <li>One is <code>null</code> and the other <code>undefined</code>?
    Return <code>true</code>.</li>
  <li>Number and string? Convert the string to a number and start again.</li>
  <li>BigInt and string? Convert the string to a BigInt; if that fails,
    return <code>false</code>.</li>
  <li>Either one a boolean? Convert the boolean to a number
    (<code>true</code> is 1, <code>false</code> is 0) and start again.</li>
  <li>An object and a primitive (string, number, BigInt or symbol)?
    Convert the object with <code>ToPrimitive</code> and start again.</li>
  <li>BigInt and number? Compare their mathematical values.</li>
  <li>Anything else: <code>false</code>.</li>
</ol>
<p>Three consequences are worth remembering.</p>
<ul>
  <li><b><code>null</code> and <code>undefined</code> equal each other and
    nothing else.</b> No step converts them. <code>null == 0</code>,
    <code>null == false</code> and <code>undefined == ""</code> all fall
    through to the last line and give <code>false</code>. (Browsers keep
    one legacy exception, <code>document.all == null</code>, for very old
    pages.)</li>
  <li><b>Booleans become numbers, not the other way round.</b>
    <code>x == true</code> does not ask "is x truthy?". It asks "is x
    equal to 1?". So <code>"1" == true</code> is true and
    <code>"2" == true</code> is false, although <code>"2"</code> is
    truthy.</li>
  <li><b>Two objects never convert.</b> They are the same type, so step 1
    compares identity: <code>[] == []</code> is false.</li>
</ul>

<figure>
  <svg viewBox="0 0 700 600" class="dg" role="img" aria-label="Decision chart for x == y: same type, then null and undefined, then only one nullish, then number and string, then boolean, then object and primitive, then bigint and number, else false. Three of the answers convert a value and go back to the top.">
    <g class="rough">
      <rect class="box" x="20" y="30" width="320" height="48" rx="8" />
      <rect class="box" x="20" y="100" width="320" height="48" rx="8" />
      <rect class="box" x="20" y="170" width="320" height="48" rx="8" />
      <rect class="box" x="20" y="240" width="320" height="48" rx="8" />
      <rect class="box" x="20" y="310" width="320" height="48" rx="8" />
      <rect class="box" x="20" y="380" width="320" height="48" rx="8" />
      <rect class="box" x="20" y="450" width="320" height="48" rx="8" />
      <rect class="boxr" x="20" y="530" width="320" height="48" rx="8" />
      <rect class="boxg" x="410" y="30" width="250" height="48" rx="8" />
      <rect class="boxg" x="410" y="100" width="250" height="48" rx="8" />
      <rect class="boxr" x="410" y="170" width="250" height="48" rx="8" />
      <rect class="boxy" x="410" y="240" width="250" height="48" rx="8" />
      <rect class="boxy" x="410" y="310" width="250" height="48" rx="8" />
      <rect class="boxy" x="410" y="380" width="250" height="48" rx="8" />
      <rect class="boxg" x="410" y="450" width="250" height="48" rx="8" />
    </g>
    <line class="ln" x1="340" y1="54" x2="406" y2="54" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="124" x2="406" y2="124" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="194" x2="406" y2="194" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="264" x2="406" y2="264" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="334" x2="406" y2="334" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="404" x2="406" y2="404" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="474" x2="406" y2="474" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="78" x2="180" y2="97" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="148" x2="180" y2="167" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="218" x2="180" y2="237" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="288" x2="180" y2="307" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="358" x2="180" y2="377" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="428" x2="180" y2="447" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="498" x2="180" y2="527" marker-end="url(#arrow)" />
    <path class="ln dash" d="M 660 264 L 685 264 M 660 334 L 685 334 M 660 404 L 685 404 L 685 12 L 180 12 L 180 27" fill="none" marker-end="url(#arrow)" />
    <text class="lbl" x="180" y="59" text-anchor="middle" style="font-size:15px">Same type?</text>
    <text class="lbl" x="180" y="129" text-anchor="middle" style="font-size:15px">null and undefined, either way?</text>
    <text class="lbl" x="180" y="199" text-anchor="middle" style="font-size:15px">Only one side null or undefined?</text>
    <text class="lbl" x="180" y="269" text-anchor="middle" style="font-size:15px">Number and string?</text>
    <text class="lbl" x="180" y="339" text-anchor="middle" style="font-size:15px">Is either side a boolean?</text>
    <text class="lbl" x="180" y="409" text-anchor="middle" style="font-size:15px">Object and primitive?</text>
    <text class="lbl" x="180" y="479" text-anchor="middle" style="font-size:15px">BigInt and number or string?</text>
    <text class="lbl" x="180" y="559" text-anchor="middle" style="font-size:15px">false</text>
    <text class="lbl" x="535" y="59" text-anchor="middle" style="font-size:15px">answer with ===</text>
    <text class="lbl" x="535" y="129" text-anchor="middle" style="font-size:15px">true</text>
    <text class="lbl" x="535" y="199" text-anchor="middle" style="font-size:15px">false</text>
    <text class="lbl" x="535" y="269" text-anchor="middle" style="font-size:15px">string to number</text>
    <text class="lbl" x="535" y="339" text-anchor="middle" style="font-size:15px">boolean to number</text>
    <text class="lbl" x="535" y="409" text-anchor="middle" style="font-size:15px">object to primitive</text>
    <text class="lbl" x="535" y="479" text-anchor="middle" style="font-size:15px">compare the values</text>
    <text class="sm" x="420" y="26">start again with the converted value</text>
    <text class="sm" x="373" y="46" text-anchor="middle">yes</text>
    <text class="sm" x="373" y="116" text-anchor="middle">yes</text>
    <text class="sm" x="373" y="186" text-anchor="middle">yes</text>
    <text class="sm" x="373" y="256" text-anchor="middle">yes</text>
    <text class="sm" x="373" y="326" text-anchor="middle">yes</text>
    <text class="sm" x="373" y="396" text-anchor="middle">yes</text>
    <text class="sm" x="373" y="466" text-anchor="middle">yes</text>
    <text class="sm" x="196" y="92">no</text>
    <text class="sm" x="196" y="162">no</text>
    <text class="sm" x="196" y="232">no</text>
    <text class="sm" x="196" y="302">no</text>
    <text class="sm" x="196" y="372">no</text>
    <text class="sm" x="196" y="442">no</text>
    <text class="sm" x="196" y="516">no</text>
  </svg>
  <figcaption>x == y as a decision chart. The three yellow answers convert one side and loop back to the top; every loop moves at least one value closer to a primitive number, so it cannot go round forever. The third question is a shortcut: the full algorithm reaches false for those pairs a few steps later. The last box joins the two BigInt rules; a string that is not a whole number makes it false.</figcaption>
</figure>

<h4>Dry run: [] == ![]</h4>
<p>
  The best-known "JavaScript is broken" example, an array equal to its
  own negation, is five ordinary steps. <code>!</code> binds tighter than
  <code>==</code>, and every object is truthy, so <code>![]</code> is
  <code>false</code>.
</p>
<table>
  <tr><th>Step</th><th>Comparison</th><th>Rule that applies</th><th>Conversion</th></tr>
  <tr><td>0</td><td><code>[] == ![]</code></td><td>unary <code>!</code> runs first</td><td><code>![]</code> is <code>false</code></td></tr>
  <tr><td>1</td><td><code>[] == false</code></td><td>a side is a boolean</td><td><code>false</code> becomes <code>0</code></td></tr>
  <tr><td>2</td><td><code>[] == 0</code></td><td>object and primitive</td><td><code>[]</code>: <code>valueOf</code> returns the array itself, so <code>toString</code> runs and gives <code>""</code></td></tr>
  <tr><td>3</td><td><code>"" == 0</code></td><td>number and string</td><td><code>Number("")</code> is <code>0</code></td></tr>
  <tr><td>4</td><td><code>0 == 0</code></td><td>same type</td><td><code>0 === 0</code> is <code>true</code></td></tr>
</table>
<p class="sub">
  Each step moves toward numbers. The result looks absurd only because two
  questions are asked: <code>![]</code> asks about truthiness,
  <code>==</code> about numeric value, and an empty array is truthy and
  numerically zero.
</p>

<h4>== is not transitive</h4>
<p>
  <code>"" == 0</code> and <code>0 == "0"</code> are true, but
  <code>"" == "0"</code> is false: the third compares two strings directly,
  at step 1. An equality that is not transitive is useless for grouping or
  de-duplication.
</p>

<h4>The relational operators convert differently</h4>
<p>
  <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code> and
  <code>&gt;=</code> turn both operands into primitives; two strings are
  compared by UTF-16 code unit, anything else as numbers. Two results
  follow:
</p>
<ul>
  <li><code>"10" &lt; "9"</code> is <code>true</code>: two strings,
    compared by their first characters, and <code>"1"</code> comes before
    <code>"9"</code>. <code>"10" &lt; 9</code> is <code>false</code>:
    one number forces numeric comparison. Convert form values first.</li>
  <li><code>null &gt;= 0</code> is <code>true</code> while
    <code>null == 0</code> and <code>null &gt; 0</code> are both false.
    <code>&gt;=</code> converts <code>null</code> to <code>0</code>;
    <code>==</code> never converts <code>null</code> at all.</li>
</ul>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log(null == 0);
console.log(null &gt;= 0);
console.log("" == "0");
console.log([0] == false);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true, true, false, false</code></li>
    <li data-choice="b"><code>false, false, true, true</code></li>
    <li data-choice="c"><code>false, true, false, true</code></li>
    <li data-choice="d"><code>false, true, true, false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>null</code> only loosely equals <code>undefined</code>, so the
      first is false, but <code>&gt;=</code> converts <code>null</code> to
      0 and <code>0 &gt;= 0</code> is true. Two strings compare directly,
      and <code>""</code> is not <code>"0"</code>. Finally
      <code>false</code> becomes 0, <code>[0]</code> becomes
      <code>"0"</code> and then 0, so <code>0 == 0</code> is true.
    </p>
  </div>
</div>

<h4>When == is the right tool</h4>
<p>
  Use <code>===</code> by default. The accepted exception is
  <code>x == null</code>, true for exactly <code>null</code> and
  <code>undefined</code>; many lint setups allow that one pattern. If a
  value might be a numeric string, convert it with <code>Number(x)</code>
  and compare with <code>===</code>, so the conversion is visible.
</p>
<div class="try">
  <pre><code>const names = ["null", "undefined", "0", '""', '"0"', "false", "[]", "NaN"];
const values = [null, undefined, 0, "", "0", false, [], NaN];
for (let i = 0; i &lt; values.length; i++) {
  const v = values[i];
  console.log(names[i], v == null, v == false, Boolean(v));
}</code></pre>
</div>
<p class="sub">
  The columns ask "is it nullish?", "is it <code>== false</code>?" and
  "is it truthy?". If <code>== false</code> meant "falsy", the second
  column would always be the opposite of the third. Look for rows where
  they match: <code>"0"</code> and <code>[]</code> are truthy yet
  <code>== false</code>; <code>null</code>, <code>undefined</code> and
  <code>NaN</code> are falsy yet not.
</p>

<h3>Truthiness in conditions</h3>
<p>
  <code>if</code>, <code>while</code>, <code>do...while</code>, the
  middle of a <code>for</code>, the ternary, <code>!</code>,
  <code>&amp;&amp;</code> and <code>||</code> all need a yes or a no. They
  get it by applying <code>ToBoolean</code> to the value: the eight falsy
  values from <a href="/notes/types-values">Types &amp; values</a> give
  false, everything else gives true. No other conversion happens. In
  particular, <code>if (x)</code> is not <code>if (x == true)</code>:
  the first asks whether <code>x</code> is truthy, the second whether it
  is loosely equal to 1.
</p>
<p>
  Truthiness is fine when every falsy value means "nothing here", and a
  bug when a falsy value is real data:
</p>
<pre><code>if (user.age) { ... }           <span class="c">// skips a newborn: age 0 is falsy</span>
if (items.length) { ... }       <span class="c">// fine: 0 really does mean empty</span>
if (query) { ... }              <span class="c">// skips "", which may be what you want</span>
if (input.value) { ... }        <span class="c">// a field containing "0" is truthy: it passes</span>
if (user.age != null) { ... }   <span class="c">// "is there a value at all?"</span></code></pre>
<p>
  <code>!!x</code> is <code>Boolean(x)</code>: the first <code>!</code>
  converts and negates, the second negates back.
</p>

<h3>&amp;&amp; and ||: they return an operand</h3>
<p>
  In JavaScript, <code>&amp;&amp;</code> and <code>||</code> produce
  <b>one of their operands</b>, unchanged, not a boolean. Each is two
  lines:
</p>
<ul>
  <li><code>a &amp;&amp; b</code>: evaluate <code>a</code>. If it is
    falsy, the answer is <code>a</code> and <code>b</code> is never
    evaluated. Otherwise the answer is <code>b</code>.</li>
  <li><code>a || b</code>: evaluate <code>a</code>. If it is truthy, the
    answer is <code>a</code> and <code>b</code> is never evaluated.
    Otherwise the answer is <code>b</code>.</li>
</ul>
<p>
  Skipping the second operand is <b>short-circuit evaluation</b>. It is
  the definition, not an optional optimisation, and code depends on it. <code>user &amp;&amp; user.name</code>
  is safe because <code>user.name</code> is never read when
  <code>user</code> is <code>null</code>.
  <code>isReady() || init()</code> calls <code>init</code> only when
  needed.
</p>
<table>
  <tr><th>Expression</th><th>Result</th><th>Why</th></tr>
  <tr><td><code>1 &amp;&amp; 2</code></td><td><code>2</code></td><td>left is truthy, so the right is the answer</td></tr>
  <tr><td><code>0 &amp;&amp; 2</code></td><td><code>0</code></td><td>left is falsy, so it is the answer</td></tr>
  <tr><td><code>null || 0 || undefined</code></td><td><code>undefined</code></td><td>no truthy value, so the last one</td></tr>
  <tr><td><code>1 &amp;&amp; null &amp;&amp; 2</code></td><td><code>null</code></td><td>the first falsy value stops the chain</td></tr>
</table>
<p>
  In a chain, <code>&amp;&amp;</code> returns the first falsy operand or
  the last one; <code>||</code> returns the first truthy operand or the
  last one. And because <code>&amp;&amp;</code> binds tighter than
  <code>||</code>, <code>a || b &amp;&amp; c</code> means
  <code>a || (b &amp;&amp; c)</code>, the same way <code>*</code> binds
  tighter than <code>+</code>.
</p>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const seen = [];
const v = (x) =&gt; { seen.push(JSON.stringify(x)); return x; };

const r = v(0) || v("") &amp;&amp; v("x") || v(null);
console.log(r);
console.log(seen.join(", "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>null</code>, then <code>0, "", null</code></li>
    <li data-choice="b"><code>x</code>, then <code>0, "", "x"</code></li>
    <li data-choice="c"><code>""</code>, then <code>0, ""</code></li>
    <li data-choice="d"><code>false</code>, then <code>0, "", "x", null</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Grouped, it is <code>v(0) || (v("") &amp;&amp; v("x")) || v(null)</code>.
      <code>0</code> is falsy, so the middle group runs.
      <code>""</code> is falsy, so <code>&amp;&amp;</code> stops there
      and <code>v("x")</code> is never called. The group's value is
      <code>""</code>, still falsy, so the last operand runs and its
      value, <code>null</code>, is the result. Nothing is ever turned into
      <code>false</code>.
    </p>
  </div>
</div>
<p>
  The classic default, <code>name || "friend"</code>, has a blind spot:
  it replaces every falsy value. A count of <code>0</code>, an empty
  title the user cleared on purpose, or a <code>false</code> setting are
  all thrown away. That blind spot is why the next operator exists.
</p>

<h3>?? and ?.: the nullish operators</h3>
<p>
  <code>a ?? b</code>, nullish coalescing, is <code>||</code> with a
  narrower test: it falls back to <code>b</code> only when
  <code>a</code> is <code>null</code> or <code>undefined</code>. It
  short-circuits the same way, so <code>b</code> is not evaluated when
  <code>a</code> has a value.
</p>
<table>
  <tr><th>Left value</th><th><code>value || 10</code></th><th><code>value ?? 10</code></th></tr>
  <tr><td><code>0</code></td><td class="tone-bad">10</td><td class="tone-yes">0</td></tr>
  <tr><td><code>""</code></td><td class="tone-bad">10</td><td class="tone-yes">""</td></tr>
  <tr><td><code>false</code></td><td class="tone-bad">10</td><td class="tone-yes">false</td></tr>
  <tr><td><code>NaN</code></td><td>10</td><td><code>NaN</code></td></tr>
  <tr><td><code>null</code>, <code>undefined</code></td><td>10</td><td>10</td></tr>
</table>
<p>
  Choose by what "missing" means: only "not provided", use
  <code>??</code>; empty strings and zero too, use <code>||</code>.
</p>

<h4>The mixing rule</h4>
<p>
  <code>a || b ?? c</code> and <code>a ?? b || c</code> are both
  <code>SyntaxError</code>s, and so is the same with
  <code>&amp;&amp;</code>. Rather than pick a precedence between
  <code>??</code> and <code>||</code> that many readers would guess
  wrong, the language makes the combination illegal without
  parentheses. Write
  <code>(a || b) ?? c</code> or <code>a || (b ?? c)</code>, whichever you
  mean. Against every other operator, <code>??</code> has an ordinary
  low precedence: <code>a ?? b + 1</code> is <code>a ?? (b + 1)</code>,
  and <code>a ?? b ? x : y</code> is <code>(a ?? b) ? x : y</code>.
</p>

<h4>Optional chaining</h4>
<p>
  <code>a?.b</code> reads <code>b</code> from <code>a</code> unless
  <code>a</code> is <code>null</code> or <code>undefined</code>, in which
  case the whole expression is <code>undefined</code>. It comes in three
  shapes: <code>obj?.prop</code>, <code>obj?.[key]</code> and
  <code>fn?.(args)</code>, which calls <code>fn</code> only if it is not
  nullish.
</p>
<p>
  The short-circuit covers <b>the rest of the chain</b>, not just the
  next step. In <code>a?.b.c.d</code>, if <code>a</code> is
  <code>null</code>, <code>.c</code> and <code>.d</code> are never
  attempted. Parentheses end the chain: <code>(a?.b).c</code> first
  produces <code>undefined</code> and then reads <code>.c</code> from it,
  which throws.
</p>
<ul>
  <li><b>It only checks for nullish.</b> <code>0?.toFixed(1)</code> is
    <code>"0.0"</code>, because <code>0</code> is a value.</li>
  <li><b>It does not declare anything.</b> <code>missing?.x</code> still
    throws a <code>ReferenceError</code> when <code>missing</code> was
    never declared; <code>?.</code> guards values, not names.</li>
  <li><b>It cannot be assigned to.</b> <code>a?.b = 1</code> is a
    <code>SyntaxError</code>.</li>
  <li><b>It can hide bugs.</b> Use it only where <code>null</code> is a
    legitimate state; elsewhere it turns a loud crash into an
    <code>undefined</code> that surfaces three functions later.</li>
</ul>
<p>
  The two operators pair naturally:
  <code>user?.settings?.theme ?? "paper"</code> reads a nested value and
  supplies a default only when something along the way is missing.
</p>

<h3>Logical assignment: &amp;&amp;=, ||= and ??=</h3>
<p>Each logical operator has a short-circuiting assignment form:</p>
<table>
  <tr><th>Operator</th><th>Means</th><th>Assigns when</th></tr>
  <tr><td><code>a ||= b</code></td><td><code>a || (a = b)</code></td><td><code>a</code> is falsy</td></tr>
  <tr><td><code>a &amp;&amp;= b</code></td><td><code>a &amp;&amp; (a = b)</code></td><td><code>a</code> is truthy</td></tr>
  <tr><td><code>a ??= b</code></td><td><code>a ?? (a = b)</code></td><td><code>a</code> is <code>null</code> or <code>undefined</code></td></tr>
</table>
<p>
  Notice it is not <code>a = a || b</code>. When the left side already
  decides the answer, no assignment happens at all, and <code>b</code> is
  not evaluated. The skipped write is visible whenever writing can fail
  or has an effect: a frozen object or a <code>const</code> holding a
  truthy value does not throw for <code>||=</code>, because nothing is
  written.
</p>
<div class="try">
  <pre><code>const settings = Object.freeze({ retries: 3 });

settings.retries ||= 5;          <span class="c">// 3 is truthy: no write at all</span>
console.log(settings.retries);

try {
  settings.retries = settings.retries || 5;   <span class="c">// always writes, even the same 3</span>
} catch (err) {
  console.log(err.name);
}

const limit = 5;
limit ||= 10;                    <span class="c">// no assignment, so no TypeError</span>
console.log(limit);</code></pre>
</div>
<p class="sub">
  It prints <code>3</code>, <code>TypeError</code> and <code>5</code>. The
  long form writes <code>3</code> back into a frozen object, and strict
  code throws for that. In a framework store, the same pointless write
  can trigger a re-render or a save. The everyday use is
  <code>options.retries ??= 3</code>: a default that keeps a deliberate
  <code>0</code>.
</p>

<h3>The comma operator and the ternary</h3>
<p>
  <code>a, b</code> evaluates <code>a</code>, throws its value away,
  evaluates <code>b</code>, and returns <code>b</code>. So
  <code>(1, 2, 3)</code> is <code>3</code>. It has the lowest precedence
  of all. Its common use is a <code>for</code> loop moving two
  variables:
</p>
<pre><code>for (let i = 0, j = s.length - 1; i &lt; j; i++, j--) {
  <span class="c">// i++, j-- is one expression built with the comma operator</span>
}</code></pre>
<p>
  Commas in declarations, argument lists and arrays are separators, not
  the operator. The trap: <code>if (a, b)</code> tests only
  <code>b</code>, and <code>return a, b</code> returns only <code>b</code>.
</p>
<p>
  <code>cond ? x : y</code> is the only operator with three operands. Like
  <code>&amp;&amp;</code>, it evaluates only the branch it picks, and
  unlike <code>if</code>, it is an expression, so it can sit in a
  <code>return</code>, an argument or a template. It is right-associative,
  which makes a chain read as an <code>else if</code> ladder:
</p>
<pre><code>const grade = score &gt;= 90 ? "A"
            : score &gt;= 80 ? "B"
            : "C";</code></pre>
<p>
  One condition per line reads well; a ternary nested inside a branch
  does not, so use <code>if</code> there.
</p>

<h3>in, delete, typeof, void and the bitwise operators</h3>
<p>
  <code>"key" in obj</code> asks whether a property exists, on the object
  or up its prototype chain, whatever its value, so it is true for a
  property holding <code>0</code> or <code>undefined</code>.
  <code>"toString" in {}</code> is true too; <code>Object.hasOwn(obj, "key")</code>
  checks own properties only. The right side must be an object:
  <code>"length" in "abc"</code> throws a <code>TypeError</code>.
</p>
<p>
  <code>delete obj.key</code> removes the property itself and returns
  <code>true</code>, even if it did not exist. In strict code, deleting a
  property that cannot be removed, such as an array's
  <code>length</code>, throws a <code>TypeError</code>.
  <code>delete arr[1]</code> leaves a hole and keeps <code>length</code>;
  use <code>splice</code>. <code>void x</code> evaluates <code>x</code>
  and returns <code>undefined</code>, hence <code>void 0</code> in
  minified code.
</p>
<p>
  The bitwise operators <code>&amp; | ^ ~ &lt;&lt; &gt;&gt; &gt;&gt;&gt;</code>
  convert their operands to 32-bit integers, work on the bits, and
  convert back. <code>x | 0</code> and <code>~~x</code> therefore
  truncate toward zero, but wrap past 2<sup>31</sup>:
  <code>2 ** 31 | 0</code> is <code>-2147483648</code>; prefer
  <code>Math.trunc</code>. <code>~x</code> is <code>-(x + 1)</code>, so
  old code wrote <code>~str.indexOf(s)</code> for "found"; today it is
  <code>includes</code>. The lasting use is flags packed in one number:
  <code>perms | WRITE</code> adds one, <code>perms &amp; WRITE</code>
  tests it.
</p>

<h3>Branching with if and switch</h3>
<p>
  <code>if (cond)</code> applies <code>ToBoolean</code> and runs one
  branch. <code>else if</code> is just an <code>else</code> whose single
  statement is another <code>if</code>. Use braces: without them only
  the next statement belongs to the branch. <code>switch</code> has two
  rules that catch people.
</p>
<p>
  <b>It matches with strict equality.</b> <code>switch (x)</code>
  evaluates <code>x</code> once, then compares it with each
  <code>case</code> value using <code>===</code>, top to bottom. So a
  string <code>"2"</code> from a form never matches <code>case 2:</code>,
  and <code>case NaN:</code> can never match anything. Convert first:
  <code>switch (Number(input))</code>.
</p>
<p>
  <b>A case is an entry point, not a box.</b> Once a case matches, the
  engine starts running statements there and keeps going, through the
  following cases, until it hits <code>break</code>,
  <code>return</code>, <code>throw</code> or the end. This is
  <b>fall-through</b>: deliberate, it lets values share a body;
  accidental, it runs the next case's code.
  <code>default</code> is just another entry point: it can sit anywhere,
  and if it is not last, falling through from it runs the cases below
  it.
</p>
<pre><code>switch (status) {
  case "queued":
  case "running":            <span class="c">// two labels, one body: intended fall-through</span>
    showSpinner();
    break;
  case "failed":
    logError();              <span class="c">// no break: falls into "done" too</span>
  case "done":
    hideSpinner();
    break;
  default:
    throw new Error("unknown status " + status);
}</code></pre>
<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function label(v) {
  const out = [];
  switch (v) {
    case 1:
      out.push("one");
    case "1":
      out.push("text");
      break;
    default:
      out.push("other");
    case 2:
      out.push("two");
  }
  return out.join("+");
}

console.log(label(1));
console.log(label("1"));
console.log(label(3));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>one, one, other</code></li>
    <li data-choice="b"><code>one, text, other</code></li>
    <li data-choice="c"><code>one+text, one+text, other</code></li>
    <li data-choice="d"><code>one+text, text, other+two</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>1</code> matches <code>case 1</code> and, with no
      <code>break</code>, falls into <code>case "1"</code> before
      breaking. <code>"1"</code> is not <code>=== 1</code>, so it enters
      at <code>case "1"</code>. <code>3</code> matches nothing, so it
      enters at <code>default</code>, which is not last, and falls
      through into <code>case 2</code>.
    </p>
  </div>
</div>
<p>
  Two smaller rules. The whole <code>switch</code> body is one block, so
  <code>let x</code> in two different cases is a "has already been
  declared" <code>SyntaxError</code>; give each case its own braces,
  <code>case 1: { let x = ...; break; }</code>. And
  <code>switch (true)</code> with <code>case score &gt;= 90:</code> works,
  because each case expression is evaluated and compared with
  <code>true</code>, but an <code>if</code> ladder says the same thing
  more plainly.
</p>
<p>
  When every case only maps a value to a result, a lookup is clearer:
  <code>colors[status] ?? "grey"</code>, with a <code>Map</code> if keys
  could collide with inherited names such as <code>"toString"</code>.
</p>

<h3>Loops</h3>
<table>
  <tr><th>Loop</th><th>Checks the condition</th><th>Reach for it when</th></tr>
  <tr><td><code>for (init; cond; step)</code></td><td>before each pass</td><td>you need an index or a custom step</td></tr>
  <tr><td><code>while (cond)</code></td><td>before each pass</td><td>you do not know the count in advance</td></tr>
  <tr><td><code>do { } while (cond)</code></td><td>after each pass</td><td>the body must run at least once</td></tr>
  <tr><td><code>for (const v of iterable)</code></td><td>asks the iterator for the next value</td><td>you want the values of an array, string, Map or Set</td></tr>
  <tr><td><code>for (const k in object)</code></td><td>walks enumerable string keys</td><td>you want a plain object's keys (prefer <code>Object.keys</code>)</td></tr>
</table>
<p>
  A <code>for</code> loop with <code>let</code> gives each pass its own
  binding, as <a href="/notes/var-let-const">var, let &amp; const</a>
  showed.
</p>

<h4>for...of versus for...in</h4>
<p>
  <code>for...of</code> asks the value for an <b>iterator</b> and walks
  the values it produces: array elements in order, a string's characters
  (by code point, so an emoji is one step), a Map's entries, a Set's
  members. A plain object has no iterator, so
  <code>for (const v of {})</code> throws a <code>TypeError</code>:
  "is not iterable".
</p>
<p>
  <code>for...in</code> walks an object's <b>enumerable property keys</b>,
  as strings, inherited ones included, integer-like keys first in
  ascending order, then the rest in creation order. On an array that is
  three problems: the indexes arrive as the
  strings <code>"0"</code>, <code>"1"</code>, so <code>i + 1</code> is
  string concatenation; any enumerable property added to the array or to
  <code>Array.prototype</code> appears; holes are skipped.
</p>
<div class="try">
  <pre><code>const letters = ["a", "b"];
letters.note = "extra";

for (const v of letters) console.log("of:", v);
for (const k in letters) console.log("in:", k, typeof k, k + 1);

const order = { b: 1, 10: "x", a: 2, 2: "y" };
for (const k in order) console.log("key:", k);</code></pre>
</div>
<p class="sub">
  <code>for...of</code> prints only the two elements.
  <code>for...in</code> prints <code>"0"</code>, <code>"1"</code> and
  <code>"note"</code>, each a string, so <code>k + 1</code> gives
  <code>"01"</code>. The last loop prints <code>2</code>,
  <code>10</code>, <code>b</code>, <code>a</code>: numeric keys first,
  then insertion order. For a plain object,
  <code>for (const k of Object.keys(obj))</code> gives its own keys
  without the inherited surprises.
</p>

<h3>break, continue and labels</h3>
<p>
  <code>break</code> leaves the nearest enclosing loop or
  <code>switch</code>. <code>continue</code> ends the current pass of the
  nearest loop and goes to the next one: in a <code>for</code> loop it
  runs the step expression first, and in <code>while</code> and
  <code>do...while</code> it jumps to the condition, so a
  <code>continue</code> placed before the line that advances a
  <code>while</code> loop causes an infinite loop.
</p>
<p>
  "Nearest" is the trap: a <code>break</code> in a <code>switch</code>
  inside a loop leaves only the <code>switch</code>, and one in an inner
  loop leaves only that loop. A <b>label</b> names a statement so
  <code>break outer</code> and <code>continue outer</code> can target it.
</p>
<div class="try">
  <pre><code>const grid = [
  [1, 4, 7],
  [2, 9, 3],
  [8, 6, 5],
];
let found = null;

search: for (let r = 0; r &lt; grid.length; r++) {
  for (let c = 0; c &lt; grid[r].length; c++) {
    if (grid[r][c] === 4) continue search;   <span class="c">// skip the rest of this row</span>
    if (grid[r][c] &gt; 8) {
      found = [r, c];
      break search;                          <span class="c">// leave both loops</span>
    }
  }
}
console.log(found);</code></pre>
</div>
<p class="sub">
  It skips the rest of row 0 at the 4, finds 9 at row 1, column 1, and
  leaves both loops, printing <code>[1,1]</code>. An unlabelled
  <code>break</code> would leave only the inner loop, and row 2 would
  still be searched.
</p>
<p>
  Labels are rare because a function usually does the job better:
  <code>return</code> leaves every loop and hands back the answer. Neither
  can cross a function boundary, though: <code>break</code> inside a
  <code>forEach</code> callback is a <code>SyntaxError</code>, one reason
  to prefer <code>for...of</code> when you may stop early.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><code>a &lt; b &lt; c</code> compares a boolean with <code>c</code>.
    Write <code>a &lt; b &amp;&amp; b &lt; c</code>.</li>
  <li><code>x == true</code> asks "is x equal to 1", not "is x truthy".</li>
  <li><code>value || fallback</code> replaces <code>0</code>,
    <code>""</code> and <code>false</code>. Use <code>??</code> when they
    are real values.</li>
  <li><code>a || b ?? c</code> does not parse; add parentheses.</li>
  <li><code>switch</code> uses <code>===</code>, so <code>"2"</code> is not
    <code>2</code>; a missing <code>break</code> falls through.</li>
  <li><code>for...in</code> on an array gives string indexes and inherited
    keys; use <code>for...of</code>.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Operator questions are popular warm-ups. The interviewer wants a rule
  explained, not a table recited.
</p>

<h4>1. What is the difference between == and ===?</h4>
<p>
  <b>Model answer.</b> "<code>===</code> compares without converting:
  different types are unequal, objects compare by identity.
  <code>==</code> runs the loose equality algorithm first: if the types
  differ, it converts until they match. <code>null</code> and
  <code>undefined</code> equal each other and nothing else; booleans
  become numbers; a string compared with a number becomes a number; an
  object compared with a primitive becomes a primitive. I use
  <code>===</code> except for <code>x == null</code>."
</p>
<p>
  <b>Follow-up: walk me through <code>[] == ![]</code>.</b> "The
  <code>!</code> runs first. An array is an object, so it is truthy, and
  <code>![]</code> is <code>false</code>. Now it is
  <code>[] == false</code>: the boolean becomes 0. Then
  <code>[] == 0</code>: the array goes through ToPrimitive, its
  <code>toString</code> gives an empty string. Then <code>"" == 0</code>:
  the string becomes 0, and <code>0 === 0</code> is true.
  <code>!</code> tested truthiness; <code>==</code> compared numbers."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  A common answer is "<code>==</code> converts both sides to the same
  type" and stops there. Then the interviewer asks why
  <code>null == 0</code> is false when <code>Number(null)</code> is 0. The
  answer is that the algorithm never converts <code>null</code> or
  <code>undefined</code>: they only equal each other. Saying that before
  you are asked shows you know the algorithm, not a slogan.
</div>

<h4>2. What do &amp;&amp; and || return?</h4>
<p>
  <b>Model answer.</b> "One of their operands, not necessarily a
  boolean. <code>a || b</code> returns <code>a</code> if it is truthy,
  otherwise <code>b</code>; <code>a &amp;&amp; b</code> returns
  <code>a</code> if it is falsy, otherwise <code>b</code>. The second
  operand is evaluated only when it is needed, which is short-circuit
  evaluation, and code relies on it for guards like
  <code>user &amp;&amp; user.name</code>."
</p>
<p>
  <b>Follow-up: when would you use ?? instead of ||?</b> "When a falsy
  value is valid data. <code>volume || 50</code> turns a volume of 0 into
  50; <code>volume ?? 50</code> only fills in when the volume is
  <code>null</code> or <code>undefined</code>. The same applies to the
  assignment forms, <code>??=</code> against <code>||=</code>. And
  <code>??</code> cannot be mixed with <code>||</code> or
  <code>&amp;&amp;</code> without parentheses; that is a syntax error."
</p>

<h4>3. for...in or for...of for an array?</h4>
<p>
  <b>Model answer.</b> "<code>for...of</code>. It uses the array's
  iterator and gives the values in order. <code>for...in</code> walks
  enumerable property keys, as strings, including inherited ones, so it
  can pick up extra properties and turns <code>i + 1</code> into string
  concatenation. For an object's keys I prefer
  <code>Object.keys</code> or <code>Object.entries</code>, which skip
  inherited keys."
</p>
<p>
  <b>Follow-up: why does <code>for...of</code> throw on a plain
  object?</b> "Because a plain object is not iterable: it has no
  <code>Symbol.iterator</code> method. <code>for...of</code> asks the
  value for an iterator before the first pass, and a plain object cannot
  supply one, so it throws a TypeError. Wrapping it in
  <code>Object.entries(obj)</code> gives an array, which is
  iterable."
</p>

<h4>4. What does this switch print for "2"?</h4>
<pre><code>switch (input) {
  case 1: console.log("one");
  case 2: console.log("two");
  default: console.log("other");
}</code></pre>
<p>
  <b>Model answer.</b> "Just <code>other</code>. <code>switch</code>
  compares with strict equality, and the string <code>"2"</code> is not
  <code>=== 2</code>, so it enters at <code>default</code>. With the
  number <code>2</code> it would print <code>two</code> and then
  <code>other</code>, because there is no <code>break</code> and
  execution falls through."
</p>
<p>
  <b>Follow-up: how would you write it so that input from a form
  works?</b> "Convert once at the top, <code>switch (Number(input))</code>,
  so the comparison stays strict but on the right type, and end every
  case with <code>break</code> or <code>return</code>. If cases only map
  values to results, a Map cannot fall through at all."
</p>

<p><b>How to recognise an operators question in the wild:</b></p>
<ul>
  <li>A value of <code>0</code>, <code>""</code> or <code>false</code> silently replaced by a default.</li>
  <li><code>NaN</code> appearing in a counter, or a sum that is a long string of digits.</li>
  <li>A condition that is true for <code>"0"</code> or <code>[]</code> when the author expected false.</li>
  <li>A <code>switch</code> that never matches input that came from the DOM or a URL.</li>
  <li>A loop over an array whose index behaves like a string.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Precedence decides
  the grouping, but operands are always evaluated left to right.
  <code>===</code> never converts; <code>==</code> converts toward
  numbers, except that <code>null</code> and <code>undefined</code> only
  equal each other. Conditions use truthiness, <code>&amp;&amp;</code>
  and <code>||</code> return an operand and short-circuit, and
  <code>??</code> is the version that only treats <code>null</code> and
  <code>undefined</code> as missing."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Add the invisible parentheses to <code>a || b &amp;&amp; c</code>, <code>2 ** 3 ** 2</code> and <code>x = y = 0</code>, and say in what order the operands are evaluated.</li>
    <li>Walk <code>[] == ![]</code> through the loose equality algorithm step by step, naming the rule at each step.</li>
    <li>Predict the value and the side effects of a chain of <code>&amp;&amp;</code> and <code>||</code> calls.</li>
    <li>Choose between <code>||</code> and <code>??</code> for a default, with <code>0</code> as the example, and say why they cannot be mixed.</li>
    <li>Predict a <code>switch</code> with a string input, a missing <code>break</code> and a <code>default</code> in the middle.</li>
    <li>Explain three differences between <code>for...of</code> and <code>for...in</code> on an array, and leave two nested loops at once with a label.</li>
  </ul>
</div>`,
};
