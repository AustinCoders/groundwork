import type { Chapter } from "../types";

export const htmlConstraintValidation: Chapter = {
  id: "html-constraint-validation",
  num: "I8",
  title: "The Constraint Validation API",
  short: "Constraint validation",
  levels: ["intermediate"],
  prerequisites: ["html-forms-basics", "html-forms-depth", "dom-events", "regex-dates-apis"],
  practice: [
    "ex-htmlcv-step",
    "ex-htmlcv-pattern",
    "ex-htmlcv-type-mismatch",
    "ex-htmlcv-validity",
    "ex-htmlcv-error-summary",
  ],
  ready: true,
  subtitle:
    "Every field carries a validity state: read it from script, add your own rules with setCustomValidity, and show errors only once the user has had a chance.",
  body: `<h3>What this chapter adds to the forms chapters</h3>
<p>
  <a href="/html/html-forms-basics">Forms basics</a> took a first look
  at <code>required</code>, <code>pattern</code>,
  <code>minlength</code>, <code>min</code> and the checks built into
  <code>type="email"</code>: when a field fails, the browser refuses to
  submit, focuses the first failing field and shows a message.
  <a href="/html/html-forms-depth">Forms in depth</a> showed where those
  checks sit in a submission: a button press or
  <code>requestSubmit()</code> runs them, <code>formnovalidate</code>
  skips them, and <code>form.submit()</code> never runs them. This
  chapter opens the box.
</p>
<p>
  The idea underneath is small. Every control carries a list of
  <b>constraints</b>, from its type and attributes, plus one that
  script can set. The browser keeps the verdict in a
  <code>ValidityState</code> object, one true or false flag per kind of
  failure, at <code>control.validity</code>. Three things read it:
  <code>checkValidity()</code>, <code>reportValidity()</code> and the
  submission steps. The rest of the chapter is which controls take
  part, what each constraint checks, how to add your own, how to show
  the result, and why the server still checks.
</p>

<figure>
  <svg viewBox="0 0 760 330" class="dg" role="img" aria-label="Attributes such as required, type, pattern, min, max, step, minlength, maxlength and setCustomValidity feed one ValidityState object. A candidate check decides whether the control takes part. checkValidity, reportValidity and a submit press then read it.">
    <g class="rough">
      <rect class="box" x="10" y="20" width="170" height="36" rx="8" />
      <rect class="box" x="10" y="66" width="170" height="36" rx="8" />
      <rect class="box" x="10" y="112" width="170" height="36" rx="8" />
      <rect class="box" x="10" y="158" width="170" height="36" rx="8" />
      <rect class="box" x="10" y="204" width="170" height="36" rx="8" />
      <rect class="boxy" x="10" y="250" width="170" height="36" rx="8" />
      <rect class="boxg" x="230" y="110" width="150" height="90" rx="8" />
      <rect class="box" x="420" y="125" width="120" height="60" rx="8" />
      <rect class="boxr" x="420" y="250" width="120" height="50" rx="8" />
      <rect class="box" x="580" y="30" width="170" height="60" rx="8" />
      <rect class="box" x="580" y="125" width="170" height="60" rx="8" />
      <rect class="box" x="580" y="220" width="170" height="60" rx="8" />
    </g>
    <text class="lbl" x="95" y="43" text-anchor="middle">required</text>
    <text class="lbl" x="95" y="89" text-anchor="middle">type email, url</text>
    <text class="lbl" x="95" y="135" text-anchor="middle">pattern</text>
    <text class="lbl" x="95" y="181" text-anchor="middle">min, max, step</text>
    <text class="lbl" x="95" y="227" text-anchor="middle">minlength, maxlength</text>
    <text class="lbl" x="95" y="273" text-anchor="middle">setCustomValidity()</text>
    <line class="ln" x1="180" y1="38" x2="226" y2="140" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="84" x2="226" y2="146" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="130" x2="226" y2="152" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="176" x2="226" y2="158" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="222" x2="226" y2="164" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="268" x2="226" y2="170" marker-end="url(#arrow)" />
    <text class="lbl" x="305" y="138" text-anchor="middle">ValidityState</text>
    <text class="sm" x="305" y="160" text-anchor="middle">one flag per failure</text>
    <text class="sm" x="305" y="180" text-anchor="middle">valid = no flag set</text>
    <line class="ln" x1="380" y1="155" x2="416" y2="155" marker-end="url(#arrow)" />
    <text class="lbl" x="480" y="152" text-anchor="middle">candidate?</text>
    <text class="sm" x="480" y="172" text-anchor="middle">willValidate</text>
    <line class="lnr dash" x1="480" y1="185" x2="480" y2="246" marker-end="url(#arrow)" />
    <text class="sm rd" x="490" y="222">no</text>
    <text class="sm" x="480" y="272" text-anchor="middle">skipped:</text>
    <text class="sm" x="480" y="290" text-anchor="middle">counts as valid</text>
    <line class="ln" x1="540" y1="145" x2="576" y2="62" marker-end="url(#arrow)" />
    <line class="ln" x1="540" y1="155" x2="576" y2="155" marker-end="url(#arrow)" />
    <line class="ln" x1="540" y1="165" x2="576" y2="248" marker-end="url(#arrow)" />
    <text class="sm" x="552" y="118">yes</text>
    <text class="lbl" x="665" y="55" text-anchor="middle">checkValidity()</text>
    <text class="sm" x="665" y="75" text-anchor="middle">invalid event, true or false</text>
    <text class="lbl" x="665" y="150" text-anchor="middle">reportValidity()</text>
    <text class="sm" x="665" y="170" text-anchor="middle">invalid event, message, focus</text>
    <text class="lbl" x="665" y="245" text-anchor="middle">a submit press</text>
    <text class="sm" x="665" y="265" text-anchor="middle">as reportValidity, then stop</text>
  </svg>
  <figcaption>Every constraint writes into one ValidityState. Controls that are not candidates are skipped and count as valid; for the rest, three readers turn the flags into a decision.</figcaption>
</figure>

<h3>Which controls are checked</h3>
<p>
  Not every element in a form takes part. The standard calls the ones
  that do <b>candidates for constraint validation</b>, and each control
  reports whether it is one through a read-only property,
  <code>willValidate</code>. The others are <b>barred</b>, and each
  reason answers one question: could the user fix this field, and
  would it be sent?
</p>
<table>
  <tr><th>Barred control</th><th>Why it is left out</th></tr>
  <tr><td><code>disabled</code>, or inside a disabled <code>&lt;fieldset&gt;</code></td><td>It is not submitted, so there is nothing to check.</td></tr>
  <tr><td><code>readonly</code></td><td>It is submitted, but the user cannot change it, so an error would trap them.</td></tr>
  <tr><td>Anything inside a <code>&lt;datalist&gt;</code></td><td>A datalist supplies suggestions; markup inside it is fallback content for very old browsers, not a field.</td></tr>
  <tr><td><code>type="hidden"</code></td><td>The user cannot see it, let alone correct it.</td></tr>
  <tr><td><code>type="button"</code> and <code>type="reset"</code> buttons, <code>&lt;output&gt;</code>, <code>&lt;fieldset&gt;</code>, <code>&lt;object&gt;</code></td><td>They have no value for a constraint to test.</td></tr>
</table>
<p>
  A barred control always passes <code>checkValidity()</code> and is
  never reported on submit, the first thing to check when a form
  "submits with an empty required field". Its <code>validity</code> is
  less tidy. <code>required</code> only applies to a field the user can
  change, so a disabled or readonly required field reports
  <code>valid</code>, but a required input inside a datalist, tested in
  Chrome, still shows <code>valueMissing</code>. Ask
  <code>willValidate</code> first, then read the flags.
</p>

<div class="predict" data-answer="c" data-run="html">
  <p class="predict__ask">Predict the five lines the script logs</p>
  <pre><code>&lt;form&gt;
  &lt;input id="a" required disabled&gt;
  &lt;input id="b" required readonly&gt;
  &lt;input id="c" type="hidden" required&gt;
  &lt;datalist id="list"&gt;&lt;input id="d" required&gt;&lt;/datalist&gt;
  &lt;input id="e" required&gt;
&lt;/form&gt;
&lt;script&gt;
  for (const input of document.querySelectorAll("input")) {
    console.log(input.id, input.willValidate, input.checkValidity());
  }
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a true false, b true false, c true false, d true false, e true false</code></li>
    <li data-choice="b"><code>a false true, b true false, c false true, d true false, e true false</code></li>
    <li data-choice="c"><code>a false true, b false true, c false true, d false true, e true false</code></li>
    <li data-choice="d"><code>a false false, b false false, c false false, d false false, e true false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Disabled, readonly, hidden and datalist children are all barred,
      so <code>willValidate</code> is false and
      <code>checkValidity()</code> returns true for each: a skipped
      control counts as valid. Only <code>e</code>, an ordinary empty
      required field, is a candidate, and it fails.
    </p>
  </div>
</div>

<p>
  Custom elements can take part too, through
  <code>ElementInternals</code>; see
  <a href="/html/html-web-components-intro">Web components (intro)</a>.
</p>

<h3>required and the empty value</h3>
<p>
  <code>required</code> sets the <code>valueMissing</code> flag when the
  value is the empty string. For a checkbox it means "must be checked";
  for radios and selects, Forms basics covered the rules.
</p>
<p>
  The rule to carry forward is the opposite one: <b>every other
  constraint skips an empty value</b>. An empty email field is not a
  type mismatch, and an empty number field is neither too small nor too
  large. Each attribute says "if there is a value, it must look like
  this"; only <code>required</code> adds "and there must be one". That
  lets an optional phone number carry a <code>pattern</code>.
</p>
<pre><code>&lt;input name="phone" type="tel" pattern="[0-9]{10}"&gt;           <span class="c">&lt;!-- optional; if given, ten digits --&gt;</span>
&lt;input name="phone" type="tel" pattern="[0-9]{10}" required&gt;  <span class="c">&lt;!-- mandatory and ten digits --&gt;</span></code></pre>

<h3>Type mismatch: email and url</h3>
<p>
  Two text-like types check the shape of what was typed and set
  <code>typeMismatch</code> when it is wrong. For
  <code>type="email"</code>, the standard defines its own practical
  rule rather than the full email grammar: one or more characters from letters,
  digits and the punctuation <code>.!#$%&amp;'*+/=?^_{|}~-</code> (and
  the backtick), then <code>@</code>, then one or more <b>labels</b>
  separated by dots, where each label is 1 to 63 letters, digits or
  hyphens and does not start or end with a hyphen.
</p>
<table>
  <tr><th>Value</th><th>typeMismatch</th><th>Why</th></tr>
  <tr><td><code>ana+tag@mail.example</code></td><td>false</td><td><code>+</code> is allowed before the <code>@</code>.</td></tr>
  <tr><td><code>a@b</code></td><td>false</td><td>One label after the <code>@</code> is enough; no dot is required.</td></tr>
  <tr><td><code>a b@c</code></td><td>true</td><td>A space is not allowed before the <code>@</code>.</td></tr>
  <tr><td><code>ana@-x.io</code></td><td>true</td><td>A label may not start with a hyphen.</td></tr>
  <tr><td><code>ana@x..io</code></td><td>true</td><td>Two dots make an empty label.</td></tr>
  <tr><td><code>jos&eacute;@x.io</code></td><td>true</td><td>The part before the <code>@</code> is ASCII only.</td></tr>
</table>
<p>
  The check confirms a shape, not an address: only a message that
  arrives proves an address works. With <code>multiple</code>, the
  value is a comma-separated list and every item must pass; spaces
  around items are removed, so <code>" a@b.c ,  x@y "</code> reads back
  as <code>"a@b.c,x@y"</code>, and a trailing comma leaves an empty item
  that fails.
</p>
<p>
  <code>type="url"</code> wants an absolute URL, in practice a scheme
  and a colon: <code>example.com</code> and <code>//example.com</code>
  fail, <code>https://x</code> and <code>mailto:ana@x.io</code> pass.
  The rest is lenient (Chrome accepted <code>https://exa mple.com</code>),
  so parse the URL properly before you use it.
</p>
<p>
  Number and date types never have a type mismatch. Their value is
  <b>sanitised</b>: a string that does not fit the format becomes
  <code>""</code>, and the failure shows up as <code>badInput</code>
  instead.
</p>

<h3>pattern: anchored, and compiled with the v flag</h3>
<p>
  <code>pattern</code> holds a JavaScript regular expression that the
  <b>whole</b> value must match. The browser does not use your text as
  written. It wraps it and compiles it like this:
</p>
<pre><code>new RegExp("^(?:" + pattern + ")$", "v")</code></pre>
<p>
  The anchors make the match cover the whole value, so
  <code>pattern="[0-9]{6}"</code> rejects seven digits. The group
  matters for alternation: <code>^cat|dog$</code> means "starts with
  cat, or ends with dog", so <code>category</code> would pass, while the
  grouped version allows only <code>cat</code> or <code>dog</code>. You
  never write the anchors yourself.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the four lines</p>
  <pre><code>const fullMatch = (pattern, value) =&gt;
  new RegExp("^(?:" + pattern + ")$", "v").test(value);

console.log(fullMatch("cat|dog", "category"));
console.log(/^cat|dog$/.test("category"));
console.log(fullMatch("[0-9]{6}", "4110012"));
try {
  fullMatch("[a-z-]+", "ana-b");
  console.log("compiled");
} catch (err) {
  console.log(err.name);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true, true, true, compiled</code></li>
    <li data-choice="b"><code>false, true, false, SyntaxError</code></li>
    <li data-choice="c"><code>false, false, false, compiled</code></li>
    <li data-choice="d"><code>true, true, false, SyntaxError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The wrapped pattern must match all of <code>category</code>, so it
      fails, while the unwrapped one finds <code>cat</code> at the start
      and passes. Seven digits are not six. The last pattern is fine
      without flags or with <code>u</code>, but the <code>v</code> flag
      does not allow a bare <code>-</code> at the edge of a character
      class, so compiling it throws.
    </p>
  </div>
</div>

<h4>What the v flag changes</h4>
<p>
  The <code>v</code> flag (<code>unicodeSets</code>) is a stricter
  successor to <code>u</code>. Both read the value as Unicode and allow
  escapes such as <code>\\p{L}</code>, "any letter". <code>v</code> adds
  set operations in classes, <code>[\\p{L}--[a-z]]</code> for letters
  except a to z, and to make room it reserves more characters inside a
  class: a literal <code>-</code>, <code>(</code>, <code>)</code>,
  <code>[</code>, <code>]</code>, <code>{</code>, <code>}</code>,
  <code>/</code> or <code>|</code> there needs a backslash.
</p>
<p>
  The trap is a pattern that does not compile. The browser <b>ignores
  it</b>, logs a console message, and the field accepts anything. Older
  patterns such as <code>[\\w-]+</code> or <code>[-a-z]+</code>, valid
  under <code>u</code>, became silent no-ops when browsers moved to
  <code>v</code>. Escape the hyphen, <code>[\\w\\-]+</code>, and test
  every pattern:
</p>
<div class="try">
  <pre><code>function compiles(pattern, flag) {
  try {
    new RegExp("^(?:" + pattern + ")$", flag);
    return "ok";
  } catch (err) {
    return "invalid";
  }
}

const patterns = ["[a-z]+", "[a-z-]+", "[a-z\\\\-]+", "[(]", "\\\\d{3}-\\\\d{4}", "[\\\\p{L}--[a-z]]+"];
for (const p of patterns) {
  console.log(p.padEnd(16), "u:", compiles(p, "u").padEnd(8), "v:", compiles(p, "v"));
}</code></pre>
</div>
<p class="sub">
  Inside the JavaScript strings above, each backslash is written twice;
  in an HTML attribute you write it once, as in
  <code>pattern="[a-z\\-]+"</code>. A hyphen outside a class, as in
  <code>\\d{3}-\\d{4}</code>, needs no escape under either flag.
</p>
<p>
  <code>pattern</code> applies to <code>text</code>,
  <code>search</code>, <code>tel</code>, <code>url</code>,
  <code>email</code> and <code>password</code>, not to
  <code>number</code>. With <code>multiple</code>, each email item must
  match. The message is generic ("match the requested format"); many
  browsers add the field's <code>title</code> to the bubble, but it is
  not part of <code>validationMessage</code>, so put the hint in visible
  text.
</p>

<h3>min, max and step</h3>
<p>
  On <code>number</code>, <code>range</code> and the date and time
  types, <code>min</code> and <code>max</code> set
  <code>rangeUnderflow</code> and <code>rangeOverflow</code>, comparing
  values, not text: a date is turned into milliseconds first.
  <code>step</code> sets <code>stepMismatch</code>, and it is the one
  people get wrong, because the allowed values count not from zero but
  from a <b>step base</b>:
</p>
<ol>
  <li>If <code>min</code> holds a valid number, the base is
  <code>min</code>.</li>
  <li>Otherwise, if the <code>value</code> attribute (the value written
  in the markup, not the current one) holds a valid number, the base is
  that.</li>
  <li>Otherwise the base is the type's default: 0 for
  <code>number</code>, and a fixed starting point for each date
  type.</li>
</ol>
<p>
  A value is a step mismatch when (value &minus; base) &divide; step is
  not a whole number. A missing or non-positive <code>step</code> means
  the default: 1 for <code>number</code>, one day for
  <code>date</code>, 60 seconds for <code>time</code>.
  <code>step="any"</code> switches the check off.
</p>

<h4>Dry run: one number field, eight values</h4>
<pre><code>&lt;input type="number" name="qty" min="2" max="20" step="3"&gt;</code></pre>
<p>
  The base is <code>min</code>, 2, so the allowed values are 2, 5, 8
  and so on up to 20. Each row was set from script and read back in
  Chrome.
</p>
<table>
  <tr><th>value</th><th>(value &minus; 2) &divide; 3</th><th>Flags set</th><th>Why</th></tr>
  <tr><td><code>""</code></td><td>not checked</td><td>none</td><td>An empty value skips every constraint but <code>required</code>.</td></tr>
  <tr><td><code>"2"</code></td><td>0</td><td>none</td><td>The base itself is always allowed.</td></tr>
  <tr><td><code>"7"</code></td><td>1.67</td><td><code>stepMismatch</code></td><td>Between 5 and 8; the browser's message names both.</td></tr>
  <tr><td><code>"8"</code></td><td>2</td><td>none</td><td>A whole number of steps.</td></tr>
  <tr><td><code>"20"</code></td><td>6</td><td>none</td><td>Equal to <code>max</code>, and on a step.</td></tr>
  <tr><td><code>"23"</code></td><td>7</td><td><code>rangeOverflow</code></td><td>On a step, but above <code>max</code>.</td></tr>
  <tr><td><code>"1"</code></td><td>&minus;0.33</td><td><code>rangeUnderflow</code> and <code>stepMismatch</code></td><td>Two flags at once: below <code>min</code> and off the steps.</td></tr>
  <tr><td><code>"-4"</code></td><td>&minus;2</td><td><code>rangeUnderflow</code></td><td>The steps run below <code>min</code> too; only the range fails.</td></tr>
</table>
<p class="sub">
  Flags are independent, so one value can break several constraints;
  the browser's message names only one.
</p>
<p>
  Without <code>min</code>, the second rule decides. In
  <code>&lt;input type="number" step="5" value="2"&gt;</code> the base
  is 2, so 7 and &minus;3 pass and 10 fails (Chrome offers "7 and
  12"); drop the value attribute too and the base is 0, so 10 passes
  and 7 fails. A plain <code>&lt;input type="number" value="1.5"&gt;</code>
  rejects 2, because the default step of 1 now counts from 1.5. If you
  meant any number, say <code>step="any"</code>.
</p>
<p>
  Dates follow the same rules in their own unit:
  <code>&lt;input type="date" min="2026-12-07" step="7"&gt;</code>
  allows only Mondays, since 7 December 2026 is one. 14 December
  passes; 1 December is too early and off the steps.
</p>
<p>
  Repeating the check in JavaScript needs care with decimals. Browsers
  accept <code>0.3</code> with <code>step="0.1"</code>, but
  <code>0.3 / 0.1</code> is <code>2.9999999999999996</code>, so compare
  with the nearest whole number using a small tolerance.
</p>
<div class="try">
  <pre><code><span class="c">// The two allowed values on either side of a value, as the browser's message shows them.</span>
function neighbours(value, base, step) {
  const steps = (value - base) / step;
  const near = Math.round(steps);
  if (Math.abs(steps - near) &lt; 1e-9) return "allowed";
  const below = base + Math.floor(steps) * step;
  return "between " + below + " and " + (below + step);
}

console.log(neighbours(7, 2, 3));     <span class="c">// min 2, step 3</span>
console.log(neighbours(10, 2, 5));    <span class="c">// value attribute 2, step 5</span>
console.log(neighbours(0.3, 0, 0.1)); <span class="c">// a decimal step</span>
console.log(neighbours(2, 1.5, 1));   <span class="c">// value="1.5", default step</span></code></pre>
</div>
<p>
  A <code>range</code> never shows these errors: the browser clamps and
  snaps its value, as <a href="/html/html-forms-depth">Forms in depth</a>
  traced.
</p>

<h3>minlength, maxlength and the user-edit rule</h3>
<p>
  <code>minlength</code> and <code>maxlength</code> set
  <code>tooShort</code> and <code>tooLong</code>, with a condition no
  other constraint has: the flags are only raised when the value was
  <b>last changed by the user</b>. A value set by script, or written in
  the markup, is never too short or too long, however many characters
  it has.
</p>
<pre><code>&lt;input id="nick" minlength="5" value="ab"&gt;
&lt;input id="code" maxlength="3" value="abcdef"&gt;

nick.validity.tooShort   <span class="c">// false: "ab" came from the markup</span>
code.validity.tooLong    <span class="c">// false: so did "abcdef"</span>

<span class="c">// the user clicks into nick and types "ab"</span>
nick.validity.tooShort   <span class="c">// true</span>
nick.value = "abc";
nick.validity.tooShort   <span class="c">// false again: the last change came from script</span>

<span class="c">// the user deletes one character from code, leaving "abcde"</span>
code.validity.tooLong    <span class="c">// true</span></code></pre>
<p>
  The reasoning is about blame: a saved value that a newer rule finds
  too short should not lock a user out of a form they have not touched.
  <code>maxlength</code> also stops typing at the limit, so
  <code>tooLong</code> appears only as in the last case: a value already
  too long, edited but not shortened enough. Lengths count UTF-16 code
  units, like JavaScript's <code>length</code>, so &#128512; counts as
  two. A hard limit, such as a database column, belongs on the server
  too.
</p>

<h3>badInput: what the value cannot show</h3>
<p>
  Sanitising leaves one gap. When a person types <code>1e</code> into a
  number field, the text on screen is not a number, so
  <code>value</code> is <code>""</code>. A script reading the value
  cannot tell that apart from an empty field, and a check such as
  <code>if (!field.value)</code> would report "please enter your age"
  to someone who did enter something. The browser knows better and sets
  <code>badInput</code>.
</p>
<pre><code>&lt;input id="age" type="number"&gt;
<span class="c">// the user types "1e"</span>
age.value             <span class="c">// ""</span>
age.validity.badInput <span class="c">// true: there is input, and it is not a number</span>
age.validationMessage <span class="c">// "Please enter a number." in Chrome</span></code></pre>
<p>
  A bad input blocks submission even on an optional field, since the
  form would otherwise send nothing for what the user typed. Script
  cannot create one (assigning <code>"abc"</code> just gives
  <code>""</code>), so test it by typing.
</p>

<h3>ValidityState: one flag per failure</h3>
<p>
  Every constraint above sets one flag. Together with the custom flag
  from the next sections, <code>validity</code> has ten failure flags
  and a summary:
</p>
<table>
  <tr><th>Flag</th><th>Set when</th><th>Comes from</th></tr>
  <tr><td><code>valueMissing</code></td><td>The field is empty, unchecked or unselected</td><td><code>required</code></td></tr>
  <tr><td><code>typeMismatch</code></td><td>The value is not an email address or absolute URL</td><td><code>type="email"</code>, <code>type="url"</code></td></tr>
  <tr><td><code>patternMismatch</code></td><td>The whole value does not match</td><td><code>pattern</code></td></tr>
  <tr><td><code>tooLong</code></td><td>Longer than allowed, after a user edit</td><td><code>maxlength</code></td></tr>
  <tr><td><code>tooShort</code></td><td>Shorter than allowed, after a user edit</td><td><code>minlength</code></td></tr>
  <tr><td><code>rangeUnderflow</code></td><td>Below the minimum</td><td><code>min</code></td></tr>
  <tr><td><code>rangeOverflow</code></td><td>Above the maximum</td><td><code>max</code></td></tr>
  <tr><td><code>stepMismatch</code></td><td>Not a whole number of steps from the base</td><td><code>step</code>, with <code>min</code> or the value attribute</td></tr>
  <tr><td><code>badInput</code></td><td>The user typed something the type cannot hold</td><td>number and date types</td></tr>
  <tr><td><code>customError</code></td><td>A script set a non-empty custom message</td><td><code>setCustomValidity()</code></td></tr>
  <tr><td><code>valid</code></td><td>None of the ten above is true</td><td>derived</td></tr>
</table>
<p>
  The object is live, so there is nothing to "re-run". Each control
  also has a read-only <code>validationMessage</code>: the browser's
  text, usually in the browser's language rather than the page's, empty
  when valid or barred, and replaced by the custom message when one is
  set. A <code>&lt;form&gt;</code> or <code>&lt;fieldset&gt;</code>
  matches <code>:invalid</code> while any candidate inside it fails.
</p>

<h3>checkValidity(), reportValidity() and the invalid event</h3>
<p>
  Both methods exist on every control and on the form itself, and both
  return true when everything checked is valid. They differ in what the
  user sees:
</p>
<ul>
  <li><b><code>checkValidity()</code></b> is silent: it fires
  <code>invalid</code> at each failing candidate and returns false.
  Nothing appears and focus stays put.</li>
  <li><b><code>reportValidity()</code></b> does the same, and then
  <b>reports</b>: it focuses the first failing control whose
  <code>invalid</code> event was not cancelled and shows the browser's
  message there.</li>
  <li><b>A submit press</b> without <code>novalidate</code> runs the
  same steps as <code>form.reportValidity()</code>. If anything failed,
  the submission stops before the <code>submit</code> event, so submit
  listeners never hear about an invalid form.</li>
</ul>
<p>
  On a form, both fire <code>invalid</code> at every failing control in
  document order, not only the first.
</p>

<h4>The invalid event does not bubble</h4>
<p>
  <code>invalid</code> is cancelable but does not bubble, so an
  ordinary listener on the form never runs. Listen on each field, or
  once on the form in the <b>capture phase</b>, which sees the event on
  its way down (<a href="/notes/dom-events">DOM events</a> explains the
  phases).
</p>

<div class="predict" data-answer="a" data-run="html">
  <p class="predict__ask">Predict what the console shows</p>
  <pre><code>&lt;form&gt;
  &lt;input name="email" type="email" required&gt;
  &lt;button&gt;Join&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  const form = document.querySelector("form");
  form.addEventListener("invalid", (e) =&gt; console.log("bubble " + e.target.name));
  form.addEventListener("invalid", (e) =&gt; console.log("capture " + e.target.name), true);
  form.elements.email.addEventListener("invalid", () =&gt; console.log("target"));
  console.log(form.checkValidity());
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>capture email</code>, <code>target</code>, <code>false</code></li>
    <li data-choice="b"><code>target</code>, <code>bubble email</code>, <code>capture email</code>, <code>false</code></li>
    <li data-choice="c"><code>capture email</code>, <code>target</code>, <code>bubble email</code>, <code>false</code></li>
    <li data-choice="d"><code>false</code> alone: <code>checkValidity()</code> fires no events</li>
  </ul>
  <div class="predict__why">
    <p>
      The capture listener on the form runs first, as the event travels
      down; then the field's own listener runs. The event does not
      bubble, so the ordinary listener on the form never runs. The
      events fire before <code>checkValidity()</code> returns, so
      <code>false</code> comes last.
    </p>
  </div>
</div>

<p>
  <code>preventDefault()</code> in an <code>invalid</code> listener
  cancels the <b>report</b> for that field: no bubble, no focus. The
  field stays invalid, and with every event cancelled a submit press is
  still blocked, silently. To replace the bubbles,
  <code>novalidate</code> is cleaner.
</p>

<h3>setCustomValidity(): rules the attributes cannot express</h3>
<p>
  Some rules have no attribute: "the two passwords match", "the end
  date is after the start date", "this username is taken". For those,
  every control has <code>setCustomValidity(message)</code>. A
  non-empty string sets <code>customError</code> and becomes the
  <code>validationMessage</code>; the empty string clears it, and
  nothing else does.
</p>
<p>
  That is the classic bug. The custom error is not tied to the value:
  typing, fixing the value or submitting leave it in place. So a custom
  rule is always "clear, then check, then maybe set", run whenever the
  inputs change:
</p>
<pre><code>const password = form.elements.password;
const confirm = form.elements.confirm;

function checkMatch() {
  confirm.setCustomValidity("");                <span class="c">// 1. clear the old verdict</span>
  if (confirm.value &amp;&amp; confirm.value !== password.value) {
    confirm.setCustomValidity("The two passwords do not match.");  <span class="c">// 2. set a new one</span>
  }
}
password.addEventListener("input", checkMatch);  <span class="c">// either field can fix it</span>
confirm.addEventListener("input", checkMatch);</code></pre>
<p>
  It runs on input to <em>both</em> fields, because the first password
  can fix or break the match, and it leaves an empty confirm box to
  <code>required</code>, which gives the better message.
</p>

<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict the three lines</p>
  <pre><code>&lt;input id="code" required&gt;
&lt;script&gt;
  const code = document.getElementById("code");
  code.setCustomValidity("That code has expired.");
  code.value = "NEW-2026";
  console.log(code.validity.valid, code.validationMessage);
  code.setCustomValidity("");
  console.log(code.validity.valid, JSON.stringify(code.validationMessage));
  code.value = "";
  console.log(code.validity.valid, code.validity.valueMissing);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true ""</code>, <code>true ""</code>, <code>false true</code></li>
    <li data-choice="b"><code>false That code has expired.</code>, <code>false ""</code>, <code>false true</code></li>
    <li data-choice="c"><code>true ""</code>, <code>true ""</code>, <code>true false</code></li>
    <li data-choice="d"><code>false That code has expired.</code>, <code>true ""</code>, <code>false true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A new value does not clear a custom error, so the field is still
      invalid with the custom message. The empty string clears it, and
      the field is valid with no message. Emptying the field then fails
      <code>required</code>, an ordinary constraint that the custom
      error never replaced: both kinds are checked side by side.
    </p>
  </div>
</div>

<p>
  The same method carries errors only the server knows, such as
  "username taken", cleared on the next <code>input</code>. Avoid it
  for rewording built-in messages from an <code>invalid</code>
  listener: the new wording becomes a custom error that sticks after the
  field is filled in. To control wording, draw your own messages, as
  the worked example does.
</p>

<h3>novalidate and formnovalidate</h3>
<p>
  <code>novalidate</code> switches off only the checks a submission
  runs: <code>submit</code> fires even when fields are invalid, with no
  bubble. <code>validity</code>, <code>checkValidity()</code> and
  <code>:invalid</code> keep working. So <code>novalidate</code> plus
  the API is the recipe for custom messages: the attributes state the
  rules, the browser evaluates them, your <code>submit</code> listener
  draws the result.
</p>
<pre><code>const form = document.querySelector("form");
form.noValidate = true;            <span class="c">// set from script, not in the markup</span>

form.addEventListener("submit", (event) =&gt; {
  if (!form.checkValidity()) {     <span class="c">// still works under novalidate</span>
    event.preventDefault();
    showErrors(form);
  }
});</code></pre>
<p>
  Setting the <code>noValidate</code> property from script, not the
  attribute in HTML, is progressive enhancement: if the script never
  loads, the browser's checks still guard the form.
  <code>formnovalidate</code> does the same for one button, the usual
  "Save draft" (see Forms in depth); <code>requestSubmit()</code>
  respects both.
</p>

<h3>:invalid versus :user-invalid</h3>
<p>
  <code>:invalid</code> matches any candidate whose
  <code>validity.valid</code> is false. The catch is timing: an empty
  required field is invalid on page load, so
  <code>input:invalid { border-color: red; }</code> paints a fresh
  signup form red before a letter is typed, and an email field flashes
  red until the <code>@</code> and a domain arrive.
</p>
<p>
  That is unkind. An error says "you did something wrong", and a person
  who has done nothing reads the red as blame. The first impression
  becomes a list of failures, anxious users give up, and everyone learns
  to ignore red, so the real error later gets less attention. An error
  helps when it answers something the user did.
</p>
<p>
  <code>:user-invalid</code> (and <code>:user-valid</code>) encode that
  rule: they match only after the user has interacted. In Chrome a
  required field did not match while first being typed in, nor after
  being tabbed through untouched; it matched once the value changed and
  the user left, and every invalid field matched after a submit
  attempt. Current major browsers support it.
</p>
<pre><code>input:user-invalid {
  border-color: #b3261e;
}
input:user-invalid + .hint {
  color: #b3261e;
}</code></pre>
<p>
  The CSS details belong to
  <a href="/css/css-forms-styling">Forms styling</a> and
  <a href="/css/css-selectors-depth">Pseudo-classes &amp; selectors in depth</a>. One point
  belongs here: when a script draws its own messages, style the state
  the script sets, such as <code>[aria-invalid="true"]</code>, so the
  border and the text always appear together.
</p>

<h3>Error messages everyone can perceive</h3>
<p>
  The browser's bubble is a fair default with fixed limits: one at a
  time, it fades, its wording and language are the browser's, and it
  cannot be styled. A form that matters writes its messages into the
  page, in four pieces.
</p>
<p>
  <b>1. The message sits next to the field and is linked to it.</b>
  Give it an id and list that id in the field's
  <code>aria-describedby</code>, after any hint, so a screen reader
  reads label, hint and error on focus. Write an instruction ("Enter an
  email address like ana@example.com"), not a verdict ("Invalid
  input"), and never rely on colour alone; WCAG asks for both.
</p>
<pre><code>&lt;label for="email"&gt;Email&lt;/label&gt;
&lt;span id="email-hint"&gt;We send the receipt here&lt;/span&gt;
&lt;input id="email" name="email" type="email" required
       aria-describedby="email-hint email-error" aria-invalid="true"&gt;
&lt;span id="email-error"&gt;Enter an email address like ana@example.com&lt;/span&gt;</code></pre>
<p>
  <b>2. <code>aria-invalid="true"</code> marks the field, only while an
  error is shown.</b> Screen readers announce the state, for example as
  "invalid entry". Never put it in the initial markup: that is the
  <code>:invalid</code> problem, spoken. <code>aria-errormessage</code>
  exists for this, but screen reader support has lagged, so
  <code>aria-describedby</code> is the safer link.
</p>
<p>
  <b>3. On submit, focus moves to the errors.</b> A keyboard or screen
  reader user who presses "Create account" and hears nothing is lost.
  Focusing the first invalid field, as the browser does, announces its
  label, error and state in one go.
</p>
<p>
  <b>4. A long form gets an error summary</b>: a box at the top with a
  heading such as "There is a problem" and one link per error. Give it
  <code>tabindex="-1"</code> and focus it on a failed submit; each link
  moves focus to its field. Pick one focus target, summary or first
  field: the summary suits long forms and pages the server sent back,
  the first field suits a form of three inputs.
</p>
<p>
  Timing ties it together: check a field when the user leaves it after
  a change (<code>change</code>), re-check a field already in error on
  every <code>input</code> so it clears the moment it is fixed, and
  check everything on submit. Late to accuse, quick to forgive. Do not
  make each inline message a live region; an error announced for the
  field just left interrupts the next one.
</p>

<h3>Worked example: a signup form</h3>
<p>
  Every rule stays in the attributes; the script switches off the
  bubbles and uses the API for its own messages, summary and focus.
  Submit it empty, then fix the fields and watch each message clear as
  you type.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;form id="signup" action="/signup" method="post"&gt;
  &lt;div id="summary" tabindex="-1" hidden&gt;
    &lt;h2&gt;There is a problem&lt;/h2&gt;
    &lt;ul&gt;&lt;/ul&gt;
  &lt;/div&gt;

  &lt;label for="username"&gt;Username&lt;/label&gt;
  &lt;span class="hint" id="username-hint"&gt;3 to 20 lower-case letters, digits or hyphens&lt;/span&gt;
  &lt;input id="username" name="username" required minlength="3" maxlength="20"
         pattern="[a-z0-9\\-]+" autocomplete="username"
         aria-describedby="username-hint username-error"&gt;
  &lt;span class="error" id="username-error"&gt;&lt;/span&gt;

  &lt;label for="email"&gt;Email&lt;/label&gt;
  &lt;input id="email" name="email" type="email" required autocomplete="email"
         aria-describedby="email-error"&gt;
  &lt;span class="error" id="email-error"&gt;&lt;/span&gt;

  &lt;label for="password"&gt;Password&lt;/label&gt;
  &lt;span class="hint" id="password-hint"&gt;At least 10 characters&lt;/span&gt;
  &lt;input id="password" name="password" type="password" required minlength="10"
         autocomplete="new-password" aria-describedby="password-hint password-error"&gt;
  &lt;span class="error" id="password-error"&gt;&lt;/span&gt;

  &lt;label for="confirm"&gt;Repeat password&lt;/label&gt;
  &lt;input id="confirm" name="confirm" type="password" required
         autocomplete="new-password" aria-describedby="confirm-error"&gt;
  &lt;span class="error" id="confirm-error"&gt;&lt;/span&gt;

  &lt;label for="age"&gt;Age&lt;/label&gt;
  &lt;input id="age" name="age" type="number" required min="13" max="120"
         aria-describedby="age-error"&gt;
  &lt;span class="error" id="age-error"&gt;&lt;/span&gt;

  &lt;button&gt;Create account&lt;/button&gt;
&lt;/form&gt;

&lt;style&gt;
  label, input, .hint, .error { display: block; }
  label { margin-top: 10px; font-weight: 600; }
  .hint { font-size: 13px; color: #555; }
  .error { font-size: 13px; color: #b3261e; }
  input[aria-invalid="true"] { border: 2px solid #b3261e; }
  #summary { border: 3px solid #b3261e; padding: 4px 12px; margin-bottom: 8px; }
  #summary h2 { font-size: 16px; margin: 6px 0; }
  button { margin-top: 14px; }
&lt;/style&gt;

&lt;script&gt;
  const form = document.getElementById("signup");
  const summary = document.getElementById("summary");
  form.noValidate = true;  <span class="c">// the script draws the messages from here on</span>

  const MESSAGES = {
    username: { valueMissing: "Enter a username.", tooShort: "Use at least 3 characters.",
                patternMismatch: "Use only lower-case letters, digits and hyphens." },
    email: { valueMissing: "Enter your email address.",
             typeMismatch: "Enter an email address like ana@example.com." },
    password: { valueMissing: "Choose a password.", tooShort: "Use at least 10 characters." },
    confirm: { valueMissing: "Repeat your password.", customError: "The two passwords do not match." },
    age: { valueMissing: "Enter your age.", badInput: "Enter your age as a number.",
           rangeUnderflow: "You must be 13 or older.", rangeOverflow: "Enter an age of 120 or less.",
           stepMismatch: "Enter a whole number of years." },
  };
  const ORDER = ["valueMissing", "badInput", "typeMismatch", "patternMismatch", "tooShort",
                 "tooLong", "rangeUnderflow", "rangeOverflow", "stepMismatch", "customError"];
  const label = (field) =&gt; form.querySelector("label[for='" + field.id + "']").textContent;

  function messageFor(field) {
    const flag = ORDER.find((name) =&gt; field.validity[name]);
    if (!flag) return "";
    return (MESSAGES[field.name] || {})[flag] || field.validationMessage;
  }

  function checkMatch() {
    const { password, confirm } = form.elements;
    confirm.setCustomValidity("");
    if (confirm.value &amp;&amp; confirm.value !== password.value) confirm.setCustomValidity("mismatch");
  }

  function show(field) {
    const message = messageFor(field);
    document.getElementById(field.id + "-error").textContent = message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return message;
  }

  <span class="c">// late to accuse: check a field when the user leaves it after a change</span>
  form.addEventListener("change", (event) =&gt; {
    checkMatch();
    show(event.target);
  });

  <span class="c">// quick to forgive: once a field shows an error, re-check it on every key</span>
  form.addEventListener("input", (event) =&gt; {
    checkMatch();
    for (const field of [event.target, form.elements.confirm]) {
      if (field.hasAttribute("aria-invalid")) show(field);
    }
  });

  form.addEventListener("submit", (event) =&gt; {
    checkMatch();
    const fields = [...form.elements].filter((el) =&gt; el.willValidate &amp;&amp; el.matches("input"));
    const failing = fields.filter((field) =&gt; show(field));
    const list = summary.querySelector("ul");
    list.replaceChildren();
    if (failing.length === 0) {
      summary.hidden = true;
      console.log("All valid: the browser would now send the form.");
      return;
    }
    event.preventDefault();
    for (const field of failing) {
      const link = document.createElement("a");
      link.href = "#" + field.id;
      link.textContent = label(field) + ": " + messageFor(field);
      const item = document.createElement("li");
      item.append(link);
      list.append(item);
    }
    summary.hidden = false;
    summary.focus();
    console.log("Blocked: " + failing.map((f) =&gt; f.name + " (" + ORDER.find((n) =&gt; f.validity[n]) + ")").join(", "));
  });

  summary.addEventListener("click", (event) =&gt; {
    const link = event.target.closest("a");
    if (!link) return;
    event.preventDefault();
    document.getElementById(link.getAttribute("href").slice(1)).focus();
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Submitting the empty form logs
  <code>Blocked: username (valueMissing), email (valueMissing), password (valueMissing), confirm (valueMissing), age (valueMissing)</code>
  and focuses the summary. The preview adds its own line on every
  <code>submit</code> event, even cancelled ones.
</p>
<ul>
  <li><b>Rules in the markup.</b> Without the script, the same
  attributes still block a bad submit with the browser's bubbles.</li>
  <li><b>One custom rule.</b> <code>checkMatch</code> clears, checks and
  maybe sets; the table maps <code>customError</code> to the wording, so
  the custom string can be a short code.</li>
  <li><b>One message per field.</b> <code>ORDER</code> picks which flag
  to talk about: an empty field says "Enter a username", not "too
  short", and an age of <code>12.5</code> reports the range before the
  step although both flags are set. A missing entry falls back to
  <code>validationMessage</code>.</li>
  <li><b>State in one place.</b> <code>show</code> sets the text and
  <code>aria-invalid</code> together, and the CSS keys off
  <code>aria-invalid</code>, so they never disagree.</li>
  <li><b>Candidates only.</b> <code>willValidate</code> skips disabled
  and readonly fields as the browser does. The submit button is a
  candidate with no constraints, so the handler also keeps to
  inputs.</li>
</ul>

<h3>The server checks everything again</h3>
<p>
  All of this runs in the user's browser, which the user controls.
  Anyone can delete <code>required</code> in the developer tools, call
  <code>form.submit()</code>, or send the request with a command-line
  tool. Client-side validation is a service to honest users, not
  protection.
</p>
<p>
  So the server checks every field again, plus what only it can know:
  is the username free, may this account choose that plan. To stop the
  two copies of the rules drifting, teams generate both from one schema
  or share a module, and test that the server rejects what the form
  rejects.
</p>
<p>
  Errors come back per field and go through the same display. Without
  script, the server renders the form again with values, messages,
  <code>aria-invalid</code> and the summary in the HTML. With script, a
  response keyed by field name is applied with
  <code>setCustomValidity</code>:
</p>
<pre><code><span class="c">// the server answered 422 with { "errors": { "username": "That username is taken." } }</span>
for (const [name, message] of Object.entries(body.errors)) {
  const field = form.elements[name];
  field.setCustomValidity(message);
  show(field);
  field.addEventListener("input", () =&gt; field.setCustomValidity(""), { once: true });
}</code></pre>
<p>
  The <code>once</code> listener clears the verdict on the first edit;
  the next submit asks the server again.
</p>

<h3>Mistakes collected</h3>
<ul>
  <li><b>A required field that is also readonly or disabled</b>: it is
  barred, so the form submits without it.</li>
  <li><b>A pattern written for the old rules</b>: <code>[\\w-]+</code>
  does not compile under the <code>v</code> flag, so it is ignored and
  the field accepts anything. Escape the hyphen and test it.</li>
  <li><b>A value attribute on a number field</b>: it becomes the step
  base when there is no <code>min</code>, so
  <code>value="1.5"</code> rejects whole numbers.</li>
  <li><b>Expecting <code>minlength</code> to catch a value set by
  script</b>: length checks only follow user edits.</li>
  <li><b>Reading <code>value</code> to detect an empty number
  field</b>: a typed non-number also reads <code>""</code>; check
  <code>badInput</code>.</li>
  <li><b>Never calling <code>setCustomValidity("")</code></b>: the
  field stays invalid forever.</li>
  <li><b>Listening for <code>invalid</code> on the form without
  capture</b>: the event does not bubble, so the listener never
  runs.</li>
  <li><b>Styling <code>:invalid</code></b>: a fresh form is red before
  anyone types. Use <code>:user-invalid</code> or your own state.</li>
  <li><b>Trusting the browser's checks on the server</b>: every rule is
  checked again where the data is stored.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. A required field is empty, yet the form submits. What could cause that?</h4>
<p>
  <b>Model answer.</b> "Either the checks never ran or the field is not
  checked. <code>novalidate</code>, <code>formnovalidate</code> on the
  pressed button, <code>form.submit()</code> or a script sending with
  <code>fetch</code> skip the checks. A barred field (disabled, in a
  disabled fieldset, readonly, hidden, in a datalist) is never checked,
  and a field whose <code>form</code> attribute names another form is
  not in this one."
</p>
<p>
  <b>Follow-up: how would you find which one it is?</b> "In the console
  I read the field's <code>willValidate</code>, <code>validity</code>
  and <code>form</code>, and the form's <code>noValidate</code> and
  <code>checkValidity()</code>. If the field is a candidate and the
  form reports false, something bypasses the checks, so I look at the
  button's attributes and search for <code>submit()</code> and for a
  submit listener that sends the data itself."
</p>

<h4>2. How do you show "passwords do not match" with native validation?</h4>
<p>
  <b>Model answer.</b> "<code>setCustomValidity</code> on the confirm
  field. On input to either field I clear it with the empty string,
  compare, and set a message only if both have values and differ. It
  then fails <code>checkValidity()</code>, matches
  <code>:invalid</code> and blocks a submit like a built-in constraint;
  the empty case is left to <code>required</code>."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Forgetting the clearing step. A custom error does not depend on the
  value, so once set it stays until <code>setCustomValidity("")</code>
  runs: the user fixes the typo and the form still refuses. Say "clear,
  then check, then set", and why.
</div>
<p>
  <b>Follow-up: why listen on both fields?</b> "The rule depends on
  both values. Listening only on the confirm field, fixing the first
  password to match leaves a stale error, and changing it after a match
  leaves a stale success. Listening on both keeps the verdict in step
  with the data."
</p>

<h4>3. What is the difference between :invalid and :user-invalid, and why does it matter?</h4>
<p>
  <b>Model answer.</b> "<code>:invalid</code> matches whenever the
  constraints fail, including on load, so an empty required field is
  red before anyone types. <code>:user-invalid</code> waits until the
  user has changed and left the field or tried to submit. Errors should
  answer something the user did; early red reads as blame and teaches
  people to ignore it."
</p>
<p>
  <b>Follow-up: how was this done before :user-invalid?</b> "With
  script: add a 'touched' class on a field's first <code>change</code>
  or <code>blur</code>, and to every field on a submit attempt, then
  style <code>.touched:invalid</code>. When a script draws its own
  messages, I style the <code>aria-invalid</code> state it sets, so the
  visual and announced errors stay in step."
</p>

<h4>4. Is client-side validation enough?</h4>
<p>
  <b>Model answer.</b> "No. It gives honest users fast feedback, but
  the user controls the browser: anyone can remove an attribute, call
  <code>submit()</code> or skip the browser. The server checks every
  field again, plus rules only it can check, such as uniqueness and
  permissions."
</p>
<p>
  <b>Follow-up: how do you show the server's errors?</b> "The server
  returns errors keyed by field name. Without script it renders the
  form again with values, messages and a summary. With script I apply
  each with <code>setCustomValidity</code>, show it through the same
  function as local errors, and clear it on the next edit, since only
  the server can judge the new value."
</p>

<p><b>How to recognise a constraint validation question in the wild:</b></p>
<ul>
  <li>"The form submits with an empty field" or "the form will not submit and nothing happens".</li>
  <li>A field that stays invalid after the user corrects it: a custom error never cleared.</li>
  <li>A pattern that "stopped working" and accepts anything: it no longer compiles.</li>
  <li>A number field that rejects round numbers: a step base from <code>min</code> or the value attribute.</li>
  <li>Design feedback that a form "feels hostile" or is red on load: <code>:invalid</code> styling.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Every candidate
  field has a live <code>ValidityState</code>, one flag per broken
  constraint. <code>checkValidity()</code> asks silently,
  <code>reportValidity()</code> asks and tells the user, and a submit
  press does the same and stops. Custom rules go through
  <code>setCustomValidity</code>, cleared with an empty string. I show
  errors only after the user has acted, link them with
  <code>aria-describedby</code>, and the server checks everything
  again."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>List the controls that are barred from constraint validation, and say what <code>willValidate</code> and <code>checkValidity()</code> report for them.</li>
    <li>Explain why every constraint except <code>required</code> skips an empty value, and what that lets you build.</li>
    <li>Write how the browser compiles a <code>pattern</code>, say why the group is there, and name a pattern the <code>v</code> flag rejects.</li>
    <li>Work out the step base for a number field with and without <code>min</code>, and find whether a value is a step mismatch.</li>
    <li>Say when <code>tooShort</code> and <code>tooLong</code> are raised, and what <code>badInput</code> catches that <code>value</code> hides.</li>
    <li>Contrast <code>checkValidity()</code>, <code>reportValidity()</code> and a submit press, and listen for <code>invalid</code> on a whole form.</li>
    <li>Write a cross-field rule with <code>setCustomValidity</code> that cannot get stuck.</li>
    <li>Build a custom error display with <code>novalidate</code>, <code>aria-describedby</code>, <code>aria-invalid</code>, focus and a summary, and explain why the server still checks.</li>
  </ul>
</div>`,
};
