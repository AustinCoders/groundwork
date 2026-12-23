import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlattr-hidden-false",
      chapter: "html-attributes",
      level: "beginner",
      skill: "diagnose",
      section: "boolean-attributes-being-there-is-the-value",
      kind: "single",
      prompt:
        '<p>To show a panel, a script runs <code>panel.setAttribute("hidden", "false")</code>. The panel stays hidden. What is the fix?</p>',
      choices: [
        {
          id: "a",
          text: 'Write the value in capitals, "FALSE", because keyword matching is case-sensitive.',
          why: "Matching is case-insensitive, and it does not matter here anyway: any value that is not until-found leaves the panel hidden.",
        },
        {
          id: "b",
          text: 'Call panel.removeAttribute("hidden") or set panel.hidden = false: any value keeps it on.',
          why: "The browser only asks whether hidden is present (an unknown value falls back to the hidden state). Removing the attribute, directly or through the property, is what shows the panel.",
        },
        {
          id: "c",
          text: "Set the value to the empty string, since an empty value is how a boolean means off.",
          why: 'The empty string is one of the two valid ways of writing the attribute on. hidden="" hides the panel just as hidden="false" does.',
        },
        {
          id: "d",
          text: "Add a CSS rule display: block, because the attribute only takes effect after styles load.",
          why: "A display rule would show it, but by fighting the attribute's default style, leaving markup that says hidden while the panel is visible. The attribute itself is the bug.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlattr-emial",
      chapter: "html-attributes",
      level: "beginner",
      skill: "concept",
      section: "enumerated-attributes-and-their-defaults",
      kind: "single",
      prompt:
        '<p>A form contains <code>&lt;input type="emial" name="email"&gt;</code>. What does the user see, and what do <code>input.type</code> and <code>input.getAttribute("type")</code> return?</p>',
      choices: [
        {
          id: "a",
          text: 'A text field; input.type is "text" and getAttribute returns "emial".',
          why: "emial matches no keyword, so the invalid value default, the text state, applies. The property reports the state; getAttribute returns the string as written.",
        },
        {
          id: "b",
          text: "No field at all: the browser drops any input whose type it does not recognise.",
          why: "Unknown types never remove the field. The invalid value default exists so that typos and newer types still give a usable text field.",
        },
        {
          id: "c",
          text: 'An email field, because the browser corrects near-misses; both calls return "email".',
          why: "Browsers do no fuzzy matching. A keyword matches exactly, apart from ASCII case, or not at all.",
        },
        {
          id: "d",
          text: 'A text field, and both input.type and getAttribute return "emial" exactly as written.',
          why: "The type property is limited to known values, so it returns the state's keyword, text, not the typo. Only getAttribute returns emial.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlattr-dataset-lowercase",
      chapter: "html-attributes",
      level: "beginner",
      skill: "diagnose",
      section: "from-data-user-id-to-dataset-userid",
      kind: "single",
      prompt:
        '<p>The markup has <code>&lt;li data-itemCount="3"&gt;</code>, and <code>li.dataset.itemCount</code> is <code>undefined</code>. What explains it?</p>',
      choices: [
        {
          id: "a",
          text: "dataset only exposes attributes added from JavaScript, never ones written in the markup.",
          why: "dataset shows every data-* attribute on the element, wherever it came from. The attribute is there; its key is different.",
        },
        {
          id: "b",
          text: "The parser lowercased the name to data-itemcount, so its key is itemcount.",
          why: "Attribute names are lowercased when HTML is parsed, so the capital C is gone before any script runs. With no hyphen to convert, the key is itemcount.",
        },
        {
          id: "c",
          text: 'Keys keep the hyphens of the name, so the value is at li.dataset["item-count"] instead.',
          why: "Keys are camelCase: data-item-count would give itemCount. And this name has no hyphen after data- at all.",
        },
        {
          id: "d",
          text: "Values that look like numbers are kept apart in a numeric store, not in dataset.",
          why: "Every attribute value is a string, and dataset returns it as one. There is no separate store for numbers.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlattr-value-dirty",
      chapter: "html-attributes",
      level: "beginner",
      skill: "diagnose",
      section: "attributes-and-properties-are-two-different-things",
      kind: "single",
      prompt:
        '<p>A "Clear" button runs <code>search.setAttribute("value", "")</code>. On a fresh page it seems to work, but after a user has typed a query, the text stays in the box. Why?</p>',
      choices: [
        {
          id: "a",
          text: "Once the field has been edited, the attribute only sets the default; the property holds what is shown.",
          why: 'Typing sets the field\'s dirty flag. After that, the value attribute changes only defaultValue, and the visible value lives on the property. Set search.value = "" instead.',
        },
        {
          id: "b",
          text: "setAttribute is asynchronous, so the box only updates on the next animation frame after typing stops.",
          why: "setAttribute changes the attribute at once. The box does not change because the attribute no longer controls what it shows.",
        },
        {
          id: "c",
          text: "The empty string is not a valid value for a text field, so the browser ignores the whole call.",
          why: "An empty value is valid, and the call does change the attribute; getAttribute would return the empty string afterwards.",
        },
        {
          id: "d",
          text: "The typed text is kept in defaultValue, a property that setAttribute is not able to reach.",
          why: "It is the other way round: defaultValue reflects the attribute, and the typed text is in the value property.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlattr-unquoted-space",
      chapter: "html-attributes",
      level: "beginner",
      skill: "concept",
      section: "quoting-rules",
      kind: "single",
      prompt:
        '<p>Which attributes does the parser build from <code>&lt;p title=Good morning class="greet"&gt;</code>?</p>',
      choices: [
        {
          id: "a",
          text: 'title="Good morning" and class="greet", because an unquoted value runs to the next =.',
          why: "An unquoted value ends at the first whitespace, not at the next equals sign. The space after Good ends it.",
        },
        {
          id: "b",
          text: 'title="Good", a morning attribute with an empty value, and class="greet".',
          why: "The space ends the unquoted value, and the parser carries on: morning is read as the name of a new attribute with no value. Quoting the title fixes it.",
        },
        {
          id: "c",
          text: 'Only class="greet": a space inside an unquoted value makes the parser drop the title.',
          why: "The parser drops nothing here. It keeps title with the part before the space and turns the rest into another attribute.",
        },
        {
          id: "d",
          text: "None at all: the parser stops at the first error and leaves the p without attributes.",
          why: "The HTML parser never stops on an error. It recovers by a fixed rule, which here produces three attributes.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlattr-title-only",
      chapter: "html-attributes",
      level: "beginner",
      skill: "tradeoff",
      section: "title-and-why-not-to-rely-on-it",
      kind: "single",
      prompt:
        '<p>A toolbar has icon-only buttons. A teammate proposes <code>title="Delete"</code>, <code>title="Share"</code> and so on as the only text. What is the main problem?</p>',
      choices: [
        {
          id: "a",
          text: "Touch screens never show it, keyboard focus usually does not, and screen readers treat it unevenly.",
          why: "A tooltip needs a hovering pointer. Anyone without one may never learn what the buttons do, so the buttons need real text, visible or visually hidden.",
        },
        {
          id: "b",
          text: "title belongs only to abbr and a few other elements, so on a button it is invalid and ignored.",
          why: "title is a global attribute, valid on every element. The problem is how it is delivered, not whether it is allowed.",
        },
        {
          id: "c",
          text: "Tooltips appear instantly and cover the neighbouring buttons, which makes a dense toolbar hard to use.",
          why: "Tooltips appear after a short delay and vanish when the pointer moves. Covering neighbours is not the real cost.",
        },
        {
          id: "d",
          text: "Search engines index title text as a heading, which disturbs the page's outline.",
          why: "The title attribute does not create headings or change the outline. Headings come from h1 to h6.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlattr-inert-modal",
      chapter: "html-attributes",
      level: "beginner",
      skill: "tradeoff",
      section: "hidden-until-found-and-inert",
      kind: "single",
      prompt:
        "<p>A custom modal is open. The page behind it should stay visible, but nothing in it should be clickable, focusable with Tab or read by a screen reader. What should go on the page's container?</p>",
      choices: [
        {
          id: "a",
          text: "hidden, which removes the container and all its contents from focus and screen readers.",
          why: "hidden does remove them, but by not drawing the page at all. The requirement is that it stays visible.",
        },
        {
          id: "b",
          text: 'tabindex="-1", which takes the container and all its descendants out of the Tab order.',
          why: "tabindex applies only to the element it is on. The links and buttons inside stay focusable, clickable and readable.",
        },
        {
          id: "c",
          text: "inert, which leaves it drawn but blocks clicks, focus and the accessibility tree.",
          why: "inert does exactly this for the element and its subtree. Since nothing looks different, add a visual cue such as dimming.",
        },
        {
          id: "d",
          text: 'hidden="until-found", which keeps the content searchable while blocking clicks and focus.',
          why: "until-found does not draw the content either, and it reveals it when find-in-page matches. It is for collapsed sections, not a modal backdrop.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlattr-duplicate-id",
      chapter: "html-attributes",
      level: "beginner",
      skill: "diagnose",
      section: "id-one-name-one-element",
      kind: "multi",
      prompt:
        '<p>A quantity widget is rendered twice, so the page has two inputs with <code>id="qty"</code>. Which of these end up using only the <b>first</b> input? Select all that apply.</p>',
      choices: [
        {
          id: "a",
          text: 'document.getElementById("qty")',
          why: "getElementById returns the first element in the document with that id, so a script updating the second widget edits the first.",
        },
        {
          id: "b",
          text: 'A label with for="qty" in the second widget',
          why: "A label's for is looked up the same way, so clicking the second widget's label focuses the first input, and the second input has no label.",
        },
        {
          id: "c",
          text: 'document.querySelectorAll("#qty")',
          why: "A selector match returns every element that matches, so this finds both inputs. That disagreement with getElementById is part of the confusion.",
        },
        {
          id: "d",
          text: 'A link to "#qty" from elsewhere on the page',
          why: "Fragment navigation goes to the first element with the id, so the link always scrolls to the first widget.",
        },
      ],
      answers: ["a", "b", "d"],
    },
  ],
};
