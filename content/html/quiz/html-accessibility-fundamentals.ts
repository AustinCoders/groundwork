import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmla11y-tree-removal",
      chapter: "html-accessibility-fundamentals",
      level: "intermediate",
      skill: "concept",
      section: "the-accessibility-tree",
      kind: "multi",
      prompt:
        "<p>Which of these take an element out of the accessibility tree, so a screen reader never announces it? Pick every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "<code>display: none</code> in the stylesheet",
          why: "Right. Content that is not rendered is not exposed, which is also why the hidden attribute (display: none by default) removes it.",
        },
        {
          id: "b",
          text: '<code>aria-hidden="true"</code> on the element',
          why: "Right. It removes the element and its subtree from the tree while leaving it visible on screen, which suits decorative icons.",
        },
        {
          id: "c",
          text: "<code>opacity: 0</code> in the stylesheet",
          why: "Transparent content is still rendered and still in the tree, so it is announced even though nobody can see it.",
        },
        {
          id: "d",
          text: "A visually hidden class that clips the text to one pixel",
          why: "Clipping hides only the pixels. The text stays in the tree, which is exactly why the class is used for screen-reader-only labels.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "htmla11y-name-order",
      chapter: "html-accessibility-fundamentals",
      level: "intermediate",
      skill: "sequence",
      section: "where-an-element-s-name-comes-from",
      kind: "order",
      prompt:
        "<p>Put the sources of an element's accessible name in the order the browser tries them, first to last.</p>",
      items: [
        { id: "labelledby", text: "aria-labelledby: the text of the referenced elements" },
        { id: "label", text: "aria-label: the string in the attribute" },
        { id: "native", text: "The native label: a label element, alt, caption or legend" },
        { id: "content", text: "The element's content, for roles named by content" },
        { id: "title", text: "title, then placeholder for text fields" },
      ],
      why: "The computation takes the first source that gives a non-empty string. Both ARIA attributes outrank anything native, aria-labelledby first; then the element's own labelling element or attribute; then its content, for buttons, links, headings and similar roles; and title and placeholder only when everything else is empty.",
    },
    {
      id: "htmla11y-voice-control",
      chapter: "html-accessibility-fundamentals",
      level: "intermediate",
      skill: "diagnose",
      section: "where-an-element-s-name-comes-from",
      kind: "single",
      prompt:
        '<p>A button shows the word "Send" and has <code>aria-label="Submit message form"</code>. Screen reader users have no complaints, but a voice control user who says "click Send" gets no response. What is the cause?</p>',
      choices: [
        {
          id: "a",
          text: "Voice control programs read only the title attribute, so the button needs a title of Send.",
          why: "Voice control matches the spoken words against accessible names from the tree, and title is the last resort for a name, not what these tools look for.",
        },
        {
          id: "b",
          text: "The aria-label replaced the visible text as the name, and the name does not contain Send.",
          why: "Right. aria-label outranks content, so the name is 'Submit message form'. WCAG 2.5.3 Label in Name asks that the name contain the visible label; 'Send message' would pass.",
        },
        {
          id: "c",
          text: "A button element cannot be activated by voice control unless it also has role=button.",
          why: "A button already has the button role. Adding the same role changes nothing, and voice control activates native buttons without help.",
        },
        {
          id: "d",
          text: "The button needs tabindex=0 before voice control can find it and move focus there.",
          why: "Buttons are focusable by default, and voice control does not need Tab order anyway; it activates controls by name.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmla11y-div-button",
      chapter: "html-accessibility-fundamentals",
      level: "intermediate",
      skill: "diagnose",
      section: "buttons-links-and-the-div-with-onclick",
      kind: "single",
      prompt:
        '<p>A "Save draft" control is <code>&lt;div class="btn" role="button" onclick="save()"&gt;Save draft&lt;/div&gt;</code>. A screen reader announces "Save draft, button", yet keyboard users report they cannot save. What is the best fix?</p>',
      choices: [
        {
          id: "a",
          text: 'Add aria-pressed="false" so the screen reader tells keyboard users it can be activated.',
          why: "aria-pressed makes it a toggle button in the tree. It still adds no focus and no key handling, so nothing changes for keyboard users.",
        },
        {
          id: "b",
          text: 'Add tabindex="0" so that the div can be reached with the Tab key like a real button.',
          why: "That makes it reachable, but Enter and Space still do nothing, because only real buttons turn those keys into clicks.",
        },
        {
          id: "c",
          text: 'Replace it with <code>&lt;button type="button"&gt;</code> and keep the class for styling.',
          why: "Right. The native element brings focus, Enter and Space activation, a disabled state and form behaviour. role=button only changed what was announced.",
        },
        {
          id: "d",
          text: "Move the click handler from onclick to an addEventListener call made after the page loads.",
          why: "How the handler is attached does not matter. The div is still not focusable and still ignores the keyboard.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmla11y-positive-tabindex",
      chapter: "html-accessibility-fundamentals",
      level: "intermediate",
      skill: "diagnose",
      section: "keyboard-access-and-focus-order",
      kind: "single",
      prompt:
        '<p>To make signups easier, someone added <code>tabindex="1"</code> to the newsletter field in the page footer. Nothing else on the page has a tabindex. What do keyboard users now experience?</p>',
      choices: [
        {
          id: "a",
          text: "The first Tab press lands on the footer field, before the skip link, the menu and the main content.",
          why: "Right. Elements with a positive tabindex are visited first, then everything with 0 or none in source order, so the footer jumps ahead of the whole page.",
        },
        {
          id: "b",
          text: "Nothing changes at all, because browsers ignore tabindex on form fields that are already focusable.",
          why: "tabindex works on any element, including focusable ones. On a field it changes where the field sits in the order.",
        },
        {
          id: "c",
          text: "The field drops out of the Tab order entirely and can only be reached by a mouse click or by a script.",
          why: "That is what a negative value does. A positive value does the opposite and moves the field to the front.",
        },
        {
          id: "d",
          text: "The field becomes the last stop on the page, after every other control in source order.",
          why: "Positive values come before the normal order, not after it. Only a field late in the source with no tabindex would be last.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmla11y-contrast-pass",
      chapter: "html-accessibility-fundamentals",
      level: "intermediate",
      skill: "estimate",
      section: "contrast-colour-and-zoom",
      kind: "single",
      prompt:
        "<p>A design uses 16px regular body text on a white background. A checker shows these ratios rounded to one decimal place; the exact values are in brackets. Which text colour meets WCAG 2.2 Level AA?</p>",
      choices: [
        {
          id: "a",
          text: "<code>#777777</code>, shown on the checker as 4.5:1 (exactly 4.478:1)",
          why: "4.478 is below 4.5. The thresholds are compared with the unrounded ratio, so a display of 4.5 can still be a fail.",
        },
        {
          id: "b",
          text: "<code>#ff0000</code>, shown as 4.0:1 (exactly 3.998:1)",
          why: "That would pass only for large text, which needs 3:1. Body text at 16px regular needs 4.5:1.",
        },
        {
          id: "c",
          text: "<code>#767676</code>, shown as 4.5:1 (exactly 4.542:1)",
          why: "Right. 4.542 is at least 4.5, the AA minimum for normal text. It is the lightest grey that passes on white.",
        },
        {
          id: "d",
          text: "<code>#949494</code>, shown as 3.0:1 (exactly 3.034:1), a large-text pass",
          why: "3:1 is the large-text and non-text threshold. Normal body text needs 4.5:1.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmla11y-automated-score",
      chapter: "html-accessibility-fundamentals",
      level: "intermediate",
      skill: "tradeoff",
      section: "how-to-test-a-page",
      kind: "single",
      prompt:
        '<p>A page scores 100 in Lighthouse\'s accessibility audit, and the team wants to mark it "WCAG 2.2 AA conformant". What is the strongest reason to hold off?</p>',
      choices: [
        {
          id: "a",
          text: "Lighthouse checks only colour contrast, so every other criterion still has to be tested by hand.",
          why: "Lighthouse runs many axe-core rules, from missing alt text to invalid ARIA. The problem is what no rule can decide, not that it checks one thing.",
        },
        {
          id: "b",
          text: "No automated rule can judge alt text quality, focus order or real keyboard use; that needs a person.",
          why: "Right. Tools find the mechanically decidable minority of problems. Whether names make sense, Tab order matches reading order and everything works by keyboard needs a person.",
        },
        {
          id: "c",
          text: "Lighthouse tests against WCAG 3 scoring, which does not map onto the A and AA levels used in audits.",
          why: "WCAG 3 is a working draft, and Lighthouse's audit is built on axe-core rules for WCAG 2. The gap is manual testing, not the version.",
        },
        {
          id: "d",
          text: "A score of 100 is only possible when the page has no ARIA at all, so the result is not comparable.",
          why: "Pages with correct ARIA can score 100 too. The score says nothing about ARIA use, only about the rules that ran.",
        },
      ],
      answer: "b",
    },
  ],
};
