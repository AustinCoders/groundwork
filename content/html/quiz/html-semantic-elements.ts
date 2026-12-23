import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlsem-same-look-different-meaning",
      chapter: "html-semantic-elements",
      level: "beginner",
      skill: "concept",
      section: "semantics-means-the-element-says-what-the-content-is",
      kind: "single",
      prompt:
        '<p>A designer styles <code>&lt;div class="title"&gt;Masala chai&lt;/div&gt;</code> so that it looks exactly like <code>&lt;h1&gt;Masala chai&lt;/h1&gt;</code>. Pixel for pixel, the two are identical. What still differs between them?</p>',
      choices: [
        {
          id: "a",
          text: "Nothing that matters, since CSS fully decides what readers get from it.",
          why: "CSS decides only what the sighted reader sees. Screen readers, browsers, crawlers and other developers read the element, and only the h1 claims to be a heading.",
        },
        {
          id: "b",
          text: "The h1 loads slightly faster because the browser has fewer classes to match.",
          why: "Any speed difference is negligible and not the point. The difference is meaning: one element claims to be the top heading, the other claims nothing.",
        },
        {
          id: "c",
          text: "The h1 is exposed as a level-1 heading that users and tools can find and jump to.",
          why: "Right. The element carries a defined meaning, so assistive technology lists it as a heading, tools treat it as the page title, and the div offers none of that.",
        },
        {
          id: "d",
          text: "The div is invalid HTML, so the browser will drop it from the rendered page entirely.",
          why: "A div with a class is perfectly valid and renders fine. It is not wrong, it is just meaningless, which is the real loss here.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlsem-h1-in-every-section",
      chapter: "html-semantic-elements",
      level: "beginner",
      skill: "diagnose",
      section: "headings-build-the-real-outline",
      kind: "single",
      prompt:
        "<p>A documentation site wraps every part in nested <code>section</code> elements and starts each one with an <code>h1</code>, expecting the sections to set the depth. A screen reader user reports that the heading list shows 14 headings, all at level 1. What is going on?</p>",
      choices: [
        {
          id: "a",
          text: "The screen reader is outdated; newer ones work out the depth from the sections around each heading.",
          why: "No screen reader or browser ever did this. Updating the software will not help, because the level is the number in the tag.",
        },
        {
          id: "b",
          text: "The site relies on the old outline algorithm, which was never implemented; levels come only from h1 to h6.",
          why: "Right. The sectioning-based outline stayed on paper and was removed from the standard. Each h1 is exposed as level 1 wherever it sits.",
        },
        {
          id: "c",
          text: "Sections only set the depth when each one has an aria-level attribute, which the site forgot to add to them.",
          why: "Sections do not take part in heading levels at all. The fix is to write h2, h3 and so on, not to add attributes to sections.",
        },
        {
          id: "d",
          text: "The site should use article instead of section, because only article elements increase heading depth.",
          why: "No sectioning element changes a heading's level, article included. Swapping elements leaves every heading at level 1.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlsem-reviews-area",
      chapter: "html-semantic-elements",
      level: "beginner",
      skill: "tradeoff",
      section: "seven-elements-that-mark-out-regions",
      kind: "single",
      prompt:
        '<p>A product page has a block headed "Customer reviews" holding twelve reviews, each with an author, a star rating, a date and its own text. Which markup fits best?</p>',
      choices: [
        {
          id: "a",
          text: "A section with an h2 for the block, holding one article per review.",
          why: "Right. The block is a themed part of the page with a heading, so it is a section; each review makes sense on its own, so each is an article.",
        },
        {
          id: "b",
          text: "An article for the block, holding one nested section per single review.",
          why: "This is backwards. The block of reviews is part of the product page, not a standalone piece, and each review is the self-contained part.",
        },
        {
          id: "c",
          text: "An aside for the whole block, since reviews are not the product itself.",
          why: "Reviews are directly about this product, not loosely related to it. An aside is for sidebars, pull quotes and related links.",
        },
        {
          id: "d",
          text: "A div for the block and a div per review, since none of it is navigation.",
          why: "Divs are the honest fallback when nothing fits, but here two elements fit well, and they give a heading and countable articles to readers.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlsem-text-level-pick",
      chapter: "html-semantic-elements",
      level: "beginner",
      skill: "concept",
      section: "text-level-semantics",
      kind: "multi",
      prompt:
        "<p>Which of these uses match the meaning the HTML standard gives the element? Pick every correct one.</p>",
      choices: [
        {
          id: "a",
          text: "<code>&lt;strong&gt;Do not&lt;/strong&gt; pour boiling water into a cold glass.</code>",
          why: "Correct. strong marks importance or urgency, which a safety warning has.",
        },
        {
          id: "b",
          text: "<code>&lt;cite&gt;Grace Hopper&lt;/cite&gt; said this in 1987.</code>",
          why: "Wrong. cite is for the title of a work. The standard says a person's name is not a title, so the name is plain text.",
        },
        {
          id: "c",
          text: "<code>Press &lt;kbd&gt;Ctrl&lt;/kbd&gt; + &lt;kbd&gt;S&lt;/kbd&gt; to save.</code>",
          why: "Correct. kbd marks input the user types or presses.",
        },
        {
          id: "d",
          text: "<code>&lt;small&gt;Read our full recipe below.&lt;/small&gt;</code> used to make a line less prominent",
          why: "Wrong. small is for side comments and small print such as legal text. Making text smaller is a job for CSS.",
        },
        {
          id: "e",
          text: '<code>&lt;time datetime="2026-12-03"&gt;3 December&lt;/time&gt;</code>',
          why: "Correct. The datetime attribute gives the machine-readable date, so the visible text can be written for people.",
        },
      ],
      answers: ["a", "c", "e"],
    },
    {
      id: "htmlsem-reversed-value",
      chapter: "html-semantic-elements",
      level: "beginner",
      skill: "estimate",
      section: "lists-when-order-and-pairing-matter",
      kind: "single",
      prompt:
        '<p>A countdown of four items is written as <code>&lt;ol reversed&gt;</code> with four <code>li</code> elements, and the second <code>li</code> has <code>value="10"</code>. Which numbers does the browser show?</p>',
      choices: [
        {
          id: "a",
          text: "4, 10, 2, 1: the value changes that one item and the count carries on as before",
          why: "A value moves the count for every item after it, not just one. The third item continues from 10.",
        },
        {
          id: "b",
          text: "1, 10, 11, 12: reversed is ignored once any li carries its own value",
          why: "reversed still applies. It sets the direction for every item, including those after a value.",
        },
        {
          id: "c",
          text: "10, 9, 8, 7: the value becomes the start number of the whole list",
          why: "value applies to its own li and the items after it. The first item still gets the list's start, which defaults to the item count.",
        },
        {
          id: "d",
          text: "4, 10, 9, 8: start defaults to the count, and items continue down from the value",
          why: "Right. Reversed with no start begins at 4. The second item shows 10, and the rest count down from there: 9, then 8.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlsem-fake-button",
      chapter: "html-semantic-elements",
      level: "beginner",
      skill: "diagnose",
      section: "div-and-span-the-honest-fallback",
      kind: "single",
      prompt:
        '<p>A "Save" control is written as <code>&lt;div class="btn" onclick="save()"&gt;Save&lt;/div&gt;</code>. Mouse users are happy, but a keyboard user tabs right past it and a screen reader reads it as plain text. What is the best fix?</p>',
      choices: [
        {
          id: "a",
          text: 'Add role="button" to the div, which gives it the keyboard behaviour of a button.',
          why: "A role changes what is announced but adds no behaviour. The div would still need tabindex and Enter and Space handling.",
        },
        {
          id: "b",
          text: "Replace it with a button element, which is focusable and handles Enter and Space.",
          why: "Right. The native element brings focus, keyboard activation and the button role for free, which is the first rule of using ARIA.",
        },
        {
          id: "c",
          text: 'Add tabindex="0" so it can be focused, since keyboard focus is the only thing it lacks.',
          why: "Focus alone is not enough: it still ignores Enter and Space and is still announced as text, not as a button.",
        },
        {
          id: "d",
          text: "Wrap the div in a nav element so assistive technology treats it as a control.",
          why: "nav marks a block of navigation links. It does not turn its contents into controls or add keyboard handling.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlsem-quote-attribution",
      chapter: "html-semantic-elements",
      level: "beginner",
      skill: "tradeoff",
      section: "figure-figcaption-and-address",
      kind: "single",
      prompt:
        "<p>An article quotes two sentences from a cookbook by Meera called <i>Notes from a Chai Stall</i>, and wants to credit her below the quote. Which markup is right?</p>",
      choices: [
        {
          id: "a",
          text: "A blockquote holding the sentences, then a final p inside it with <code>&lt;cite&gt;Meera&lt;/cite&gt;</code>.",
          why: "Two errors: the credit is inside the quote, as if Meera said it, and cite wraps a person's name rather than a title.",
        },
        {
          id: "b",
          text: "A blockquote with cite set to her name, so the credit is stored right on the quote itself.",
          why: "The cite attribute is a URL for the source, and browsers do not show it, so readers would never see the credit.",
        },
        {
          id: "c",
          text: "A figure with the blockquote inside, and a figcaption naming Meera and citing the book title.",
          why: "Right. The quote stays pure, the caption credits it outside the quote, and cite wraps the title of the work.",
        },
        {
          id: "d",
          text: "An address element under the quote holding Meera's name, because it identifies the author.",
          why: "address is for contact information for the page or article, not for naming the author of a quotation.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlsem-refactor-steps",
      chapter: "html-semantic-elements",
      level: "beginner",
      skill: "sequence",
      section: "worked-refactor-from-div-soup-to-semantic-markup",
      kind: "order",
      prompt:
        "<p>Put the steps of refactoring a div-soup page into semantic markup in the order the chapter recommends.</p>",
      items: [
        { id: "read", text: "Read the page as plain text and say what each piece is" },
        { id: "outline", text: "Write the outline: choose the h1 and the heading levels" },
        { id: "regions", text: "Mark the regions with header, nav, main, article, aside and footer" },
        { id: "text", text: "Fix the text: lists, emphasis, keys and dates" },
        { id: "keep", text: "Keep the divs that exist only for layout" },
      ],
      why: "You cannot choose elements before you know what the content is, so reading comes first. The outline is decided next because headings drive everything after: regions are named by them and sections need them. Regions come before the text-level details inside them, and the last pass checks which divs remain for layout, because semantic markup still uses div where no meaning applies.",
    },
  ],
};
