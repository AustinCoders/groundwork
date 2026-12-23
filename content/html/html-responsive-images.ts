import type { Chapter } from "../types";

export const htmlResponsiveImages: Chapter = {
  id: "html-responsive-images",
  num: "A3",
  title: "Responsive images",
  short: "Responsive images",
  levels: ["advanced"],
  prerequisites: ["html-links-images-media", "html-meta-head", "strings-numbers-math", "objects-arrays-basics"],
  practice: [
    "ex-htmlrimg-parse-srcset",
    "ex-htmlrimg-source-size",
    "ex-htmlrimg-pick-candidate",
    "ex-htmlrimg-choose-source",
    "ex-htmlrimg-variant-widths",
  ],
  ready: true,
  subtitle:
    "srcset lists the files, sizes says how wide they will be drawn, and <picture> is for when the picture itself must change.",
  body: `<h3>Two problems that look like one</h3>
<p>
  <a href="/html/html-links-images-media">Links, images &amp; media</a>
  gave every image one file: <code>&lt;img src alt width height&gt;</code>.
  For a photo that must look good on a 360-pixel phone and a 2560-pixel
  monitor, one file fails in two different ways, and HTML has a tool for
  each.
</p>
<p>
  <b>The first failure is size.</b> A hero photo exported 2400 pixels
  wide is sharp on a large monitor, but a phone that draws it 390 pixels
  wide downloads several times the pixels it can show. Export it 800
  wide and a high-density laptop screen stretches 800 pixels across 1600
  physical ones: the photo looks soft. The picture is the same everywhere;
  only the number of pixels should change. This is <b>resolution
  switching</b>.
</p>
<p>
  <b>The second failure is content.</b> A wide shot of six people on the
  office steps works as a desktop banner. Scaled down to a phone, every
  face is a few pixels tall. The phone needs a different crop, tighter and
  squarer. This is <b>art direction</b>: the picture itself changes with
  the layout.
</p>

<figure>
  <svg viewBox="0 0 700 290" class="dg" role="img" aria-label="Left: resolution switching, the same picture as three files of 400, 800 and 1600 pixels, and the browser chooses one. Right: art direction, a wide crop for desktop and a square crop for phones, and the author decides which layout gets which.">
    <g class="rough">
      <rect class="box" x="20" y="60" width="60" height="40" rx="3" />
      <rect class="box" x="100" y="50" width="90" height="60" rx="3" />
      <rect class="box" x="210" y="35" width="135" height="90" rx="3" />
      <rect class="boxg" x="20" y="180" width="325" height="56" rx="8" />
      <rect class="box" x="375" y="45" width="190" height="80" rx="3" />
      <rect class="box" x="590" y="45" width="80" height="80" rx="3" />
      <rect class="boxy" x="375" y="180" width="295" height="56" rx="8" />
    </g>
    <circle class="ln" cx="50" cy="78" r="8" />
    <circle class="ln" cx="145" cy="77" r="12" />
    <circle class="ln" cx="277" cy="75" r="18" />
    <circle class="ln" cx="430" cy="98" r="7" />
    <circle class="ln" cx="455" cy="98" r="7" />
    <circle class="ln" cx="480" cy="98" r="7" />
    <circle class="ln" cx="505" cy="98" r="7" />
    <circle class="ln" cx="618" cy="85" r="16" />
    <circle class="ln" cx="648" cy="85" r="16" />
    <text class="lbl" x="182" y="24" text-anchor="middle">Resolution switching</text>
    <text class="lbl" x="522" y="24" text-anchor="middle">Art direction</text>
    <text class="sm" x="50" y="140" text-anchor="middle">400w</text>
    <text class="sm" x="145" y="140" text-anchor="middle">800w</text>
    <text class="sm" x="277" y="145" text-anchor="middle">1600w</text>
    <text class="sm" x="470" y="145" text-anchor="middle">wide crop, desktop</text>
    <text class="sm" x="630" y="145" text-anchor="middle">square, phone</text>
    <text class="lbl" x="182" y="204" text-anchor="middle" style="font-size:14px">Same picture, more or fewer pixels</text>
    <text class="sm" x="182" y="225" text-anchor="middle">the browser chooses (srcset, sizes)</text>
    <text class="lbl" x="522" y="204" text-anchor="middle" style="font-size:14px">Different picture per layout</text>
    <text class="sm" x="522" y="225" text-anchor="middle">the author decides (picture, media)</text>
    <text class="sm" x="350" y="272" text-anchor="middle">Format fallback (AVIF, then WebP, then JPEG) is a third, smaller job, also done with picture.</text>
  </svg>
  <figcaption>The two problems. In the first, every candidate shows the same thing, so the choice can be left to the browser. In the second, showing the wrong crop is a mistake, so the author must decide.</figcaption>
</figure>

<p>
  That difference decides the design. In resolution switching any
  candidate is <em>correct</em>; some just waste bytes or look soft. So the
  author lists the files and the browser chooses, because it knows what
  the author cannot: the screen's density, its cache, whether the user
  asked to save data. In art direction the wide shot on a phone is a mistake, so the
  author decides and the browser obeys: <code>srcset</code> and
  <code>sizes</code> for the first job, <code>picture</code> with
  <code>media</code> for the second.
</p>

<h4>Why the browser cannot just measure</h4>
<p>
  The browser knows the screen, and after CSS it knows how wide every image
  is drawn. Why must the HTML describe anything? Timing. To start downloads early, browsers run a
  <b>preload scanner</b> that reads ahead in the raw HTML and requests
  images before the stylesheets have arrived, long before layout (the
  <a href="/html/html-performance">Performance</a> chapter covers it).
  At that moment the browser knows the viewport's width and the screen's
  density, and nothing about your grid.
</p>
<p>
  So the markup carries the two facts the browser cannot work out yet:
  which files exist and how big each one is, and how wide the image will
  be drawn. <code>srcset</code> carries the first and <code>sizes</code>
  the second.
</p>

<h3>CSS pixels and device pixels</h3>
<p>
  Layout happens in <b>CSS pixels</b>. A phone's viewport is about 360 to
  430 CSS pixels wide however sharp its screen is, so that text is a
  readable size. The screen itself has <b>device pixels</b>, and
  <code>window.devicePixelRatio</code> (the <b>DPR</b>) says how many
  device pixels make up one CSS pixel across. Many desktop monitors are
  1; most laptops and many phones are 2; 3 is common on phones; and
  fractional values such as 1.5 or 2.625 turn up on Android and on
  Windows with display scaling. Browser zoom changes it too: at 200% zoom
  on a desktop browser the DPR doubles and the viewport, in CSS pixels,
  halves.
</p>
<p>
  That gives the one formula this chapter keeps using:
</p>
<pre><code>pixels needed = drawn width in CSS pixels &times; devicePixelRatio

<span class="c">// a photo drawn 400 CSS px wide</span>
400 &times; 1 = 400    <span class="c">// desktop monitor: a 400-px file is sharp</span>
400 &times; 2 = 800    <span class="c">// laptop: a 400-px file is stretched 2 to 1</span>
400 &times; 3 = 1200   <span class="c">// phone: needs three times the width of the monitor</span></code></pre>
<p>
  Both inputs matter, and the browser only knows the second one when it
  starts the download. The rest of the chapter is about supplying the
  first.
</p>

<h3>srcset with x descriptors: one size, several densities</h3>
<p>
  Start with an image whose drawn size never changes, a logo always 200
  CSS pixels wide. Only the DPR varies, so the candidates are described by
  density:
</p>
<pre><code>&lt;img src="logo-200.png"
     srcset="logo-400.png 2x, logo-600.png 3x"
     alt="Groundwork" width="200" height="60"&gt;</code></pre>
<p>
  Each entry in <code>srcset</code> is a <b>candidate</b>: a URL, a space,
  and a <b>descriptor</b>. <code>2x</code> means "this file has two image
  pixels for every CSS pixel". A DPR-2 screen takes the 2x file. When the
  srcset has no <code>1x</code> entry, the browser adds <code>src</code>
  as the 1x candidate, so the three files above form one set.
</p>
<p>
  The descriptor also sets how big the image is drawn. The browser
  divides the file's pixel size by its density, so the 400-pixel file
  chosen as <code>2x</code> has a <b>natural width</b> of 200 CSS
  pixels, like the 200-pixel file at 1x. That keeps the layout identical
  whichever file arrives, and it is why a wrong descriptor shows on screen:
  mark a 400-pixel file <code>1x</code> and, with no CSS width, the logo is
  drawn twice as big.
</p>
<p>
  The x descriptor breaks down when the drawn size depends on the layout.
  A photo at 100% of its column is 360 CSS pixels on one phone and 400 in
  a desktop sidebar. The right file depends on the drawn width <em>and</em>
  the DPR, and an x descriptor expresses only the second.
</p>

<h4>How a srcset string is read</h4>
<p>
  The parser is more literal than it looks:
</p>
<ul>
  <li>
    <b>The URL runs until the next whitespace.</b> Commas inside a URL are
    therefore fine (some image CDNs put <code>w_800,f_auto</code> in the
    path), but it also means <code>a.jpg,b.jpg 2x</code> is one candidate
    whose URL is <code>a.jpg,b.jpg</code>. Always write a space after the
    comma that separates candidates.
  </li>
  <li><b>A candidate with no descriptor counts as <code>1x</code>.</b></li>
  <li>
    <b>A bad candidate is dropped on its own</b>, silently: one with both
    a <code>w</code> and an <code>x</code>, a width of 0, a
    <code>+2x</code>, or an unknown descriptor. The rest of the attribute
    still works, so a typo shows only as a file that is never picked.
  </li>
  <li>
    <b>Two candidates with the same density</b>: the first one wins and
    the rest are ignored.
  </li>
</ul>
<p>The first exercise is this parser.</p>

<h3>srcset with w descriptors: describe the files</h3>
<p>
  For fluid images, describe the files instead of the screens.
  <code>poha-800.jpg 800w</code> means "this file is 800 pixels wide", a
  fact true on every device; the browser does the arithmetic.
</p>
<pre><code>&lt;img src="poha-800.jpg"
     srcset="poha-400.jpg 400w, poha-800.jpg 800w, poha-1200.jpg 1200w,
             poha-1600.jpg 1600w, poha-2400.jpg 2400w"
     sizes="(min-width: 1000px) 400px, (min-width: 600px) 50vw, 100vw"
     alt="A bowl of poha with peanuts and curry leaves"
     width="2400" height="1600"&gt;</code></pre>
<p>
  Divide a file's width by the drawn width and you get its density on
  this device: an 800-pixel file drawn 400 CSS pixels wide is a 2x
  image; drawn 800 wide, it is 1x. A w descriptor is an x descriptor the
  browser computes per device, once <code>sizes</code> has told it the
  drawn width. Three rules come with it:
</p>
<ul>
  <li>
    <b><code>w</code> is the file's real pixel width</b>, not the width it
    is drawn at. If a file is re-exported smaller and the descriptor is
    not updated, its density is wrong: the browser can pick a blurry file,
    and with no CSS width it draws the image at the wrong size.
  </li>
  <li>
    <b>With w descriptors, <code>src</code> is not a candidate.</b> It is
    only what a client without srcset support shows: point it at a
    middle-sized file.
  </li>
  <li>
    <b>Do not mix <code>w</code> and <code>x</code> in one srcset</b>, and
    do not leave out <code>sizes</code>, whose default is wrong for most
    images.
  </li>
</ul>

<h3>The sizes attribute: how wide the image will be drawn</h3>
<p>
  <code>sizes</code> answers the question the browser cannot answer before
  layout: in this viewport, how many CSS pixels wide will the image be? It
  is a comma-separated list. Each entry is a media condition followed by
  a length, and the last entry is a length alone, the default.
</p>
<pre><code>sizes="(min-width: 1000px) 400px, (min-width: 600px) 50vw, 100vw"</code></pre>
<p>
  Read it as: from 1000 pixels up the image sits in a fixed 400-pixel
  column; from 600 it takes half the viewport; otherwise it is full
  width. The value it produces is called the <b>source size</b>; this chapter
  calls it the <b>slot</b>, the width of the hole the image fills. The
  rules for working it out:
</p>
<ul>
  <li>
    <b>Entries are tried in order, and the first whose condition matches
    wins.</b> Not the best match and not the most specific one: the
    first. With <code>min-width</code> conditions, put the largest first;
    with <code>max-width</code>, the smallest first.
  </li>
  <li>
    <b>Lengths can be <code>px</code>, <code>vw</code>, <code>em</code>,
    <code>calc()</code>, <code>min()</code> or <code>max()</code>.</b> An
    <code>em</code> is the browser's default font size, usually 16 pixels,
    not the image's font size: no CSS has been applied yet. Percentages
    are not allowed, because "50% of the container" needs the layout the
    browser does not have. An entry with an invalid length is skipped.
  </li>
  <li>
    <b>With no <code>sizes</code>, or when no entry matches, the slot is
    <code>100vw</code>.</b> That default is right for a full-width banner
    and wrong for almost everything else, which is why it is the most
    expensive bug in this chapter.
  </li>
</ul>
<p>
  Writing <code>sizes</code> means translating your CSS. Take a card grid
  with 16 pixels of page padding on each side, 24-pixel gaps, three
  columns from 1000 pixels up, two from 600 and one below, inside a
  container that stops growing at 1232 pixels:
</p>
<pre><code>sizes="(min-width: 1232px) 384px,
       (min-width: 1000px) calc((100vw - 80px) / 3),
       (min-width: 600px) calc((100vw - 56px) / 2),
       calc(100vw - 32px)"</code></pre>
<p>
  Each length is the viewport minus padding and gaps, divided by the
  columns; at 1232 pixels the columns reach (1232 &minus; 80) / 3 = 384
  and stop. You rarely need this precision: being off by a few percent
  changes nothing, while 100vw for a third-width card triples the width of
  every download. <code>(min-width: 1000px) 33vw, (min-width: 600px) 50vw,
  100vw</code> is a good approximation.
</p>
<p>
  <code>sizes</code> is a promise; CSS is the truth. If CSS draws the
  image 300 pixels wide while sizes promised 600, the browser downloads
  for 600 and scales down. If sizes promised less, the image is soft. And
  when CSS sets no width, the promise becomes the truth: the file's
  density is computed from the slot, so its natural width is exactly the
  slot.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the console output. No CSS sizes these images.</p>
  <pre><code>&lt;img id="badge" alt="" data-srcset="badge-200x200.png 2x"&gt;
&lt;img id="card" alt="" data-srcset="card-400x300.jpg 400w" sizes="100px"&gt;
&lt;img id="list" alt="" data-srcset="list-600x450.jpg 600w"
     sizes="(min-width: 2px) 150px, (min-width: 1px) 300px, 50vw"&gt;

&lt;script&gt;
  <span class="c">// Stand-in files: each name in data-srcset becomes an SVG with</span>
  <span class="c">// the pixel size in its name, then the list is copied into srcset.</span>
  const names = new Map();
  function file(name) {
    const [w, h] = name.split("-").pop().split(".")[0].split("x");
    const svg = "&lt;svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h +
      "'&gt;&lt;rect width='100%' height='100%' fill='#cfe0f1'/&gt;&lt;text x='50%' y='55%' font-size='" +
      w / 12 + "' text-anchor='middle'&gt;" + name + "&lt;/text&gt;&lt;/svg&gt;";
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    names.set(url, name);
    return url;
  }
  for (const el of document.querySelectorAll("[data-srcset]")) {
    el.srcset = el.dataset.srcset.replace(/\\S+\\.[a-z]+/g, file);
  }

  addEventListener("load", () =&gt; {
    for (const img of document.images) console.log(img.id + ": " + img.width + " px wide");
  });
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>badge: 200 px wide, card: 400 px wide, list: 600 px wide</code></li>
    <li data-choice="b"><code>badge: 100 px wide, card: 100 px wide, list: 150 px wide</code></li>
    <li data-choice="c"><code>badge: 100 px wide, card: 100 px wide, list: 300 px wide</code></li>
    <li data-choice="d"><code>badge: 200 px wide, card: 100 px wide, list: 150 px wide</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Every file is drawn at its pixel width divided by its density. The
      badge is a 2x file, so 200 &divide; 2 = 100. The card's 400-pixel
      file fills a 100-pixel slot, so its density is 4 and it is drawn
      400 &divide; 4 = 100 wide. Both conditions in the list's
      <code>sizes</code> match; the first wins, so the slot is 150, not
      300. With no CSS width, the slot is the drawn width.
    </p>
  </div>
</div>
<p class="sub">
  The previews have no image files, so each ends with this script: it
  draws a labelled SVG for every name in <code>data-srcset</code>, at the
  pixel size in its name, and copies the list into <code>srcset</code>;
  the choice is then the browser's. It uses <code>blob:</code> URLs rather
  than <code>data:</code> URLs because Chromium takes the largest
  <code>data:</code> candidate every time, apparently treating it as
  already downloaded: the cache preference of the next section.
</p>

<h3>How the browser picks a candidate</h3>
<p>
  The selection is a short pipeline, run when the image is first seen and
  again when the viewport or the attributes change:
</p>
<ol>
  <li>
    <b>Find the source set.</b> For a plain <code>img</code>, that is its
    <code>srcset</code>, plus <code>src</code> as a 1x candidate when the
    rules above allow it. Inside <code>picture</code>, the first matching
    <code>source</code> supplies it instead (later in this chapter).
  </li>
  <li><b>Evaluate <code>sizes</code></b> to get the slot, in CSS pixels.</li>
  <li>
    <b>Turn every w into a density</b>: file width &divide; slot. An x
    descriptor is a density already.
  </li>
  <li><b>Drop candidates that repeat a density</b>, keeping the first.</li>
  <li>
    <b>Choose by DPR.</b> The standard leaves this step to the browser. In
    practice it takes the smallest density at least the DPR, or the
    largest candidate when none is dense enough. It may bend the rule:
    Chromium uses a larger candidate already in its cache, and a browser
    may weigh a data-saving setting. Widening the window can fetch a bigger
    candidate; narrowing it does not swap in a smaller file.
  </li>
  <li>
    <b>Fetch it and draw it</b> at file pixels &divide; density, so the
    layout is the same whichever file won.
  </li>
</ol>

<figure>
  <svg viewBox="0 0 700 300" class="dg" role="img" aria-label="Pipeline: viewport 390 CSS pixels goes into sizes, whose first matching entry is 100vw, giving a 390-pixel slot; times DPR 3 gives 1170 pixels needed; on a ruler of candidates 400, 800, 1200, 1600 and 2400 pixels, 1200 is the smallest at or above 1170 and is chosen.">
    <g class="rough">
      <rect class="box" x="20" y="20" width="150" height="58" rx="8" />
      <rect class="box" x="200" y="20" width="200" height="58" rx="8" />
      <rect class="box" x="430" y="20" width="250" height="58" rx="8" />
      <rect class="box" x="102" y="186" width="52" height="30" rx="4" />
      <rect class="box" x="210" y="186" width="52" height="30" rx="4" />
      <rect class="boxg" x="318" y="186" width="52" height="30" rx="4" />
      <rect class="box" x="426" y="186" width="52" height="30" rx="4" />
      <rect class="box" x="642" y="186" width="52" height="30" rx="4" />
    </g>
    <line class="ln" x1="170" y1="49" x2="196" y2="49" marker-end="url(#arrow)" />
    <line class="ln" x1="400" y1="49" x2="426" y2="49" marker-end="url(#arrow)" />
    <text class="lbl" x="95" y="44" text-anchor="middle" style="font-size:14px">viewport</text>
    <text class="sm" x="95" y="64" text-anchor="middle">390 CSS px</text>
    <text class="lbl" x="300" y="44" text-anchor="middle" style="font-size:14px">sizes: first match</text>
    <text class="sm" x="300" y="64" text-anchor="middle">100vw, so slot = 390 px</text>
    <text class="lbl" x="555" y="44" text-anchor="middle" style="font-size:14px">&#215; DPR 3</text>
    <text class="sm" x="555" y="64" text-anchor="middle">1170 image pixels needed</text>
    <line class="ln" x1="20" y1="160" x2="690" y2="160" />
    <text class="sm" x="20" y="150">0</text>
    <line class="ln" x1="128" y1="154" x2="128" y2="166" />
    <line class="ln" x1="236" y1="154" x2="236" y2="166" />
    <line class="ln" x1="344" y1="154" x2="344" y2="166" />
    <line class="ln" x1="452" y1="154" x2="452" y2="166" />
    <line class="ln" x1="668" y1="154" x2="668" y2="166" />
    <line class="lnr" x1="336" y1="100" x2="336" y2="156" marker-end="url(#arrow)" />
    <text class="sm rd" x="336" y="94" text-anchor="middle">1170 needed</text>
    <text class="sm" x="128" y="206" text-anchor="middle">400</text>
    <text class="sm" x="236" y="206" text-anchor="middle">800</text>
    <text class="sm gr" x="344" y="206" text-anchor="middle">1200</text>
    <text class="sm" x="452" y="206" text-anchor="middle">1600</text>
    <text class="sm" x="668" y="206" text-anchor="middle">2400</text>
    <text class="sm" x="128" y="236" text-anchor="middle">1.03x</text>
    <text class="sm" x="236" y="236" text-anchor="middle">2.05x</text>
    <text class="sm gr" x="344" y="236" text-anchor="middle">3.08x</text>
    <text class="sm" x="452" y="236" text-anchor="middle">4.10x</text>
    <text class="sm" x="668" y="236" text-anchor="middle">6.15x</text>
    <text class="sm" x="360" y="276" text-anchor="middle">Candidates by width, with their density in a 390-px slot. The smallest at or above DPR 3 wins: 1200w.</text>
  </svg>
  <figcaption>The selection pipeline on a phone 390 CSS pixels wide with DPR 3. sizes turns the viewport into a slot, the DPR turns the slot into a pixel count, and the candidates are compared by density.</figcaption>
</figure>

<h4>Dry run: one srcset, five screens</h4>
<p>
  The poha image above, with candidates 400w, 800w, 1200w, 1600w and
  2400w and <code>sizes="(min-width: 1000px) 400px, (min-width: 600px)
  50vw, 100vw"</code>, on five screens. The last row is the same laptop
  with <code>sizes</code> left out.
</p>
<table>
  <tr><th>Screen</th><th>Viewport</th><th>Entry that matches</th><th>Slot</th><th>DPR</th><th>Pixels needed</th><th>Densities</th><th>Picked</th></tr>
  <tr><td>Phone</td><td>390</td><td><code>100vw</code> (neither condition)</td><td>390</td><td>3</td><td>1170</td><td>400w 1.03, 800w 2.05, 1200w 3.08</td><td><b>1200w</b></td></tr>
  <tr><td>Tablet</td><td>768</td><td><code>(min-width: 600px) 50vw</code></td><td>384</td><td>2</td><td>768</td><td>400w 1.04, 800w 2.08</td><td><b>800w</b></td></tr>
  <tr><td>Laptop</td><td>1440</td><td><code>(min-width: 1000px) 400px</code></td><td>400</td><td>2</td><td>800</td><td>400w 1.00, 800w 2.00</td><td><b>800w</b>, exactly 2x</td></tr>
  <tr><td>Monitor</td><td>1440</td><td><code>(min-width: 1000px) 400px</code></td><td>400</td><td>1</td><td>400</td><td>400w 1.00</td><td><b>400w</b></td></tr>
  <tr><td>Laptop, no sizes</td><td>1440</td><td>default <code>100vw</code></td><td>1440</td><td>2</td><td>2880</td><td>largest is 2400w at 1.67</td><td><b>2400w</b>, none dense enough</td></tr>
</table>
<p class="sub">
  Densities are listed up to the winner. Compare the two laptop rows: the
  same image drawn 400 pixels wide, but without <code>sizes</code> the
  browser assumes it fills the viewport and downloads 2400 &times; 1600 =
  3.84 million pixels instead of 800 &times; 533 = 0.43 million, about nine
  times as many. All five rows match what
  Chromium picked when this markup was tested.
</p>
<p>
  The rule in step 5 is short enough to write and run:
</p>
<div class="try">
  <pre><code>function pick(widths, slot, dpr) {
  for (const w of widths) {
    if (w / slot &gt;= dpr) return w;      <span class="c">// widths are sorted, so the first is the smallest</span>
  }
  return widths[widths.length - 1];      <span class="c">// nothing dense enough: take the largest</span>
}

const widths = [400, 800, 1200, 1600, 2400];
console.log("phone  ", pick(widths, 390, 3));
console.log("tablet ", pick(widths, 384, 2));
console.log("laptop ", pick(widths, 400, 2));
console.log("no sizes", pick(widths, 1440, 2));</code></pre>
</div>
<p class="sub">
  Try a DPR of 2.625, common on Android phones. The exercises build the
  full version, with the <code>src</code> and duplicate rules.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function pick(widths, slot, dpr) {
  for (const w of widths) if (w / slot &gt;= dpr) return w;
  return widths[widths.length - 1];
}
const widths = [400, 800, 1200, 1600];

console.log(pick(widths, 360, 2));
console.log(pick(widths, 360, 3));
console.log(pick(widths, 600, 3));
console.log(pick(widths, 1200, 1));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>800, 1200, 1600, 1200</code></li>
    <li data-choice="b"><code>400, 800, 1600, 1200</code></li>
    <li data-choice="c"><code>800, 1200, 1600, 1600</code></li>
    <li data-choice="d"><code>720, 1080, 1800, 1200</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A 360 slot at DPR 2 needs 720 pixels, and 800 is the first file at
      least that wide; at DPR 3 it needs 1080, so 1200. A 600 slot at DPR
      3 needs 1800, more than any file, so the largest, 1600. The last
      call needs exactly 1200, and <code>&gt;=</code> accepts an exact
      match. The function returns file widths, never the pixel counts
      themselves.
    </p>
  </div>
</div>

<p>
  The same markup in a real browser. The preview's viewport is the frame's
  width, and its DPR is your screen's:
</p>
<div class="try" data-run="html">
  <pre><code>&lt;style&gt;
  <span class="c">/* the CSS that sizes describes */</span>
  #hero { width: 100%; height: auto; }
  @media (min-width: 600px) { #hero { width: 50vw; } }
  @media (min-width: 1000px) { #hero { width: 400px; } }
&lt;/style&gt;
&lt;img id="hero" alt="A bowl of poha"
     sizes="(min-width: 1000px) 400px, (min-width: 600px) 50vw, 100vw"
     data-srcset="poha-400x267.jpg 400w, poha-800x533.jpg 800w,
                  poha-1200x800.jpg 1200w, poha-1600x1067.jpg 1600w,
                  poha-2400x1600.jpg 2400w"&gt;

&lt;script&gt;
  const names = new Map();
  function file(name) {
    const [w, h] = name.split("-").pop().split(".")[0].split("x");
    const svg = "&lt;svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h +
      "'&gt;&lt;rect width='100%' height='100%' fill='#cfe0f1'/&gt;&lt;text x='50%' y='55%' font-size='" +
      w / 12 + "' text-anchor='middle'&gt;" + name + "&lt;/text&gt;&lt;/svg&gt;";
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    names.set(url, name);
    return url;
  }
  for (const el of document.querySelectorAll("[data-srcset]")) {
    el.srcset = el.dataset.srcset.replace(/\\S+\\.[a-z]+/g, file);
  }

  addEventListener("load", () =&gt; {
    const img = document.getElementById("hero");
    console.log("viewport " + innerWidth + " CSS px, devicePixelRatio " + devicePixelRatio);
    console.log("slot from sizes: " + img.naturalWidth + " px, drawn by CSS: " + img.width + " px");
    console.log("picked: " + names.get(img.currentSrc));
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  <code>currentSrc</code> is the URL of the candidate that won, and
  <code>naturalWidth</code> is the file's width divided by its density,
  which for a w descriptor is the slot. It matches the drawn width, give
  or take the frame's padding, because sizes was written from the CSS.
  Change <code>sizes</code> to <code>100px</code>: CSS draws the same box
  from a smaller, stretched file. Delete <code>sizes</code> and, in a frame
  600 pixels or wider, <code>100vw</code> fetches more than the box needs.
</p>

<h3>sizes="auto" for lazy images</h3>
<p>
  A lazy image does not start downloading until it nears the viewport,
  long after layout, so the browser <em>can</em> measure it. The standard
  added a keyword for that:
</p>
<pre><code>&lt;img loading="lazy" width="600" height="400"
     sizes="auto, (min-width: 1000px) 33vw, 100vw"
     srcset="card-300.jpg 300w, card-600.jpg 600w, card-1200.jpg 1200w"
     src="card-600.jpg" alt="..."&gt;</code></pre>
<p>
  <code>auto</code> means "use the width the image was laid out at".
  It must be the first entry, and it only counts on an image with
  <code>loading="lazy"</code>; on any other image it is skipped. A browser
  that does not know the keyword treats it as an invalid entry and moves
  on, so a hand-written list follows it as the fallback. Chromium-based
  browsers support it; check current support for the others.
</p>
<p>
  The image needs a width that does not depend on its file, from CSS or
  from <code>width</code> and <code>height</code>, so its box has a real
  width before anything loads. And it cannot help images visible when the
  page opens, which should not be lazy: the hero still needs a
  hand-written <code>sizes</code>.
</p>

<h3>picture and source: art direction with media</h3>
<p>
  For art direction, wrap the <code>img</code> in a <code>picture</code>
  and put a <code>source</code> before it for each alternative crop:
</p>
<pre><code>&lt;picture&gt;
  &lt;source media="(max-width: 599px)"
          srcset="team-square-600.jpg 600w, team-square-1200.jpg 1200w"
          sizes="100vw" width="1200" height="1200"&gt;
  &lt;img src="team-wide-1600.jpg"
       srcset="team-wide-1200.jpg 1200w, team-wide-1600.jpg 1600w, team-wide-2400.jpg 2400w"
       sizes="(min-width: 1000px) 960px, 100vw"
       alt="The six of us on the office steps" width="2400" height="1000"&gt;
&lt;/picture&gt;</code></pre>
<p>
  The browser walks the <code>source</code> children in order and takes
  the <b>first</b> whose <code>media</code> matches (a source with no
  media always matches). Its <code>srcset</code> and <code>sizes</code>
  become the source set, and the pipeline from the previous section picks
  a file from it. If no source matches, the <code>img</code>'s own
  srcset and src are used. A source without a <code>srcset</code> is
  skipped.
</p>
<p>
  Inside one srcset the browser has freedom: a cached denser file, a
  lighter one to save data. A <code>media</code> condition gives it none:
  once it matches, that source's files are the only candidates. That is
  right for art direction, and it is why resolution switching does not
  belong in <code>media</code>: a fixed rule would replace the browser's
  judgement, ignoring DPR and cache.
</p>
<p>
  Each source carries its own <code>srcset</code> and <code>sizes</code>,
  so the techniques combine: media picks the crop, srcset its resolution.
  Keep the conditions in step with your CSS breakpoints (<a href="/css/css-responsive-basics">Responsive basics</a>
  covers media queries); a crop that switches at 600 pixels while the
  layout switches at 640 gives a 40-pixel band with the wrong picture.
</p>

<div class="try" data-run="html">
  <pre><code>&lt;picture&gt;
  &lt;source media="(max-width: 500px)" width="600" height="600"
          data-srcset="team-square-600x600.jpg"&gt;
  &lt;img id="team" alt="The team on the office steps" width="1200" height="500"
       style="width: 100%; height: auto" data-srcset="team-wide-1200x500.jpg"&gt;
&lt;/picture&gt;

&lt;script&gt;
  const names = new Map();
  function file(name) {
    const [w, h] = name.split("-").pop().split(".")[0].split("x");
    const svg = "&lt;svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h +
      "'&gt;&lt;rect width='100%' height='100%' fill='#cfe0f1'/&gt;&lt;text x='50%' y='55%' font-size='" +
      w / 12 + "' text-anchor='middle'&gt;" + name + "&lt;/text&gt;&lt;/svg&gt;";
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    names.set(url, name);
    return url;
  }
  for (const el of document.querySelectorAll("[data-srcset]")) {
    el.srcset = el.dataset.srcset.replace(/\\S+\\.[a-z]+/g, file);
  }

  addEventListener("load", () =&gt; {
    const img = document.getElementById("team");
    console.log("viewport " + innerWidth + " px: " + names.get(img.currentSrc) +
      ", drawn " + img.width + " x " + img.height);
  });
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  A wide frame shows the wide crop; a phone, the square one. To flip it,
  change the condition to <code>(max-width: 5000px)</code> or
  <code>(max-width: 5px)</code> and run again. The box changes shape
  because each crop brings its own <code>width</code> and
  <code>height</code>.
</p>

<h3>Format fallback with type</h3>
<p>
  The smaller job for <code>picture</code> is the file format. AVIF and
  WebP usually compress photos noticeably better than JPEG; current major
  browsers support both, older ones do not, and new formats keep
  arriving. A <code>source</code> whose <code>type</code> the browser does
  not support is skipped without a download:
</p>
<pre><code>&lt;picture&gt;
  &lt;source type="image/avif" srcset="photo-800.avif 800w, photo-1600.avif 1600w"
          sizes="(min-width: 1000px) 50vw, 100vw"&gt;
  &lt;source type="image/webp" srcset="photo-800.webp 800w, photo-1600.webp 1600w"
          sizes="(min-width: 1000px) 50vw, 100vw"&gt;
  &lt;img src="photo-800.jpg" srcset="photo-800.jpg 800w, photo-1600.jpg 1600w"
       sizes="(min-width: 1000px) 50vw, 100vw"
       alt="The harbour at dawn" width="1600" height="900"&gt;
&lt;/picture&gt;</code></pre>
<p>
  Put the best-compressing format first, because the first supported one
  wins. Every source repeats the same <code>sizes</code>. <code>media</code>
  and <code>type</code> can share a source, which is used only when both
  pass, but the combinations multiply: two crops in three formats is six
  sets of files, one reason image CDNs are popular.
</p>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the console output in a current browser</p>
  <pre><code>&lt;picture&gt;
  &lt;source type="image/x-future" data-srcset="photo-800x450.future"&gt;
  &lt;source type="image/avif" data-srcset="photo-800x450.avif"&gt;
  &lt;source type="image/webp" data-srcset="photo-800x450.webp"&gt;
  &lt;img id="photo" alt="Harbour at dawn" width="800" height="450"
       data-srcset="photo-800x450.jpg"&gt;
&lt;/picture&gt;

&lt;script&gt;
  const names = new Map();
  function file(name) {
    const [w, h] = name.split("-").pop().split(".")[0].split("x");
    const svg = "&lt;svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h +
      "'&gt;&lt;rect width='100%' height='100%' fill='#cfe0f1'/&gt;&lt;text x='50%' y='55%' font-size='" +
      w / 12 + "' text-anchor='middle'&gt;" + name + "&lt;/text&gt;&lt;/svg&gt;";
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    names.set(url, name);
    return url;
  }
  for (const el of document.querySelectorAll("[data-srcset]")) {
    el.srcset = el.dataset.srcset.replace(/\\S+\\.[a-z]+/g, file);
  }

  addEventListener("load", () =&gt; {
    console.log(names.get(document.getElementById("photo").currentSrc));
  });
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>photo-800x450.future</code></li>
    <li data-choice="b"><code>photo-800x450.avif</code></li>
    <li data-choice="c"><code>photo-800x450.webp</code></li>
    <li data-choice="d"><code>photo-800x450.jpg</code></li>
  </ul>
  <div class="predict__why">
    <p>
      No browser supports the made-up <code>image/x-future</code>, so that
      source is skipped without a download. Current browsers support
      AVIF, and the first supported source wins. The choice uses the
      <code>type</code> attribute alone: the stand-ins are really SVGs.
      A browser without AVIF would print the WebP name.
    </p>
  </div>
</div>

<h3>The img is the one that renders</h3>
<p>
  The <code>source</code> elements are lists of URLs with conditions;
  <code>picture</code> is a wrapper that renders like an inline
  <code>span</code>; the <code>img</code> does everything else. The
  winning file becomes the img's <code>currentSrc</code>; the img fires
  <code>load</code> and <code>error</code>; CSS must target the img, so a
  width on <code>picture</code> alone does not size the image. A
  <code>picture</code> without an <code>img</code> displays nothing.
</p>
<table>
  <tr><th>Attribute</th><th>Goes on</th><th>Why</th></tr>
  <tr><td><code>alt</code></td><td><code>img</code> only</td><td>One text alternative for every candidate, so every crop must show the same thing</td></tr>
  <tr><td><code>loading</code>, <code>decoding</code>, <code>fetchpriority</code></td><td><code>img</code> only</td><td>They describe the one image request, whichever file it is for</td></tr>
  <tr><td><code>class</code>, <code>style</code>, event handlers</td><td><code>img</code></td><td>The img is the box that is drawn and that fires events</td></tr>
  <tr><td><code>srcset</code>, <code>sizes</code></td><td>both</td><td>Each source has its own files; the img's are the fallback</td></tr>
  <tr><td><code>width</code>, <code>height</code></td><td><code>img</code>, and a <code>source</code> whose crop has another shape</td><td>They set the reserved aspect ratio</td></tr>
  <tr><td><code>media</code>, <code>type</code></td><td><code>source</code> only</td><td>They decide whether that source is used at all</td></tr>
</table>
<p>
  In art direction, a square crop that leaves out half the people still
  has the img's one <code>alt</code>, so write it for what every crop
  shows. An <code>alt</code> on a <code>source</code> is ignored.
</p>

<h3>Aspect ratio from width and height</h3>
<p>
  <a href="/html/html-links-images-media">Links, images &amp; media</a> showed that <code>width</code> and <code>height</code> become an
  aspect ratio reserved before any file arrives. With several candidates
  the ratio still comes from the attributes, so every candidate in one
  srcset must have the same shape; the largest file's pixels are the
  usual pair. If one is cropped differently, the box is reserved at one
  shape and, once that file loads, <code>height: auto</code> switches to
  the file's shape: a layout shift on the devices that got the odd file.
</p>
<p>
  Art direction changes the shape on purpose, so <code>source</code>
  accepts its own <code>width</code> and <code>height</code>: when a source
  is chosen, its pair sets the reserved ratio, as the square and 12:5
  boxes in the try block above showed. Current major browsers support
  this; without it, the square crop would reserve the wide ratio and then
  jump.
</p>

<h3>Making the variants: build steps and image CDNs</h3>
<p>Somebody has to produce these files, usually in one of two ways.</p>
<ul>
  <li>
    <b>At build time.</b> A script or a framework's image component
    resizes each master into widths and formats and writes the
    <code>srcset</code>. Most leave <code>sizes</code> to you, since only
    you know the layout, and some fall back to x descriptors or a
    full-width default without it: check the generated markup.
  </li>
  <li>
    <b>With an image CDN.</b> You upload one master and ask for variants
    in the URL, in the style of <code>poha.jpg?w=800&amp;fm=avif</code>;
    each is made on first request and cached. Many CDNs pick the format
    from the request's <code>Accept</code> header, where browsers list the
    types they support, so a plain <code>img</code> gets AVIF without
    <code>picture</code>. The response must then carry
    <code>Vary: Accept</code>, or a shared cache could hand AVIF to a
    browser that asked for JPEG.
  </li>
</ul>
<h4>How many widths</h4>
<p>
  The smallest candidate covers the smallest slot at 1x; the largest
  covers the largest slot at the highest DPR you will serve. In between,
  the spacing sets the waste. If the
  winner's density is <i>d</i> and the screen needs <i>r</i>, the file has
  (<i>d</i> / <i>r</i>)<sup>2</sup> times the pixels needed, since both
  width and height scale. With neighbouring widths a factor <i>k</i>
  apart, the worst case is just above a candidate, where the next one up
  wins at almost <i>k</i>: up to <i>k</i><sup>2</sup> times the pixels.
  Steps of 1.5 waste at most 2.25 times; a gap from 400w straight to
  2400w can waste 36 times. That is the cost of "too few candidates".
</p>
<p>
  The top end costs too. A 3x file has 2.25 times the pixels of a 2x one
  for a difference many people cannot see at normal viewing distance, so
  some large sites stop at about 2x. You cap it by offering nothing wider
  than the largest slot times 2: a 3x screen then takes the largest
  candidate, the dry run's "none dense enough" row used on purpose. The
  last exercise generates a width list from these rules.
</p>

<h3>Preloading a responsive image</h3>
<p>
  <a href="/html/html-performance">Performance</a> covers when to preload
  and how <code>fetchpriority</code> works. What belongs here is what a
  preload must say when the image is responsive. A plain preload names
  one file:
</p>
<pre><code>&lt;link rel="preload" as="image" href="poha-1200.jpg"&gt;   <span class="c">&lt;!-- one file for every screen --&gt;</span></code></pre>
<p>
  On a monitor that needs 400, that fetches 1200, then the img picks 400w
  and downloads a second file. <code>link</code> has the same pair of
  attributes as <code>img</code>:
</p>
<pre><code>&lt;link rel="preload" as="image" fetchpriority="high"
      imagesrcset="poha-400.jpg 400w, poha-800.jpg 800w, poha-1200.jpg 1200w,
                   poha-1600.jpg 1600w, poha-2400.jpg 2400w"
      imagesizes="(min-width: 1000px) 400px, (min-width: 600px) 50vw, 100vw"&gt;</code></pre>
<ul>
  <li>
    <b>Copy srcset and sizes exactly.</b> The link and the img run the
    same selection; any difference can pick two files.
  </li>
  <li>
    <b>Leave out <code>href</code>,</b> so a browser that does not
    understand <code>imagesrcset</code> fetches nothing, not the wrong file.
  </li>
  <li>
    <b>Art direction needs one link per crop</b>, each with a
    <code>media</code> attribute, and the conditions must not overlap,
    for example <code>(max-width: 599px)</code> and
    <code>(min-width: 600px)</code>, or both crops download.
  </li>
  <li>
    <b>Format fallback preloads badly.</b> A link with
    <code>type="image/avif"</code> is skipped where AVIF is unsupported,
    but a second one for WebP is also fetched where both are. Preload one
    format, or let a CDN negotiate.
  </li>
</ul>
<p>
  An img in the HTML that is not lazy is found by the preload scanner
  anyway, and <code>fetchpriority="high"</code> on it is often enough.
  Preloads are for images discovered late: a CSS background, or an image
  inserted by script.
</p>

<h3>Background images and image-set()</h3>
<p>
  A CSS background is not in the HTML, so <code>srcset</code> and
  <code>picture</code> cannot reach it. CSS has its own candidate list,
  <code>image-set()</code>, with density descriptors and an optional
  <code>type()</code>:
</p>
<pre><code>.hero {
  background-image: url("hero-1200.jpg");   <span class="c">/* for browsers without image-set() */</span>
  background-image: image-set(
    "hero-1200.avif" 1x type("image/avif"),
    "hero-2400.avif" 2x type("image/avif"),
    "hero-1200.jpg" 1x,
    "hero-2400.jpg" 2x
  );
}</code></pre>
<p>
  There is no w-and-sizes form: CSS knows the layout, so media queries
  choose the drawn size and <code>image-set()</code> only the density.
  Current major browsers support the unprefixed function; older code shows
  <code>-webkit-image-set()</code>. It belongs to
  <a href="/css/css-backgrounds-borders">Backgrounds &amp; borders</a>. An
  image that is content, that needs <code>alt</code> or an early start,
  belongs in an <code>img</code>, not a background.
</p>

<h3>Common mistakes</h3>
<table>
  <tr><th>Mistake</th><th>What you see</th><th>Fix</th></tr>
  <tr><td>No <code>sizes</code>, or <code>100vw</code>, on a column image</td><td>Thumbnails several times too wide; audits flag them</td><td>Write <code>sizes</code> from the CSS</td></tr>
  <tr><td><code>sizes</code> left behind by a redesign</td><td>The same waste, or soft images</td><td>Change it with the layout CSS</td></tr>
  <tr><td>Too few candidates, such as 400w and 2400w</td><td>Most devices take the huge one</td><td>Steps of about 1.3 to 1.5</td></tr>
  <tr><td>x descriptors on a fluid image</td><td>Phones get desktop-sized files</td><td>w descriptors and <code>sizes</code></td></tr>
  <tr><td><code>picture</code> with <code>media</code> just to switch resolution</td><td>More markup, no DPR or cache awareness</td><td>One <code>img</code> with srcset and sizes</td></tr>
  <tr><td>A w value that does not match the file</td><td>Blurry picks, or a wrong drawn size</td><td>Generate descriptors from the files</td></tr>
  <tr><td><code>alt</code>, <code>loading</code> or a class on <code>source</code></td><td>Ignored</td><td>Move them to the <code>img</code></td></tr>
  <tr><td>Candidates of different shapes in one srcset</td><td>Layout shift on some devices</td><td>Other shapes go in a <code>source</code> with its own width and height</td></tr>
  <tr><td>A preload that does not match the img</td><td>The hero requested twice</td><td>Copy srcset and sizes; no <code>href</code></td></tr>
</table>

<h3>Interview questions</h3>

<h4>1. What do srcset and sizes do, and why can't the browser work out sizes itself?</h4>
<p>
  <b>Model answer.</b> "<code>srcset</code> lists the files and how wide
  each is; <code>sizes</code> says how wide the image will be drawn at each
  viewport width. The browser divides each file's width by the drawn width
  to get a density and picks one that matches the device pixel ratio. It
  needs <code>sizes</code> because the preload scanner starts downloads
  before CSS and layout, when it knows the viewport and DPR but not my
  grid."
</p>
<p>
  <b>Follow-up: what happens if sizes is missing?</b> "The browser assumes
  <code>100vw</code>. That is right for a full-width banner. For a card in
  a three-column grid it downloads a file about three times too wide, nine
  times the pixels. It is the most common responsive-image bug, and
  performance audits flag it."
</p>

<h4>2. Which file does a 390-pixel phone at DPR 3 download?</h4>
<pre><code>&lt;img srcset="p-400.jpg 400w, p-800.jpg 800w, p-1200.jpg 1200w, p-1600.jpg 1600w"
     sizes="(min-width: 600px) 50vw, 100vw" src="p-800.jpg" alt="..."&gt;</code></pre>
<p>
  <b>Model answer.</b> "390 is under 600, so the first entry does not
  match and the default <code>100vw</code> gives a 390-pixel slot. At DPR
  3 that needs 1170 image pixels. The densities are about 1.03, 2.05,
  3.08 and 4.1; the smallest at least 3 is <code>p-1200.jpg</code>. A
  browser may still use a larger file it already has cached."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Two wrong answers are common. "<code>p-400.jpg</code>, because the
  phone is 390 wide" forgets the DPR. "It depends on the CSS width"
  forgets the timing: the browser chooses from <code>sizes</code> before
  CSS exists, so if CSS disagrees with sizes, sizes wins the download and
  CSS only scales the result.
</div>
<p>
  <b>Follow-up: the user turns the phone sideways to 844 pixels.</b> "Now
  <code>(min-width: 600px)</code> matches, so the slot is 50vw, 422
  pixels, and DPR 3 needs 1266. 1200 is only 2.84x, so the browser can
  fetch <code>p-1600.jpg</code> at 3.79x. Turning back does not swap the
  smaller file in again; the browser keeps the larger one it has."
</p>

<h4>3. When do you use picture instead of srcset on img?</h4>
<p>
  <b>Model answer.</b> "For two jobs. Art direction, when a layout needs
  a different crop: a <code>source</code> with <code>media</code>, and
  the browser must use the first one that matches. Format fallback: a
  <code>source</code> per format with <code>type</code>, best first, and
  the browser skips the ones it cannot decode. For the same picture at
  different resolutions I use one img with srcset and sizes."
</p>
<p>
  <b>Follow-up: why not picture with media queries for resolutions?</b>
  "Media is binding and srcset is advice. With media I pick by viewport
  width only, ignoring DPR, and the browser cannot reuse a cached larger
  file or save data. More markup for a worse choice. Either way alt,
  width, height and loading stay on the img."
</p>

<h4>4. The LCP image is responsive. How do you preload it?</h4>
<p>
  <b>Model answer.</b> "Often I don't need to: if the img is in the HTML
  and not lazy, the preload scanner finds it, and
  <code>fetchpriority="high"</code> raises it. If it is discovered late, I
  add <code>link rel="preload" as="image"</code> with
  <code>imagesrcset</code> and <code>imagesizes</code> copied exactly from
  the img and no <code>href</code>, so that the link and the img pick the
  same file and old browsers fetch nothing extra."
</p>
<p>
  <b>Follow-up: how do you check it worked?</b> "The network panel should
  show the hero once, early. In the console, <code>$0.currentSrc</code> on
  the selected img shows the winner, and <code>naturalWidth</code> against
  the drawn width shows whether sizes matches the CSS. I check a few
  widths and DPRs with device emulation, since one laptop is one row of
  the table."
</p>

<p><b>How to recognise a responsive-images question in the wild:</b></p>
<ul>
  <li>An audit warning about improperly sized images or next-generation formats.</li>
  <li>Images sharp on a monitor but soft on a laptop or phone: a missing high-density candidate.</li>
  <li>A grid of small thumbnails, each a file of 2000 pixels or more.</li>
  <li>The same hero image requested twice in the network panel.</li>
  <li>A design that shows a different crop at a breakpoint.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "srcset says what files
  I have, sizes says how wide the image will be, and the browser does the
  maths with the screen's pixel ratio, before layout. Same picture at
  different sizes is srcset and sizes; a different crop is picture with
  media, which the browser must obey; a different format is picture with
  type, best first. Whatever wins, the img renders it, so alt and the
  dimensions live on the img."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Tell resolution switching from art direction, and say which one the browser decides and which one the author decides.</li>
    <li>Explain why the browser needs <code>sizes</code>, in terms of the preload scanner and layout.</li>
    <li>Given a viewport, a <code>sizes</code> list, a DPR and candidate widths, work out the slot, the densities and the file, by hand.</li>
    <li>Say what the slot is when <code>sizes</code> is missing, and what that costs for a card in a three-column grid.</li>
    <li>Explain why an image with only a 2x candidate and no CSS is drawn at half its file's width.</li>
    <li>Write a <code>picture</code> for two crops and three formats, and say which attributes go on the img.</li>
    <li>Say what <code>sizes="auto"</code> needs to work and why it cannot help the hero image.</li>
    <li>Write a preload for a responsive hero that downloads exactly one file.</li>
  </ul>
</div>`,
};
