import type { Chapter } from "../types";

export const stringsNumbersMath: Chapter = {
  id: "strings-numbers-math",
  num: "B8",
  title: "Strings, numbers & Math",
  short: "Strings & Math",
  levels: ["beginner"],
  prerequisites: ["setup-mental-model", "var-let-const", "types-values"],
  practice: ["ex-pad-time", "ex-random-int", "ex-format-price", "ex-nearly-equal", "ex-truncate-graphemes"],
  ready: true,
  subtitle: "What a string really stores, what a number really stores, and the everyday bugs that follow from both.",
  body: `<h3>A string is a row of UTF-16 code units</h3>
<p>
  <a href="/notes/types-values">Types &amp; values</a> showed that a string
  cannot change: every method returns a new string. This chapter asks what
  the string is a row <em>of</em>, because most surprising string results
  come from the answer.
</p>
<p>
  Unicode gives every character a number called a <b>code point</b>:
  <code>A</code> is <code>U+0041</code>, <code>é</code> is
  <code>U+00E9</code>, <code>😀</code> is <code>U+1F600</code>. Code points
  run up to <code>U+10FFFF</code>, which needs 21 bits. JavaScript strings
  were defined in the 1990s, when Unicode still fit in 16 bits, as rows of
  16-bit numbers, and the definition stayed when Unicode grew. Each 16-bit
  number is a <b>code unit</b>, and the encoding that fits 21-bit code
  points into them is <b>UTF-16</b>.
</p>
<p>
  A code point up to <code>U+FFFF</code> takes one unit, which covers most
  scripts in daily use. Anything above, including almost every emoji, is
  split into two units called a <b>surrogate pair</b>. Unicode reserves
  <code>D800</code> to <code>DFFF</code> for these halves and never puts a
  real character there. Everything the language measures, it measures in
  code units: <code>length</code>, <code>str[i]</code>, the positions
  <code>slice</code> and <code>indexOf</code> use. That is fast, and exactly
  right until an emoji turns up.
</p>

<h4>How a surrogate pair is built</h4>
<p>
  Subtract <code>0x10000</code>, which leaves a 20-bit number. Add its top
  10 bits to <code>0xD800</code> and its bottom 10 bits to
  <code>0xDC00</code>.
</p>
<table>
  <tr><th>Step</th><th>Working for 😀, <code>U+1F600</code></th><th>Result</th></tr>
  <tr><td>1. Subtract <code>0x10000</code></td><td><code>0x1F600 &minus; 0x10000</code></td><td><code>0xF600</code></td></tr>
  <tr><td>2. Write it as 20 bits</td><td><code>0000111101 1000000000</code></td><td>top <code>0x03D</code>, bottom <code>0x200</code></td></tr>
  <tr><td>3. High surrogate</td><td><code>0xD800 + 0x03D</code></td><td><code>0xD83D</code></td></tr>
  <tr><td>4. Low surrogate</td><td><code>0xDC00 + 0x200</code></td><td><code>0xDE00</code></td></tr>
</table>
<p class="sub">
  So <code>"😀".length</code> is 2, <code>"😀".charCodeAt(0)</code> is
  <code>0xD83D</code>, and <code>"😀".codePointAt(0)</code> reads both
  units and returns <code>0x1F600</code>. <code>String.fromCodePoint</code>
  and the escape <code>"\\u{1F600}"</code> go the other way.
</p>

<h3>Three ways to count a string</h3>
<p>
  Take <code>"Hi👋🏽"</code>, a wave with a medium skin tone. A person sees
  three characters. Unicode sees four code points, because the skin tone is
  a separate modifier that attaches to the hand. <code>length</code> sees
  six code units, because both of those code points are above
  <code>U+FFFF</code>.
</p>

<figure>
  <svg viewBox="0 0 690 270" class="dg" role="img" aria-label="The string Hi plus a waving hand with a skin tone, counted three ways: 3 graphemes, 4 code points, 6 code units">
    <g class="rough">
      <rect class="boxg" x="180" y="24" width="80" height="48" rx="8" />
      <rect class="boxg" x="264" y="24" width="80" height="48" rx="8" />
      <rect class="boxg" x="348" y="24" width="332" height="48" rx="8" />
      <rect class="box" x="180" y="108" width="80" height="48" rx="8" />
      <rect class="box" x="264" y="108" width="80" height="48" rx="8" />
      <rect class="box" x="348" y="108" width="164" height="48" rx="8" />
      <rect class="box" x="516" y="108" width="164" height="48" rx="8" />
      <rect class="boxy" x="180" y="192" width="80" height="48" rx="8" />
      <rect class="boxy" x="264" y="192" width="80" height="48" rx="8" />
      <rect class="boxr" x="348" y="192" width="80" height="48" rx="8" />
      <rect class="boxr" x="432" y="192" width="80" height="48" rx="8" />
      <rect class="boxr" x="516" y="192" width="80" height="48" rx="8" />
      <rect class="boxr" x="600" y="192" width="80" height="48" rx="8" />
    </g>
    <text class="lbl" x="10" y="45">graphemes: 3</text>
    <text class="sm" x="10" y="63">what a reader sees</text>
    <text class="lbl" x="10" y="129">code points: 4</text>
    <text class="sm" x="10" y="147">[...str], for...of</text>
    <text class="lbl" x="10" y="213">code units: 6</text>
    <text class="sm" x="10" y="231">length, str[i], slice</text>
    <text class="lbl" x="220" y="54" text-anchor="middle">H</text>
    <text class="lbl" x="304" y="54" text-anchor="middle">i</text>
    <text class="lbl" x="514" y="54" text-anchor="middle">👋🏽</text>
    <text class="lbl" x="220" y="138" text-anchor="middle">U+0048</text>
    <text class="lbl" x="304" y="138" text-anchor="middle">U+0069</text>
    <text class="lbl" x="430" y="138" text-anchor="middle">U+1F44B 👋</text>
    <text class="lbl" x="598" y="138" text-anchor="middle">U+1F3FD tone</text>
    <text class="lbl" x="220" y="222" text-anchor="middle">0048</text>
    <text class="lbl" x="304" y="222" text-anchor="middle">0069</text>
    <text class="lbl" x="388" y="222" text-anchor="middle">D83D</text>
    <text class="lbl" x="472" y="222" text-anchor="middle">DC4B</text>
    <text class="lbl" x="556" y="222" text-anchor="middle">D83C</text>
    <text class="lbl" x="640" y="222" text-anchor="middle">DFFD</text>
    <text class="sm" x="514" y="262" text-anchor="middle">red: halves of surrogate pairs, meaningless alone</text>
  </svg>
  <figcaption>One string, three counts. Units pair up into code points, and code points join into what a reader calls one character.</figcaption>
</figure>

<p>
  What a reader calls one character, Unicode calls a <b>grapheme
  cluster</b>. A letter plus accent marks, a flag (two code points), a skin
  tone, or a family emoji (people glued by invisible zero-width-joiner code
  points) are each one grapheme. The family <code>"👨‍👩‍👧"</code> is 1
  grapheme, 5 code points and 8 code units. Each count has its own tool:
</p>
<ul>
  <li><b>Code units</b>: <code>length</code>, <code>str[i]</code>, <code>charCodeAt</code>. Free to read; right for limits defined in UTF-16 units.</li>
  <li><b>Code points</b>: anything that iterates a string, such as <code>[...str]</code> or <code>Array.from(str)</code>, plus <code>codePointAt</code>. Iteration never splits a surrogate pair.</li>
  <li><b>Graphemes</b>: <code>Intl.Segmenter</code>, which knows Unicode's rules for where a character ends. Use it for anything a person sees: truncating a name, counting a post's characters.</li>
</ul>

<div class="try">
  <pre><code>const wave = "Hi👋🏽";
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

console.log("code units: ", wave.length);
console.log("code points:", [...wave].length);
console.log("graphemes:  ", Array.from(graphemes.segment(wave)).length);

const half = wave.slice(0, 3);             <span class="c">// cuts the hand in half</span>
console.log(half.isWellFormed());          <span class="c">// false: a lone surrogate</span>
console.log(half.toWellFormed().length);   <span class="c">// the lone half became U+FFFD</span></code></pre>
</div>
<p class="sub">
  <code>isWellFormed</code> and <code>toWellFormed</code> arrived in
  ES2024. A lone surrogate prints as <code>&#65533;</code>, and APIs that
  need real Unicode, such as <code>encodeURIComponent</code>, throw on it.
</p>

<h4>What breaks when you count the wrong thing</h4>
<p>
  <code>slice(0, 10)</code> can cut a pair in half. <code>split("")</code>
  splits by code unit, so every emoji becomes two broken halves.
  <code>"👋🏽".at(-1)</code> is the low half of the skin tone. Spreading
  fixes pairs, but <code>[..."👋🏽"].reverse().join("")</code> still puts
  the skin tone before the hand, where it attaches to nothing. Only
  segmentation keeps clusters together.
</p>
<p>
  The trade-off is cost. <code>length</code> is a stored number. Spreading
  walks the whole string, O(n). Segmentation also walks it, with heavier
  rules and an object per piece: cheap for a tweet, noticeable for a
  megabyte. Segment the text a person sees, not every string your code
  touches.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const wave = "Hi👋🏽";
console.log(wave.length, [...wave].length, wave.split("").length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3 3 3</code></li>
    <li data-choice="b"><code>6 4 6</code></li>
    <li data-choice="c"><code>6 4 4</code></li>
    <li data-choice="d"><code>4 4 6</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>length</code> counts code units: one each for H and i, two each
      for the hand and the skin tone, so 6. Spreading iterates by code
      point, so there are 4. <code>split("")</code> cuts between every code
      unit and gives 6 pieces, four of them broken halves. Only
      <code>Intl.Segmenter</code> gives 3.
    </p>
  </div>
</div>

<h3>Normalization: the same text, different code units</h3>
<p>
  Unicode often has two spellings of the same visible text.
  <code>é</code> exists as one precomposed code point,
  <code>U+00E9</code>, and as <code>e</code> followed by a combining acute
  accent, <code>U+0301</code>. They look identical and are different
  strings. Most web text is precomposed, but text copied from some PDFs,
  file names from some systems and input from some keyboards can arrive
  decomposed, so a search for "café" can miss a stored "café".
</p>
<div class="try">
  <pre><code>const composed = "caf\\u00e9";      <span class="c">// é as one code point</span>
const decomposed = "cafe\\u0301";   <span class="c">// e + combining accent</span>

console.log(composed === decomposed);                 <span class="c">// false</span>
console.log(composed.length, decomposed.length);      <span class="c">// 4 5</span>
console.log(composed.normalize() === decomposed.normalize());
console.log(decomposed.normalize("NFC").length, composed.normalize("NFD").length);</code></pre>
</div>
<p>
  <code>normalize()</code> converts to one canonical form. The default,
  <b>NFC</b>, composes wherever it can; <b>NFD</b> decomposes into base
  letters and marks. Both keep the meaning. <b>NFKC</b> and <b>NFKD</b>
  also fold compatibility variants: the ligature <code>ﬁ</code> becomes
  <code>fi</code> and <code>①</code> becomes <code>1</code>. That loses
  information, so use them for search keys, not for text you show back.
  Normalize once, when text enters your system as a key or a name you will
  compare, rather than inside every comparison.
</p>

<h3>The string methods worth knowing</h3>
<p>
  These carry everyday code. All work in code units, and none changes the
  string they are called on.
</p>
<table>
  <tr><th>Job</th><th>Method</th><th>Example and result</th></tr>
  <tr><td>Ask</td><td><code>includes</code>, <code>startsWith</code>, <code>endsWith</code></td><td><code>"report.pdf".endsWith(".pdf")</code> &rarr; <code>true</code></td></tr>
  <tr><td>Find</td><td><code>indexOf</code>, <code>lastIndexOf</code></td><td><code>"Hello".indexOf("l")</code> &rarr; <code>2</code>; not found &rarr; <code>-1</code></td></tr>
  <tr><td>Read one</td><td><code>at</code>, <code>str[i]</code></td><td><code>"Hello".at(-1)</code> &rarr; <code>"o"</code>; <code>"Hello"[-1]</code> &rarr; <code>undefined</code></td></tr>
  <tr><td>Cut</td><td><code>slice</code>, <code>substring</code></td><td><code>"Hello".slice(1, 3)</code> &rarr; <code>"el"</code></td></tr>
  <tr><td>Clean</td><td><code>trim</code>, <code>trimStart</code>, <code>trimEnd</code></td><td><code>"  hi \\n".trim()</code> &rarr; <code>"hi"</code></td></tr>
  <tr><td>Pad</td><td><code>padStart</code>, <code>padEnd</code></td><td><code>"7".padStart(3, "0")</code> &rarr; <code>"007"</code></td></tr>
  <tr><td>Repeat</td><td><code>repeat</code></td><td><code>"ab".repeat(3)</code> &rarr; <code>"ababab"</code></td></tr>
  <tr><td>Swap</td><td><code>replace</code>, <code>replaceAll</code></td><td><code>"a.b.c".replaceAll(".", "/")</code> &rarr; <code>"a/b/c"</code></td></tr>
  <tr><td>Case</td><td><code>toUpperCase</code>, <code>toLowerCase</code></td><td><code>"ß".toUpperCase()</code> &rarr; <code>"SS"</code></td></tr>
  <tr><td>Split</td><td><code>split</code></td><td><code>"a-b-c".split("-")</code> &rarr; <code>["a", "b", "c"]</code></td></tr>
</table>
<ul>
  <li>
    <b><code>slice</code> or <code>substring</code>?</b> <code>slice</code>
    counts a negative index from the end: <code>"hello".slice(-3)</code> is
    <code>"llo"</code>. <code>substring</code> treats a negative as 0 and
    swaps its arguments if the start is after the end. Prefer
    <code>slice</code>.
  </li>
  <li>
    <b><code>replace</code> with a string swaps only the first match</b>,
    which is why <code>replaceAll</code> arrived in ES2021. The replacement
    string has patterns: <code>$&amp;</code> is the matched text and
    <code>$$</code> is one dollar sign. When the replacement holds user text
    or prices, pass a function, <code>replace("x", () =&gt; text)</code>,
    whose result is used as is.
  </li>
  <li>
    <b><code>padStart</code> never cuts.</b> A string already long enough
    comes back unchanged, and a long pad is trimmed:
    <code>"7".padStart(3, "ab")</code> is <code>"ab7"</code>. The classic
    use is <code>String(minutes).padStart(2, "0")</code>.
  </li>
  <li>
    <b>Case changes can change length.</b> <code>"ß"</code> uppercases to
    two letters, and Turkish needs the locale:
    <code>"i".toLocaleUpperCase("tr")</code> is <code>"İ"</code>. So
    lowercasing both sides is a weak case-insensitive comparison.
  </li>
  <li>
    <b><code>"".split(",")</code> is <code>[""]</code></b>, one empty
    piece, not none. Code that counts fields in a blank line must check.
  </li>
</ul>
<p>
  Because strings cannot change, <code>+=</code> in a loop looks like it
  copies everything at every step. Major engines avoid most of that by storing a
  concatenation as a small node pointing at both halves (a "rope") and
  flattening it only when read, so building output with <code>+=</code> is
  usually fine.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const path = "a.b.c";
console.log(path.replace(".", "/"));
console.log(path.replaceAll(".", "/"));
console.log("price: 5".replace("5", "$&amp;0"));
console.log("hello".slice(-3), "hello".substring(-3));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a/b/c, a/b/c, price: $&amp;0, llo llo</code></li>
    <li data-choice="b"><code>a/b.c, a/b/c, price: $&amp;0, llo hello</code></li>
    <li data-choice="c"><code>a/b.c, a/b/c, price: 50, llo hello</code></li>
    <li data-choice="d"><code>a/b.c, a/b/c, price: 50, llo llo</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>replace</code> with a string changes only the first dot;
      <code>replaceAll</code> changes all. <code>$&amp;</code> in a
      replacement stands for the matched text, so <code>"5"</code> becomes
      <code>"50"</code>. <code>slice(-3)</code> counts from the end, while
      <code>substring</code> clamps the negative to 0.
    </p>
  </div>
</div>

<h3>Template literals</h3>
<p>
  A <b>template literal</b>, written between backticks
  (<code>&#96;</code>), drops any expression into text with
  <code>&#36;{ }</code>, and keeps line breaks:
</p>
<pre><code>const user = "Ana";
const total = 7.5;

const plain = "Hi " + user + ", total: $" + total.toFixed(2);
const templ = &#96;Hi &#36;{user}, total: $&#36;{total.toFixed(2)}&#96;;
<span class="c">// both: "Hi Ana, total: $7.50"</span>

const lines = &#96;first
second&#96;;                     <span class="c">// two lines: the break is kept</span>
const sum = &#96;2 + 2 = &#36;{2 + 2}&#96;;  <span class="c">// "2 + 2 = 4": any expression</span></code></pre>
<p>
  Each value is converted the way <code>String(value)</code> would, so
  <code>null</code> shows as "null" and an object as "[object Object]"
  (the one difference: a symbol throws a <code>TypeError</code>). A
  <code>$</code> not followed by a brace is plain text.
</p>
<p>
  A function name directly before the backtick makes a <b>tagged
  template</b>: JavaScript calls the function with the literal text parts
  and the values separately, and the function decides how to join them.
  That is how SQL and HTML libraries escape each value. The built-in tag
  <code>String.raw</code> keeps backslashes as typed:
  <code>String.raw&#96;C:\\new&#96;</code> is the six characters
  <code>C:\\new</code>, not "C:" and a line break. These examples are shown
  rather than runnable; type one into any code box to try it.
</p>

<h3>Comparing and sorting text</h3>
<p>
  <code>"a" &lt; "b"</code> and an array's default <code>sort()</code>
  compare code unit numbers, not letters. Every capital comes before every
  lowercase letter, accented letters come after <code>z</code>, and digits
  compare one at a time. So <code>"Zoo"</code> sorts before
  <code>"apple"</code>, <code>"émile"</code> after <code>"zebra"</code>,
  and <code>"file10"</code> before <code>"file2"</code>.
</p>
<div class="try">
  <pre><code>const names = ["résumé", "zebra", "Zoo", "resume", "file10", "file2"];

console.log([...names].sort());
console.log([...names].sort((a, b) =&gt; a.localeCompare(b)));

const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
console.log([...names].sort(natural.compare));
console.log(natural.compare("Résumé", "resume"));   <span class="c">// 0: equal, ignoring case and accents</span></code></pre>
</div>
<p>
  <code>a.localeCompare(b)</code> returns a negative number, zero or a
  positive number by a language's rules: accents sort beside their base
  letter, and case breaks ties instead of splitting the alphabet.
  <code>numeric: true</code> compares digit runs as numbers.
  <code>sensitivity: "base"</code> treats <code>a</code>, <code>A</code>
  and <code>á</code> as equal, the strong case-insensitive comparison:
  <code>"Straße"</code> and <code>"STRASSE"</code> compare equal under
  German rules. <code>Intl.Collator</code> is the same engine as an object;
  build it once and pass <code>collator.compare</code> to
  <code>sort</code>, so the locale data is not looked up on every
  comparison.
</p>
<p>
  The cost is speed and determinism: locale order can differ between
  locales and engine versions. Use a collator for text people read, and
  plain code unit order for keys programs use, such as cache keys and IDs.
</p>

<h3>Numbers are 64 bits: sign, exponent, fraction</h3>
<p>
  Every <code>number</code>, whole or fractional, is a 64-bit IEEE 754
  double, the format processors handle in hardware. The surprises in the
  rest of this chapter all fall out of how those bits are split.
</p>
<p>
  The idea is scientific notation in base 2: a sign, a value from 1 to
  just under 2, and a power of two. <code>6 = +1.5 &times;
  2<sup>2</sup></code> and <code>0.1 = +1.6 &times; 2<sup>&minus;4</sup></code>.
  In binary such a value always starts "1.", so the format does not store
  that 1: it is the <b>hidden bit</b>. Three fields remain:
</p>

<figure>
  <svg viewBox="0 0 680 250" class="dg" role="img" aria-label="The 64 bits of the double for 0.1: 1 sign bit, 11 exponent bits holding 1019, and 52 fraction bits holding 1001 repeating, rounded up at the end">
    <g class="rough">
      <rect class="boxr" x="20" y="60" width="70" height="56" rx="6" />
      <rect class="boxy" x="94" y="60" width="180" height="56" rx="6" />
      <rect class="boxg" x="278" y="60" width="382" height="56" rx="6" />
    </g>
    <text class="sm" x="55" y="48" text-anchor="middle">sign: 1 bit</text>
    <text class="sm" x="184" y="48" text-anchor="middle">exponent: 11 bits</text>
    <text class="sm" x="469" y="48" text-anchor="middle">fraction: 52 bits</text>
    <text class="lbl" x="55" y="94" text-anchor="middle">0</text>
    <text class="lbl" x="184" y="94" text-anchor="middle">01111111011</text>
    <text class="lbl" x="469" y="94" text-anchor="middle">1001 1001 1001 &#8230; 1001 1010</text>
    <text class="sm" x="55" y="138" text-anchor="middle">+</text>
    <text class="sm" x="184" y="138" text-anchor="middle">1019 &#8722; 1023 = &#8722;4</text>
    <text class="sm" x="469" y="138" text-anchor="middle">rounded up in the last bit</text>
    <text class="lbl" x="340" y="186" text-anchor="middle">value = (&#8722;1)<tspan dy="-7" font-size="12">sign</tspan><tspan dy="7"> &#215; 1.fraction &#215; 2</tspan><tspan dy="-7" font-size="12">exponent &#8722; 1023</tspan></text>
    <text class="lbl" x="340" y="224" text-anchor="middle">0.1 is stored as 1.6000000000000000888&#8230; &#215; 2<tspan dy="-7" font-size="12">&#8722;4</tspan></text>
  </svg>
  <figcaption>The double nearest to 0.1. The leading "1." is implied, so 52 stored fraction bits give 53 bits of precision.</figcaption>
</figure>

<ul>
  <li><b>Sign</b>, 1 bit. Because it is separate, there is both a <code>+0</code> and a <code>-0</code>.</li>
  <li><b>Exponent</b>, 11 bits, stored with 1023 added so it needs no sign of its own. The all-zeros and all-ones patterns are reserved for zero, tiny "subnormal" numbers, <code>Infinity</code> and <code>NaN</code>.</li>
  <li><b>Fraction</b>, 52 bits after the binary point. With the hidden bit that is 53 significant bits, about 15 to 17 decimal digits.</li>
</ul>
<p>
  The famous constants drop out of the layout.
  <code>Number.MAX_VALUE</code>, about 1.8 &times; 10<sup>308</sup>, is the
  largest finite exponent with every fraction bit set.
  <code>Number.EPSILON</code>, 2<sup>&minus;52</sup> &asymp; 2.2 &times;
  10<sup>&minus;16</sup>, is the value of the last fraction bit at exponent
  0: the gap between 1 and the next double. In general there are
  2<sup>52</sup> evenly spaced doubles between 2<sup>k</sup> and
  2<sup>k+1</sup>, so the gap there is 2<sup>k&minus;52</sup>. Relative
  precision stays roughly the same across the range (except among the tiny
  subnormals); absolute precision shrinks as numbers grow.
</p>

<h3>Why 0.1 + 0.2 is not 0.3</h3>
<p>
  In decimal, 1/3 has no finite form, because 3 divides no power of 10.
  Binary has the same problem with any fraction whose denominator is not a
  power of two. Halves, quarters and eighths are exact; tenths are not.
</p>

<h4>Dry run: writing 0.1 in binary</h4>
<p>
  To turn a fraction into binary, double it. The whole part is the next
  bit; keep the fractional part and repeat.
</p>
<table>
  <tr><th>Step</th><th>Fraction &times; 2</th><th>Next bit</th><th>Carry on with</th></tr>
  <tr><td>1</td><td>0.1 &times; 2 = 0.2</td><td>0</td><td>0.2</td></tr>
  <tr><td>2</td><td>0.2 &times; 2 = 0.4</td><td>0</td><td>0.4</td></tr>
  <tr><td>3</td><td>0.4 &times; 2 = 0.8</td><td>0</td><td>0.8</td></tr>
  <tr><td>4</td><td>0.8 &times; 2 = 1.6</td><td>1</td><td>0.6</td></tr>
  <tr><td>5</td><td>0.6 &times; 2 = 1.2</td><td>1</td><td>0.2</td></tr>
  <tr><td>6</td><td>0.2 &times; 2 = 0.4</td><td>0</td><td>0.4, as after step 2</td></tr>
</table>
<p class="sub">
  Step 5 leaves 0.2 again, so the bits from step 2 on repeat forever:
  0.0<b>0011</b><b>0011</b><b>0011</b>&hellip; in binary.
</p>
<p>
  A double keeps 53 significant bits and rounds the rest. For 0.1 the part
  cut off is a little over half a last bit, so it rounds <em>up</em>, to
  0.1000000000000000055511&hellip;. 0.2 is the same bits one power higher,
  so its error doubles: 0.2000000000000000111022&hellip;. And 0.3 rounds
  <em>down</em>, to 0.2999999999999999888978&hellip;.
</p>
<p>
  The exact sum of the two stored inputs is 0.3000000000000000166533&hellip;.
  Near 0.3, doubles are 2<sup>&minus;54</sup> apart, and this sum falls
  exactly halfway between the double for 0.3 and the next one up. On a tie,
  IEEE 754 picks the double whose last bit is 0, the upper one. So the
  result is one step above what typing <code>0.3</code> gives.
</p>
<p>
  Why does it print as <code>0.30000000000000004</code>? JavaScript prints
  the <em>shortest</em> decimal string that reads back as exactly the same
  double. For the double nearest 0.3 that is "0.3", which hides its error.
  For the sum, "0.3" would read back as the other double, so it needs 17
  digits. <code>toPrecision(21)</code> shows more:
</p>
<div class="try">
  <pre><code>console.log((0.1).toPrecision(21));
console.log((0.2).toPrecision(21));
console.log((0.3).toPrecision(21));
console.log((0.1 + 0.2).toPrecision(21));
console.log(0.1 + 0.2 - 0.3);         <span class="c">// one step, 2 to the -54</span>
console.log((0.1).toString(2));       <span class="c">// the repeating 0011 pattern, cut off</span></code></pre>
</div>
<p>
  Python and Java print the same 0.30000000000000004, and C computes the
  same double (its <code>printf</code> just rounds it to fewer digits by
  default). The arithmetic is
  not broken: it is correctly rounded, the strongest promise a finite
  format can make. The inputs were never the decimals you typed.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log(0.1 + 0.2 === 0.3);
console.log(0.5 + 0.25 === 0.75);
console.log(0.1 * 3);
console.log((0.1 + 0.2).toFixed(2) === "0.30");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>false, true, 0.30000000000000004, true</code></li>
    <li data-choice="b"><code>false, false, 0.30000000000000004, false</code></li>
    <li data-choice="c"><code>false, true, 0.3, true</code></li>
    <li data-choice="d"><code>true, true, 0.3, true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      0.5 and 0.25 are exact in binary, so their sum is exact. 0.1 is not,
      and <code>0.1 * 3</code> rounds to the same double as
      <code>0.1 + 0.2</code>. <code>toFixed(2)</code> rounds for display
      and returns the string <code>"0.30"</code>, so the last line compares
      two equal strings.
    </p>
  </div>
</div>

<h3>Comparing doubles: Number.EPSILON and tolerances</h3>
<p>
  With tiny errors in computed doubles, <code>===</code> asks the wrong
  question. The right one is "close enough?", and the work is defining
  "enough".
</p>
<p>
  The popular <code>Math.abs(a - b) &lt; Number.EPSILON</code> works for
  0.1 + 0.2 and is wrong in general. <code>EPSILON</code> is the gap near
  1. Between 512 and 1,024 the gap is 2<sup>&minus;43</sup>, 512 times
  larger, so values one rounding step apart fail the test; near 10<sup>&minus;20</sup> it is far
  too loose. The robust test is <b>relative</b>, scaled by the size of the
  values, with a small absolute floor near zero:
</p>
<pre><code>function nearlyEqual(a, b, relTol = 1e-9, absTol = 1e-12) {
  if (a === b) return true;                       <span class="c">// also Infinity === Infinity</span>
  const diff = Math.abs(a - b);
  return diff &lt;= Math.max(relTol * Math.max(Math.abs(a), Math.abs(b)), absTol);
}

nearlyEqual(0.1 + 0.2, 0.3);         <span class="c">// true</span>
nearlyEqual(1e20, 1e20 + 1e5);       <span class="c">// true: 1 part in 10 to the 15</span>
nearlyEqual(1, 1.0001);              <span class="c">// false</span>
nearlyEqual(NaN, NaN);               <span class="c">// false</span></code></pre>
<p>
  A relative tolerance of 10<sup>&minus;9</sup>, Python's
  <code>math.isclose</code> default, is a sensible start; sensor data or
  long chains of arithmetic may need looser.
</p>
<p>
  Better still is not needing a tolerance. Doubles hold every integer up
  to 2<sup>53</sup> exactly, and adding, subtracting or multiplying them
  stays exact while in range. So money is stored as whole <b>cents</b> (or
  the currency's smallest unit) and turned into a decimal string only for
  display: 10 + 20 cents is exactly 30. Division and percentages still make
  fractions, so round back to whole cents once, right after them, by a rule
  you chose.
</p>

<h3>Safe integers, and bigint as the escape hatch</h3>
<p>
  <a href="/notes/types-values">Types &amp; values</a> gave the limit,
  <code>Number.MAX_SAFE_INTEGER</code> = 2<sup>53</sup> &minus; 1; the
  layout explains it. Up to 2<sup>53</sup> the gap between doubles is at
  most 1, so every integer has its own double. From 2<sup>53</sup> to
  2<sup>54</sup> the gap is 2<sup>53&minus;52</sup> = 2, then 4, so odd
  integers have no double and round to a neighbour.
  <code>Number.isSafeInteger(n)</code> checks both that a value is an
  integer and that it is in range.
</p>
<p>
  This bites with IDs. Many databases and services such as Discord use
  64-bit IDs past 2<sup>53</sup>, and <code>JSON.parse</code> turns every
  number into a double, so
  <code>JSON.parse('{"id": 9007199254740993}').id</code> is
  <code>9007199254740992</code>, a different ID, with no error. Such APIs
  send large IDs as strings; keep them that way.
</p>
<p>
  When you need arithmetic on them, use <code>bigint</code> (see
  <a href="/notes/types-values">Types &amp; values</a>). One trap: <code>BigInt(9007199254740993)</code> is
  <code>9007199254740992n</code>, because the literal became a double
  first. Build big values from strings, <code>BigInt("9007199254740993")</code>,
  or with the <code>n</code> suffix. Bigint has no fractions, so money stays
  in integer cents.
</p>

<h3>NaN, Infinity and negative zero</h3>
<p>
  <b><code>NaN</code></b> is the result with no numeric answer:
  <code>0 / 0</code>, <code>Math.sqrt(-1)</code>, <code>Number("abc")</code>.
  Its type is still <code>"number"</code>, and it spreads: arithmetic with a
  <code>NaN</code> gives <code>NaN</code>, so one bad input poisons a
  result far from where it entered. Since <code>NaN !== NaN</code>
  (<a href="/notes/types-values">Types &amp; values</a>), test with
  <code>Number.isNaN(x)</code>. The global
  <code>isNaN</code> converts first, so <code>isNaN("abc")</code> is
  <code>true</code>. Likewise prefer <code>Number.isFinite</code> to the
  global <code>isFinite</code>: the <code>Number.</code> versions never
  convert.
</p>
<p>
  <b><code>Infinity</code></b> comes from overflow and from dividing a
  nonzero number by zero; JavaScript does not throw on <code>1 / 0</code>.
  Infinities compare sensibly, which makes them good starting values:
  <code>Math.max()</code> with no arguments is <code>-Infinity</code>.
</p>
<p>
  <b><code>-0</code></b> exists because the sign bit is separate. You get it
  from <code>-1 * 0</code>, <code>Math.round(-0.4)</code> and
  <code>JSON.parse("-0")</code>. It hides from <code>===</code> and from
  <code>String</code>; <code>Object.is(x, -0)</code> or
  <code>1 / x === -Infinity</code> reveals it. It matters when a
  sign means something, like a temperature that rounded to zero from below,
  and on screen: <code>(-0.001).toFixed(2)</code> is <code>"-0.00"</code>.
</p>
<div class="try">
  <pre><code>const bad = Number("abc");
console.log(String(bad), bad === bad, Number.isNaN(bad));
console.log(isNaN("abc"), Number.isNaN("abc"));          <span class="c">// the global one converts first</span>

console.log(String(1 / 0), String(-1 / 0), String(Math.max()));

const z = Math.round(-0.4);
console.log(z === 0, Object.is(z, -0), String(1 / z));
console.log((-0.001).toFixed(2));</code></pre>
</div>

<h3>Turning text into numbers</h3>
<p>
  Input arrives as text: forms, URLs, CSV files. Three converters disagree
  on purpose:
</p>
<table>
  <tr><th>Input</th><th><code>Number(s)</code></th><th><code>parseInt(s, 10)</code></th><th><code>parseFloat(s)</code></th></tr>
  <tr><td><code>" 42 "</code></td><td>42</td><td>42</td><td>42</td></tr>
  <tr><td><code>"3.75"</code></td><td>3.75</td><td>3</td><td>3.75</td></tr>
  <tr><td><code>"12px"</code></td><td class="tone-bad">NaN</td><td>12</td><td>12</td></tr>
  <tr><td><code>""</code></td><td class="tone-warn">0</td><td>NaN</td><td>NaN</td></tr>
  <tr><td><code>"1e3"</code></td><td>1000</td><td class="tone-warn">1</td><td>1000</td></tr>
  <tr><td><code>"0x1A"</code></td><td>26</td><td class="tone-warn">0</td><td>0</td></tr>
  <tr><td><code>"1,000"</code></td><td class="tone-bad">NaN</td><td>1</td><td>1</td></tr>
</table>
<p>
  <code>Number</code> is strict, with the empty-string-is-0 trap from
  <a href="/notes/types-values">Types &amp; values</a>. <code>parseInt</code> and <code>parseFloat</code>
  read as far as makes sense and stop, which suits <code>"12px"</code> and
  quietly turns <code>"1,000"</code> into 1. Three more
  <code>parseInt</code> traps:
</p>
<ul>
  <li><b>Pass the radix.</b> Without it, <code>"0x..."</code> is read as hex. <code>parseInt("ff", 16)</code> is 255.</li>
  <li><b>It converts to a string first.</b> <code>parseInt(0.0000005)</code> is 5, because that number prints as <code>"5e-7"</code>. To drop a fraction, use <code>Math.trunc</code>.</li>
  <li><b>It takes two arguments.</b> An array's <code>map</code> passes the item and its index, so <code>["1", "2", "3"].map(parseInt)</code> parses <code>"2"</code> in base 1 and <code>"3"</code> in base 2, giving <code>[1, NaN, NaN]</code>.</li>
</ul>
<p>
  A strict reader for input is four lines: trim, reject the empty string,
  convert with <code>Number</code>, reject anything not finite. The other
  way, <code>(255).toString(16)</code> is <code>"ff"</code>.
</p>
<div class="try">
  <pre><code>function readNumber(text) {
  const t = text.trim();
  if (t === "") return NaN;
  const n = Number(t);
  if (!Number.isFinite(n)) return NaN;
  return n;
}

console.log(String(readNumber(" 42 ")), String(readNumber("")), String(readNumber("12px")));
console.log(parseInt("12px", 10), parseInt(0.0000005), parseInt("ff", 16));
console.log(["1", "2", "3"].map(parseInt));
console.log(["1", "2", "3"].map(Number));</code></pre>
</div>

<h3>Rounding: four directions and the toFixed traps</h3>
<p>
  <code>Math</code> turns a number into an integer four ways. The negative
  columns are where bugs hide:
</p>
<table>
  <tr><th>Call</th><th>Direction</th><th><code>4.5</code></th><th><code>-4.5</code></th><th><code>-4.6</code></th></tr>
  <tr><td><code>Math.floor</code></td><td>down, toward &minus;&infin;</td><td>4</td><td>-5</td><td>-5</td></tr>
  <tr><td><code>Math.ceil</code></td><td>up, toward +&infin;</td><td>5</td><td>-4</td><td>-4</td></tr>
  <tr><td><code>Math.trunc</code></td><td>toward zero</td><td>4</td><td>-4</td><td>-4</td></tr>
  <tr><td><code>Math.round</code></td><td>nearest; a tie goes toward +&infin;</td><td>5</td><td>-4</td><td>-5</td></tr>
</table>
<p>
  <code>Math.round</code> is not school rounding: a tie always goes up, so
  <code>Math.round(-2.5)</code> is -2. Banks often want "round half to
  even", which <code>Math</code> does not offer; for display,
  <code>Intl.NumberFormat</code> (below) accepts
  <code>roundingMode: "halfEven"</code>. <code>floor</code> and
  <code>trunc</code> agree on positives, so code tested only on positives
  can carry the wrong one for years.
</p>

<h4>Rounding to a number of decimals</h4>
<p>
  The usual <code>Math.round(x * 100) / 100</code> fails on 1.005, for the
  reason this chapter has built up: the double nearest 1.005 is
  1.00499999999999989&hellip;, and <code>1.005 * 100</code> is
  <code>100.49999999999999</code>, which rounds to 100. The answer is 1, not
  1.01.
</p>
<p>
  <code>toFixed(digits)</code> rounds the <em>exact</em> stored value, and
  only a true tie goes away from zero. <code>(2.5).toFixed(0)</code>
  is <code>"3"</code>: 2.5 is exact, a tie. <code>(1.005).toFixed(2)</code>
  is <code>"1.00"</code>: the stored value is just below the tie. And
  <code>(1.55).toFixed(1)</code> is <code>"1.6"</code> because 1.55 is
  stored slightly above. It also returns a string, so
  <code>(5).toFixed(2) + 1</code> is <code>"5.001"</code>.
</p>
<p>
  The engine is being honest about the stored value, so the fix is in the
  inputs. Keep money in integer cents, so nothing below a cent exists. When
  a fraction of a cent appears, say from a 7.5% tax, round the cents once
  with <code>Math.round</code> under a documented rule. Use
  <code>toFixed</code> only to display a value already decided.
</p>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log(Math.round(-2.5), Math.round(2.5));
console.log((2.5).toFixed(0), (1.005).toFixed(2));
console.log(Math.trunc(-4.7), Math.floor(-4.7));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>-3 3, 3 1.01, -4 -5</code></li>
    <li data-choice="b"><code>-2 3, 2 1.01, -5 -5</code></li>
    <li data-choice="c"><code>-3 3, 3 1.00, -4 -4</code></li>
    <li data-choice="d"><code>-2 3, 3 1.00, -4 -5</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Math.round</code> sends a tie toward +&infin;: -2.5 becomes -2.
      <code>toFixed</code> rounds a true tie away from zero, and 2.5
      is exact, so <code>"3"</code>; 1.005 is stored just below, so it is no
      tie and gives <code>"1.00"</code>. <code>trunc</code> goes toward
      zero, <code>floor</code> goes down.
    </p>
  </div>
</div>

<h3>Formatting for people: Intl.NumberFormat</h3>
<p>
  Readers write numbers differently: <code>1,234.5</code> in the US,
  <code>1.234,5</code> in Germany, <code>12,34,567.5</code> in India, where
  digits group in twos after the first thousand.
  <code>Intl.NumberFormat</code> knows these rules:
</p>
<div class="try">
  <pre><code>const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

console.log(inr.format(1234567.5));
console.log(usd.format(1234.5));
console.log(eur.format(1234.5));
console.log(new Intl.NumberFormat("en", { notation: "compact" }).format(1234567));
console.log(new Intl.NumberFormat("en", { style: "percent" }).format(0.256));</code></pre>
</div>
<p>
  <code>n.toLocaleString(locale, options)</code> takes the same options and
  suits a single value; for a table of values, build one formatter and reuse
  it. Currency formatting also knows each currency's usual decimals (none
  for yen), so pass the currency code instead of hard-coding
  <code>toFixed(2)</code>. Format at the last moment, never parse a
  formatted string back, and do not compare formatted strings in tests that
  run on many browsers: the locale data ships with each engine and can
  shift between versions.
</p>

<h3>Math.random is not for secrets</h3>
<p>
  <code>Math.random()</code> returns a double from 0 up to, never
  including, 1. The most requested formula in this chapter turns it into a
  whole number in a range:
</p>
<pre><code>function randomInt(min, max) {                 <span class="c">// both ends included</span>
  return Math.floor(Math.random() * (max - min + 1)) + min;
}</code></pre>
<p>
  There are <code>max - min + 1</code> results. Multiplying stretches
  <code>[0, 1)</code> to <code>[0, count)</code>, <code>Math.floor</code>
  cuts it into equal slices, and <code>+ min</code> slides them into place.
</p>
<h4>Dry run: randomInt(1, 6) for four values of Math.random()</h4>
<table>
  <tr><th><code>Math.random()</code></th><th>&times; 6</th><th><code>Math.floor</code></th><th>+ 1</th></tr>
  <tr><td>0</td><td>0</td><td>0</td><td>1</td></tr>
  <tr><td>0.1666</td><td>0.9996</td><td>0</td><td>1</td></tr>
  <tr><td>0.5</td><td>3</td><td>3</td><td>4</td></tr>
  <tr><td>0.99999</td><td>5.99994</td><td>5</td><td>6</td></tr>
</table>
<p class="sub">
  Each sixth of <code>[0, 1)</code> lands on one face. Drop the
  <code>+ 1</code> inside and 6 never appears. The common
  <code>Math.round(Math.random() * 5) + 1</code> also gives 1 to 6, but 1
  and 6 get half a slice each, so they come up half as often.
</p>
<p>
  The values come from a <b>pseudo-random generator</b>, a fast formula
  that turns hidden internal state into the next output. It suits games and
  sampling. It does not resist attackers: from enough consecutive outputs,
  the state can be worked out and later values predicted. Never use it for
  passwords, reset tokens or session IDs.
</p>
<p>
  For those, use the Web Crypto API, <code>crypto</code>, in browsers,
  workers and Node. <code>crypto.randomUUID()</code> gives a random
  identifier (122 random bits) in secure contexts, meaning HTTPS pages and
  localhost, and <code>crypto.getRandomValues</code> fills
  an array from the operating system's secure source:
</p>
<pre><code>const bytes = new Uint8Array(16);         <span class="c">// 16 slots of 0 to 255; typed arrays come later</span>
crypto.getRandomValues(bytes);
const token = Array.from(bytes, (b) =&gt; b.toString(16).padStart(2, "0")).join("");
<span class="c">// 32 hex characters, 128 bits of randomness</span></code></pre>
<p>
  One subtlety: mapping random integers onto a range with <code>%</code> is
  biased unless the range divides the source evenly. 256 byte values onto 6
  faces gives four faces 43 chances and two faces 42. Secure code redraws
  values in the uneven leftover, which is called <b>rejection
  sampling</b>.
</p>
<p>
  The rest of <code>Math</code> is plain functions on doubles:
  <code>abs</code>, <code>sign</code>, <code>sqrt</code>,
  <code>hypot(dx, dy)</code> for distances. <code>Math.min</code> and
  <code>Math.max</code> take separate arguments, so spread an array in:
  <code>Math.max(...values)</code>. A <code>NaN</code> argument makes the
  answer <code>NaN</code>, and none of them accept a bigint.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b><code>length</code> counts code units</b>, not characters. Segment what people see.</li>
  <li><b><code>split("")</code> and <code>slice</code> can cut emoji in half.</b> Check cut strings with <code>isWellFormed</code>.</li>
  <li><b>Identical-looking text can be unequal.</b> Normalize keys on the way in.</li>
  <li><b><code>replace</code> with a string changes one match</b>, and <code>$</code> is special in the replacement.</li>
  <li><b>Default sort compares code units.</b> Use a collator for names.</li>
  <li><b><code>0.1 + 0.2 !== 0.3</code>.</b> Compare with a relative tolerance; keep money in cents.</li>
  <li><b>IDs past 2<sup>53</sup> change silently</b> in <code>JSON.parse</code>. Keep them as strings.</li>
  <li><b><code>NaN !== NaN</code></b>, and <code>Number("")</code> is 0.</li>
  <li><b><code>Math.round(-2.5)</code> is -2</b>; <code>floor</code> and <code>trunc</code> differ on negatives.</li>
  <li><b><code>toFixed</code> returns a string</b> and rounds the stored value.</li>
  <li><b><code>Math.random</code> is predictable.</b> Secrets come from <code>crypto</code>.</li>
</ul>

<h3>Interview questions</h3>
<p>
  These four show whether a candidate knows what the machine stores or
  only what it prints.
</p>

<h4>1. Why is 0.1 + 0.2 not equal to 0.3?</h4>
<p>
  <b>Model answer.</b> "Numbers are IEEE 754 doubles, binary fractions with
  53 significant bits. A tenth has no finite binary form, like a third in
  decimal, so 0.1, 0.2 and 0.3 are each stored as the nearest double. The
  input errors add up, and the correctly rounded sum lands one step above
  the double nearest 0.3. Printing shows the shortest string that
  identifies the double. Every language with doubles does the same."
</p>
<p>
  <b>Follow-up: so how do you compare them?</b> "With a tolerance scaled
  by the size of the values, plus a tiny absolute floor near zero, like
  Python's <code>isclose</code>. <code>Number.EPSILON</code> alone only
  fits values near 1. Where I can, I avoid the question by working in
  integers such as cents, which doubles add exactly up to
  2<sup>53</sup>."
</p>

<h4>2. What is "😀".length, and how would you count characters?</h4>
<p>
  <b>Model answer.</b> "2. Strings are UTF-16 code units, and code points
  above U+FFFF, most emoji, take a surrogate pair. Iterating with spread or
  <code>for...of</code> goes by code point, but one visible character can
  still be several code points: a skin tone, a flag, a family. For what a
  person sees I use <code>Intl.Segmenter</code> with grapheme
  granularity."
</p>
<p>
  <b>Follow-up: reverse a string.</b> "<code>split("").reverse().join("")</code>
  breaks surrogate pairs into invalid halves. Spreading keeps pairs whole
  but still moves skin tones and accents onto the wrong base. The correct
  version segments into graphemes, reverses that array and joins it. I would
  also ask whether the input is normalized, since a decomposed accent is its
  own code point."
</p>

<h4>3. How do you handle money in JavaScript?</h4>
<p>
  <b>Model answer.</b> "As integers in the smallest unit, cents or paise,
  so sums and comparisons are exact. I round at defined points, like after
  a percentage, with one documented rule, and format only for display with
  <code>Intl.NumberFormat</code> and the currency code, which also knows
  each currency's decimals."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates say "use <code>toFixed(2)</code>". It returns a string, so
  the next <code>+</code> concatenates, and it rounds the stored double, so
  <code>(1.005).toFixed(2)</code> is <code>"1.00"</code>. It is a display
  tool. Say where the exact value lives, integers, and that formatting comes
  last.
</div>
<p>
  <b>Follow-up: what if amounts can pass 2<sup>53</sup> minor units?</b>
  "That is about 90 trillion dollars in cents: rare in one value, possible
  in totals or in currencies with tiny units. Then I would hold the integer
  amounts as <code>bigint</code>, built from strings, or use a decimal
  library. Bigint has no fractions, so the minor-unit idea stays."
</p>

<h4>4. Can you use Math.random for a password reset token?</h4>
<p>
  <b>Model answer.</b> "No. It is a fast pseudo-random generator for games
  and simulations; with enough outputs its state can be recovered and the
  next values predicted. A token needs unpredictability, so I use
  <code>crypto.getRandomValues</code> for 128 bits or more, or
  <code>crypto.randomUUID()</code> with its 122 random bits, generated on the server, which stores
  and expires it."
</p>
<p>
  <b>Follow-up: a random integer from min to max inclusive.</b>
  "<code>Math.floor(Math.random() * (max - min + 1)) + min</code>. Multiplying
  stretches [0, 1) over the max minus min plus one outcomes, floor cuts
  equal slices, adding min shifts the start. <code>round</code> would make
  the ends half as likely. With crypto bytes I would reject values in the
  uneven leftover to avoid modulo bias."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>A total showing <code>0.30000000000000004</code> or <code>19.999999999999996</code>.</li>
  <li>A character counter, truncation or reversal that fails only with emoji or accented names.</li>
  <li>Search that misses text that looks identical: suspect normalization.</li>
  <li>IDs whose last digits change after a trip through JSON.</li>
  <li>Token, secret or coupon code next to <code>Math.random</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A string is a row of
  UTF-16 code units, so length counts units; I iterate for code points and
  segment for graphemes. A number is a 64-bit double, so 0.1 is an
  approximation, integers are exact up to 2<sup>53</sup>, and money lives in
  cents. Format with <code>Intl</code> last, and take secrets from
  <code>crypto</code>."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Tell code units, code points and graphemes apart, and name the tool that counts each.</li>
    <li>Build the surrogate pair for a code point above <code>U+FFFF</code> by hand.</li>
    <li>Explain how two identical-looking strings can be unequal, and fix it with <code>normalize()</code>.</li>
    <li>Use <code>replace</code>, <code>slice</code> and <code>padStart</code> without their traps, and sort names with numbers in them.</li>
    <li>Sketch a double's 64 bits and derive <code>MAX_SAFE_INTEGER</code> and <code>Number.EPSILON</code>.</li>
    <li>Explain step by step why <code>0.1 + 0.2</code> prints <code>0.30000000000000004</code>, and compare doubles with a relative tolerance.</li>
    <li>Detect <code>NaN</code> and <code>-0</code>, and parse user input strictly.</li>
    <li>Say what <code>floor</code>, <code>ceil</code>, <code>trunc</code> and <code>round</code> do to -4.5, and why <code>(1.005).toFixed(2)</code> is <code>"1.00"</code>.</li>
    <li>Derive <code>randomInt(min, max)</code>, and say what to use when the value must be secret.</li>
  </ul>
</div>`,
};
