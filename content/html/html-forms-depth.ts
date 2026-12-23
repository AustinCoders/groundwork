import type { Chapter } from "../types";

export const htmlFormsDepth: Chapter = {
  id: "html-forms-depth",
  num: "I2",
  title: "Forms in depth",
  short: "Forms in depth",
  levels: ["intermediate"],
  prerequisites: ["html-forms-basics", "dom-events", "basic-async"],
  practice: [
    "ex-htmlfd-multipart",
    "ex-htmlfd-entry-list",
    "ex-htmlfd-resolve-submission",
    "ex-htmlfd-range-value",
    "ex-htmlfd-autocomplete",
  ],
  ready: true,
  subtitle:
    "The button you press picks where the form goes, the enctype picks what the body looks like, and FormData lets a script build both.",
  body: `<h3>What this chapter adds to Forms basics</h3>
<p>
  <a href="/html/html-forms-basics">Forms basics</a> described a
  submission in three steps: build the list of name and value pairs,
  encode it, send it with GET or POST. Each step has more choices than
  that version showed:
</p>
<ul>
  <li><b>Encoding</b> has three forms: escaped pairs, labelled parts
  that can carry a whole file, or loose lines of text.</li>
  <li><b>The pressed button</b> can change the action, the method, the
  encoding and the checks, and a field can belong to a form it is not
  inside.</li>
  <li><b>A script</b> can start a submission, listen to it, add fields,
  or build the same body with <code>FormData</code> and send it with
  <code>fetch</code>.</li>
  <li><b>Each field type</b> has a fixed value format, phone keyboards
  can be tuned per field, and autofill can be told which saved address
  goes where.</li>
</ul>
<p>
  The built-in checks (<code>required</code>, <code>pattern</code>,
  <code>min</code> and so on) appear here only where they meet
  submission; reading and customising them from script is
  <a href="/html/html-constraint-validation">The Constraint Validation API</a>.
</p>

<h3>Three encodings, three request bodies</h3>
<p>
  A POST form's <code>enctype</code> names the body format, one of
  three values. Anything else, <code>application/json</code> included,
  falls back to the first, as <code>form.enctype</code> shows. A GET
  form ignores <code>enctype</code>: its pairs always go in the URL,
  urlencoded.
</p>

<h4>application/x-www-form-urlencoded, the default</h4>
<p>
  This is the encoding Forms basics taught: <code>name=value</code>
  pairs joined with <code>&amp;</code>, a space as <code>+</code>, every
  other unsafe byte as <code>%</code> and two hex digits. Its cost
  follows from the rule: a safe ASCII byte costs one character, any
  other byte costs three. A Hindi letter, three bytes in UTF-8, becomes
  nine characters, and a binary file, where most bytes are unsafe,
  would nearly triple. Fine for short text, hopeless for photos.
</p>
<p>
  The bytes come from the page's character encoding. A page that
  declares <code>&lt;meta charset="utf-8"&gt;</code> (see
  <a href="/html/html-meta-head">Meta tags &amp; the document head</a>)
  sends UTF-8. A page without it may fall back to an old single-byte
  encoding, and characters it cannot hold are sent as character
  references: typed Hebrew arrived in a test as
  <code>%26%231513%3B...</code>, that is <code>&amp;#1513;</code>,
  which the server cannot tell from someone typing those characters.
</p>

<h4>multipart/form-data: parts with a boundary</h4>
<p>
  Multipart turns the idea around. Instead of escaping the values so
  they cannot be mistaken for separators, it leaves them raw and picks
  a separator that does not appear in them: the <b>boundary</b>, a
  long random string announced in the <code>Content-Type</code> header.
  This is what a browser sent for a title, a two-line note and a photo
  (boundary shortened):
</p>
<pre><code>POST /upload HTTP/1.1
Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryYG5T

------WebKitFormBoundaryYG5T
Content-Disposition: form-data; name="title"

Hi "there"
------WebKitFormBoundaryYG5T
Content-Disposition: form-data; name="note"

line one
line two
------WebKitFormBoundaryYG5T
Content-Disposition: form-data; name="photo"; filename="cat.jpg"
Content-Type: image/jpeg

<span class="c">(the file's bytes, unchanged)</span>
------WebKitFormBoundaryYG5T--</code></pre>
<p>
  The rules, line by line:
</p>
<ul>
  <li>Each part starts with two hyphens and the boundary. This
  boundary itself begins with four hyphens, hence six in the body.</li>
  <li>The part's headers come next. <code>Content-Disposition:
  form-data; name="..."</code> carries the field name; a file part adds
  <code>filename="..."</code> and a <code>Content-Type</code> line.</li>
  <li>An empty line ends the headers, then the value follows exactly as
  it is: the quotes in <code>Hi "there"</code> are not escaped, and the
  JPEG bytes are not encoded at all.</li>
  <li>The last boundary line ends with two more hyphens. Every line
  break in this format, including the ones inside text values, is a
  carriage return and line feed pair (CRLF).</li>
</ul>
<p>
  Only the quoted names in part headers are escaped, since a quote
  there would end the header value: <code>"</code> becomes
  <code>%22</code>, line breaks <code>%0D</code> and <code>%0A</code>,
  so <code>cat "1".jpg</code> was sent as
  <code>filename="cat %221%22.jpg"</code>. Each browser has its own
  boundary style; always read it from the header.
</p>
<p>
  The trade-off is overhead. Each part costs roughly 50 to 100 bytes of
  boundary and headers, so twenty short text fields are larger as
  multipart than as urlencoded, while a file is far smaller, sent byte
  for byte. Multipart when there is a file, urlencoded otherwise.
</p>

<figure>
  <svg viewBox="0 0 700 330" class="dg" role="img" aria-label="Anatomy of a multipart/form-data body. The Content-Type header announces the boundary. The body is a series of parts, each opened by a boundary line, then headers naming the field, an empty line, and the raw value. A final boundary line ending in two hyphens closes the body.">
    <g class="rough">
      <rect class="boxy" x="20" y="14" width="660" height="40" rx="8" />
      <rect class="box" x="20" y="74" width="420" height="104" rx="8" />
      <rect class="boxg" x="20" y="192" width="420" height="104" rx="8" />
    </g>
    <text class="sm" x="34" y="39">Content-Type: multipart/form-data; boundary=----XyZ</text>
    <text class="sm" x="34" y="96">------XyZ</text>
    <text class="sm" x="34" y="118">Content-Disposition: form-data; name="title"</text>
    <text class="sm" x="34" y="140">(empty line)</text>
    <text class="sm" x="34" y="162">Hi "there"</text>
    <text class="sm" x="34" y="214">------XyZ</text>
    <text class="sm" x="34" y="236">...; name="photo"; filename="cat.jpg"</text>
    <text class="sm" x="34" y="258">Content-Type: image/jpeg</text>
    <text class="sm" x="34" y="280">(empty line, then the raw file bytes)</text>
    <text class="sm" x="34" y="318">------XyZ--   (two extra hyphens: the end)</text>
    <line class="ln" x1="470" y1="96" x2="446" y2="96" marker-end="url(#arrow)" />
    <text class="lbl" x="476" y="100">opens a part</text>
    <line class="ln" x1="470" y1="129" x2="446" y2="129" marker-end="url(#arrow)" />
    <text class="lbl" x="476" y="133">headers: which field</text>
    <line class="ln" x1="470" y1="162" x2="446" y2="162" marker-end="url(#arrow)" />
    <text class="lbl" x="476" y="166">value, not escaped</text>
    <line class="ln" x1="470" y1="247" x2="446" y2="247" marker-end="url(#arrow)" />
    <text class="lbl" x="476" y="251">file name and type</text>
    <text class="sm rd" x="476" y="275">both come from the</text>
    <text class="sm rd" x="476" y="292">user's machine</text>
    <line class="ln dash" x1="560" y1="54" x2="560" y2="80" marker-end="url(#arrow)" />
    <text class="sm" x="566" y="72">same string</text>
  </svg>
  <figcaption>Multipart leaves the values alone and separates them with a random boundary the header announces. Only the names in the part headers are escaped.</figcaption>
</figure>

<p>
  You can see a real multipart body without a server. A
  <code>Response</code> built from a <code>FormData</code> serialises it
  exactly as <code>fetch</code> would, and lets you read the text back:
</p>
<div class="try">
  <pre><code>const data = new FormData();
data.append("title", "Hi \\"there\\"");
data.append("note", "line one\\nline two");
data.append("photo", new File(["fake jpeg bytes"], "cat.jpg", { type: "image/jpeg" }));

const response = new Response(data);
console.log(response.headers.get("content-type"));
console.log(await response.text());

const urlencoded = new Response(new URLSearchParams({ title: "Hi there" }));
console.log(urlencoded.headers.get("content-type"));</code></pre>
</div>
<p class="sub">
  The boundary changes on every run and differs between browsers. The
  <code>\\n</code> in the note comes out as a CRLF pair. Try a field
  name with a quote in it and look for <code>%22</code>.
</p>

<h4>text/plain: do not use it</h4>
<p>
  The third encoding writes one <code>name=value</code> line per pair
  and escapes nothing. A field holding <code>a&amp;b=c d</code> and a
  note typed as <code>x</code>, new line, <code>y</code> were sent as:
</p>
<pre><code>Content-Type: text/plain

title=a&amp;b=c d
note=x
y
photo=cat.jpg</code></pre>
<p>
  A program cannot tell whether <code>y</code> is the note's second
  line or another field, nor where a value containing <code>=</code>
  splits. The HTML standard itself says this format is not reliably
  readable by a computer. For anything a server parses, use the other
  two.
</p>

<h3>File uploads: what the browser sends and what it does not</h3>
<p>
  File contents travel only with <code>method="post"</code> and
  <code>enctype="multipart/form-data"</code>; otherwise just the name
  is sent, as Forms basics warned. Three attributes shape what the user
  can pick.
</p>
<ul>
  <li><b><code>accept</code></b> is a comma-separated list of MIME
  types (<code>image/png</code>), wildcards (<code>image/*</code>,
  <code>audio/*</code>, <code>video/*</code>) and file extensions
  (<code>.pdf</code>). It filters the picker and checks nothing: the
  user can switch the picker to "All files" or skip the browser
  entirely.</li>
  <li><b><code>multiple</code></b> lets the user pick several files.
  Each becomes its own part with the same <code>name</code>. Some
  server frameworks only collect repeated names into a list when the
  name ends in <code>[]</code> (<code>name="photos[]"</code>); check
  yours.</li>
  <li><b><code>capture</code></b>, with <code>user</code> (front
  camera) or <code>environment</code> (back camera), asks phones that
  support it to open the camera straight away instead of offering a
  choice of source. Desktop browsers ignore it.</li>
</ul>
<p>
  The server receives, per file, a file name (the last part of the
  path only; no folder is sent), a content type (the browser's guess,
  usually from the extension, and <code>application/octet-stream</code>
  when unknown) and the bytes. When the user chose nothing the part is
  still there, with <code>filename=""</code> and no bytes, so code that
  only checks "is the photo field present" thinks a file arrived.
</p>
<p>
  The name and type come from the user's machine, so the server treats
  them as claims: it enforces its own size limit, inspects the bytes to
  decide the type, and stores the file under a name it generates. More
  in <a href="/html/html-security">Security</a>.
</p>
<p>
  In script, <code>input.files</code> is a <code>FileList</code> of
  <code>File</code> objects with <code>name</code>, <code>size</code>
  in bytes, <code>type</code> and <code>lastModified</code>; checking
  the size there warns the user early but replaces no server check.
  <code>input.value</code> reads <code>C:\\fakepath\\cat.jpg</code>, a
  fixed fake folder that hides the real path. A script may set
  <code>value</code> to the empty string to clear the field; anything
  else throws an <code>InvalidStateError</code>, so a page cannot pick
  a file from your disk.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;form action="/upload" method="post" enctype="multipart/form-data"&gt;
  &lt;label for="photos"&gt;Photos of your dish&lt;/label&gt;
  &lt;input id="photos" name="photos" type="file" accept="image/*,.pdf" multiple&gt;
  &lt;button type="submit"&gt;Upload&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  const form = document.querySelector("form");
  const input = form.elements.photos;
  input.addEventListener("change", () =&gt; {
    for (const file of input.files) {
      console.log(file.name + ": " + file.size + " bytes, type " + (file.type || "(none)"));
    }
    console.log("input.value is " + input.value);
  });
  form.addEventListener("submit", () =&gt; {
    for (const [name, value] of new FormData(form)) {
      console.log("part " + name + ": file " + JSON.stringify(value.name) + ", " + value.size + " bytes");
    }
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Pick two files, then press Upload. Then press Upload with nothing
  chosen: one part is still logged, with an empty name and 0 bytes.
</p>

<h3>Controls outside the form: the form attribute</h3>
<p>
  Every input, select, textarea, button, output and fieldset has a
  <b>form owner</b>, the form it submits with. By default it is the
  nearest <code>&lt;form&gt;</code> around it. The <code>form</code>
  attribute replaces that rule: <code>form="checkout"</code> makes the
  owner the form whose <code>id</code> is <code>checkout</code>,
  wherever the control sits in the page.
</p>
<pre><code>&lt;form id="checkout" action="/order" method="post"&gt;
  &lt;input name="item" value="chai"&gt;
&lt;/form&gt;

&lt;aside&gt;
  &lt;input name="qty" value="2" form="checkout"&gt;
  &lt;button type="submit" form="checkout"&gt;Place order&lt;/button&gt;
&lt;/aside&gt;</code></pre>
<p>
  This solves layouts a wrapping form cannot. Forms cannot be nested
  (the parser ignores a <code>&lt;form&gt;</code> tag inside another)
  and cannot wrap one table row, so an editable table gives each row a
  small form and points the row's fields at it. A sticky footer button
  can submit a form in the main content.
</p>
<p>
  The attribute wins outright. If it names an id that does not exist,
  or something that is not a form, the control has <b>no owner at
  all</b>, even inside a form, and is never submitted; its
  <code>.form</code> reads <code>null</code>, the first thing to check
  when a field goes missing.
</p>
<p>
  <code>form.elements</code> lists the form's controls, outside ones
  included, in <b>document order</b>, the order the submission uses
  too. Two quirks: image buttons (<code>&lt;input type="image"&gt;</code>)
  are left out of it for historical reasons, and <code>output</code>
  elements are listed but never submitted. A <code>fieldset</code> has
  its own <code>elements</code> list.
</p>
<p>
  Ownership also changes what Enter presses. The <b>default button</b>
  is the first submit button the form owns, in document order. A button
  placed before the form with <code>form="checkout"</code> becomes it,
  so Enter in the item field sends that button's pair.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the first line the script logs</p>
  <pre><code>&lt;form id="order" action="/order" method="post"&gt;
  &lt;input name="item" value="chai"&gt;
  &lt;input name="note" value="hot" form="other"&gt;
&lt;/form&gt;
&lt;input name="qty" value="2" form="order"&gt;
&lt;form id="other"&gt;&lt;/form&gt;
&lt;button type="submit" form="order" name="pay" value="now" id="pay"&gt;Pay&lt;/button&gt;
&lt;script&gt;
  const form = document.getElementById("order");
  form.addEventListener("submit", (event) =&gt; {
    const pairs = [...new FormData(form, event.submitter)];
    console.log(pairs.map(([name, value]) =&gt; name + "=" + value).join("&amp;"));
  });
  form.requestSubmit(document.getElementById("pay"));
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>item=chai&amp;note=hot&amp;qty=2&amp;pay=now</code></li>
    <li data-choice="b"><code>item=chai&amp;qty=2&amp;pay=now</code></li>
    <li data-choice="c"><code>item=chai&amp;note=hot&amp;pay=now</code></li>
    <li data-choice="d"><code>item=chai&amp;qty=2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>note</code> sits inside <code>order</code> but its
      <code>form</code> attribute hands it to <code>other</code>, so it
      is not sent. <code>qty</code> and the button are outside the form
      but owned by it. The button's pair is there because it was passed
      as the submitter, both to <code>requestSubmit</code> and to
      <code>FormData</code>; without the second argument choice d is
      what you would see.
    </p>
  </div>
</div>

<h3>The submitter decides: formaction and friends</h3>
<p>
  The pressed button can also override, for its own press only, every
  setting of the form.
</p>
<table>
  <tr><th>On the button</th><th>Overrides on the form</th><th>Typical use</th></tr>
  <tr><td><code>formaction</code></td><td><code>action</code></td><td>"Save draft" posts to a different URL.</td></tr>
  <tr><td><code>formmethod</code></td><td><code>method</code></td><td>"Preview" uses GET while "Publish" uses POST.</td></tr>
  <tr><td><code>formenctype</code></td><td><code>enctype</code></td><td>Rare; one button that also sends an attached file.</td></tr>
  <tr><td><code>formnovalidate</code></td><td><code>novalidate</code></td><td>"Save draft" should save an unfinished form.</td></tr>
  <tr><td><code>formtarget</code></td><td><code>target</code></td><td>"Preview" opens in a new tab with <code>_blank</code>.</td></tr>
</table>
<p>
  They work on submit buttons and image buttons. Each setting is looked
  up the same way: the submitter's attribute if present, else the
  form's, else the default, and bad values fall back as usual. There is
  no PUT or DELETE in HTML forms: <code>formmethod="delete"</code> is
  invalid, and an invalid method means GET, <em>even when the form
  says POST</em>.
</p>
<p>
  An image button (<code>&lt;input type="image" name="pos"
  src="map.png" alt="Map"&gt;</code>) also sends where it was clicked,
  as <code>pos.x</code> and <code>pos.y</code> in pixels; without a
  name, as plain <code>x</code> and <code>y</code>.
</p>

<h4>Dry run: one editor form, four buttons</h4>
<p>
  A blog editor. The user has typed a body but left the required title
  empty, and presses each button in turn.
</p>
<pre><code>&lt;form action="/posts" method="post"&gt;
  &lt;input name="title" required&gt;
  &lt;textarea name="body"&gt;Hi&lt;/textarea&gt;
  &lt;button name="intent" value="publish"&gt;Publish&lt;/button&gt;
  &lt;button name="intent" value="draft" formaction="/drafts" formnovalidate&gt;Save draft&lt;/button&gt;
  &lt;button name="intent" value="preview" formaction="/preview" formmethod="get"
          formtarget="_blank" formnovalidate&gt;Preview&lt;/button&gt;
  &lt;button name="intent" value="delete" formaction="/posts/7/delete"
          formmethod="delete"&gt;Delete&lt;/button&gt;
&lt;/form&gt;</code></pre>
<table>
  <tr><th>Pressed</th><th>Action</th><th>Method</th><th>Checks run?</th><th>Result</th></tr>
  <tr><td>Publish</td><td>form's: <code>/posts</code></td><td>form's: POST</td><td>Yes; title is empty</td><td>Blocked. The title is focused and a message shows; no <code>submit</code> event, nothing sent.</td></tr>
  <tr><td>Save draft</td><td>button's: <code>/drafts</code></td><td>form's: POST</td><td>No (<code>formnovalidate</code>)</td><td>POST <code>/drafts</code>, body <code>title=&amp;body=Hi&amp;intent=draft</code>.</td></tr>
  <tr><td>Preview</td><td>button's: <code>/preview</code></td><td>button's: GET</td><td>No</td><td>A new tab loads <code>/preview?title=&amp;body=Hi&amp;intent=preview</code>.</td></tr>
  <tr><td>Delete</td><td>button's: <code>/posts/7/delete</code></td><td><code>delete</code> is invalid, so GET</td><td>Yes; title is empty</td><td>Blocked. Once a title is typed it sends GET <code>/posts/7/delete?title=...&amp;intent=delete</code>.</td></tr>
</table>
<p>
  Each button changes only what it mentions, and only the pressed
  button's pair is sent, so the server can branch on
  <code>intent</code>. The last row is a real bug: a delete by GET,
  which a prefetcher or crawler might request with nobody pressing
  anything. Destructive actions use POST.
</p>

<h3>Submitting from script: submit event, requestSubmit() and submit()</h3>
<p>
  When a user presses a submit button, or Enter, the browser runs:
</p>
<ol>
  <li><b>Checks</b>, unless <code>novalidate</code> or
  <code>formnovalidate</code> applies. Each failing field gets an
  <code>invalid</code> event, the first is focused with a message, and
  the submission stops.</li>
  <li><b>The <code>submit</code> event</b> fires on the form. It
  bubbles, it can be cancelled with <code>preventDefault()</code>, and
  <code>event.submitter</code> is the button that was pressed, or
  <code>null</code> when the form submitted itself.</li>
  <li><b>The entry list</b> is built and a <code>formdata</code> event
  fires with it as <code>event.formData</code>.</li>
  <li><b>Encode and send</b>, and load the response.</li>
</ol>

<figure>
  <svg viewBox="0 0 700 250" class="dg" role="img" aria-label="Two ways to start a submission. A button press or requestSubmit runs the checks, fires submit, builds the entry list with a formdata event, and sends. form.submit skips the checks and the submit event and joins at the entry list step.">
    <g class="rough">
      <rect class="boxy" x="10" y="30" width="140" height="50" rx="8" />
      <rect class="box" x="190" y="30" width="110" height="50" rx="8" />
      <rect class="box" x="340" y="30" width="110" height="50" rx="8" />
      <rect class="box" x="490" y="30" width="110" height="50" rx="8" />
      <rect class="boxg" x="620" y="30" width="70" height="50" rx="8" />
      <rect class="boxr" x="10" y="160" width="140" height="50" rx="8" />
    </g>
    <text class="lbl" x="80" y="52" text-anchor="middle">click, Enter,</text>
    <text class="lbl" x="80" y="70" text-anchor="middle">requestSubmit()</text>
    <text class="lbl" x="245" y="60" text-anchor="middle">1. checks</text>
    <text class="lbl" x="395" y="52" text-anchor="middle">2. submit</text>
    <text class="sm" x="395" y="70" text-anchor="middle">event.submitter</text>
    <text class="lbl" x="545" y="52" text-anchor="middle">3. entry list</text>
    <text class="sm" x="545" y="70" text-anchor="middle">formdata event</text>
    <text class="lbl" x="655" y="60" text-anchor="middle">4. send</text>
    <text class="lbl" x="80" y="190" text-anchor="middle">form.submit()</text>
    <line class="ln" x1="150" y1="55" x2="186" y2="55" marker-end="url(#arrow)" />
    <line class="ln" x1="300" y1="55" x2="336" y2="55" marker-end="url(#arrow)" />
    <line class="ln" x1="450" y1="55" x2="486" y2="55" marker-end="url(#arrow)" />
    <line class="ln" x1="600" y1="55" x2="616" y2="55" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="150" y1="185" x2="545" y2="185" />
    <line class="lnr dash" x1="545" y1="185" x2="545" y2="84" marker-end="url(#arrow)" />
    <text class="sm rd" x="300" y="176">skips the checks and the submit event</text>
    <line class="lng dash" x1="245" y1="80" x2="245" y2="130" marker-end="url(#arrow)" />
    <text class="sm gr" x="200" y="146">invalid events; stop</text>
    <line class="lng dash" x1="395" y1="80" x2="395" y2="130" marker-end="url(#arrow)" />
    <text class="sm gr" x="350" y="146">preventDefault(); stop</text>
  </svg>
  <figcaption>requestSubmit() takes the same path as a press. submit() joins late, so the checks and every submit listener are skipped.</figcaption>
</figure>

<p>
  A script has two ways in:
</p>
<ul>
  <li><b><code>form.requestSubmit(submitter)</code></b> behaves like a
  press of <code>submitter</code>: checks, the <code>submit</code>
  event with that submitter, the button's pair and its
  <code>formaction</code>-style overrides. Called with no argument, it
  acts like an Enter press with no button: checks still run and
  <code>event.submitter</code> is <code>null</code>. The argument must
  be a submit button owned by this form; a <code>type="button"</code>
  button throws a <code>TypeError</code>, and a button of another form
  throws a <code>NotFoundError</code>.</li>
  <li><b><code>form.submit()</code></b> is the old method. It skips the
  checks and fires no <code>submit</code>, so validation, analytics or
  "send with fetch instead" listeners never run and an empty required
  field is sent as is. No button pair is sent. <code>formdata</code>
  still fires.</li>
</ul>
<p>
  So use <code>requestSubmit()</code> whenever script submits, such as
  on a keyboard shortcut. Keep <code>submit()</code> for "send exactly
  this", such as re-submitting from your own submit listener after a
  check that had to wait for the server.
</p>

<div class="predict" data-answer="a" data-run="html">
  <p class="predict__ask">Predict what the console shows</p>
  <pre><code>&lt;form&gt;
  &lt;input name="email" type="email" required&gt;
  &lt;button type="submit" name="go" value="save"&gt;Save&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  const form = document.querySelector("form");
  const email = form.elements.email;
  email.addEventListener("invalid", () =&gt; console.log("invalid"));
  form.addEventListener("submit", (event) =&gt; {
    console.log("submit by " + (event.submitter ? event.submitter.value : "nobody"));
  });
  form.requestSubmit();
  email.value = "ana@mail.example";
  form.requestSubmit();
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>invalid</code>, then <code>submit by nobody</code>, then the preview's note that the form was submitted</li>
    <li data-choice="b"><code>submit by nobody</code> twice: checks only run when a person presses a button</li>
    <li data-choice="c"><code>invalid</code>, then <code>submit by save</code>: with no argument the default button is used</li>
    <li data-choice="d"><code>invalid</code> twice: <code>requestSubmit()</code> never fires the submit event</li>
  </ul>
  <div class="predict__why">
    <p>
      The first call runs the checks, which fire <code>invalid</code>
      on the empty required field and stop. The second passes and fires
      <code>submit</code>. With no argument there is no submitter, so
      <code>event.submitter</code> is <code>null</code>; pass the
      button to get <code>submit by save</code>. The preview's own
      listener then stops the real submission and says so.
    </p>
  </div>
</div>
<p>
  The preview cancels submissions in a <code>submit</code> listener of
  its own that runs after yours, so <code>formdata</code> never fires
  there, and <code>form.submit()</code> would really navigate it away.
  Try those two in a page of your own.
</p>

<h3>The FormData API</h3>
<p>
  <code>FormData</code> is the entry list as an object: ordered pairs
  of a string name and a string or <code>File</code> value.
</p>
<ul>
  <li><code>new FormData(form)</code> builds the entry list the way a
  submission would, at that moment. It is a snapshot: typing in the
  form afterwards does not change it. It leaves out every button.</li>
  <li><code>new FormData(form, submitter)</code> adds the pressed
  button's pair (or an image button's <code>.x</code> and
  <code>.y</code>), with the same two errors as
  <code>requestSubmit</code> for a wrong button.</li>
  <li><code>new FormData()</code> starts empty.</li>
</ul>
<p>
  <code>append</code> adds a pair at the end; <code>set</code> replaces
  every pair of that name with one; <code>get</code> returns the first
  value or <code>null</code>, <code>getAll</code> all of them;
  <code>has</code> and <code>delete</code> do what they say; iterating
  gives <code>[name, value]</code> pairs. An appended <code>Blob</code>
  becomes a <code>File</code> named <code>blob</code> unless a third
  argument names it.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const data = new FormData();
data.append("tag", "hot");
data.append("tag", "sweet");
data.append("size", "l");
data.set("size", "m");
data.append("note", new Blob(["less sugar"]));

console.log(data.getAll("tag").join("+"));
console.log(Object.fromEntries(data).tag);
console.log(data.get("size"), data.get("note").name);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>hot+sweet</code>, <code>hot</code>, <code>m note</code></li>
    <li data-choice="b"><code>hot+sweet</code>, <code>hot,sweet</code>, <code>l blob</code></li>
    <li data-choice="c"><code>hot+sweet</code>, <code>sweet</code>, <code>m blob</code></li>
    <li data-choice="d"><code>sweet</code>, <code>sweet</code>, <code>m undefined</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>getAll</code> keeps both tags. <code>Object.fromEntries</code>
      writes each pair into a plain object in turn, so the second
      <code>tag</code> overwrites the first: turning form data into an
      object silently loses repeated names. <code>set</code> replaced
      <code>l</code> with <code>m</code>, and the Blob became a File
      named <code>blob</code>.
    </p>
  </div>
</div>

<h4>The formdata event</h4>
<p>
  The browser fires <code>formdata</code> whenever it builds an entry
  list, for a submission and for <code>new FormData(form)</code> alike,
  so it is the place to add a computed pair:
</p>
<pre><code>form.addEventListener("formdata", (event) =&gt; {
  event.formData.append("tz", Intl.DateTimeFormat().resolvedOptions().timeZone);
});
<span class="c">// A plain form submission now also sends tz=Asia%2FKolkata (or wherever the user is).</span></code></pre>
<p>
  Custom elements that act as form fields use the same idea through a
  different API, covered in
  <a href="/html/html-web-components-depth">Web components in depth</a>.
</p>

<h4>Sending it with fetch</h4>
<p>
  To submit without a page load, cancel the submission and send the
  same pairs yourself (the <code>fetch</code> call and
  <code>await</code> are in <a href="/notes/basic-async">Basic async</a>):
</p>
<pre><code>form.addEventListener("submit", async (event) =&gt; {
  event.preventDefault();
  const submitter = event.submitter;
  const action = submitter &amp;&amp; submitter.hasAttribute("formaction") ? submitter.formAction : form.action;
  const method = submitter &amp;&amp; submitter.hasAttribute("formmethod") ? submitter.formMethod : form.method;
  const response = await fetch(action, {
    method,
    body: new FormData(form, event.submitter),   <span class="c">// no Content-Type header: fetch writes it</span>
  });
});</code></pre>
<p>
  Four details in those lines matter:
</p>
<ul>
  <li><b>Do not set <code>Content-Type</code> yourself.</b> For a
  <code>FormData</code> body, <code>fetch</code> writes
  <code>multipart/form-data; boundary=...</code>. A hand-written
  <code>"multipart/form-data"</code> wins, without the boundary, and
  the server cannot find any part.</li>
  <li><b>For urlencoded</b>, send <code>new URLSearchParams(formData)</code>;
  the type becomes
  <code>application/x-www-form-urlencoded;charset=UTF-8</code>. A file
  turns into the text <code>[object File]</code>, so only without
  files.</li>
  <li><b>For JSON</b>, build the object yourself, with
  <code>getAll</code> for repeated names; every value is a string.</li>
  <li><b>Apply the submitter's overrides yourself</b>, checking
  <code>hasAttribute</code> first: without the attribute,
  <code>submitter.formAction</code> reads the <em>page's</em> URL, not
  the form's action.</li>
</ul>
<p>
  Keep the real <code>action</code> and <code>method</code> in the
  markup so the form still works when the script fails to load; that
  habit is the subject of
  <a href="/html/html-progressive-enhancement">Progressive enhancement</a>.
</p>

<h3>datalist and output</h3>
<p>
  <code>&lt;datalist&gt;</code> gives a field a list of suggestions.
  The field points at it with <code>list</code>, an id, and each
  <code>&lt;option&gt;</code> offers its <code>value</code>, with an
  optional <code>label</code> shown beside it.
</p>
<pre><code>&lt;label for="city"&gt;City&lt;/label&gt;
&lt;input id="city" name="city" list="cities"&gt;
&lt;datalist id="cities"&gt;
  &lt;option value="Pune"&gt;
  &lt;option value="Mumbai" label="Bombay"&gt;
  &lt;option value="Dehradun"&gt;
&lt;/datalist&gt;</code></pre>
<p>
  They are only <em>suggestions</em>: the user can still type
  "Nashik", the field submits whatever it holds, and the datalist is
  never sent. Use it when any answer is allowed but most are common;
  when only listed values are valid, use a <code>&lt;select&gt;</code>
  and a server check. It works on text, search, url, tel, email and
  number fields, and some browsers use it for range tick marks or
  colour swatches. A field with a list is exposed as a combobox.
</p>
<p>
  <code>&lt;output&gt;</code> shows a result computed from other
  fields. Its <code>for</code> lists their ids, a hint that does
  nothing by itself. Its <code>value</code> is its text content, and
  <code>defaultValue</code> keeps the starting text for a reset. A
  <code>name</code> makes it reachable as
  <code>form.elements.total</code>, but it is never submitted: the
  server recomputes the total. Screen readers treat it as a status
  region and may announce changes.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;form id="cup" oninput="total.value = Number(qty.value) * Number(price.value)"&gt;
  &lt;label for="qty"&gt;Cups&lt;/label&gt;
  &lt;input id="qty" name="qty" type="range" min="1" max="10" value="2" list="marks"&gt;
  &lt;datalist id="marks"&gt;
    &lt;option value="1"&gt;&lt;option value="5"&gt;&lt;option value="10"&gt;
  &lt;/datalist&gt;
  &lt;label for="price"&gt;Price per cup&lt;/label&gt;
  &lt;input id="price" name="price" type="number" value="20"&gt;
  &lt;p&gt;Total: &lt;output name="total" for="qty price"&gt;40&lt;/output&gt; rupees&lt;/p&gt;
  &lt;button type="submit"&gt;Order&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  const form = document.getElementById("cup");
  form.addEventListener("submit", () =&gt; {
    console.log("listed: " + [...form.elements].map((el) =&gt; el.tagName.toLowerCase()).join(", "));
    console.log("sent: " + new URLSearchParams(new FormData(form)));
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  Drag the slider, then press Order: the output is listed in
  <code>form.elements</code> but missing from what is sent. Inside the
  <code>oninput</code> attribute, <code>qty</code>, <code>price</code>
  and <code>total</code> are found through the form's named elements.
</p>

<h3>Input types in depth: value formats</h3>
<p>
  Each type has a fixed string format for its <code>value</code>,
  independent of the user's language or region. The browser enforces it
  by <b>sanitising</b>: a value that does not fit, from a script or the
  <code>value</code> attribute, is replaced, usually by the empty
  string. Number-like types also give <code>valueAsNumber</code>.
</p>
<table>
  <tr><th>type</th><th>value format</th><th>valueAsNumber</th><th>Notes</th></tr>
  <tr><td><code>range</code></td><td>a number, such as <code>"50"</code>; never empty</td><td>the number</td><td>Default 0 to 100, step 1; rules below.</td></tr>
  <tr><td><code>color</code></td><td><code>#rrggbb</code>, lower case</td><td>none</td><td><code>"#ABCDEF"</code> reads back as <code>"#abcdef"</code>; nonsense gives <code>"#000000"</code>.</td></tr>
  <tr><td><code>date</code></td><td><code>2026-12-23</code></td><td>ms since 1970 at UTC midnight</td><td><code>2026-02-30</code> and <code>23/12/2026</code> become <code>""</code>.</td></tr>
  <tr><td><code>time</code></td><td><code>09:30</code>, or <code>09:30:15.5</code></td><td>ms since midnight</td><td>Two-digit hours: <code>9:30</code> is invalid.</td></tr>
  <tr><td><code>datetime-local</code></td><td><code>2026-12-23T09:30</code></td><td>ms, as if it were UTC</td><td>Rewritten in this form: a space becomes <code>T</code>, <code>:00</code> seconds are dropped. No time zone.</td></tr>
  <tr><td><code>month</code></td><td><code>2026-12</code></td><td>months since January 1970</td><td>For card expiry, billing periods.</td></tr>
  <tr><td><code>week</code></td><td><code>2026-W52</code></td><td>ms at that week's Monday</td><td>ISO weeks; a year has 52 or 53.</td></tr>
  <tr><td><code>search</code></td><td>text, line breaks removed</td><td>none</td><td>May show a clear button.</td></tr>
  <tr><td><code>tel</code></td><td>exactly what was typed</td><td>none</td><td>No format check and no trimming: phone formats vary too much.</td></tr>
  <tr><td><code>url</code></td><td>trimmed text</td><td>none</td><td>Checked to be an absolute URL with a scheme, such as <code>https://</code>.</td></tr>
</table>
<p>
  The date formats are fixed and zero-padded, so they sort as plain
  text in date order and parse without guessing which part is the day;
  <code>min</code> and <code>max</code> use the same format, as in
  <code>min="2026-12-24"</code>.
</p>
<p>
  <code>datetime-local</code> holds a wall-clock time with no zone:
  09:30 wherever the user was. If the server needs an exact moment,
  send the zone too (the <code>formdata</code> listener above does) or
  convert in script. Its <code>valueAsDate</code> is <code>null</code>
  for this reason, while <code>date</code>, <code>time</code>,
  <code>month</code> and <code>week</code> give a UTC <code>Date</code>.
</p>
<p>
  An unknown type falls back to <code>text</code>, and
  <code>input.type</code> then reads <code>"text"</code>, a way to test
  support. Recent versions of the standard let <code>type="color"</code>
  accept other CSS colour notations and alpha, and browsers are
  adopting that, so do not assume six hex digits forever.
</p>

<h4>How a range picks its value</h4>
<p>
  A range is never empty, so the browser always chooses a number:
</p>
<ol>
  <li>If the value is missing or not a valid number, start from the
  <b>default</b>: halfway between <code>min</code> and
  <code>max</code>. If <code>max</code> is below <code>min</code>, the
  default is <code>min</code>.</li>
  <li><b>Clamp</b> the number into <code>min</code> to
  <code>max</code>.</li>
  <li><b>Snap to a step.</b> Allowed values are <code>min</code>,
  <code>min + step</code>, <code>min + 2 &times; step</code> and so on;
  the steps count from <code>min</code>, not from zero. Pick the
  allowed value nearest the number, the larger one on a tie, and never
  one above <code>max</code>. <code>step="any"</code> skips this
  step.</li>
</ol>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the three lines</p>
  <pre><code>&lt;input type="range" id="a" min="0" max="10" step="3"&gt;
&lt;input type="range" id="b" min="0" max="10" step="3" value="10"&gt;
&lt;input type="range" id="c" min="1" max="4"&gt;
&lt;script&gt;
  for (const id of ["a", "b", "c"]) {
    console.log(id, document.getElementById(id).value);
  }
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a 5</code>, <code>b 10</code>, <code>c 2.5</code></li>
    <li data-choice="b"><code>a 6</code>, <code>b 9</code>, <code>c 3</code></li>
    <li data-choice="c"><code>a 6</code>, <code>b 9</code>, <code>c 2</code></li>
    <li data-choice="d"><code>a 3</code>, <code>b 10</code>, <code>c 3</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>a</code> starts at the midpoint 5; the steps are 0, 3, 6
      and 9, and 6 is nearest. <code>b</code> asks for 10, which is not
      a step, and 12 is above the maximum, so it gets 9.
      <code>c</code>'s midpoint 2.5 is exactly between 2 and 3, and a
      tie goes to the larger. Every value comes back as a string.
    </p>
  </div>
</div>

<h3>Mobile keyboards: inputmode and enterkeyhint</h3>
<p>
  The <code>type</code> picks a phone keyboard as a side effect, but
  also changes the checks and the value format. For the keyboard alone,
  use <code>inputmode</code>:
</p>
<table>
  <tr><th>inputmode</th><th>Keyboard most phones show</th><th>Good for</th></tr>
  <tr><td><code>numeric</code></td><td>digits only</td><td>PIN codes, card numbers, one-time codes</td></tr>
  <tr><td><code>decimal</code></td><td>digits and the local decimal separator</td><td>prices, weights</td></tr>
  <tr><td><code>tel</code></td><td>a phone pad with <code>+ * #</code></td><td>phone numbers in a text field</td></tr>
  <tr><td><code>email</code>, <code>url</code></td><td>text with <code>@</code> or <code>/</code> and <code>.com</code> keys</td><td>when the type must stay <code>text</code></td></tr>
  <tr><td><code>search</code></td><td>text, Enter labelled for searching</td><td>search boxes</td></tr>
  <tr><td><code>text</code></td><td>the normal keyboard</td><td>the default</td></tr>
  <tr><td><code>none</code></td><td>no keyboard</td><td>a page that draws its own keypad</td></tr>
</table>
<p>
  Hence a PIN code as <code>type="text"</code> with
  <code>inputmode="numeric"</code>: digits, but no spinner and no lost
  leading zeros.
</p>
<p>
  <code>enterkeyhint</code> labels the Enter key: <code>enter</code>,
  <code>done</code>, <code>go</code>, <code>next</code>,
  <code>previous</code>, <code>search</code> or <code>send</code>. It
  only changes the label: <code>enterkeyhint="next"</code> moves focus
  nowhere unless your script does it. Desktop browsers ignore both
  attributes, and unknown values are ignored.
</p>
<pre><code>&lt;label for="otp"&gt;Code from the text message&lt;/label&gt;
&lt;input id="otp" name="otp" inputmode="numeric" autocomplete="one-time-code"
       enterkeyhint="done" pattern="[0-9]{6}" required&gt;</code></pre>

<h3>dirname: sending the text direction</h3>
<p>
  A comment box on a site read in English, Urdu and Hebrew gets text in
  both directions, and the server needs to know which to display it
  later. <code>dirname</code> on a text-like input or a textarea adds a
  pair carrying the direction:
</p>
<pre><code>&lt;textarea name="comment" dirname="comment.dir" dir="auto"&gt;&lt;/textarea&gt;
<span class="c">&lt;!-- Typing Hebrew sends comment=...&amp;comment.dir=rtl --&gt;</span></code></pre>
<p>
  The value is <code>ltr</code> or <code>rtl</code>; with
  <code>dir="auto"</code> the browser decides from the first strong
  character typed. The pair's name is yours to choose, and it follows
  the field's own pair.
</p>

<h3>autocomplete in depth: sections, shipping and billing</h3>
<p>
  Beyond single tokens such as <code>email</code>, the attribute takes
  up to five space-separated tokens in a fixed order, case
  ignored:
</p>
<table>
  <tr><th>Position</th><th>Token</th><th>Meaning</th></tr>
  <tr><td>1, optional</td><td><code>section-</code> plus any name</td><td>Groups fields that belong to the same person or address.</td></tr>
  <tr><td>2, optional</td><td><code>shipping</code> or <code>billing</code></td><td>Which of the user's addresses or contacts.</td></tr>
  <tr><td>3, optional</td><td><code>home</code>, <code>work</code>, <code>mobile</code>, <code>fax</code>, <code>pager</code></td><td>Which kind of contact; only before <code>tel</code>, <code>email</code>, <code>impp</code> and their variants such as <code>tel-national</code>.</td></tr>
  <tr><td>4, required</td><td>the field name</td><td><code>street-address</code>, <code>postal-code</code>, <code>cc-number</code>, <code>email</code>...</td></tr>
  <tr><td>5, optional</td><td><code>webauthn</code></td><td>Offer saved passkeys here, as in <code>username webauthn</code>.</td></tr>
</table>
<p>
  <code>on</code> and <code>off</code> stand alone. A string that
  breaks the grammar, such as <code>work street-address</code> (not a
  contact field) or <code>billing shipping email</code>, is ignored
  whole, and <code>input.autocomplete</code> reads the empty string: a
  quick console check that the browser understood you.
</p>
<p>
  A checkout where the buyer sends a gift to a friend has two street
  addresses; without sections a browser may fill both with the same
  saved one.
</p>
<pre><code>&lt;fieldset&gt;
  &lt;legend&gt;Deliver the gift to&lt;/legend&gt;
  &lt;input name="g_name" autocomplete="section-gift shipping name"&gt;
  &lt;textarea name="g_addr" autocomplete="section-gift shipping street-address"&gt;&lt;/textarea&gt;
  &lt;input name="g_pin" autocomplete="section-gift shipping postal-code"&gt;
  &lt;input name="g_tel" type="tel" autocomplete="section-gift shipping mobile tel"&gt;
&lt;/fieldset&gt;
&lt;fieldset&gt;
  &lt;legend&gt;Your billing details&lt;/legend&gt;
  &lt;input name="b_name" autocomplete="billing name"&gt;
  &lt;textarea name="b_addr" autocomplete="billing street-address"&gt;&lt;/textarea&gt;
  &lt;input name="b_pin" autocomplete="billing postal-code"&gt;
  &lt;input name="card" autocomplete="billing cc-number" inputmode="numeric"&gt;
&lt;/fieldset&gt;</code></pre>
<p>
  The section keeps the gift fields together, so filling one fills its
  siblings and leaves the billing block alone; <code>shipping</code>
  and <code>billing</code> say which saved address suits each block.
  Use <code>street-address</code> on a textarea, or
  <code>address-line1</code> and <code>address-line2</code> on inputs,
  not both. How each browser groups and fills sections varies: the
  tokens inform it, they do not promise behaviour.
</p>

<h3>Mistakes collected</h3>
<ul>
  <li><b>Setting <code>Content-Type</code> by hand on a FormData fetch</b>: the boundary is lost and the server cannot parse the body.</li>
  <li><b>Reading "the photo field is present" as "a file was uploaded"</b>: an empty file input still sends a part with an empty file name.</li>
  <li><b>Trusting <code>accept</code>, the file name or the file type</b>: all three are the user's to change.</li>
  <li><b>A <code>form</code> attribute with a typo</b>: the field has no owner and is never sent, even inside the form.</li>
  <li><b><code>formmethod="delete"</code></b>: invalid, so the button submits with GET.</li>
  <li><b><code>form.submit()</code> where <code>requestSubmit()</code> was meant</b>: checks and submit listeners are skipped.</li>
  <li><b><code>Object.fromEntries(formData)</code></b> on a form with repeated names: all but the last value vanish.</li>
  <li><b><code>enctype="text/plain"</code></b> for data a program reads: the body cannot be parsed reliably.</li>
  <li><b>Treating <code>datetime-local</code> as an instant</b>: it has no time zone.</li>
  <li><b><code>enterkeyhint="next"</code> with no script behind it</b>: the key says Next and then submits.</li>
</ul>

<h3>Interview questions</h3>
<p>
  These test what the browser sends and who decides it, usually
  through a bug.
</p>

<h4>1. Our upload works from a plain form but fails when we send it with fetch. The server says it cannot find any parts. Why?</h4>
<p>
  <b>Model answer.</b> "Almost always the code sets
  <code>Content-Type: multipart/form-data</code> by hand. A multipart
  body is split by a random boundary, and the header has to announce
  it: <code>multipart/form-data; boundary=...</code>. When the body is a
  <code>FormData</code>, <code>fetch</code> writes that header itself,
  but a header you set wins, so the boundary is missing and the parser
  has nothing to split on. Remove the header and let
  <code>fetch</code> write it."
</p>
<p>
  <b>Follow-up: when would you send urlencoded instead?</b> "For forms
  with no files and short text values: the body is smaller, because
  each multipart part carries its own boundary and headers. I would
  pass <code>new URLSearchParams(formData)</code>, which also sets the
  right content type. Files must go as multipart; urlencoded would turn
  them into the text <code>[object File]</code>."
</p>

<h4>2. "Save draft" must skip the required checks and post somewhere else. How do you build it?</h4>
<p>
  <b>Model answer.</b> "As a second submit button in the same form, with
  <code>formnovalidate</code> and <code>formaction="/drafts"</code>,
  and a shared <code>name="intent"</code> with different values. The
  submitter's attributes override the form's for that press only, so
  Publish still validates and posts to the form's action. The server
  can also branch on <code>intent</code>."
</p>
<p>
  <b>Follow-up: and if the form is sent with fetch?</b> "Then nothing
  applies the overrides for me. In the submit listener I read
  <code>event.submitter</code>, use its <code>formAction</code> and
  <code>formMethod</code> when it has those attributes, and build
  <code>new FormData(form, event.submitter)</code> so the intent pair is
  included. Validation is already handled: <code>formnovalidate</code>
  was respected before the submit event fired."
</p>

<h4>3. What is the difference between form.submit() and form.requestSubmit()?</h4>
<p>
  <b>Model answer.</b> "<code>requestSubmit()</code> does what a button
  press does: runs the checks, fires the cancelable <code>submit</code>
  event with a submitter, and includes that button's pair and
  overrides. <code>submit()</code> skips the checks and the
  <code>submit</code> event entirely and sends no button. So any
  listener that validates, tracks or redirects the submission to
  <code>fetch</code> is bypassed."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying the two are the same apart from validation. The bigger
  difference is that <code>submit()</code> fires no <code>submit</code>
  event, so a single-page app whose submit listener calls
  <code>preventDefault()</code> and uses <code>fetch</code> suddenly
  performs a full page load. "It skips my own listeners" is the answer
  that shows you have debugged it.
</div>
<p>
  <b>Follow-up: what does requestSubmit() throw?</b> "A
  <code>TypeError</code> if the element passed is not a submit button,
  such as a <code>type="button"</code> button, and a
  <code>NotFoundError</code> if it is a submit button owned by a
  different form. <code>new FormData(form, submitter)</code> checks the
  same two things."
</p>

<h4>4. What does the server actually receive for a file upload, and what can it trust?</h4>
<p>
  <b>Model answer.</b> "One multipart part per file, with the field
  name, a file name without any folder, a content type and the raw
  bytes; an empty part with <code>filename=""</code> when nothing was
  picked. The file name and the type are supplied by the client, and
  <code>accept</code> only filters the picker, so it trusts none of
  them. It enforces its own size limit, inspects the bytes to decide
  the type, and stores the file under a generated name."
</p>
<p>
  <b>Follow-up: why check the size in the browser at all?</b> "For the
  user. <code>input.files[0].size</code> is known the moment a file is
  picked, so a page can say 'this is 40 MB, the limit is 10' before a
  long upload fails. Anyone can skip that check, so the server's limit
  is the real one; the browser check only saves time."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>A field that is "in the form" but never arrives: check its <code>form</code> attribute and <code>.form</code> property.</li>
  <li>One form, several buttons, different destinations or validation: submitter overrides.</li>
  <li>"Works as a form, breaks with fetch": a hand-written <code>Content-Type</code>, or overrides nobody applied.</li>
  <li>A validation or analytics listener that "sometimes" does not run: a <code>submit()</code> call somewhere.</li>
  <li>Times that are an hour or a day off for some users: a <code>datetime-local</code> value treated as UTC.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The form owns its
  fields, wherever they sit, and the pressed button can override the
  form's action, method, encoding and validation. Urlencoded escapes the
  values; multipart leaves them raw between random boundaries, which is
  why files need it and why <code>fetch</code> must write the header.
  <code>requestSubmit()</code> is a button press; <code>submit()</code>
  skips the checks and my listeners."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Write out, from memory, the multipart body for one text field and one file, boundary lines included.</li>
    <li>Say why <code>text/plain</code> bodies cannot be parsed reliably, with an example value that breaks them.</li>
    <li>List what a server receives for an upload, including when no file was chosen, and what it must not trust.</li>
    <li>Explain how a field with <code>form="x"</code> can sit inside a form and still not be sent.</li>
    <li>Given a form and a button with <code>formaction</code>, <code>formmethod</code> and <code>formnovalidate</code>, say where the data goes, how, and whether it is checked.</li>
    <li>Name three things <code>submit()</code> skips that <code>requestSubmit()</code> does.</li>
    <li>Send a form with <code>fetch</code> without breaking the boundary or losing the pressed button.</li>
    <li>Work out a range's value from <code>min</code>, <code>max</code>, <code>step</code> and <code>value</code>.</li>
    <li>Write an <code>autocomplete</code> value for a gift shipping phone number, and say why <code>work street-address</code> is ignored.</li>
  </ul>
</div>`,
};
