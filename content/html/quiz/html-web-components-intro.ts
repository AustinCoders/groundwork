import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlwc-constructor-attributes",
      chapter: "html-web-components-intro",
      level: "intermediate",
      skill: "diagnose",
      section: "lifecycle-callbacks",
      kind: "single",
      prompt:
        '<p>A component reads <code>this.getAttribute("size")</code> in its constructor. On a page where the markup comes before the defining script it works. On a page that loads the script in the head, before the markup, it always reads <code>null</code>. Why?</p>',
      choices: [
        {
          id: "a",
          text: "Scripts in the head run before the body exists, so the element cannot read anything at all.",
          why: "The constructor runs when the parser reaches the tag, long after the head script ran. The element exists; it just has no attributes yet.",
        },
        {
          id: "b",
          text: "With the class already defined, the parser constructs the element before attaching its attributes.",
          why: "Right. In an upgrade the attributes are already there; when the class is defined first they are added after the constructor. Read them in attributeChangedCallback or connectedCallback.",
        },
        {
          id: "c",
          text: "getAttribute only works on connected elements, and the constructor always runs before insertion.",
          why: "getAttribute works on any element, connected or not, and during an upgrade the constructor runs on an element that is already connected.",
        },
        {
          id: "d",
          text: "size is not in observedAttributes, so the browser hides its value from the constructor.",
          why: "observedAttributes only decides which changes call attributeChangedCallback. It never hides attribute values from getAttribute.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlwc-upgrade-shadowed-property",
      chapter: "html-web-components-intro",
      level: "intermediate",
      skill: "diagnose",
      section: "upgrades-elements-that-arrive-before-their-class",
      kind: "single",
      prompt:
        "<p>A framework sets <code>el.items = [1, 2, 3]</code> on an <code>&lt;item-list&gt;</code> as soon as it renders it. The component's module loads a moment later and defines an <code>items</code> setter that renders the list, but the list stays empty and the setter never logs. What happened?</p>",
      choices: [
        {
          id: "a",
          text: "The upgrade threw the early value away when it swapped the prototype, so items is now undefined.",
          why: "Nothing is thrown away: the value is still on the object as an own property, which is exactly the problem. Reading el.items returns the early array.",
        },
        {
          id: "b",
          text: "Setters on custom elements only run for values assigned after connectedCallback has run once.",
          why: "A setter runs whenever the property is assigned through it, connected or not. Here the assignment never reaches it at all.",
        },
        {
          id: "c",
          text: "The early assignment made an own property, which hides the class accessor on the prototype.",
          why: "Right. Own properties win the lookup. Delete the own property in connectedCallback and assign the value again so it runs through the setter.",
        },
        {
          id: "d",
          text: "Arrays cannot pass through custom element properties; they must be serialised into an attribute first.",
          why: "Properties can hold any value, which is why rich data should use them. Attributes are the side limited to strings.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlwc-css-crosses",
      chapter: "html-web-components-intro",
      level: "intermediate",
      skill: "concept",
      section: "what-crosses-the-boundary-in-css",
      kind: "multi",
      prompt:
        '<p>A page has a component whose shadow tree contains <code>&lt;p class="msg"&gt;</code>. Which of these page styles affect that inner paragraph? Choose all that apply.</p>',
      choices: [
        {
          id: "a",
          text: "body { color: navy } on the page.",
          why: "Yes. color is inherited, and inheritance follows the flat tree from the host into the shadow tree.",
        },
        {
          id: "b",
          text: "p.msg { color: red } on the page.",
          why: "No. Page selectors do not match nodes inside a shadow tree, even when the class matches.",
        },
        {
          id: "c",
          text: "--accent: teal on body, when the component uses var(--accent).",
          why: "Yes. Custom properties inherit across the boundary, which is why they are the usual theming interface.",
        },
        {
          id: "d",
          text: "* { margin: 0 } on the page.",
          why: "No. The universal selector is still a page selector and stops at the boundary; margin is not inherited either.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "htmlwc-event-not-heard",
      chapter: "html-web-components-intro",
      level: "intermediate",
      skill: "diagnose",
      section: "events-across-the-shadow-boundary",
      kind: "single",
      prompt:
        '<p>Inside its shadow tree, a component runs <code>button.dispatchEvent(new CustomEvent("pick", { bubbles: true }))</code>. A listener on <code>document</code> never fires. Which change makes the page hear it with the component itself as the target?</p>',
      choices: [
        {
          id: "a",
          text: "Dispatch it on the host, this.dispatchEvent(...), keeping bubbles: true.",
          why: "Right. The host is in the light DOM, so a bubbling event reaches document, and the target is the component without any retargeting.",
        },
        {
          id: "b",
          text: "Add cancelable: true so the browser treats the event like a native user event.",
          why: "cancelable only lets listeners call preventDefault. It has nothing to do with crossing the shadow boundary.",
        },
        {
          id: "c",
          text: "Register the document listener in the capture phase, which sees every event in the page.",
          why: "A non-composed event never enters the light DOM, so no listener outside the shadow tree sees it, captured or not.",
        },
        {
          id: "d",
          text: "Switch the shadow root to closed mode so the event is treated as belonging to the host.",
          why: "The mode only controls el.shadowRoot and what composedPath shows outside. It does not change how far an event travels.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlwc-whitespace-fallback",
      chapter: "html-web-components-intro",
      level: "intermediate",
      skill: "diagnose",
      section: "slots-placing-the-page-s-content",
      kind: "single",
      prompt:
        "<p>A component's shadow tree has <code>&lt;slot&gt;Nothing to say.&lt;/slot&gt;</code>. Written as <code>&lt;note-card&gt;&lt;/note-card&gt;</code> it shows the fallback text. Written with the closing tag on the next line, it shows nothing at all. Why?</p>",
      choices: [
        {
          id: "a",
          text: "The parser treats a line break inside a custom element as a request to hide its default content.",
          why: "The parser gives line breaks no special meaning here; it makes an ordinary text node from them, as everywhere else.",
        },
        {
          id: "b",
          text: "The line-break text node is assigned to the default slot, so the slot counts as filled.",
          why: "Right. Text nodes, even whitespace, are slotted to the default slot. Fallback only shows when nothing is assigned.",
        },
        {
          id: "c",
          text: "Fallback content is only shown for named slots; the default slot never draws its own children.",
          why: "Default slots show fallback too, as the one-line version of the markup proves. The difference is the whitespace child.",
        },
        {
          id: "d",
          text: "The browser waits for slotchange before drawing fallback, and that event never fires here at all.",
          why: "Fallback rendering does not wait for any event. slotchange only reports changes in assignment after the fact.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlwc-when-web-components",
      chapter: "html-web-components-intro",
      level: "intermediate",
      skill: "tradeoff",
      section: "web-components-or-a-framework",
      kind: "single",
      prompt:
        "<p>A company has three product teams using React, Vue and plain server-rendered HTML. It wants one shared date picker and button set. What is the strongest reason to build them as web components?</p>",
      choices: [
        {
          id: "a",
          text: "Web components render lists and shared state faster than any framework's own components.",
          why: "Custom elements bring no templating, state management or list diffing; the benefit here is reach, not speed.",
        },
        {
          id: "b",
          text: "They are plain DOM elements, so one implementation works in all three stacks.",
          why: "Right. Every framework and plain HTML can create an element, so the design system is written once.",
        },
        {
          id: "c",
          text: "Shadow DOM lets a label outside the picker point at the input inside it by id.",
          why: "The opposite: id references cannot cross a shadow boundary, which is one of the costs to plan for.",
        },
        {
          id: "d",
          text: 'Customized built-ins such as is="date-input" work the same in every browser, including Safari.',
          why: "Safari does not support customized built-ins, so a design system that relies on them breaks there.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlwc-upgrade-order",
      chapter: "html-web-components-intro",
      level: "intermediate",
      skill: "sequence",
      section: "lifecycle-callbacks",
      kind: "order",
      prompt:
        '<p><code>&lt;note-card tone="warn"&gt;</code> is already in the page. Its class, which observes <code>tone</code>, is defined; then the script sets <code>tone</code> to <code>"info"</code> and moves the card with <code>append</code>. Put what runs in order.</p>',
      items: [
        { id: "ctor", text: "constructor(), seeing the attribute already present" },
        { id: "attr1", text: 'attributeChangedCallback("tone", null, "warn")' },
        { id: "conn1", text: "connectedCallback()" },
        { id: "attr2", text: 'attributeChangedCallback("tone", "warn", "info")' },
        { id: "disc", text: "disconnectedCallback()" },
        { id: "conn2", text: "connectedCallback() again" },
      ],
      why: "An upgrade runs the constructor on the existing element, then one attribute callback per observed attribute present, then connected because it is in the document. The later setAttribute calls back at once. append on a connected element removes it and inserts it again, so disconnected comes before the second connected.",
    },
  ],
};
