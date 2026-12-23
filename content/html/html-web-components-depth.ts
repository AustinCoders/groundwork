import type { Chapter } from "../types";

export const htmlWebComponentsDepth: Chapter = {
  id: "html-web-components-depth",
  num: "A4",
  title: "Web components in depth",
  short: "Web components in depth",
  levels: ["advanced"],
  prerequisites: ["html-web-components-intro", "html-constraint-validation", "html-accessibility-depth"],
  practice: [
    "ex-htmlwcd-rating-validity",
    "ex-htmlwcd-form-entries",
    "ex-htmlwcd-exportparts",
    "ex-htmlwcd-host-cascade",
  ],
  ready: true,
  subtitle:
    "Custom elements that join forms, speak to assistive tech, take styles from outside, render on the server and load on demand.",
  body: `<h3>What the intro left open</h3>
<p>
  <a href="/html/html-web-components-intro">Web components (intro)</a>
  built a note card: a class registered under a hyphenated name, the
  four lifecycle callbacks, upgrades, templates, shadow roots, slots,
  and events across the boundary. This chapter assumes all of that and
  picks up the gaps that decide whether a component is fit for a design
  system:
</p>
<ul>
  <li><b>Forms.</b> A <code>&lt;star-rating&gt;</code> inside a
  <code>&lt;form&gt;</code> submits nothing, never blocks submission
  when required, and ignores the reset button.</li>
  <li><b>Accessibility.</b> It has no role, no accessible name, and a
  page's <code>&lt;label for&gt;</code> cannot reach an input inside its
  shadow tree.</li>
  <li><b>Styling from outside.</b> Custom properties cross the boundary,
  but restyling one inner piece needs more.</li>
  <li><b>Server rendering.</b> A shadow root built in the constructor
  does not exist until JavaScript runs.</li>
  <li><b>Scale.</b> Loading every component up front, two versions of a
  library on one page, and testing behaviour that lives behind a
  boundary.</li>
</ul>
<p>
  One component runs through the chapter: a star rating that behaves
  like a native form control.
</p>

<h3>Form-associated custom elements</h3>
<p>
  Native controls are tied to their form by the browser. The form
  collects their values on submit, asks each one whether it is valid,
  resets them, and disables them inside a disabled
  <code>&lt;fieldset&gt;</code>. An autonomous custom element gets none
  of this. To take part, it makes two declarations:
</p>
<pre><code>class StarRating extends HTMLElement {
  static formAssociated = true;          <span class="c">// 1. "I am a form control"</span>
  #internals;

  constructor() {
    super();
    this.#internals = this.attachInternals();   <span class="c">// 2. my private handle</span>
  }
}</code></pre>
<p>
  <code>static formAssociated = true</code> is read once, when
  <code>define</code> runs, just like <code>observedAttributes</code>.
  It makes the element <b>form-associated</b>: it gets a form owner (the
  nearest ancestor <code>&lt;form&gt;</code>, or the one its
  <code>form="id"</code> attribute names), it becomes labelable, and the
  form callbacks below start to fire.
</p>
<p>
  <code>attachInternals()</code> returns an <code>ElementInternals</code>
  object, the component's side of the contract. It can be called once
  per element; a second call throws <code>NotSupportedError</code>. It
  also works on an element that is not form-associated, because the
  accessibility half of the object is useful anywhere, but then every
  form member (<code>form</code>, <code>setFormValue</code>,
  <code>setValidity</code>, and the rest) throws
  <code>NotSupportedError</code>. Keep the object in a private field:
  whoever holds it can change the element's value and validity.
</p>

<h4>setFormValue: what the form submits</h4>
<p>
  A native input submits one pair, its <code>name</code> and its value.
  A form-associated element tells the browser what to submit by calling
  <code>internals.setFormValue(value)</code> whenever its value changes.
  The value can be:
</p>
<ul>
  <li><b>a string</b> (or a <code>File</code>): submitted as one entry
  under the element's <code>name</code> attribute. With no
  <code>name</code>, or an empty one, nothing is submitted, exactly as
  for an <code>&lt;input&gt;</code>;</li>
  <li><b>a <code>FormData</code></b>: each of its entries is submitted
  under its own name, and the element's <code>name</code> attribute is
  ignored. This is how one component submits several fields, such as a
  date range with <code>from</code> and <code>to</code>;</li>
  <li><b><code>null</code></b>: nothing is submitted, like an unchecked
  checkbox.</li>
</ul>
<p>
  An optional second argument, the <b>state</b>, is what the browser
  keeps to restore the control later, for when the submitted value is
  not enough to rebuild the UI.
</p>
<p>
  As with native controls, a form-associated element that is disabled,
  either by its own <code>disabled</code> attribute or by a disabled
  <code>&lt;fieldset&gt;</code> ancestor (outside that fieldset's first
  <code>&lt;legend&gt;</code>), submits nothing.
</p>

<div class="predict" data-answer="c" data-run="html">
  <p class="predict__ask">Predict the log</p>
  <pre><code>&lt;form id="f"&gt;
  &lt;pick-one name="size"&gt;&lt;/pick-one&gt;
  &lt;pick-one&gt;&lt;/pick-one&gt;
  &lt;pick-many name="ignored"&gt;&lt;/pick-many&gt;
  &lt;pick-one name="color" disabled&gt;&lt;/pick-one&gt;
&lt;/form&gt;
&lt;script&gt;
  customElements.define("pick-one", class extends HTMLElement {
    static formAssociated = true;
    constructor() {
      super();
      this.attachInternals().setFormValue("m");
    }
  });
  customElements.define("pick-many", class extends HTMLElement {
    static formAssociated = true;
    constructor() {
      super();
      const data = new FormData();
      data.append("tag", "a");
      data.append("tag", "b");
      this.attachInternals().setFormValue(data);
    }
  });
  console.log(JSON.stringify([...new FormData(document.getElementById("f"))]));
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>[["size","m"],["","m"],["ignored","a"],["ignored","b"],["color","m"]]</code></li>
    <li data-choice="b"><code>[["size","m"],["ignored","tag"],["color","m"]]</code></li>
    <li data-choice="c"><code>[["size","m"],["tag","a"],["tag","b"]]</code></li>
    <li data-choice="d"><code>[["size","m"],["tag","a"],["tag","b"],["color","m"]]</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A string value is submitted under the element's
      <code>name</code>, so the unnamed <code>pick-one</code> contributes
      nothing. A <code>FormData</code> value submits its own entries and
      ignores <code>name="ignored"</code>. The disabled element is left
      out, as a disabled <code>&lt;input&gt;</code> would be.
    </p>
  </div>
</div>

<h4>Mirror the native API</h4>
<p>
  Form code expects <code>form</code>, <code>validity</code>,
  <code>checkValidity()</code> and friends on every control. The
  internals have them but are private, so re-expose what users need:
</p>
<pre><code>get form() { return this.#internals.form; }
get name() { return this.getAttribute("name"); }
get validity() { return this.#internals.validity; }
get validationMessage() { return this.#internals.validationMessage; }
get willValidate() { return this.#internals.willValidate; }
checkValidity() { return this.#internals.checkValidity(); }
reportValidity() { return this.#internals.reportValidity(); }</code></pre>
<p>
  <code>internals.labels</code> is a live list of the
  <code>&lt;label&gt;</code> elements that point at the element, either by
  <code>for</code> or by wrapping it. Clicking such a label clicks and
  focuses the element, which a plain custom element never gets.
</p>

<h3>Validity from the inside</h3>
<p>
  <a href="/html/html-constraint-validation">The Constraint Validation API</a>
  showed that every native control carries a <code>ValidityState</code>
  with one flag per failure, and that <code>setCustomValidity</code>
  adds a message for rules the attributes cannot express. A
  form-associated element has no attributes that the browser checks for
  it: <code>required</code> on <code>&lt;star-rating&gt;</code> means
  nothing to the browser. The component computes validity itself and
  reports it with one call:
</p>
<pre><code>internals.setValidity(flags, message, anchor);</code></pre>
<ul>
  <li><b><code>flags</code></b> is an object with any of the
  <code>ValidityState</code> flag names: <code>valueMissing</code>,
  <code>typeMismatch</code>, <code>patternMismatch</code>,
  <code>tooLong</code>, <code>tooShort</code>,
  <code>rangeUnderflow</code>, <code>rangeOverflow</code>,
  <code>stepMismatch</code>, <code>badInput</code> and
  <code>customError</code>. Flags you leave out are false. The call
  replaces the whole state; it does not merge.</li>
  <li><b><code>message</code></b> is what <code>reportValidity()</code>
  and the browser's bubble show. It is required whenever any flag is
  true: <code>setValidity({ valueMissing: true })</code> throws a
  <code>TypeError</code>.</li>
  <li><b><code>anchor</code></b>, optional, is an element inside the
  shadow tree where the browser points its bubble, such as an inner
  <code>&lt;input&gt;</code>.</li>
</ul>
<p>
  <code>setValidity({})</code> makes the element valid again. The
  browser then treats it like any control: <code>form.checkValidity()</code> includes it, a
  submit attempt is blocked and an <code>invalid</code> event fires on
  it, and it matches <code>:invalid</code> and <code>:valid</code> for
  styling.
</p>
<p>
  It is <b>barred from constraint validation</b>
  (<code>willValidate</code> false, always valid) when disabled, directly
  or by a fieldset, or when it has a <code>readonly</code> attribute; a
  readonly one is still submitted.
</p>
<p>
  Since validity is now your code, write it as a pure function: state
  in, flags and one message out. The first exercise is that reducer,
  and the component calls it after every change:
</p>
<pre><code>#sync() {
  const { flags, message } = ratingValidity(this.#state());
  this.#internals.setValidity(flags, message);
  this.#internals.setFormValue(this.#value === 0 ? null : String(this.#value));
}</code></pre>
<p>
  Call it on every path that changes the value or a rule: the setter,
  the attribute callback, user input and reset. A missed path is the
  classic bug: the value changes, the validity does not.
</p>

<h3>Custom states and :state()</h3>
<p>
  Native controls expose states to CSS through pseudo-classes such as
  <code>:checked</code> and <code>:disabled</code>. A component used to
  fake them by writing attributes such as <code>rated=""</code> on its
  own host, which anyone can remove.
</p>
<p>
  <code>internals.states</code> is a <code>CustomStateSet</code>, a
  <code>Set</code> of strings that only the component can change, and
  the <code>:state()</code> pseudo-class matches it:
</p>
<pre><code>this.#internals.states.add("rated");      <span class="c">// host now matches :state(rated)</span>
this.#internals.states.delete("rated");

<span class="c">/* inside the component */</span>
:host(:state(rated)) { color: goldenrod; }
<span class="c">/* in the page */</span>
star-rating:state(rated) { outline: 1px solid; }</code></pre>
<p>
  Use states for what the component owns and the page may style
  (<code>rated</code>, <code>open</code>, <code>loading</code>); use a
  reflected attribute for what the page sets. Early implementations used names with two leading dashes,
  <code>:--rated</code>; the standard form is <code>:state(rated)</code>,
  and the current major engines support it.
</p>

<h3>The form callbacks</h3>
<p>
  A form-associated element can define four more callbacks, which run
  synchronously like the intro's.
</p>
<table>
  <tr><th>Callback</th><th>Runs when</th><th>Typical work</th></tr>
  <tr><td><code>formAssociatedCallback(form)</code></td><td>the form owner changes: on insertion into a form, on removal (with <code>null</code>), or when the <code>form</code> attribute changes</td><td>rarely needed; <code>internals.form</code> has the answer</td></tr>
  <tr><td><code>formResetCallback()</code></td><td>the form is reset by a reset button or <code>form.reset()</code></td><td>restore the default value, form value and validity</td></tr>
  <tr><td><code>formDisabledCallback(disabled)</code></td><td>the element's disabled state changes, from its own <code>disabled</code> attribute or from a <code>&lt;fieldset&gt;</code></td><td>stop handling keys and clicks, drop out of the tab order</td></tr>
  <tr><td><code>formStateRestoreCallback(state, mode)</code></td><td>the browser restores the control, with the state given to <code>setFormValue</code>; <code>mode</code> is <code>"restore"</code> or <code>"autocomplete"</code></td><td>rebuild the value and UI from <code>state</code></td></tr>
</table>
<p>
  <code>formDisabledCallback</code> is the only reliable way to notice a
  disabled fieldset: no attribute on your element changes, so
  <code>attributeChangedCallback</code> never hears about it. Observing
  <code>disabled</code> would catch only the element's own attribute;
  the callback covers both sources. <code>:disabled</code> matches the
  host in both cases, so styles can rely on it.
</p>
<p>
  Restore is the least predictable: <code>"restore"</code> is for the
  browser bringing a page back after navigation or a restart;
  <code>"autocomplete"</code> is meant for autofill, which browsers have
  been slow to wire up. Never make it the only way a value gets set.
</p>

<h4>Dry run: the rating through one form's life</h4>
<p>
  The markup is parsed first and the class is defined afterwards, so the
  element is upgraded. The class observes <code>max</code> and
  <code>required</code>, logs from every callback, and its
  <code>#sync()</code> runs the reducer above: value 0 means "no stars",
  submits <code>null</code>, and with <code>required</code> sets
  <code>valueMissing</code>; any value from 1 adds the
  <code>rated</code> state. Its reset callback sets the value back to 0.
</p>
<pre><code>&lt;form id="f"&gt;
  &lt;star-rating id="stars" name="stars" max="5" required&gt;&lt;/star-rating&gt;
  &lt;fieldset id="fs"&gt;&lt;/fieldset&gt;
&lt;/form&gt;
&lt;script&gt;
  customElements.define("star-rating", StarRating);  <span class="c">// step 1</span>
  stars.value = 3;                                   <span class="c">// step 2</span>
  f.reset();                                         <span class="c">// step 3</span>
  fs.disabled = true;                                <span class="c">// step 4a</span>
  fs.append(stars);                                  <span class="c">// step 4b</span>
  fs.disabled = false;                               <span class="c">// step 5</span>
&lt;/script&gt;</code></pre>
<table>
  <tr><th>Step</th><th>Callbacks, in order</th><th>Value / form value</th><th>Validity</th><th>FormData of the form</th></tr>
  <tr><td>1</td><td><code>attr max null -&gt; 5</code>, <code>attr required null -&gt; ""</code>, <code>connected</code>, <code>formAssociated(f)</code></td><td>0 / <code>null</code></td><td><code>valueMissing</code>; host matches <code>:invalid</code></td><td><code>[]</code></td></tr>
  <tr><td>2</td><td>none; the setter calls <code>#sync()</code></td><td>3 / <code>"3"</code></td><td>valid; matches <code>:state(rated)</code></td><td><code>[["stars","3"]]</code></td></tr>
  <tr><td>3</td><td><code>formReset</code></td><td>0 / <code>null</code></td><td><code>valueMissing</code> again; <code>rated</code> removed</td><td><code>[]</code></td></tr>
  <tr><td>4a</td><td>none: the element is not in that fieldset yet</td><td>0 / <code>null</code></td><td>unchanged</td><td><code>[]</code></td></tr>
  <tr><td>4b</td><td><code>disconnected</code>, <code>formAssociated(null)</code>, <code>connected</code>, <code>formAssociated(f)</code>, <code>formDisabled(true)</code></td><td>0 / <code>null</code></td><td>barred: <code>willValidate</code> false, <code>checkValidity()</code> true, and <code>f.checkValidity()</code> true</td><td><code>[]</code>: disabled elements submit nothing</td></tr>
  <tr><td>5</td><td><code>formDisabled(false)</code></td><td>0 / <code>null</code></td><td><code>valueMissing</code> counts again</td><td><code>[]</code></td></tr>
</table>
<p class="sub">
  Step 1 runs the form callback after <code>connectedCallback</code>.
  Step 4b is a removal and an insertion even within one form, so the
  form owner is briefly <code>null</code>, and the required, empty
  control stops blocking the form once disabled, as a native one would.
</p>

<h3>Accessibility from inside a component</h3>
<p>
  <a href="/html/html-accessibility-depth">Accessibility in depth</a>
  covered roles, states, the keyboard contract and live regions for
  ordinary markup. A component faces one extra question: who writes the
  ARIA? A constructor may not add attributes, and attributes on the host
  belong to the page's markup anyway.
</p>

<h4>Default semantics through ElementInternals</h4>
<p>
  <code>ElementInternals</code> reflects every ARIA attribute as a
  property: <code>role</code>, <code>ariaLabel</code>,
  <code>ariaValueNow</code>, <code>ariaChecked</code>,
  <code>ariaExpanded</code> and the rest, each a string or
  <code>null</code>. Values set there are the element's <b>default
  semantics</b>, like the implicit <code>button</code> role of a
  <code>&lt;button&gt;</code>:
</p>
<pre><code>constructor() {
  super();
  this.#internals = this.attachInternals();
  this.#internals.role = "slider";
  this.#internals.ariaValueMin = "0";
}</code></pre>
<p>
  Nothing appears in the markup, and the page keeps the final word: an
  ARIA attribute it writes on the host, say
  <code>aria-label="Rate the talk"</code>, overrides the internal value
  in the accessibility tree. That is the layering of native elements:
  defaults from the component, corrections from the author.
</p>

<h4>Two shapes of control</h4>

<ol>
  <li><b>The host is the control.</b> The host takes focus
  (<code>tabIndex = 0</code>, set in <code>connectedCallback</code> if
  the page has not set one), has the role, handles the keys, and its
  shadow tree is decoration (a slider's children are presentational in
  ARIA). The rating below is built this way, and a page
  <code>&lt;label for="stars"&gt;</code> names it, because a
  form-associated host is labelable.</li>
  <li><b>A native control inside.</b> The shadow tree holds a real
  <code>&lt;input&gt;</code> or <code>&lt;button&gt;</code>, which brings
  its own role, keyboard and focus. The host must then forward focus to
  it, and the input must get a name from somewhere.</li>
</ol>
<p>
  The second shape is where <b>delegatesFocus</b> comes in:
</p>
<pre><code>this.attachShadow({ mode: "open", delegatesFocus: true });</code></pre>
<p>
  With it, <code>host.focus()</code>, a click on a non-focusable part
  of the component, and a click on the host's label all move focus to
  the first focusable element inside. <code>document.activeElement</code>
  is then the host (<code>shadowRoot.activeElement</code> names the inner
  element), and the host matches <code>:focus</code>, so page focus
  styles keep working.
</p>
<p>
  The name is the hard part. A page label points at the host, the
  inner input is in another tree, and the accessibility tree shows a
  textbox with an empty name. <code>aria-labelledby</code> fails the
  same way, because an id is looked up in its own tree only. The options:
</p>
<ul>
  <li>take the label text in through an attribute or a slot, and render
  a real <code>&lt;label&gt;</code> beside the input inside;</li>
  <li>copy the host's label text to the inner input's
  <code>aria-label</code>, and keep it updated;</li>
  <li>use the newer <b>reference target</b>, an
  <code>attachShadow({ mode: "open", referenceTarget: "inner-id" })</code>
  option that makes references to the host (a label's
  <code>for</code>, <code>aria-labelledby</code> and others) land on the
  inner element instead. Chromium supports it; check the other engines
  before you depend on it.</li>
</ul>
<p>
  Here is the whole rating in the first shape: form value, validity,
  states, ARIA defaults, keyboard, reset and a fieldset to disable it.
</p>
<div class="try" data-run="html">
  <pre><code>&lt;form id="f"&gt;
  &lt;label for="stars"&gt;Rate the talk&lt;/label&gt;
  &lt;star-rating id="stars" name="stars" max="5" required&gt;&lt;/star-rating&gt;
  &lt;p&gt;&lt;label&gt;&lt;input type="checkbox" id="lock"&gt; Disable the fieldset&lt;/label&gt;&lt;/p&gt;
  &lt;fieldset id="fs"&gt;&lt;legend&gt;Optional&lt;/legend&gt;
    &lt;star-rating name="venue" max="3"&gt;&lt;/star-rating&gt;
  &lt;/fieldset&gt;
  &lt;button&gt;Send&lt;/button&gt; &lt;button type="reset"&gt;Reset&lt;/button&gt;
&lt;/form&gt;

&lt;style&gt;
  star-rating:focus-visible { outline: 2px solid royalblue; outline-offset: 2px; }
  star-rating:invalid { background: #fee; }
  star-rating::part(star) { font-size: 1.5rem; cursor: pointer; }
&lt;/style&gt;

&lt;script&gt;
  class StarRating extends HTMLElement {
    static formAssociated = true;
    static observedAttributes = ["max", "required"];
    #internals;
    #value = 0;

    constructor() {
      super();
      this.#internals = this.attachInternals();
      this.#internals.role = "slider";
      this.#internals.ariaValueMin = "0";
      this.attachShadow({ mode: "open" }).innerHTML =
        "&lt;style&gt;:host { display: inline-block; color: gray; } :host(:state(rated)) { color: goldenrod; } :host(:disabled) { opacity: 0.4; }&lt;/style&gt;&lt;span id='box'&gt;&lt;/span&gt;";
      this.shadowRoot.addEventListener("click", (event) =&gt; {
        const star = event.target.closest("[data-n]");
        if (star &amp;&amp; !this.matches(":disabled")) this.value = Number(star.dataset.n);
      });
      this.addEventListener("keydown", (event) =&gt; {
        const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
        if (step === undefined) return;
        event.preventDefault();
        this.value = this.#value + step;
      });
    }

    get max() { return Number(this.getAttribute("max")) || 5; }
    get value() { return this.#value; }
    set value(next) {
      this.#value = Math.min(this.max, Math.max(0, Math.round(Number(next) || 0)));
      this.#sync();
    }
    get form() { return this.#internals.form; }
    get validity() { return this.#internals.validity; }
    checkValidity() { return this.#internals.checkValidity(); }

    connectedCallback() {
      if (!this.hasAttribute("tabindex")) this.tabIndex = 0;
      this.#sync();
    }
    attributeChangedCallback() { this.#sync(); }
    formResetCallback() { this.value = 0; }
    formDisabledCallback(disabled) {
      this.tabIndex = disabled ? -1 : 0;
      console.log(this.getAttribute("name") + " disabled: " + disabled);
    }

    #sync() {
      const value = this.#value;
      const max = this.max;
      this.#internals.setFormValue(value === 0 ? null : String(value));
      if (this.hasAttribute("required") &amp;&amp; value === 0) {
        this.#internals.setValidity({ valueMissing: true }, "Pick at least one star.");
      } else {
        this.#internals.setValidity({});
      }
      this.#internals.ariaValueMax = String(max);
      this.#internals.ariaValueNow = String(value);
      this.#internals.ariaValueText = value + " of " + max + " stars";
      if (value &gt; 0) this.#internals.states.add("rated");
      else this.#internals.states.delete("rated");
      let stars = "";
      for (let n = 1; n &lt;= max; n++) {
        stars += "&lt;span part='star' data-n='" + n + "'&gt;" + (n &lt;= value ? "&#9733;" : "&#9734;") + "&lt;/span&gt;";
      }
      this.shadowRoot.getElementById("box").innerHTML = stars;
    }
  }
  customElements.define("star-rating", StarRating);

  const form = document.getElementById("f");
  form.addEventListener("invalid", (event) =&gt; console.log("invalid: " + event.target.validity.valueMissing), true);
  form.addEventListener("submit", (event) =&gt; {
    event.preventDefault();
    console.log("submitted " + JSON.stringify([...new FormData(form)]));
  });
  document.getElementById("lock").addEventListener("change", (event) =&gt; {
    document.getElementById("fs").disabled = event.target.checked;
  });
  console.log("valid at start: " + form.checkValidity());
&lt;/script&gt;</code></pre>
</div>
<p class="sub">
  The first two lines come from the last line of the script:
  <code>checkValidity()</code> fires <code>invalid</code> at each
  invalid control, then returns false. Press Send with no stars: the browser blocks the submit, fires
  <code>invalid</code> and shows the message. Click a star or use the
  arrow keys, then Send. Reset clears both ratings through
  <code>formResetCallback</code>, and the checkbox disables the second
  one through its fieldset.
</p>

<h3>Styling a component from outside</h3>
<p>
  The intro listed what crosses the shadow boundary in CSS: inherited
  properties, custom properties, and rules on the host. A component's
  styling API is built from those plus two pseudo-elements. Each has
  limits worth knowing exactly.
</p>

<h4>Custom properties are the main theming API</h4>
<p>
  A custom property set on any ancestor reaches every shadow tree below
  it, through any depth of nesting. That makes them the right tool for
  design tokens, values that many components share:
</p>
<pre><code><span class="c">/* inside the component */</span>
:host { color: var(--rating-color, goldenrod); gap: var(--rating-gap, 2px); }

<span class="c">/* the page themes every rating at once */</span>
.dark { --rating-color: khaki; }</code></pre>
<p>
  Document the names as API, prefix them, and always give a fallback.
  Their limit: the page can set only the values the author chose to
  expose.
</p>

<h4>::part: named pieces the page may style</h4>
<p>
  When the page needs full control over one inner element, the component
  names it with a <code>part</code> attribute, and the page selects it
  with <code>::part()</code> on the host:
</p>
<pre><code><span class="c">&lt;!-- in the shadow tree --&gt;</span>
&lt;span part="star"&gt;&amp;#9733;&lt;/span&gt;

<span class="c">/* in the page: any property, not only the ones the author exposed */</span>
star-rating::part(star) { font-size: 2rem; }
star-rating::part(star):hover { transform: scale(1.2); }</code></pre>
<p>
  The <code>part</code> attribute takes a space-separated list, so one
  element can be <code>part="star filled"</code>, and many elements can
  share a part name. What may follow <code>::part()</code> is
  restricted on purpose: user-action pseudo-classes such as
  <code>:hover</code>, <code>:focus-visible</code> and
  <code>:active</code> work, and so do pseudo-elements such as
  <code>::before</code>. Structural pseudo-classes such as
  <code>:first-child</code> do not match, and descendant or child
  selectors after it, as in <code>::part(star) span</code>, never
  match. The page can style the part, never the structure inside or
  around it, which leaves the author free to change that structure.
</p>

<h4>exportparts: parts through nested components</h4>
<p>
  <code>::part()</code> reaches one level. If
  <code>&lt;app-card&gt;</code> renders an <code>&lt;app-badge&gt;</code>
  whose shadow tree has <code>part="label"</code>,
  <code>app-card::part(label)</code> matches nothing: the label is the
  badge's part. The card forwards it with <code>exportparts</code> on
  the inner host:
</p>
<pre><code><span class="c">&lt;!-- inside app-card's shadow tree --&gt;</span>
&lt;app-badge exportparts="label: badge-label, icon"&gt;&lt;/app-badge&gt;</code></pre>
<p>
  The value is a comma-separated list. An item <code>icon</code> forwards
  the badge's <code>icon</code> part under the same name; an item
  <code>label: badge-label</code> forwards <code>label</code> renamed to
  <code>badge-label</code>, so the page writes
  <code>app-card::part(badge-label)</code>. Unlisted parts are not
  forwarded, a renamed part loses its old name, and items that do not
  parse, such as <code>a: b: c</code>, are skipped. Each level of
  nesting needs its own <code>exportparts</code>.
</p>

<figure>
  <svg viewBox="0 0 700 310" class="dg" role="img" aria-label="Three nested trees. The page holds app-card and a rule app-card::part(badge-label). Inside app-card's shadow tree is app-badge with exportparts label: badge-label, icon. Inside app-badge's shadow tree is a span with part label icon. Arrows show the names visible at each level: in the badge's tree the span is label and icon; at the card's level, after exportparts, it is badge-label and icon; the page rule matches badge-label, and a rule for label does not match.">
    <g class="rough">
      <rect class="boxy" x="10" y="40" width="190" height="250" rx="10" />
      <rect class="box" x="255" y="40" width="190" height="250" rx="10" />
      <rect class="boxg" x="500" y="40" width="190" height="250" rx="10" />
      <rect class="boxy" x="25" y="90" width="160" height="40" rx="8" />
      <rect class="box" x="262" y="90" width="176" height="56" rx="8" />
      <rect class="boxg" x="508" y="90" width="174" height="40" rx="8" />
    </g>
    <text class="lbl" x="105" y="28" text-anchor="middle">the page</text>
    <text class="lbl" x="350" y="28" text-anchor="middle">app-card's shadow tree</text>
    <text class="lbl" x="595" y="28" text-anchor="middle">app-badge's shadow tree</text>
    <text class="sm" x="105" y="115" text-anchor="middle">&lt;app-card&gt;</text>
    <text class="sm" x="350" y="113" text-anchor="middle">&lt;app-badge exportparts=</text>
    <text class="sm" x="350" y="131" text-anchor="middle">"label: badge-label, icon"&gt;</text>
    <text class="sm" x="595" y="115" text-anchor="middle">&lt;span part="label icon"&gt;</text>
    <text class="sm" x="595" y="180" text-anchor="middle">names here:</text>
    <text class="sm gr" x="595" y="200" text-anchor="middle">label, icon</text>
    <text class="sm" x="350" y="180" text-anchor="middle">names the card exposes:</text>
    <text class="sm gr" x="350" y="200" text-anchor="middle">badge-label, icon</text>
    <text class="sm rd" x="350" y="222" text-anchor="middle">label: not forwarded</text>
    <text class="sm gr" x="105" y="180" text-anchor="middle">app-card::part(badge-label)</text>
    <text class="sm gr" x="105" y="198" text-anchor="middle">matches the span</text>
    <text class="sm rd" x="105" y="236" text-anchor="middle">app-card::part(label)</text>
    <text class="sm rd" x="105" y="254" text-anchor="middle">matches nothing</text>
    <line class="lng dash" x1="508" y1="210" x2="447" y2="210" marker-end="url(#arrow)" />
    <line class="lng dash" x1="262" y1="210" x2="202" y2="196" marker-end="url(#arrow)" />
    <text class="sm" x="472" y="180" text-anchor="middle">export</text>
    <text class="sm" x="472" y="196" text-anchor="middle">parts</text>
    <text class="sm" x="228" y="236" text-anchor="middle">::part</text>
  </svg>
  <figcaption>Part names travel outward one tree at a time. exportparts on the inner host decides which names, and under which names, the next tree out can see.</figcaption>
</figure>

<div class="predict" data-answer="b" data-run="html">
  <p class="predict__ask">Predict the log</p>
  <pre><code>&lt;style&gt;
  app-card::part(badge-label) { color: red; }
  app-card::part(label) { color: green; }
  app-card::part(icon) { text-decoration: underline; }
  app-card::part(badge-label) b { font-weight: 400; }
&lt;/style&gt;
&lt;app-card&gt;&lt;/app-card&gt;
&lt;script&gt;
  customElements.define("app-badge", class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML =
        "&lt;span part='label icon'&gt;&lt;b&gt;New&lt;/b&gt;&lt;/span&gt;";
    }
  });
  customElements.define("app-card", class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML =
        "&lt;app-badge exportparts='label: badge-label'&gt;&lt;/app-badge&gt;";
    }
  });
  const badge = document.querySelector("app-card").shadowRoot.querySelector("app-badge");
  const span = badge.shadowRoot.querySelector("span");
  const style = getComputedStyle(span);
  const names = { "rgb(255, 0, 0)": "red", "rgb(0, 128, 0)": "green" };
  console.log(names[style.color] + ", " + style.textDecorationLine + ", " +
    getComputedStyle(span.firstChild).fontWeight);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>green, underline, 400</code></li>
    <li data-choice="b"><code>red, none, 700</code></li>
    <li data-choice="c"><code>red, underline, 400</code></li>
    <li data-choice="d"><code>green, none, 700</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The card forwards only <code>label</code>, renamed to
      <code>badge-label</code>, so the red rule matches and the green
      one, written for the old name, does not. <code>icon</code> is not
      in the list, so it is not forwarded and the underline never
      applies. The last rule has a descendant selector after
      <code>::part()</code>, which never matches, so the
      <code>&lt;b&gt;</code> keeps its bold weight of 700.
    </p>
  </div>
</div>

<h4>::slotted: styling the page's children, weakly</h4>
<p>
  Inside the component, <code>::slotted(selector)</code> styles light
  DOM children that are assigned to a slot. It is deliberately weak:
</p>
<ul>
  <li>It takes one compound selector (<code>::slotted(p.note)</code>),
  and matches only the top-level nodes assigned to the slot.
  <code>::slotted(p span)</code> is invalid; a span inside a slotted
  paragraph is out of reach.</li>
  <li>It matches elements only; text nodes assigned to a slot are styled
  by inheritance from the slot.</li>
  <li>It loses to the page. The slotted element lives in the page's
  tree, so a page rule <code>p { margin: 0 }</code> beats
  <code>::slotted(p) { margin: 1rem }</code> whatever the specificity,
  by the cascade rule below.</li>
</ul>
<p>
  Treat <code>::slotted()</code> as layout defaults, never as a way to
  enforce a look on the page's content.
</p>

<h4>:host, :host() and :host-context()</h4>
<p>
  <code>:host</code> styles the host from inside, and
  <code>:host(selector)</code> only when the host itself matches the
  selector: <code>:host([size="l"])</code>,
  <code>:host(:state(rated))</code>, <code>:host(:disabled)</code>.
  <code>:host-context(selector)</code> matches when the host or any of
  its ancestors matches, as in <code>:host-context(.dark)</code>.
  Chromium supports it but Firefox and Safari do not, so a rule built on
  it silently fails there. Theme through a custom property set on the
  ancestor instead; that works everywhere and needs no selector at all.
</p>

<h4>Who wins: the page or the component?</h4>
<p>
  When a page rule on the host and a <code>:host</code> rule inside set
  the same property, the cascade compares their <b>context</b> before
  their specificity. The page is the outer context, the shadow tree the
  inner one:
</p>
<table>
  <tr><th>Page rule on the host</th><th>Component's <code>:host</code> rule</th><th>Winner</th><th>Why</th></tr>
  <tr><td>normal</td><td>normal</td><td>page</td><td>for normal declarations the outer context wins</td></tr>
  <tr><td>normal</td><td><code>!important</code></td><td>component</td><td>important beats normal</td></tr>
  <tr><td><code>!important</code></td><td>normal</td><td>page</td><td>important beats normal</td></tr>
  <tr><td><code>!important</code></td><td><code>!important</code></td><td>component</td><td>for important declarations the inner context wins</td></tr>
</table>
<p>
  Specificity and order decide only within one context and importance.
  So <code>:host</code> rules are defaults the page can override, and
  <code>!important</code> there locks a property the page cannot beat.
  The fourth exercise codes this table.
</p>

<h3>Constructable stylesheets and adoptedStyleSheets</h3>
<p>
  A <code>&lt;style&gt;</code> element in every shadow root means a
  hundred ratings carry a hundred copies of the same CSS. Constructable
  stylesheets make the sheet an object you create once and share:
</p>
<pre><code>const sheet = new CSSStyleSheet();
sheet.replaceSync(":host { display: inline-block; } [part~='star'] { cursor: pointer; }");

class StarRating extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet];      <span class="c">// shared, not copied</span>
  }
}</code></pre>
<ul>
  <li><code>replaceSync(text)</code> parses at once;
  <code>replace(text)</code> returns a promise for the same sheet.
  <code>@import</code> rules are dropped.</li>
  <li>Any number of shadow roots, and the document, can adopt one sheet.
  Editing it restyles all of them at once: a cheap theme switch.</li>
  <li><code>adoptedStyleSheets</code> is an array you can assign or
  <code>push</code> to; its sheets apply after the root's
  <code>&lt;style&gt;</code> elements, so on a tie they win.</li>
  <li>A sheet cannot be adopted into another document, such as an
  iframe's: that throws <code>NotAllowedError</code>.</li>
</ul>
<p>
  CSS module scripts
  (<code>import sheet from "./rating.css" with { type: "css" }</code>)
  give you such a sheet from a file; check that your bundler and target
  browsers support them.
</p>

<h3>Declarative shadow DOM and server rendering</h3>
<p>
  A shadow root created in the constructor does not exist until the
  script has run, so a server-rendered page shows raw light DOM until
  then, and a crawler without scripts sees no component content.
  <b>Declarative shadow DOM</b> puts the shadow root in the HTML:
</p>
<pre><code>&lt;star-rating name="stars" max="5"&gt;
  &lt;template shadowrootmode="open"&gt;
    &lt;style&gt;:host { display: inline-block; color: goldenrod; }&lt;/style&gt;
    &lt;span part="star"&gt;&amp;#9733;&lt;/span&gt;&lt;span part="star"&gt;&amp;#9734;&lt;/span&gt;
  &lt;/template&gt;
&lt;/star-rating&gt;</code></pre>
<p>
  When the parser meets a <code>&lt;template shadowrootmode&gt;</code> as
  the first such template in an element, it does not create a template
  at all. It attaches a shadow root to the parent, with the given mode,
  puts the template's content in it, and the template element is gone.
  The page renders styled content before any script runs, and the
  element does not even need to be defined. Other attributes on the
  template set the rest of the <code>attachShadow</code> options:
  <code>shadowrootdelegatesfocus</code>,
  <code>shadowrootclonable</code> and
  <code>shadowrootserializable</code>.
</p>

<h4>Hydrating: the class arrives later</h4>
<p>
  When the class is defined, the element upgrades and the constructor
  runs on an element that may already have a shadow root. The
  constructor must not blindly call <code>attachShadow</code> and
  rebuild:
</p>
<pre><code>constructor() {
  super();
  this.#internals = this.attachInternals();
  const existing = this.#internals.shadowRoot;   <span class="c">// works for closed roots too</span>
  if (existing) {
    this.#root = existing;                         <span class="c">// adopt the server's markup</span>
  } else {
    this.#root = this.attachShadow({ mode: "open" });
    this.#root.innerHTML = renderStars(0, 5);
  }
}</code></pre>
<p>
  <code>internals.shadowRoot</code> returns the element's shadow root even
  when it is closed, where <code>this.shadowRoot</code> would be
  <code>null</code>. If the constructor calls
  <code>attachShadow</code> anyway with the same mode, the browser
  empties the declarative root and returns it rather than throwing, so
  rebuilding works but throws away the server's work. A different mode
  throws <code>NotSupportedError</code>.
</p>

<h4>Only the parser does it</h4>
<p>
  Declarative shadow roots come from the page's HTML parser and the
  explicit "unsafe" methods only. <code>innerHTML</code> and
  <code>DOMParser</code> leave a plain, inert
  <code>&lt;template&gt;</code>, so that sanitizers written before the
  feature cannot be surprised by markup that grows hidden shadow roots.
  On purpose, use <code>element.setHTMLUnsafe(html)</code> or
  <code>Document.parseHTMLUnsafe(html)</code>; like
  <code>innerHTML</code>, they do not sanitize.
</p>

<div class="predict" data-answer="d" data-run="html">
  <p class="predict__ask">Predict the log</p>
  <pre><code>&lt;script&gt;
  const html = "&lt;x-box&gt;&lt;template shadowrootmode='open'&gt;&lt;b&gt;hi&lt;/b&gt;&lt;/template&gt;&lt;/x-box&gt;";
  const a = document.createElement("div");
  a.innerHTML = html;
  const b = document.createElement("div");
  b.setHTMLUnsafe(html);
  const boxA = a.firstChild;
  const boxB = b.firstChild;
  console.log(Boolean(boxA.shadowRoot) + " " + boxA.children.length + " / " +
              Boolean(boxB.shadowRoot) + " " + boxB.children.length);
&lt;/script&gt;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true 0 / true 0</code></li>
    <li data-choice="b"><code>true 1 / false 1</code></li>
    <li data-choice="c"><code>false 0 / true 1</code></li>
    <li data-choice="d"><code>false 1 / true 0</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>innerHTML</code> does not process
      <code>shadowrootmode</code>: <code>boxA</code> has no shadow root,
      and its one child is an ordinary <code>&lt;template&gt;</code>
      (Chromium also logs a warning naming the unsafe methods).
      <code>setHTMLUnsafe</code> does: <code>boxB</code> gets an open
      shadow root and the template element is consumed, so it has no
      element children.
    </p>
  </div>
</div>

<h4>Serializing and the server's side</h4>
<p>
  The way back is <code>element.getHTML({ serializableShadowRoots: true })</code>,
  which writes shadow roots out as <code>&lt;template
  shadowrootmode&gt;</code>, but only roots created serializable
  (<code>shadowrootserializable</code> or
  <code>serializable: true</code>); <code>innerHTML</code> never includes
  them. On a real server there is no DOM, so frameworks and libraries
  render a component's template to a string and emit the declarative
  template; the client hydrates as above. The costs: styles repeat in
  every instance's template, and the rendering code must also run on the
  server.
</p>

<h3>Loading components on demand</h3>
<p>
  The intro showed that undefined elements wait in the page and upgrade
  when their class arrives. That makes lazy loading natural: ship the
  markup, and load each component's code only when it is used.
</p>
<pre><code>const loaders = {
  "star-rating": () =&gt; import("./star-rating.js"),
  "date-range": () =&gt; import("./date-range.js"),
};

function loadUndefined(root = document) {
  for (const el of root.querySelectorAll(":not(:defined)")) {
    const name = el.localName;
    if (loaders[name]) {
      loaders[name]();          <span class="c">// the module calls customElements.define itself</span>
      delete loaders[name];     <span class="c">// start each import once</span>
    }
  }
}
loadUndefined();
new MutationObserver(() =&gt; loadUndefined()).observe(document.body, { childList: true, subtree: true });</code></pre>
<p>
  <code>:not(:defined)</code> matches exactly the custom-named elements
  whose class has not arrived. Built-in elements and unknown names
  without a hyphen count as defined. The loop does not see inside shadow
  roots, so a component that uses another in its shadow tree should
  import that dependency itself. An <code>IntersectionObserver</code>
  can delay the import until the element nears the viewport.
</p>
<p>
  Code that needs a component to be ready waits with
  <code>customElements.whenDefined(name)</code>, a promise for the class
  that resolves straight away if it is already defined. Reserve space
  with <code>:not(:defined)</code> in CSS to avoid layout shift, and
  remember the intro's upgrade trap for properties set early. Two
  smaller helpers:
  <code>customElements.getName(Class)</code> returns the name a class
  was defined under, and <code>customElements.upgrade(el)</code> upgrades
  an element in a detached tree.
</p>
<p>
  A newer DOM method changes one lifecycle rule from the intro.
  <code>parent.moveBefore(node, reference)</code> moves an element
  without the remove-and-insert, keeping focus and iframe state. A
  custom element moved this way gets <code>connectedMoveCallback()</code>
  instead of the disconnected and connected pair if it defines one, and
  the pair otherwise. Chromium supports it; check other engines.
</p>

<h3>Scoped custom element registries</h3>
<p>
  <code>customElements</code> is one registry for the whole page. If two
  parts of a page bundle different versions of the same design system,
  the second <code>define("ds-button")</code> throws. <b>Scoped
  registries</b> let a shadow root use its own registry:
</p>
<pre><code>const registry = new CustomElementRegistry();
registry.define("ds-button", DsButtonV2);

const root = host.attachShadow({ mode: "open", customElementRegistry: registry });
root.innerHTML = "&lt;ds-button&gt;Save&lt;/ds-button&gt;";   <span class="c">// a DsButtonV2</span>

<span class="c">// elements created for that registry from script:</span>
document.createElement("ds-button", { customElementRegistry: registry });</code></pre>
<p>
  The global <code>ds-button</code> can be a different class at the same
  time; the name is looked up in the registry of the tree the element is
  created in. Chromium ships this API; check the other engines before
  you design around it.
</p>

<h3>Testing components</h3>
<p>
  Test the public surface (attributes, properties, events, form
  participation, keyboard, accessibility tree) through the host, as a
  page would, not the internal structure you want to stay free to
  change.
</p>
<ul>
  <li><b>Wait for the upgrade.</b> Await
  <code>customElements.whenDefined(name)</code> before the first
  assertion; with a library that renders asynchronously, also its own
  "render finished" promise.</li>
  <li><b>Form behaviour through the form.</b> Build a real
  <code>&lt;form&gt;</code>, set values the way a user would, and assert
  on <code>[...new FormData(form)]</code>, on
  <code>form.checkValidity()</code>, reset and a disabled fieldset; the
  dry run is a test plan.</li>
  <li><b>Pure logic as pure functions.</b> Unit test the validity
  reducer and parsing without a DOM, as the exercises do.</li>
  <li><b>Real browsers for the rest.</b> Focus delegation, labels, the
  accessibility tree and <code>::part</code> styling depend on a real
  engine. DOM implementations for Node, such as jsdom and happy-dom,
  run custom elements and shadow DOM but have no layout, and their
  support for <code>ElementInternals</code> is incomplete. Run those
  tests in a browser runner.</li>
  <li><b>Know what your queries see.</b> <code>querySelector</code>
  stops at shadow roots. Playwright's CSS and role locators look inside
  open shadow roots by default, so
  <code>page.getByRole("slider", { name: "Rate the talk" })</code> finds
  the rating, but XPath locators do not, and nothing reaches into closed
  roots.</li>
</ul>

<h3>When a library like Lit helps</h3>
<p>
  The rating's class is mostly plumbing: reflecting attributes,
  re-rendering after each change, rebuilding markup by string. Lit is a
  small library that removes it and produces ordinary custom
  elements:
</p>
<ul>
  <li><b>Reactive properties.</b> You declare properties with their
  type and whether they reflect, and the library writes the accessors,
  the <code>observedAttributes</code> list and the attribute
  conversion.</li>
  <li><b>Batched updates.</b> Setting several properties schedules one
  render in a microtask instead of one render per property, and an
  <code>updateComplete</code> promise tells tests when it is done.</li>
  <li><b>Templates that patch.</b> Tagged template literals render once
  and afterwards update only the expressions that changed, instead of
  replacing <code>innerHTML</code> and losing focus and state.</li>
  <li><b>Styles and server rendering.</b> Styles are declared once per
  class and shared through adopted stylesheets where the browser
  supports them, and a separate server package renders components to
  declarative shadow DOM.</li>
</ul>
<p>
  It does not replace this chapter: form association, validity, ARIA
  defaults, focus delegation and parts are the same platform APIs in a
  Lit component. Hand-written classes suit a few simple leaf elements; a
  library pays off for dozens of components that re-render often. Other
  tools, such as Stencil, compile to the same standard elements.
</p>

<h3>Interview questions</h3>
<p>
  These come up for design-system and platform roles, after "what are
  web components" has been answered.
</p>

<h4>1. How do you make a custom element a real form control?</h4>
<p>
  <b>Model answer.</b> "Set <code>static formAssociated = true</code>
  and call <code>attachInternals()</code> in the constructor, keeping the
  internals private. Report the value with <code>setFormValue</code>: a
  string goes under the <code>name</code> attribute, a
  <code>FormData</code> submits several entries, <code>null</code>
  nothing. Compute validity myself and report it with
  <code>setValidity(flags, message)</code>; then the form blocks
  submission and <code>:invalid</code> matches. Implement
  <code>formResetCallback</code> and
  <code>formDisabledCallback</code>, and re-expose
  <code>form</code>, <code>validity</code> and
  <code>checkValidity</code> on the class."
</p>
<p>
  <b>Follow-up: how does it notice a disabled fieldset?</b> "Through
  <code>formDisabledCallback(disabled)</code>. No attribute on the
  element changes, so <code>attributeChangedCallback</code> cannot see
  it. While disabled, the element is barred from validation and submits
  nothing, and <code>:disabled</code> matches it, the same rules as a
  native input. I also take it out of the tab order there."
</p>

<h4>2. The page's label does not name the input inside my component. Why, and what do you do?</h4>
<p>
  <b>Model answer.</b> "Ids are scoped to their tree. A
  <code>&lt;label for&gt;</code> or <code>aria-labelledby</code> outside
  cannot point into my shadow root, so the inner input has no name. If
  the host is the control, I make it form-associated, so it is
  labelable, give it a role through <code>internals.role</code> and
  focus it directly. If a native input is inside, I use
  <code>delegatesFocus</code> and bring the label text inside: a slot or
  attribute rendered as a real label, or copied to the input's
  <code>aria-label</code>. Chromium's reference target option forwards
  references to the inner input."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  "I set <code>role</code> and <code>aria-label</code> on the host in the
  constructor." A constructor that adds attributes breaks
  <code>document.createElement</code>, and attributes are the page's
  markup, which the page can remove. Defaults go through
  <code>ElementInternals</code>, and the page's own ARIA attributes on
  the host still win over them.
</div>
<p>
  <b>Follow-up: what does delegatesFocus change?</b> "Focusing the host,
  or clicking its non-focusable parts or its label, focuses the first
  focusable element inside. <code>document.activeElement</code> stays
  the host, which matches <code>:focus</code>, so outside focus styles
  keep working; <code>shadowRoot.activeElement</code> is the inner
  element."
</p>

<h4>3. How do you let consumers style a component without breaking encapsulation?</h4>
<p>
  <b>Model answer.</b> "Three layers. Custom properties for tokens such
  as colours and spacing, documented with fallbacks; they inherit through
  any nesting. <code>::part</code> names for the few inner elements
  consumers need full control over, forwarded through nested components
  with <code>exportparts</code>. And <code>:host</code> rules as
  defaults, which a page rule on the host overrides; I only use
  <code>!important</code> in <code>:host</code> for a property the
  component cannot work without."
</p>
<p>
  <b>Follow-up: why can you not write <code>::part(label) span</code>?</b>
  "Because a part is a promise about one element, not about its
  structure. Descendant selectors and structural pseudo-classes after
  <code>::part</code> never match, so the author can change what is
  inside a part without breaking anyone's CSS. User-action
  pseudo-classes such as <code>:hover</code> and pseudo-elements such as
  <code>::before</code> are allowed."
</p>

<h4>4. How would you server-render a web component?</h4>
<p>
  <b>Model answer.</b> "With declarative shadow DOM: the server emits
  the host with a <code>&lt;template shadowrootmode="open"&gt;</code>
  with the styles and markup, and the parser attaches the root before
  any script runs. When the class loads, the constructor finds it in
  <code>internals.shadowRoot</code> and adopts it instead of rebuilding.
  The server needs code that renders templates to strings, which
  libraries such as Lit provide."
</p>
<p>
  <b>Follow-up: why did my test that sets <code>innerHTML</code> get no
  shadow root?</b> "<code>innerHTML</code> and <code>DOMParser</code>
  never process <code>shadowrootmode</code>, so that sanitizers written
  before the feature stay safe. Only the page parser and the explicit
  <code>setHTMLUnsafe</code> and <code>parseHTMLUnsafe</code> do. To
  serialize a root back, <code>getHTML</code> with
  <code>serializableShadowRoots</code>, for roots marked
  serializable."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>A custom input whose value is missing from the submitted form, or a required one that never blocks submit.</li>
  <li>An accessibility audit reporting an unnamed textbox inside a component that has a visible label.</li>
  <li>"How do teams restyle the button inside the card?", or a theme that fails outside Chrome (<code>:host-context</code>).</li>
  <li>Unstyled flashes on a server-rendered page, or a shadow root missing after <code>innerHTML</code>.</li>
  <li>"NotSupportedError" from <code>define</code> when two bundles ship the same library.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A form-associated
  element declares <code>formAssociated</code>, keeps its
  <code>ElementInternals</code> private, and reports its value with
  <code>setFormValue</code> and its validity with
  <code>setValidity</code>; the form callbacks handle reset and
  disabled fieldsets. Internals also carry default ARIA that the page's
  attributes override, and custom states for <code>:state()</code>.
  Consumers style through custom properties, <code>::part</code> and
  <code>exportparts</code>, and declarative shadow DOM lets the server
  send the shadow root in the HTML."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Make an element form-associated and say what <code>setFormValue</code> submits for a string, a <code>FormData</code> and <code>null</code>.</li>
    <li>Report validity with <code>setValidity</code>, say when it throws, and name the three conditions that bar an element from validation.</li>
    <li>Use a custom state with <code>:state()</code>, and say when an attribute is the better choice.</li>
    <li>Give the order of callbacks when a form-associated element is upgraded, moved and disabled by a fieldset.</li>
    <li>Set default ARIA through <code>ElementInternals</code>, say who wins when the page sets the same attribute, and explain what <code>delegatesFocus</code> does.</li>
    <li>Say why a page label cannot name an input inside a shadow root, and give two ways around it.</li>
    <li>Choose between custom properties, <code>::part</code> and <code>::slotted</code>, resolve names through <code>exportparts</code>, and state the page-versus-<code>:host</code> cascade rule.</li>
    <li>Share styles with <code>adoptedStyleSheets</code>, render a declarative shadow root and hydrate it, and say why <code>innerHTML</code> ignores <code>shadowrootmode</code>.</li>
  </ul>
</div>`,
};
