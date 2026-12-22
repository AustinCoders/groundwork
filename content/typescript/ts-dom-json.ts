import type { Chapter } from "../types";

export const tsDomJson: Chapter = {
  id: "ts-dom-json",
  num: "B8",
  title: "Working with the DOM & JSON",
  short: "DOM & JSON",
  levels: ["beginner"],
  prerequisites: ["ts-basic-types", "ts-interfaces-aliases", "ts-union-intersection", "dom-events", "basic-async"],
  practice: ["ex-tsdom-parse-user", "ex-tsdom-read-form", "ex-tsdom-check-shape", "ex-tsdom-revive-dates"],
  ready: true,
  subtitle: "The two places where the compiler cannot see your data, and how to stay honest at both.",
  body: `<h3>Two edges the compiler cannot see past</h3>
<p>
  In the first seven chapters the compiler could see every value it
  checked: the object in <code>const p: Point = { x: 1, y: 2 }</code>
  was right there in the source. Front-end code lives at two places where
  that is not true.
</p>
<p>
  The first is the <b>page</b>. Your script says
  <code>document.querySelector("#email")</code>, but the element with
  that id lives in an HTML file, a template, or markup another script
  built a second ago. The compiler reads <code>.ts</code> files. It never
  opens your HTML, so it cannot know whether <code>#email</code> exists,
  or whether it is an <code>&lt;input&gt;</code>, a
  <code>&lt;div&gt;</code> or an <code>&lt;svg&gt;</code>.
</p>
<p>
  The second is <b>data from outside</b>: a <code>fetch</code> response,
  a value in <code>localStorage</code>, a message from another window.
  All of it arrives as text, and its shape is decided by a server or a
  past version of your own app, not by any type you wrote.
</p>
<p>
  At both edges the library types give you a deliberately vague type
  (<code>Element | null</code>, <code>EventTarget | null</code>,
  <code>any</code>), and your job is to turn it into a precise one,
  either with a check that runs or with a claim you have good reason to
  believe. A check costs one line. A wrong claim compiles cleanly and
  fails later, far from the line that made it. The JavaScript side is
  not new: <a href="/notes/dom-events">DOM and events</a> covered
  queries and listeners, and <a href="/notes/basic-async">Basic
  async</a> covered <code>fetch</code> and JSON. Here you learn what the
  compiler believes about each of them, and why.
</p>

<h3>Where the DOM types come from</h3>
<p>
  When you write <code>document</code> in a <code>.ts</code> file, the
  compiler finds its declaration in <code>lib.dom.d.ts</code>, a very
  large file that ships with TypeScript: interfaces with no code,
  describing <code>Document</code>, <code>HTMLInputElement</code>,
  <code>MouseEvent</code>, <code>Response</code> and thousands more. It
  is generated from the interface definitions in the web standards. Two
  facts about it explain most of this chapter. It is only a description,
  erased like every type, so nothing in it checks the page at run time.
  And it describes browsers in general, not your page: it knows a
  <code>&lt;button&gt;</code> has <code>disabled</code>, but not that
  <code>#save</code> is a button. The element types form a chain of
  interfaces, and every DOM type question is about where on this chain
  a value sits.
</p>

<figure>
  <svg viewBox="0 0 680 470" class="dg" role="img" aria-label="The DOM type chain: EventTarget, then Node, then Element, which splits into HTMLElement and SVGElement; HTMLElement is extended by HTMLInputElement, HTMLButtonElement and HTMLFormElement">
    <g class="rough">
      <rect class="box" x="40" y="20" width="220" height="44" rx="8" />
      <rect class="box" x="40" y="100" width="220" height="44" rx="8" />
      <rect class="box" x="40" y="180" width="220" height="44" rx="8" />
      <rect class="box" x="40" y="260" width="220" height="44" rx="8" />
      <rect class="boxy" x="460" y="260" width="200" height="44" rx="8" />
      <rect class="boxg" x="10" y="370" width="200" height="44" rx="8" />
      <rect class="boxg" x="235" y="370" width="200" height="44" rx="8" />
      <rect class="boxg" x="460" y="370" width="200" height="44" rx="8" />
    </g>
    <line class="ln" x1="150" y1="64" x2="150" y2="97" marker-end="url(#arrow)" />
    <line class="ln" x1="150" y1="144" x2="150" y2="177" marker-end="url(#arrow)" />
    <line class="ln" x1="150" y1="224" x2="150" y2="257" marker-end="url(#arrow)" />
    <line class="ln" x1="240" y1="224" x2="556" y2="257" marker-end="url(#arrow)" />
    <line class="ln" x1="120" y1="304" x2="110" y2="367" marker-end="url(#arrow)" />
    <line class="ln" x1="160" y1="304" x2="330" y2="367" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="304" x2="556" y2="367" marker-end="url(#arrow)" />
    <text class="lbl" x="150" y="47" text-anchor="middle" style="font-size:15px">EventTarget</text>
    <text class="lbl" x="150" y="127" text-anchor="middle" style="font-size:15px">Node</text>
    <text class="lbl" x="150" y="207" text-anchor="middle" style="font-size:15px">Element</text>
    <text class="lbl" x="150" y="287" text-anchor="middle" style="font-size:15px">HTMLElement</text>
    <text class="lbl" x="560" y="287" text-anchor="middle" style="font-size:15px">SVGElement</text>
    <text class="lbl" x="110" y="397" text-anchor="middle" style="font-size:14px">HTMLInputElement</text>
    <text class="lbl" x="335" y="397" text-anchor="middle" style="font-size:14px">HTMLButtonElement</text>
    <text class="lbl" x="560" y="397" text-anchor="middle" style="font-size:14px">HTMLFormElement</text>
    <text class="sm" x="280" y="47">adds addEventListener, dispatchEvent</text>
    <text class="sm" x="280" y="127">adds textContent, parentNode, childNodes</text>
    <text class="sm" x="280" y="200">adds id, classList, querySelector, closest</text>
    <text class="sm" x="268" y="296">dataset, style, focus()</text>
    <text class="sm" x="560" y="326" text-anchor="middle">also has dataset, style</text>
    <text class="sm" x="110" y="438" text-anchor="middle">value, checked, files</text>
    <text class="sm" x="335" y="438" text-anchor="middle">disabled, type, form</text>
    <text class="sm" x="560" y="438" text-anchor="middle">elements, reset()</text>
  </svg>
  <figcaption>Each type extends the one above it and adds members. A value typed as a type higher up has fewer members you may use: an Element has no value and no dataset.</figcaption>
</figure>

<p>
  Going up the chain is always allowed: every input really is an
  element. Going down, from <code>Element</code> to
  <code>HTMLInputElement</code>, is the step the compiler refuses to
  take on its own, because plenty of elements are not inputs. The DOM
  half of this chapter is about the ways you take that step yourself.
  (<code>Window</code> and <code>Document</code> are
  <code>EventTarget</code>s too, which is why that type sits at the top:
  it is what everything you can listen to has in common.)
</p>

<h3>What querySelector can know from a string</h3>
<p>
  Start with the line from the <a href="/notes/dom-events">DOM and
  events</a> chapter that everyone writes first:
</p>
<pre><code>const input = document.querySelector("#email");
console.log(input.value);</code></pre>
<p>
  Under <code>strict</code>, the compiler reports two separate problems
  on the second line:
</p>
<pre><code>error TS18047: 'input' is possibly 'null'.
error TS2339: Property 'value' does not exist on type 'Element'.</code></pre>
<p>
  Both are true statements about the page. If nothing has the id
  <code>email</code>, perhaps because the script ran before the parser
  reached it, <code>querySelector</code> returns <code>null</code>. And
  <code>#email</code> says nothing about the kind of element, so the
  best the compiler can promise is <code>Element</code>, which has no
  <code>value</code>.
</p>

<h4>The overloads, and what each one can promise</h4>
<p>
  <code>querySelector</code> has several overloads, tried in order (<a
  href="/typescript/ts-functions">Functions</a>). One matches when the
  selector is exactly a tag name and looks it up in an interface called
  <code>HTMLElementTagNameMap</code>, which maps <code>"input"</code> to
  <code>HTMLInputElement</code> and so on. Any other string falls
  through to the last overload, which returns <code>Element</code>.
</p>
<table>
  <tr><th>Call</th><th>Type the compiler gives</th><th>Why</th></tr>
  <tr><td><code>document.querySelector("input")</code></td><td><code>HTMLInputElement | null</code></td><td>the string is a known tag name</td></tr>
  <tr><td><code>document.querySelector("input.email")</code></td><td><code>Element | null</code></td><td>any selector beyond a bare tag is just a string to the checker</td></tr>
  <tr><td><code>document.querySelector("#email")</code></td><td><code>Element | null</code></td><td>an id says nothing about the tag</td></tr>
  <tr><td><code>document.getElementById("email")</code></td><td><code>HTMLElement | null</code></td><td>declared that way, the common case</td></tr>
  <tr><td><code>document.querySelectorAll("li")</code></td><td><code>NodeListOf&lt;HTMLLIElement&gt;</code></td><td>tag name again; no <code>null</code>, an empty list instead</td></tr>
  <tr><td><code>document.querySelectorAll(".row")</code></td><td><code>NodeListOf&lt;Element&gt;</code></td><td>a class says nothing about the tag</td></tr>
</table>
<p>
  The compiler does not parse CSS: <code>"input.email"</code> plainly
  selects inputs, but to the checker it is an arbitrary string. And
  <code>getElementById</code> says <code>HTMLElement</code> although an
  <code>&lt;svg&gt;</code> element can have an id too; the declaration
  picks the common case. Every single-element lookup includes
  <code>null</code>, whatever the selector. That is the compiler's way of
  saying "I cannot see the page".
</p>

<h3>Three ways to say which element you mean</h3>
<p>
  You hold an <code>Element | null</code> and know, from your markup,
  that it is an input. There are three ways to tell the compiler, and
  they differ in whether anything is checked when the code runs.
</p>

<h4>1. A type argument</h4>
<pre><code>const email = document.querySelector&lt;HTMLInputElement&gt;("#email");
<span class="c">// email: HTMLInputElement | null</span>
if (email) email.value = "ana@example.com";</code></pre>
<p>
  The angle brackets pass a <b>type argument</b>, the same idea as
  <code>Array&lt;string&gt;</code> from <a
  href="/typescript/ts-basic-types">Basic types</a>. The fallback
  overload of <code>querySelector</code> is declared with a type
  parameter, a placeholder named <code>E</code> that must be some kind of
  <code>Element</code> and defaults to <code>Element</code>. Whatever you
  write between the brackets becomes <code>E</code> for that one call,
  and the result is <code>E | null</code>. Writing your own type
  parameters is the subject of <a
  href="/typescript/ts-generics">Generics</a>; here you only fill one in.
</p>
<p>
  The function does nothing with <code>E</code> at run time; it cannot,
  because types are erased. The type argument is a claim with nicer
  syntax. Its one virtue over the next option is that <code>null</code>
  stays in the type, so you still handle the missing case.
</p>

<h4>2. A type assertion</h4>
<pre><code>const email = document.querySelector("#email") as HTMLInputElement;
<span class="c">// email: HTMLInputElement, and the null is gone</span>
email.value.trim();</code></pre>
<p>
  This is the <code>as</code> from <a
  href="/typescript/ts-basic-types">Basic types</a>: no check, no
  conversion, just a change in what the compiler believes. It is
  allowed because the types overlap (an input is an element), and it
  quietly removed <code>null</code>, so the missing case has vanished
  from the code. Rename the id in the HTML and the error is a
  <code>TypeError</code> on <code>email.value</code>, perhaps in a
  handler that runs minutes later. If <code>#email</code> is really a
  <code>&lt;div&gt;</code>, <code>email.value</code> is
  <code>undefined</code> and the crash comes at <code>.trim()</code>. If
  you must assert, keep the <code>null</code>:
  <code>as HTMLInputElement | null</code>.
</p>

<h4>3. An instanceof check</h4>
<pre><code>const el = document.querySelector("#email");
if (el instanceof HTMLInputElement) {
  el.value = "ana@example.com";       <span class="c">// el: HTMLInputElement here</span>
}</code></pre>
<p>
  <code>HTMLInputElement</code> is not only a type. In a browser it is
  also a global constructor, and every input on the page has
  <code>HTMLInputElement.prototype</code> in its prototype chain, so
  <code>instanceof</code> is a JavaScript check that runs, and the
  compiler narrows on it as it narrowed on <code>typeof</code> in <a
  href="/typescript/ts-union-intersection">Union and intersection
  types</a>. It also rules out <code>null</code>, because <code>null
  instanceof</code> anything is <code>false</code>: one line handles
  both unknowns.
</p>
<table>
  <tr><th></th><th>Type argument</th><th><code>as</code></th><th><code>instanceof</code></th></tr>
  <tr><td>Checked when the code runs</td><td>no</td><td>no</td><td>yes</td></tr>
  <tr><td>Keeps <code>null</code> in the type</td><td>yes</td><td>no, unless you write <code>| null</code></td><td>rules it out in the branch</td></tr>
  <tr><td>If the element is the wrong kind</td><td>wrong at run time, silently</td><td>wrong at run time, silently</td><td>the branch is skipped</td></tr>
  <tr><td>Best for</td><td>optional elements you null-check anyway</td><td>rarely; prefer the other two</td><td>anything you did not create yourself</td></tr>
</table>
<p>
  <code>instanceof</code> has one known gap: each iframe has its own
  constructors, so an input inside an iframe fails the parent page's
  check. Ordinary single-page code never meets it.
</p>

<h4>A helper that fails loudly</h4>
<p>
  Most elements a script touches are in markup you wrote, loaded before a
  deferred script or module runs. For those, a missing element is a bug
  you want reported at once, with a clear message, not a
  <code>null</code> check on every line:
</p>
<pre><code>function mustFind&lt;T extends Element&gt;(selector: string, type: { new (): T }): T {
  const el = document.querySelector(selector);
  if (!(el instanceof type)) {
    throw new Error("Expected " + selector + " to be a " + type.name);
  }
  return el;
}

const email = mustFind("#email", HTMLInputElement);    <span class="c">// email: HTMLInputElement</span>
const form = mustFind("#signup", HTMLFormElement);     <span class="c">// form: HTMLFormElement</span></code></pre>
<p>
  Read <code>&lt;T extends Element&gt;</code> as "for some element type
  <code>T</code>, chosen by the caller". The second parameter is a
  construct signature (from <a
  href="/typescript/ts-interfaces-aliases">Interfaces and type
  aliases</a>): anything you can call with <code>new</code> to get a
  <code>T</code>. Pass <code>HTMLInputElement</code> and the compiler
  works out that <code>T</code> is <code>HTMLInputElement</code>, so the
  return type follows. The <code>instanceof</code> inside makes the
  returned type earned rather than asserted. Compare the common
  shortcut <code>document.querySelector(...)!</code>: the non-null
  assertion removes <code>null</code> from the type, checks nothing, and
  still leaves you holding an <code>Element</code>.
</p>

<h3>Event handlers: what addEventListener knows</h3>
<p>
  Here the compiler can usually do much better, because the event name
  is a string literal it can look up. Elements declare
  <code>addEventListener</code> with an overload keyed on a second big
  interface, <code>HTMLElementEventMap</code>, which maps each event name
  to the type of event object the browser passes:
</p>
<pre><code>const button = mustFind("#save", HTMLButtonElement);

button.addEventListener("click", (e) =&gt; {
  e.clientX;           <span class="c">// e: PointerEvent, which extends MouseEvent</span>
});
button.addEventListener("keydown", (e) =&gt; {
  e.key;               <span class="c">// e: KeyboardEvent</span>
});
form.addEventListener("submit", (e) =&gt; {
  e.submitter;         <span class="c">// e: SubmitEvent</span>
});
email.addEventListener("input", (e) =&gt; {
  e;                   <span class="c">// e: Event, the plain base type</span>
});</code></pre>
<p>
  You did not annotate <code>e</code> anywhere. This is contextual typing
  from the <a href="/typescript/ts-functions">Functions</a> chapter: the
  overload says the listener receives
  <code>HTMLElementEventMap["click"]</code>, so the arrow's parameter
  takes that type. Recent versions of the DOM types say
  <code>PointerEvent</code> for <code>"click"</code> where older ones
  said <code>MouseEvent</code>; code written for either works, because
  one extends the other. The map is sometimes vaguer than the browser:
  <code>"input"</code> is plain <code>Event</code>, though browsers pass
  an <code>InputEvent</code> for typing in a text field. Narrow with
  <code>instanceof InputEvent</code> when you need it.
</p>
<p>
  A handler written separately has to accept what the event delivers.
  Declare it with the wrong event type and the call is refused:
</p>
<pre><code>function onKey(e: KeyboardEvent) {
  console.log(e.key);
}
email.addEventListener("keydown", onKey);   <span class="c">// fine</span>
button.addEventListener("click", onKey);    <span class="c">// error</span></code></pre>
<pre><code>error TS2769: No overload matches this call.
  Overload 1 of 2, '(type: "click", listener: (this: HTMLButtonElement, ev: PointerEvent) =&gt; any, ...)' gave the following error.
    ...
      Type 'PointerEvent' is missing the following properties from type 'KeyboardEvent': charCode, code, isComposing, key, and 8 more.</code></pre>
<p>
  The reverse is fine: a handler that takes the base type
  <code>Event</code> can be attached to any event, because it asks for
  less. The overload in the error also shows a <code>this</code>
  parameter, <code>this: HTMLButtonElement</code>: the browser calls an
  ordinary <code>function</code> listener with the element as
  <code>this</code>, and the types say so. An arrow has no
  <code>this</code> of its own (<a href="/notes/this-keyword">The this
  keyword</a>), so only the <code>function</code> form sees it.
</p>
<pre><code>button.addEventListener("click", function () {
  this.disabled = true;       <span class="c">// this: HTMLButtonElement</span>
});</code></pre>

<h4>Why target and currentTarget are only EventTarget</h4>
<p>
  The event object is typed precisely; the elements it points at are
  not. Both <code>e.target</code> and <code>e.currentTarget</code> are
  typed <code>EventTarget | null</code>, so the most natural line in an
  input handler fails twice:
</p>
<pre><code>email.addEventListener("input", (e) =&gt; {
  console.log(e.target.value);
});</code></pre>
<pre><code>error TS18047: 'e.target' is possibly 'null'.
error TS2339: Property 'value' does not exist on type 'EventTarget'.</code></pre>
<p>
  For <code>target</code> the vagueness is honest. Events bubble, so a
  listener on a list receives clicks whose <code>target</code> is any
  element inside it, an <code>&lt;li&gt;</code> or an
  <code>&lt;svg&gt;</code> icon, and events can be dispatched on things
  that are not elements at all, such as <code>window</code>.
  <code>currentTarget</code> could in principle be typed exactly, since
  it is always the element whose listener is running, but one
  <code>Event</code> type is shared by every listener, with no slot for
  "the element I was attached to". It is also <code>null</code> once
  dispatch is over, for instance after an <code>await</code>. Libraries
  that wrap events, such as React's, add that slot with a type argument.
  In plain DOM code there are three clean ways round it, and none needs
  an assertion:
</p>
<ul>
  <li><b>Use the variable you attached to.</b> The handler is a closure, and <code>email</code> is already typed <code>HTMLInputElement</code>. <code>email.value</code> needs no check at all. This is the right answer more often than people expect.</li>
  <li><b>Use <code>this</code> in a <code>function</code> handler</b>, which the types give the element's own type.</li>
  <li><b>Narrow <code>target</code> with <code>instanceof</code></b> when you really do not know what was clicked, which is the delegation case.</li>
</ul>
<pre><code>email.addEventListener("input", () =&gt; {
  console.log(email.value);                   <span class="c">// the closure already knows</span>
});

form.addEventListener("submit", (e) =&gt; {
  e.preventDefault();
  const data = new FormData(form);            <span class="c">// not new FormData(e.currentTarget)</span>
});</code></pre>
<p>
  <code>new FormData(e.currentTarget)</code> is the version people try
  first, and it fails with
  <code>Argument of type 'EventTarget | null' is not assignable to
  parameter of type 'HTMLFormElement | undefined'</code>. Using
  <code>form</code> is shorter and correct. (<code>FormData.get</code>
  then returns <code>FormDataEntryValue | null</code>, which is
  <code>string | File | null</code>: the form is outside data too.)
</p>

<h4>Delegation, typed</h4>
<p>
  With one listener on a list, <code>target</code> is whatever was
  clicked, and you walk up to the element you care about with
  <code>closest</code>. Two narrowing steps are needed, and the second
  one catches people:
</p>
<pre><code>list.addEventListener("click", (e) =&gt; {
  const t = e.target;
  if (!(t instanceof Element)) return;               <span class="c">// t: Element</span>
  const button = t.closest("button[data-id]");       <span class="c">// Element | null</span>
  if (!button) return;
  console.log(button.dataset.id);                    <span class="c">// error</span>
});</code></pre>
<pre><code>error TS2339: Property 'dataset' does not exist on type 'Element'.</code></pre>
<p>
  The figure explains it: <code>dataset</code> comes from
  <code>HTMLElement</code> and <code>SVGElement</code>, not from
  <code>Element</code>, and <code>closest</code> with a non-tag selector
  returns the fallback <code>Element</code>, just as
  <code>querySelector</code> did. Write
  <code>t.closest&lt;HTMLButtonElement&gt;("button[data-id]")</code>, or
  test <code>button instanceof HTMLButtonElement</code>. Even then
  <code>button.dataset.id</code> is <code>string | undefined</code>:
  <code>dataset</code> is a dictionary whose entries may be missing.
</p>

<h4>Custom events</h4>
<p>
  For an event name of your own the map has no entry, so
  <code>e</code> is plain <code>Event</code> and <code>e.detail</code> is
  an error. Add the entry with declaration merging (<a
  href="/typescript/ts-interfaces-aliases">Interfaces and type
  aliases</a>):
</p>
<pre><code>declare global {
  interface HTMLElementEventMap {
    "todo:add": CustomEvent&lt;{ title: string }&gt;;
  }
}

list.addEventListener("todo:add", (e) =&gt; {
  console.log(e.detail.title);          <span class="c">// e: CustomEvent&lt;{ title: string }&gt;</span>
});
list.dispatchEvent(new CustomEvent("todo:add", { detail: { title: "milk" } }));</code></pre>
<p>
  This is still a promise, not a check: nothing stops other code from
  dispatching <code>"todo:add"</code> with a different
  <code>detail</code>, so keep custom event names in one module.
  (<code>window</code> has its own map, <code>WindowEventMap</code>.)
</p>

<h3>JSON.parse returns any, and any spreads</h3>
<p>
  Now the second edge. The standard library declares
  <code>JSON.parse</code> like this:
</p>
<pre><code>parse(text: string, reviver?: (this: any, key: string, value: any) =&gt; any): any;</code></pre>
<p>
  It returns <code>any</code>, and so does <code>response.json()</code>,
  whose type is <code>Promise&lt;any&gt;</code>. The vagueness is
  unavoidable: the text could hold any JSON value. The choice of
  <code>any</code> over <code>unknown</code> is history:
  <code>unknown</code> arrived in TypeScript 3.0, long after these
  declarations, and changing them now would break huge amounts of
  working code.
</p>
<p>
  <a href="/typescript/ts-basic-types">Basic types</a> showed what
  <code>any</code> does: it switches checking off. What makes it
  dangerous here is that it <b>spreads</b>. Every property you read from
  an <code>any</code> is <code>any</code>, every call on it returns
  <code>any</code>, and an <code>any</code> may be assigned to anything.
  So one call can quietly unplug the checker for everything downstream:
</p>
<pre><code>const config = JSON.parse('{"port": "8080"}');   <span class="c">// any</span>
const port = config.port;                        <span class="c">// any</span>
const next = port + 1;                           <span class="c">// any, and really "80801"</span>
const total: number = next;                      <span class="c">// compiles</span></code></pre>
<p>
  Not one line is an error under the strictest settings, and
  <code>total</code> holds the string <code>"80801"</code>.
  <code>noImplicitAny</code> does not help: this <code>any</code> was
  declared, not implied.
</p>

<h4>The annotation that is really an assertion</h4>
<p>
  The most common pattern in real code looks responsible:
</p>
<pre><code>type User = { id: number; name: string };

const user: User = JSON.parse(text);
const me: User = await response.json();</code></pre>
<p>
  Elsewhere an annotation is a check. Here it checks nothing, because
  <code>any</code> is assignable to <code>User</code> without question.
  The line has the same effect as <code>JSON.parse(text) as User</code>,
  without the word <code>as</code> to warn the reader, and every later
  use of <code>user</code> is checked against a promise nobody
  verified.
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>type Member = { name: string; joined: Date };

const text = '{"name":"Ana","joined":"2024-01-05T00:00:00.000Z"}';
const m: Member = JSON.parse(text);

console.log(typeof m.joined, m.joined instanceof Date);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>object true</code></li>
    <li data-choice="b"><code>string false</code></li>
    <li data-choice="c"><code>object false</code></li>
    <li data-choice="d"><code>TypeError: joined is not a Date</code></li>
  </ul>
  <div class="predict__why">
    <p>
      JSON has no date type, so <code>JSON.parse</code> gives back the
      string the server wrote. The annotation <code>Member</code> did
      not convert anything or check anything: <code>JSON.parse</code>
      returned <code>any</code>, which is accepted as a
      <code>Member</code> without question. The compiler now believes
      <code>m.joined.getFullYear()</code> is safe; it throws
      <code>m.joined.getFullYear is not a function</code>.
    </p>
  </div>
</div>

<p>
  Large numbers are the other classic case: a JavaScript number holds
  whole numbers exactly only up to 2<sup>53</sup> &minus; 1, so
  <code>JSON.parse('{"id": 12345678901234567891}').id</code> is
  <code>12345678901234567000</code>. APIs with large ids send them as
  strings for this reason, and your type should say <code>string</code>.
</p>

<h4>The other direction is not exact either</h4>
<p>
  <code>JSON.stringify</code> is declared to return <code>string</code>.
  At run time it returns <code>undefined</code> when given
  <code>undefined</code>, a function or a symbol, because there is no
  JSON text for those. The declaration picked the common case again.
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function sizeOf(key: string, value: unknown): string {
  const text: string = JSON.stringify(value);
  return key + "=" + text.length;
}

console.log(sizeOf("a", { n: 1 }));
console.log(sizeOf("b", undefined));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a=7</code> then <code>b=0</code></li>
    <li data-choice="b"><code>a=7</code> then <code>b=9</code></li>
    <li data-choice="c"><code>a=7</code> then a <code>TypeError</code> reading <code>length</code></li>
    <li data-choice="d">Nothing: the compiler rejects <code>JSON.stringify(value)</code> on an <code>unknown</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>{"n":1}</code> is seven characters. For
      <code>undefined</code>, <code>JSON.stringify</code> returns
      <code>undefined</code>, not the text <code>"undefined"</code>, and
      reading <code>length</code> on it throws. The compiler accepted
      everything: the parameter is typed <code>any</code>, so an
      <code>unknown</code> argument is fine, and the return type says
      <code>string</code>. A type in the standard library is a
      description, and descriptions can be wrong at the edges.
    </p>
  </div>
</div>

<h3>Typing a fetch call honestly</h3>
<p>
  The fix is the same for <code>JSON.parse</code> and
  <code>response.json()</code>: catch the <code>any</code> the moment it
  appears and put it into an <code>unknown</code>, before it can spread.
  From then on the compiler refuses every use until you have checked
  what you have.
</p>
<pre><code>async function getJson(url: string): Promise&lt;unknown&gt; {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("GET " + url + " failed with status " + response.status);
  }
  return response.json();       <span class="c">// Promise&lt;any&gt; goes out as Promise&lt;unknown&gt;</span>
}</code></pre>
<p>
  The return type <code>Promise&lt;unknown&gt;</code> is the whole trick:
  callers cannot read <code>.name</code> from the result until they
  validate it. The tempting signature <code>Promise&lt;User&gt;</code>
  looks more useful and is the same unchecked claim moved inside a
  function. (<a href="/typescript/ts-async-typing">Typing async code</a>
  goes further.) Each thing that can go wrong between a server and a
  typed value shows up differently:
</p>
<table>
  <tr><th>What went wrong</th><th>How it shows up</th><th>Who catches it</th></tr>
  <tr><td>No response at all: network down, CORS, abort</td><td><code>fetch</code> rejects with a <code>TypeError</code> or an abort error</td><td>your <code>try</code>/<code>catch</code> around the call</td></tr>
  <tr><td>A response with an error status, such as 404 or 500</td><td><code>fetch</code> fulfils; <code>response.ok</code> is <code>false</code></td><td>the <code>ok</code> check</td></tr>
  <tr><td>A body that is not JSON, such as an HTML error page</td><td><code>response.json()</code> rejects with a <code>SyntaxError</code></td><td>your <code>try</code>/<code>catch</code></td></tr>
  <tr><td>Valid JSON in the wrong shape</td><td>nothing at all, until some later line misbehaves</td><td>only a validator you write</td></tr>
</table>
<p>
  The first three fail loudly. The last is silent; only your code can
  catch it.
</p>

<figure>
  <svg viewBox="0 0 680 270" class="dg" role="img" aria-label="Data from the network, storage and other windows arrives as text, JSON.parse turns it into unknown, a hand-written check either produces a typed User or an error result; the boundary sits between the check and the typed code">
    <g class="rough">
      <rect class="boxy" x="20" y="40" width="140" height="44" rx="8" />
      <rect class="boxy" x="20" y="110" width="140" height="44" rx="8" />
      <rect class="boxy" x="20" y="180" width="140" height="44" rx="8" />
      <rect class="box" x="200" y="110" width="140" height="44" rx="8" />
      <rect class="box" x="370" y="110" width="130" height="44" rx="8" />
      <rect class="boxg" x="545" y="60" width="120" height="44" rx="8" />
      <rect class="boxr" x="545" y="160" width="120" height="44" rx="8" />
    </g>
    <line class="ln" x1="160" y1="62" x2="197" y2="124" marker-end="url(#arrow)" />
    <line class="ln" x1="160" y1="132" x2="197" y2="132" marker-end="url(#arrow)" />
    <line class="ln" x1="160" y1="202" x2="197" y2="140" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="132" x2="367" y2="132" marker-end="url(#arrow)" />
    <line class="lng" x1="500" y1="122" x2="542" y2="88" marker-end="url(#arrow)" />
    <line class="lnr" x1="500" y1="142" x2="542" y2="176" marker-end="url(#arrow)" />
    <line class="ln dash" x1="522" y1="20" x2="522" y2="240" />
    <text class="lbl" x="90" y="67" text-anchor="middle" style="font-size:14px">fetch response</text>
    <text class="lbl" x="90" y="137" text-anchor="middle" style="font-size:14px">localStorage</text>
    <text class="lbl" x="90" y="207" text-anchor="middle" style="font-size:14px">postMessage, URL</text>
    <text class="lbl" x="270" y="130" text-anchor="middle" style="font-size:14px">JSON.parse</text>
    <text class="sm" x="270" y="147" text-anchor="middle">any, kept as unknown</text>
    <text class="lbl" x="435" y="130" text-anchor="middle" style="font-size:14px">check shape</text>
    <text class="sm" x="435" y="147" text-anchor="middle">code that runs</text>
    <text class="lbl" x="605" y="87" text-anchor="middle" style="font-size:14px">User</text>
    <text class="lbl" x="605" y="187" text-anchor="middle" style="font-size:14px">error result</text>
    <text class="sm" x="90" y="22" text-anchor="middle">text from outside</text>
    <text class="sm" x="350" y="30" text-anchor="middle">untyped: unknown</text>
    <text class="sm" x="605" y="30" text-anchor="middle">typed and trusted</text>
    <text class="sm" x="522" y="258" text-anchor="middle">the boundary</text>
  </svg>
  <figcaption>Outside data stays unknown until a check that runs has looked at it. Only the check's success path produces a typed value, so the rest of the program can trust its types.</figcaption>
</figure>

<h3>Validating unknown data by hand</h3>
<p>
  A validator is a function from <code>unknown</code> to either a typed
  value or a reason it was rejected. It uses checks you have met:
  <code>typeof</code>, <code>Array.isArray</code>, equality with
  <code>null</code>, and <code>in</code>. The result is a discriminated
  union from <a href="/typescript/ts-union-intersection">Union and
  intersection types</a>, so callers must look at <code>ok</code> before
  they can reach <code>value</code>:
</p>
<div class="try" data-lang="ts">
  <pre><code>type User = { id: number; name: string; email?: string };
type Result = { ok: true; value: User } | { ok: false; error: string };

function parseUser(input: unknown): Result {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "expected an object" };
  }
  if (!("id" in input) || typeof input.id !== "number") {
    return { ok: false, error: "id: expected a number" };
  }
  if (!("name" in input) || typeof input.name !== "string") {
    return { ok: false, error: "name: expected a string" };
  }
  const user: User = { id: input.id, name: input.name };
  if ("email" in input &amp;&amp; input.email !== undefined) {
    if (typeof input.email !== "string") return { ok: false, error: "email: expected a string" };
    user.email = input.email;
  }
  return { ok: true, value: user };
}

const texts = [
  '{"id": 7, "name": "Ana", "admin": true}',
  '{"id": "7", "name": "Ana"}',
  "[1, 2]",
  '{"id": 3, "name": "Raj", "email": 42}',
];
for (const text of texts) {
  const result = parseUser(JSON.parse(text));
  console.log(result.ok ? "ok " + JSON.stringify(result.value) : "rejected: " + result.error);
}</code></pre>
</div>
<p class="sub">
  Add a payload of your own, such as <code>'null'</code>. The accepted
  user has no <code>admin</code> key: only checked fields were copied.
</p>

<h4>Dry run: parseUser on one payload</h4>
<p>
  Trace <code>parseUser</code> on
  <code>{"id": 7, "name": "Ana", "admin": true}</code>, tracking two
  things side by side: what the value really is, and what the compiler
  knows about <code>input</code> after each line.
</p>
<table>
  <tr><th>Step</th><th>Check</th><th>At run time</th><th>Type of <code>input</code> afterwards</th></tr>
  <tr><td>1</td><td>enter the function</td><td>a plain object with three keys</td><td><code>unknown</code></td></tr>
  <tr><td>2</td><td>not an object, or <code>null</code>, or an array?</td><td>none of those, so no return</td><td><code>object</code></td></tr>
  <tr><td>3</td><td>no <code>id</code>, or <code>id</code> not a number?</td><td><code>id</code> is 7, so no return</td><td><code>object &amp; Record&lt;"id", unknown&gt;</code>, and <code>input.id</code> is known to be <code>number</code></td></tr>
  <tr><td>4</td><td>no <code>name</code>, or not a string?</td><td><code>"Ana"</code>, so no return</td><td>adds <code>Record&lt;"name", unknown&gt;</code>; <code>input.name</code> is <code>string</code></td></tr>
  <tr><td>5</td><td>build <code>user</code> from the checked fields</td><td><code>{ id: 7, name: "Ana" }</code>; <code>admin</code> left behind</td><td><code>user</code> is a <code>User</code>, checked by the annotation</td></tr>
  <tr><td>6</td><td><code>"email" in input</code>?</td><td>no, so skip</td><td>unchanged</td></tr>
  <tr><td>7</td><td>return</td><td><code>{ ok: true, value: user }</code></td><td>the <code>ok: true</code> member of <code>Result</code></td></tr>
</table>
<p class="sub">
  For <code>{"id": "7", "name": "Ana"}</code> the trace stops at step 3:
  <code>typeof "7"</code> is <code>"string"</code>, so the function
  returns <code>{ ok: false, error: "id: expected a number" }</code>.
  Step 3 also shows <code>in</code> doing more than it did in the unions
  chapter: on an <code>object</code>, <code>"id" in input</code> narrows
  to an object known to have an <code>id</code> of type
  <code>unknown</code>, the <code>typeof</code> check narrows
  <code>input.id</code> to <code>number</code>, and the early
  <code>return</code> keeps that for every later line.
</p>

<h4>Why build a new object instead of returning input</h4>
<p>
  After all those checks, it is tempting to finish with
  <code>const user: User = input</code>. The compiler refuses:
</p>
<pre><code>error TS2322: Type 'object &amp; Record&lt;"id", unknown&gt; &amp; Record&lt;"name", unknown&gt;' is not assignable to type 'User'.
  Types of property 'id' are incompatible.
    Type 'unknown' is not assignable to type 'number'.</code></pre>
<p>
  Narrowing a property, <code>input.id</code>, does not change the type
  of the object it belongs to. That limit pushes you towards the better
  design anyway. A fresh object built from checked fields means extra
  keys from the server (<code>admin</code>, or worse,
  <code>isStaff</code>) never ride along into your app, and if someone
  adds a required field to <code>User</code>, the line that builds
  <code>user</code> stops compiling until they add the check. The idea is
  often summed up as <b>parse, don't validate</b>: rather than asking
  "is it valid?" and then trusting the original, produce a new typed
  value that only exists if it was valid. (A function returning
  <code>input is User</code>, a <b>type predicate</b>, is the shorter
  spelling you will see elsewhere; it is covered in <a
  href="/typescript/ts-narrowing">Narrowing</a>, and the compiler trusts
  its claim without checking the body.)
</p>

<h4>The object check, and where assertions sneak back in</h4>
<p>
  Step 2 needed three conditions because <code>typeof</code> answers
  <code>"object"</code> for arrays and <code>null</code> too. Skipping
  one is the most common validator bug, and an assertion usually lets it
  through.
</p>
<div class="predict" data-answer="d" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function describe(v: unknown): string {
  if (typeof v !== "object") return "not an object";
  if (Array.isArray(v)) return "array of " + v.length;
  return "keys: " + Object.keys(v as object).length;
}

console.log(describe([1, 2]), describe({ a: 1 }), describe("x"));
console.log(describe(null));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>array of 2 keys: 1 not an object</code> then <code>not an object</code></li>
    <li data-choice="b"><code>array of 2 keys: 1 not an object</code> then <code>keys: 0</code></li>
    <li data-choice="c"><code>keys: 2 keys: 1 not an object</code> then <code>keys: 0</code></li>
    <li data-choice="d"><code>array of 2 keys: 1 not an object</code> then a <code>TypeError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>typeof null</code> is <code>"object"</code>, so
      <code>null</code> passes the first check, is not an array, and
      reaches <code>Object.keys(null)</code>, which throws
      <code>Cannot convert undefined or null to object</code>. Without
      the <code>as object</code>, the compiler would have refused the
      line with <code>Argument of type 'object | null' is not assignable
      to parameter of type 'object'</code>. The assertion silenced the
      one error that described a real bug. The fix is to add
      <code>|| v === null</code> to the first check and delete the
      <code>as</code>.
    </p>
  </div>
</div>

<h4>Nested data, and errors with paths</h4>
<p>
  Real payloads nest. Return only the first problem and whoever debugs a
  bad response fixes one field, reloads, and meets the next. A better
  validator walks the whole value and reports every problem with a
  <b>path</b>, such as <code>items[2].price</code>. Here is the core of
  it in plain JavaScript, the logic you will generalise in the
  exercises:
</p>
<div class="try">
  <pre><code>function kindOf(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  return typeof v;
}

function checkOrder(order) {
  const errors = [];
  if (kindOf(order) !== "object") return ["order: expected object, got " + kindOf(order)];
  if (typeof order.id !== "string") errors.push("order.id: expected string, got " + kindOf(order.id));
  if (!Array.isArray(order.items)) {
    errors.push("order.items: expected array, got " + kindOf(order.items));
  } else {
    order.items.forEach((item, i) =&gt; {
      const path = "order.items[" + i + "]";
      if (kindOf(item) !== "object") return errors.push(path + ": expected object, got " + kindOf(item));
      if (typeof item.sku !== "string") errors.push(path + ".sku: expected string, got " + kindOf(item.sku));
      if (typeof item.price !== "number") errors.push(path + ".price: expected number, got " + kindOf(item.price));
    });
  }
  return errors;
}

const bad = JSON.parse('{"id": 12, "items": [{"sku": "a1", "price": 5}, {"sku": "b2", "price": "5"}, null]}');
console.log(checkOrder(bad));
console.log(checkOrder(JSON.parse('{"id": "o1", "items": []}')));</code></pre>
</div>
<p class="sub">
  Three problems in one pass, each with its place; an empty list means
  valid. In TypeScript it would take <code>unknown</code>, return
  <code>string[]</code>, and the caller would build the typed
  <code>Order</code> only from an empty list.
</p>

<h4>Dates and other values JSON cannot carry</h4>
<p>
  For a field your model types as <code>Date</code>, check for a string,
  convert it with <code>new Date(text)</code>, and reject the result if
  <code>Number.isNaN(date.getTime())</code>, which is how an invalid
  date shows itself. <code>JSON.parse</code>'s second argument, a
  <b>reviver</b> called for every key and value, can do that conversion
  during parsing; its parameters are <code>any</code> too, so it still
  needs the check. The last exercise builds one.
</p>

<h4>When to stop writing validators by hand</h4>
<p>
  Hand-written validators have one structural weakness: the type and the
  check are written separately, and nothing catches a new optional field
  you forgot to check. Schema libraries let you write the shape once, as
  a value that runs, and derive the type from it; that is <a
  href="/typescript/ts-runtime-validation">Runtime validation</a> (I3).
  Learn the hand-written version first anyway: a schema library runs
  this chapter's checks for you, and you will read its error paths
  better for having produced some yourself.
</p>

<h3>lib and target: which world the checker believes in</h3>
<p>
  Everything so far assumed that <code>document</code> and
  <code>fetch</code> exist. Whether the compiler agrees depends on two
  settings the <a href="/typescript/ts-setup-compiler">Setup</a> chapter
  introduced. Both have years in their values, but they answer different
  questions.
</p>
<table>
  <tr><th>Setting</th><th>Question it answers</th><th>Affects</th></tr>
  <tr><td><code>target</code></td><td>Which JavaScript <b>syntax</b> may the output use?</td><td>the emitted code: newer syntax such as <code>?.</code> or class fields is rewritten for older targets</td></tr>
  <tr><td><code>lib</code></td><td>Which built-in <b>APIs</b> does the checker believe exist?</td><td>only type checking: which declaration files are loaded, such as <code>es2022</code>, <code>dom</code>, <code>dom.iterable</code>, <code>webworker</code></td></tr>
</table>
<p>
  When you leave <code>lib</code> out, the compiler picks a default from
  <code>target</code>, and that default includes the DOM. The moment you
  write <code>lib</code> yourself, your list <em>replaces</em> the
  default, so a config that says <code>"lib": ["es2022"]</code> has no
  DOM at all:
</p>
<pre><code>error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.</code></pre>
<p>
  That is a feature as often as a mistake. A Node server's config leaves
  <code>dom</code> out on purpose and loads Node's own types (the
  <code>@types/node</code> package), so a stray <code>document</code> in
  server code is a compile error rather than a crash. A web worker uses
  the <code>webworker</code> library instead, because a worker has no
  document; the two describe conflicting globals. A browser app
  typically lists <code>["es2022", "dom", "dom.iterable"]</code>. The
  last entry makes DOM collections iterable; without it, the compiler
  used for this chapter rejects <code>for (const li of
  document.querySelectorAll("li"))</code> with <code>Type
  'NodeListOf&lt;HTMLLIElement&gt;' must have a '[Symbol.iterator]()'
  method</code>. Some newer compiler versions fold it into
  <code>dom</code>; listing it is harmless either way.
</p>

<h4>lib does not polyfill</h4>
<p>
  The danger is in the gap between the two settings. Suppose a project
  targets <code>es2017</code>, to support an older browser, and someone
  raises <code>lib</code> to <code>es2023</code> to get rid of an error
  about <code>findLast</code>:
</p>
<pre><code>const last = orders.findLast((o) =&gt; o.paid);</code></pre>
<p>
  The line now type-checks. <code>target</code> only rewrites syntax, and
  a method call is not syntax, so the line is emitted exactly as written.
  In a browser that predates <code>findLast</code>, it throws
  <code>orders.findLast is not a function</code>. Neither setting adds
  the method. The rule: <code>lib</code> should describe the oldest
  runtime you support, unless you also ship a polyfill. The compiler's
  <code>Do you need to change your target library?</code> is a question
  to answer honestly, not a fix to apply. <a
  href="/typescript/ts-tsconfig-real-projects">tsconfig for real
  projects</a> covers choosing these values per project.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b><code>querySelector(...) as HTMLInputElement</code></b> drops <code>null</code> and checks nothing. Use <code>instanceof</code>.</li>
  <li><b>Expecting the compiler to read CSS.</b> Only a bare tag name gets a specific type.</li>
  <li><b><code>e.target</code> when you mean your own element.</b> Use the variable you attached the listener to.</li>
  <li><b><code>dataset</code> on the result of <code>closest(...)</code>.</b> <code>Element</code> has no <code>dataset</code>.</li>
  <li><b><code>const user: User = await response.json()</code>.</b> An assertion in disguise.</li>
  <li><b><code>Date</code> or large-number fields in a JSON type.</b> JSON carries strings for both.</li>
  <li><b><code>typeof v === "object"</code> as an object check.</b> Also true for <code>null</code> and arrays.</li>
  <li><b>Raising <code>lib</code> to silence an error.</b> It changes what compiles, not what runs.</li>
</ul>

<h3>Interview questions</h3>
<h4>1. Why does querySelector return Element | null, and how do you get an input out of it?</h4>
<p>
  <b>Model answer.</b> "The compiler never sees the HTML. The
  <code>null</code> covers 'nothing matched', and <code>Element</code>
  is all it can promise for an arbitrary selector; only a bare tag name
  maps to a specific type. I narrow with <code>instanceof
  HTMLInputElement</code>, a real check that handles both null and the
  wrong element, usually inside a helper that throws with a clear
  message."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying <code>querySelector&lt;HTMLInputElement&gt;(...)</code> is
  "type-safe" because it is not an <code>as</code>. It is a type argument
  nothing checks; it is as much a claim as the assertion. Its only edge
  over <code>as</code> is that it keeps <code>null</code> in the type.
</div>
<p>
  <b>Follow-up: when does instanceof fail?</b> "When the element comes
  from another realm, such as an iframe. Each window has its own
  <code>HTMLInputElement</code> constructor, so an input inside an
  iframe is not an instance of the parent page's one. In that rare case
  I check something structural instead, such as
  <code>el.tagName === "INPUT"</code>, and assert after that check."
</p>

<h4>2. What is wrong with const user: User = await response.json()?</h4>
<p>
  <b>Model answer.</b> "<code>response.json()</code> returns
  <code>Promise&lt;any&gt;</code>, and <code>any</code> is assignable to
  anything, so the annotation checks nothing: an assertion without the
  <code>as</code>. If the server changes a field, the code believes it
  has a <code>User</code> and fails somewhere else. I'd return
  <code>unknown</code> from the fetch helper and validate there,
  producing a new typed object or an error result."
</p>
<p>
  <b>Follow-up: why doesn't TypeScript just make it return unknown?</b>
  "Because those declarations predate <code>unknown</code>, which arrived
  in TypeScript 3.0, and changing them would break a huge amount of
  existing code. Teams that want it stricter get there with lint rules
  that flag unsafe <code>any</code> assignments, or by wrapping the call
  in a function that returns <code>unknown</code>, which is what I
  described."
</p>

<h4>3. Why is event.target typed EventTarget and not the element?</h4>
<p>
  <b>Model answer.</b> "Because it can be anything: events bubble, so a
  listener sees targets that are any descendant, and events are also
  dispatched on non-elements such as <code>window</code>.
  <code>currentTarget</code> could have been typed, but
  <code>Event</code> has no slot for it. I use the variable I attached
  the listener to, and narrow <code>target</code> with
  <code>instanceof</code> only in delegation."
</p>
<p>
  <b>Follow-up: how does React handle this?</b> "React's event types
  take the element as a type argument, such as
  <code>React.MouseEvent&lt;HTMLButtonElement&gt;</code>, so
  <code>currentTarget</code> is already the button. <code>target</code>
  stays a plain <code>EventTarget</code> there too, for the same
  bubbling reason."
</p>

<h4>4. Our code compiled but crashed in an older browser with "findLast is not a function". Why?</h4>
<p>
  <b>Model answer.</b> "<code>lib</code> tells the checker which APIs
  exist; <code>target</code> only controls which syntax is emitted.
  Someone raised <code>lib</code> past our oldest browser, so
  <code>findLast</code> type-checked, and a method call is not syntax, so
  nothing rewrote or polyfilled it. Lower <code>lib</code> to match the
  browsers we support, or add a polyfill."
</p>
<p>
  <b>Follow-up: then why is DOM missing in our Node service?</b>
  "Because its config sets <code>lib</code> explicitly without
  <code>dom</code>, which replaces the default that would have included
  it. That is deliberate on a server: it turns an accidental
  <code>document</code> into a compile error. Node's own globals come
  from <code>@types/node</code> instead."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li><code>Property 'value' does not exist on type 'Element'</code> or <code>on type 'EventTarget'</code>: a DOM lookup or event target that needs narrowing.</li>
  <li><code>as HTML...Element</code> or a trailing <code>!</code> on every query: someone silenced the null.</li>
  <li><code>: SomeType = JSON.parse(</code> or <code>= await res.json()</code> with no validation nearby.</li>
  <li><code>Do you need to change your target library?</code>: a <code>lib</code> question.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The compiler can't see
  my HTML or my server, so at those two edges the library types are
  deliberately vague: <code>Element | null</code>,
  <code>EventTarget</code>, <code>any</code>. I narrow DOM values with
  <code>instanceof</code>, keep JSON as <code>unknown</code> until a
  validator has built a typed object from it, and treat every
  <code>as</code> at a boundary as a claim I have to be able to defend."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Give the types of <code>querySelector("input")</code>, <code>querySelector("#email")</code> and <code>getElementById("email")</code>, and say why they differ.</li>
    <li>Compare a type argument, <code>as</code> and <code>instanceof</code>: which checks, and which keeps <code>null</code>.</li>
    <li>Explain how <code>addEventListener("keydown", (e) =&gt; ...)</code> knows that <code>e</code> is a <code>KeyboardEvent</code>.</li>
    <li>Explain why <code>e.target</code> is <code>EventTarget | null</code>, and name three ways to reach the element you need.</li>
    <li>Explain why <code>const u: User = JSON.parse(text)</code> checks nothing, and write a validator that builds a new object from checked fields.</li>
    <li>Say what <code>lib</code> and <code>target</code> each control, and why raising <code>lib</code> can crash an old browser.</li>
  </ul>
</div>`,
};
