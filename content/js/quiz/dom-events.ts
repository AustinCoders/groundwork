import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "domev-phase-order",
      chapter: "dom-events",
      level: "beginner",
      skill: "sequence",
      section: "one-click-three-phases",
      kind: "order",
      prompt:
        "<p>The markup is <code>ul &gt; li &gt; button &gt; span</code> and the user clicks the <code>span</code>. Listeners were added in this order: the <code>ul</code>'s ordinary listener, the <code>li</code>'s ordinary listener, the <code>button</code>'s ordinary listener, the <code>button</code>'s capture listener, the <code>ul</code>'s capture listener. Put them in the order they run.</p>",
      items: [
        { id: "ul-cap", text: "ul, capture listener" },
        { id: "btn-cap", text: "button, capture listener" },
        { id: "btn-ord", text: "button, ordinary listener" },
        { id: "li-ord", text: "li, ordinary listener" },
        { id: "ul-ord", text: "ul, ordinary listener" },
      ],
      why: "The path decides, not the order of the addEventListener calls. Capture walks down from the top, so the ul's capture listener runs before the button's. The span is the target and has no listeners. Bubbling then walks up from the target's parent: button, li, ul.",
    },
    {
      id: "domev-innerhtml-onerror",
      chapter: "dom-events",
      level: "beginner",
      skill: "diagnose",
      section: "textcontent-innerhtml-and-xss",
      kind: "single",
      prompt:
        "<p>A comments widget removes every <code>&lt;script&gt;</code> tag from user text, then shows it with <code>el.innerHTML = text</code>. A tester posts a comment and their JavaScript runs in other users' browsers anyway. What is the most likely cause?</p>",
      choices: [
        {
          id: "a",
          text: "innerHTML runs any script tag it inserts, and the filter missed one written in upper case.",
          why: "Script elements inserted through innerHTML do not run at all, whatever their case. The filter is guarding a door that was already shut.",
        },
        {
          id: "b",
          text: "The browser caches the comment's HTML and replays it as a script on later visits.",
          why: "Caching stores responses; it does not turn markup into script. The code runs because the parser created something that executes.",
        },
        {
          id: "c",
          text: "An <img src=x onerror=...> element was inserted, and its onerror attribute ran.",
          why: "innerHTML parses the text as HTML, so tags become real elements. A failed image fires its onerror attribute as JavaScript with the page's origin. Showing text with textContent avoids parsing altogether.",
        },
        {
          id: "d",
          text: "textContent was used somewhere else on the page, which re-parses the HTML around it.",
          why: "textContent never parses: it replaces the element's children with one text node. It is the fix here, not the cause.",
        },
      ],
      answer: "c",
    },
    {
      id: "domev-target-icon",
      chapter: "dom-events",
      level: "beginner",
      skill: "diagnose",
      section: "target-versus-currenttarget",
      kind: "single",
      prompt:
        '<p>Each <code>&lt;button data-id="7"&gt;</code> contains an <code>&lt;svg&gt;</code> icon and a label. A listener attached to each button reads <code>event.target.dataset.id</code>. Clicking the label works, but clicking the icon gives <code>undefined</code>. Why?</p>',
      choices: [
        {
          id: "a",
          text: "SVG elements stop click events from bubbling, so the listener receives a copy of the event.",
          why: "Clicks on SVG content bubble like any other click; the button's listener does run. The problem is which element the code reads from.",
        },
        {
          id: "b",
          text: "target is the icon that was clicked; currentTarget is the button holding the listener.",
          why: "target stays at the innermost element clicked, which has no data-id. event.currentTarget is the element the listener was attached to, the button, which holds the data.",
        },
        {
          id: "c",
          text: "dataset is only filled in after the first click on each button, so the first read is empty.",
          why: "dataset reflects the data-* attributes at all times; nothing is filled in lazily. The read is going to an element without the attribute.",
        },
        {
          id: "d",
          text: "The listener needs capture: true to see clicks that land on child elements.",
          why: "Ordinary listeners already hear clicks on children through bubbling. Capture changes when the listener runs, not which element target names.",
        },
      ],
      answer: "b",
    },
    {
      id: "domev-stop-not-prevent",
      chapter: "dom-events",
      level: "beginner",
      skill: "concept",
      section: "preventdefault-versus-stoppropagation",
      kind: "single",
      prompt:
        "<p>To send a form with <code>fetch</code> instead of reloading the page, a developer adds a click listener on the submit button that calls <code>event.stopPropagation()</code> and then calls <code>fetch</code>. The request is sent, but the page still reloads. What is the right change?</p>",
      choices: [
        {
          id: "a",
          text: "Call stopImmediatePropagation() instead, which also stops the browser's own handling.",
          why: "stopImmediatePropagation only stops more listeners from running. Submitting the form is the default action, which no propagation method touches.",
        },
        {
          id: "b",
          text: "Add the listener with capture: true so it runs before the form can react.",
          why: "Running earlier changes nothing while the listener never cancels the default action. The reload is the default action of the submit.",
        },
        {
          id: "c",
          text: "Return false from the listener, which addEventListener treats as cancelling the event.",
          why: "The return value of a listener added with addEventListener is ignored. Returning false only cancels for onclick-style properties and attributes.",
        },
        {
          id: "d",
          text: "Listen for submit on the form and call event.preventDefault() there.",
          why: "Reloading is the default action, and preventDefault cancels it. Listening for submit also covers every way the form can be sent, not only a click on that one button.",
        },
      ],
      answer: "d",
    },
    {
      id: "domev-delegate-table",
      chapter: "dom-events",
      level: "beginner",
      skill: "tradeoff",
      section: "delegation-one-listener-for-many-children",
      kind: "single",
      prompt:
        "<p>A table shows 5,000 rows, each with an Edit button, and re-renders all its rows whenever the user sorts. The table sits inside a larger card that has its own clickable rows. Which way of handling the Edit clicks fits best?</p>",
      choices: [
        {
          id: "a",
          text: "One listener on the table that finds the button with closest() and checks it with table.contains().",
          why: "One listener survives every re-render, costs nothing per row, and the contains check keeps it from acting on a match in the surrounding card, which closest() can climb into.",
        },
        {
          id: "b",
          text: "A listener on each Edit button, added again after every sort.",
          why: "It works, but every sort creates 5,000 new functions and registrations, and a missed re-add after some other render path leaves dead buttons.",
        },
        {
          id: "c",
          text: "A capture listener on document that handles Edit clicks first and then calls stopPropagation() on them.",
          why: "A capture listener on document runs before every other listener, so stopPropagation there hides the click from the card, the table and everything else below it, breaking their listeners for no gain.",
        },
        {
          id: "d",
          text: "An onclick attribute on each button that calls a global editRow() function with that row's id.",
          why: "It needs a global function, mixes code into the markup, and breaks under a Content Security Policy that blocks inline handlers.",
        },
      ],
      answer: "a",
    },
    {
      id: "domev-remove-capture",
      chapter: "dom-events",
      level: "beginner",
      skill: "diagnose",
      section: "listener-options-and-removing-listeners",
      kind: "single",
      prompt:
        '<p>A component runs <code>window.addEventListener("keydown", onKey, { capture: true, once: false })</code> when it mounts and <code>window.removeEventListener("keydown", onKey)</code> when it unmounts. After it unmounts, <code>onKey</code> still runs on every key press. Why?</p>',
      choices: [
        {
          id: "a",
          text: "removeEventListener must be passed the same options object, including once: false.",
          why: "Only the type, the function and the capture flag take part in the match. once and passive are ignored when removing.",
        },
        {
          id: "b",
          text: "Removal matches on type, function and capture flag, and the capture flag differs.",
          why: "The listener was added with capture true and the removal asks for capture false, so nothing matches and the call silently does nothing. Passing { capture: true } fixes it; one AbortController signal avoids the problem entirely.",
        },
        {
          id: "c",
          text: "Listeners on window cannot be removed; they last until the page is closed.",
          why: "window is an EventTarget like any other, and its listeners can be removed. The removal call simply did not match the registration.",
        },
        {
          id: "d",
          text: "onKey is a function declaration, and only arrow functions can be compared by identity.",
          why: "Every function is compared by identity. A stored function declaration is the easy case; it is a fresh arrow per call that never matches.",
        },
      ],
      answer: "b",
    },
    {
      id: "domev-custom-silent",
      chapter: "dom-events",
      level: "beginner",
      skill: "diagnose",
      section: "custom-events",
      kind: "multi",
      prompt:
        '<p>A cart element runs <code>cart.dispatchEvent(new CustomEvent("cart:change", { detail: { count } }))</code>, and a listener for <code>"cart:change"</code> on <code>document</code> never fires. Which of these could explain it? Choose all that apply.</p>',
      choices: [
        {
          id: "a",
          text: "The event was created without bubbles: true, so it never travels up to document.",
          why: "CustomEvent defaults to bubbles: false. The capture phase would still pass document, but an ordinary listener there only hears the bubble phase.",
        },
        {
          id: "b",
          text: "The document listener was added after the dispatch had already happened.",
          why: "dispatchEvent runs the listeners that exist at that moment and returns. There is no queue that replays an event for listeners added later.",
        },
        {
          id: "c",
          text: "The event name contains a colon, which addEventListener does not accept as a type.",
          why: "Event types are plain strings, and names like cart:change are a common convention. Any string matches as long as both sides spell it the same.",
        },
        {
          id: "d",
          text: "detail holds an object, and only strings can be passed through detail.",
          why: "detail can hold any value, objects included. The listener reads e.detail.count directly.",
        },
      ],
      answers: ["a", "b"],
    },
  ],
};
