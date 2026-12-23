import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlwcd-formdata-value",
      chapter: "html-web-components-depth",
      level: "advanced",
      skill: "concept",
      section: "form-associated-custom-elements",
      kind: "single",
      prompt:
        '<p>A form-associated <code>&lt;date-range name="trip"&gt;</code> calls <code>internals.setFormValue(data)</code>, where <code>data</code> is a <code>FormData</code> holding <code>from=2026-03-01</code> and <code>to=2026-03-08</code>. What does its form submit for it?</p>',
      choices: [
        {
          id: "a",
          text: "One entry named trip, holding both of the dates joined into a single string.",
          why: "A FormData value is not flattened into the element's name. The browser takes its entries as they are.",
        },
        {
          id: "b",
          text: "Two entries, from and to; the name attribute plays no part here.",
          why: "Right. A string is submitted under name, but a FormData submits each of its own entries and ignores name.",
        },
        {
          id: "c",
          text: "Two entries prefixed by the name, trip.from and trip.to, as nested fields.",
          why: "HTML forms have no nesting or prefixing rule. The entries keep exactly the names they have in the FormData.",
        },
        {
          id: "d",
          text: "Nothing at all, because setFormValue accepts only a string, a File or null.",
          why: "setFormValue accepts a string, a File, a FormData or null. FormData is the documented way to submit several fields.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlwcd-setvalidity-throws",
      chapter: "html-web-components-depth",
      level: "advanced",
      skill: "diagnose",
      section: "validity-from-the-inside",
      kind: "single",
      prompt:
        "<p>A required custom control runs <code>this.#internals.setValidity({ valueMissing: true })</code> when it is empty, and the console shows a <code>TypeError</code> from that line. The element is form-associated and the internals were attached once. What is wrong?</p>",
      choices: [
        {
          id: "a",
          text: "valueMissing is reserved for native required fields; custom code must use customError.",
          why: "Any ValidityState flag may be set, valueMissing included. Using the specific flag is better than lumping everything into customError.",
        },
        {
          id: "b",
          text: "setValidity can only be called after connectedCallback has run for the first time.",
          why: "setValidity works on any form-associated element, connected or not. The error is about the arguments, not the timing.",
        },
        {
          id: "c",
          text: "A message is required as the second argument whenever any flag is true.",
          why: "Right. The browser needs text for reportValidity and its bubble, so a true flag with an empty or missing message throws a TypeError.",
        },
        {
          id: "d",
          text: "The required attribute must be in observedAttributes before validity can be set.",
          why: "observedAttributes only controls which attribute changes call attributeChangedCallback. It has nothing to do with setValidity.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlwcd-fieldset-disabled",
      chapter: "html-web-components-depth",
      level: "advanced",
      skill: "diagnose",
      section: "the-form-callbacks",
      kind: "single",
      prompt:
        "<p>A rating component observes the <code>disabled</code> attribute to stop reacting to keys. It works when the page writes <code>disabled</code> on the element, but when the element sits in a <code>&lt;fieldset disabled&gt;</code>, arrow keys still change the value. What is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "Implement formDisabledCallback(disabled), which runs for its own attribute and for a disabled fieldset.",
          why: "Right. A fieldset changes no attribute on the element, so attributeChangedCallback never runs; the form callback covers both sources.",
        },
        {
          id: "b",
          text: "Add a MutationObserver on the whole document that watches every fieldset for a disabled attribute.",
          why: "That can be made to work but duplicates what the browser already reports, and misses fieldsets added or moved later unless it is very careful.",
        },
        {
          id: "c",
          text: 'Read this.closest("fieldset").disabled in connectedCallback and cache that answer on the element.',
          why: "connectedCallback runs only on insertion. The fieldset can be disabled at any time afterwards, and nested fieldsets make one closest() check wrong too.",
        },
        {
          id: "d",
          text: "Define the fieldset itself as a custom element so that it can observe its own disabled attribute.",
          why: "A fieldset is a built-in element, and customizing it would not tell the rating anything. The browser already tells form-associated elements directly.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlwcd-theming-tools",
      chapter: "html-web-components-depth",
      level: "advanced",
      skill: "tradeoff",
      section: "styling-a-component-from-outside",
      kind: "single",
      prompt:
        "<p>A design system ships <code>&lt;star-rating&gt;</code>. Every product must be able to change the star colour in one place, and one product also wants to restyle the star glyph completely (size, shadow, transform on hover). Which styling API fits both needs?</p>",
      choices: [
        {
          id: "a",
          text: "Only ::part(star), used both for the shared colour and for the full restyle of the glyph.",
          why: "Parts work for the restyle, but a colour that every instance shares belongs in an inherited custom property set once on an ancestor, not in part rules per product.",
        },
        {
          id: "b",
          text: ":host-context(.brand) rules written inside the component for every brand that might use it.",
          why: "The component would have to know every brand in advance, and :host-context is not supported in Firefox or Safari.",
        },
        {
          id: "c",
          text: 'A --rating-color custom property for the colour and part="star" for the restyle.',
          why: "Right. The custom property is a token that inherits through any nesting; the part gives one product full control of the glyph without exposing the rest.",
        },
        {
          id: "d",
          text: "Page rules with ::slotted(span) so that each product can target the star elements directly.",
          why: "::slotted is written inside the component and only reaches the page's own children placed in slots. The stars are in the shadow tree, not slotted.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlwcd-innerhtml-dsd",
      chapter: "html-web-components-depth",
      level: "advanced",
      skill: "diagnose",
      section: "declarative-shadow-dom-and-server-rendering",
      kind: "single",
      prompt:
        "<p>A server-rendered page shows <code>&lt;x-card&gt;</code> with its shadow root working. A unit test copies the same HTML into a container with <code>container.innerHTML = html</code>, and <code>card.shadowRoot</code> is <code>null</code>, with a <code>&lt;template&gt;</code> left inside the card. Why?</p>",
      choices: [
        {
          id: "a",
          text: "The test's x-card is not defined yet, and declarative roots need a defined element.",
          why: "Declarative shadow roots attach to undefined custom elements too, and even to plain divs. Definition is not the issue.",
        },
        {
          id: "b",
          text: "innerHTML never processes shadowrootmode; setHTMLUnsafe or parseHTMLUnsafe does.",
          why: "Right. Only the page parser and the explicit unsafe methods create declarative roots, so older sanitizers cannot be surprised by them.",
        },
        {
          id: "c",
          text: "The template needs shadowrootserializable, or no script-made copy can include the root.",
          why: "serializable only controls whether getHTML writes the root back out. It does not affect parsing.",
        },
        {
          id: "d",
          text: "Declarative shadow DOM is applied after DOMContentLoaded, so the test must await that event.",
          why: "The parser attaches the root as soon as the template closes. Waiting changes nothing for markup set through innerHTML.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlwcd-move-into-fieldset",
      chapter: "html-web-components-depth",
      level: "advanced",
      skill: "sequence",
      section: "the-form-callbacks",
      kind: "order",
      prompt:
        "<p>A defined, form-associated <code>&lt;star-rating&gt;</code> sits in form <code>f</code>. A disabled <code>&lt;fieldset&gt;</code> inside the same form is then made its new parent with <code>fieldset.append(stars)</code>. The class defines every callback. Put the callbacks in the order they run.</p>",
      items: [
        { id: "disc", text: "disconnectedCallback()" },
        { id: "assocnull", text: "formAssociatedCallback(null)" },
        { id: "conn", text: "connectedCallback()" },
        { id: "assocf", text: "formAssociatedCallback(f)" },
        { id: "disabled", text: "formDisabledCallback(true)" },
      ],
      why: "append on a connected element removes it first: it is disconnected and loses its form owner, even though it will land in the same form. Insertion then connects it, the form owner is found again, and only then does the browser see the disabled fieldset ancestor and report it.",
    },
  ],
};
