import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlaria-role-adds-nothing",
      chapter: "html-accessibility-depth",
      level: "advanced",
      skill: "concept",
      section: "aria-writes-to-the-tree-and-nothing-else",
      kind: "single",
      prompt:
        '<p>A sign-up form has <code>&lt;div role="checkbox" aria-checked="false"&gt;Email me&lt;/div&gt;</code>. Its click handler toggles a CSS class <code>on</code> that draws a tick, and nothing else. What does a keyboard and screen reader user get?</p>',
      choices: [
        {
          id: "a",
          text: "A checkbox that is announced as checked after a click, because the browser keeps aria-checked in sync for the checkbox role.",
          why: "The browser never updates ARIA states. aria-checked stays false until your script sets it, whatever the CSS draws.",
        },
        {
          id: "b",
          text: "A checkbox announced as not checked forever, which Tab cannot reach and Space cannot toggle.",
          why: "Right. The role only changes the tree. Focus needs tabindex, the keys need handlers, and the state needs the script to set aria-checked.",
        },
        {
          id: "c",
          text: "Plain text reading Email me, because role is ignored on a div that has no tabindex attribute.",
          why: "The role is applied whether or not the element is focusable, so the tree does say checkbox. It is simply unreachable by keyboard.",
        },
        {
          id: "d",
          text: "A checkbox announced as checked once the tick appears, because screen readers read the computed styles.",
          why: "Assistive technology reads the accessibility tree, not the styles. A drawn tick changes nothing there.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlaria-expanded-absent",
      chapter: "html-accessibility-depth",
      level: "advanced",
      skill: "diagnose",
      section: "roles-states-and-properties",
      kind: "single",
      prompt:
        '<p>A "Shipping details" button sets <code>aria-expanded="true"</code> when its panel opens and calls <code>removeAttribute("aria-expanded")</code> when it closes. What do screen reader users hear when it is closed, and what is the fix?</p>',
      choices: [
        {
          id: "a",
          text: "Collapsed, which is correct, so nothing needs changing in the script.",
          why: "An absent aria-expanded means the control is not expandable at all, so no collapsed state is announced.",
        },
        {
          id: "b",
          text: "Expanded, because an attribute once set stays cached in the tree until reload.",
          why: "The tree follows attribute changes as they happen. Removing the attribute removes the state.",
        },
        {
          id: "c",
          text: 'Just a button, with no hint it can expand; write aria-expanded="false" instead.',
          why: "Right. For aria-expanded, absent is a third value meaning not expandable. Collapsed has to be written as false.",
        },
        {
          id: "d",
          text: "An error tone, because aria-controls now points at an element that is hidden.",
          why: "Screen readers do not error on hidden aria-controls targets, and the panel being hidden is expected.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlaria-activedescendant-combobox",
      chapter: "html-accessibility-depth",
      level: "advanced",
      skill: "tradeoff",
      section: "tabs-and-two-ways-to-move-focus",
      kind: "single",
      prompt:
        "<p>Tabs and toolbars use roving tabindex, which moves real focus. Why does the ARIA 1.2 combobox pattern use <code>aria-activedescendant</code> instead?</p>",
      choices: [
        {
          id: "a",
          text: "Real focus must stay in the text field so every key keeps editing it while the arrows walk the options.",
          why: "Right. Moving focus to an option would stop typing from reaching the input, so only the pointer to the active option moves.",
        },
        {
          id: "b",
          text: "It is faster, because changing an attribute avoids the layout work that calling focus() always triggers.",
          why: "Performance is not the reason, and activedescendant costs work of its own: you must scroll the option into view yourself.",
        },
        {
          id: "c",
          text: "Options in a listbox cannot hold a tabindex attribute, so focus() on them would always fail.",
          why: "Any element can take tabindex. A standalone listbox may use roving tabindex on its options perfectly well.",
        },
        {
          id: "d",
          text: "Screen readers announce aria-activedescendant changes more reliably than real focus moves.",
          why: "The reverse has historically been true: real focus is the best supported, which is why roving is the default elsewhere.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlaria-nav-menu-role",
      chapter: "html-accessibility-depth",
      level: "advanced",
      skill: "diagnose",
      section: "menu-buttons-and-why-most-menus-are-not-menus",
      kind: "single",
      prompt:
        '<p>A shop\'s header dropdown is marked up as <code>role="menu"</code> with <code>role="menuitem" tabindex="-1"</code> on each link, copied from a menu example. Keyboard users report that <kbd>Tab</kbd> skips every product link. What is going on?</p>',
      choices: [
        {
          id: "a",
          text: "The menu needs aria-haspopup on the nav element before the browser will add its items to the Tab order.",
          why: "aria-haspopup only describes the trigger. Nothing in ARIA adds elements to the Tab order.",
        },
        {
          id: "b",
          text: 'Browsers skip every element inside a role="menu" container during sequential focus navigation.',
          why: 'The browser skips them because of tabindex="-1", not the role. The role adds nothing to focus either way.',
        },
        {
          id: "c",
          text: 'role="menu" expects arrow keys among items kept out of the Tab order; use a disclosure of links.',
          why: 'Right. role="menu" promises application-menu keys. Site navigation should stay a list of links behind a button with aria-expanded.',
        },
        {
          id: "d",
          text: "Links lose their href when they are given the menuitem role, so they stop being focusable at all.",
          why: "The href stays and the link still works with a pointer. The role changes the announcement; the tabindex removes the Tab stop.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlaria-showmodal-gives",
      chapter: "html-accessibility-depth",
      level: "advanced",
      skill: "concept",
      section: "modal-dialogs-and-the-dialog-element",
      kind: "single",
      prompt:
        "<p>You replace a hand-built modal with <code>&lt;dialog&gt;</code> and <code>showModal()</code>. Which of these must you still do yourself?</p>",
      choices: [
        {
          id: "a",
          text: "Stop pointer clicks and the Tab key from reaching the page behind the dialog while it is open.",
          why: "showModal blocks everything outside the dialog, as if it were inert, so this comes for free.",
        },
        {
          id: "b",
          text: "Give the dialog an accessible name, for example aria-labelledby pointing at its heading.",
          why: "Right. The browser cannot guess the dialog's name. Pointing aria-labelledby at the heading makes it announce what the dialog is.",
        },
        {
          id: "c",
          text: "Close the dialog when Escape is pressed, by listening for keydown on the document.",
          why: "Escape fires cancel and then closes a modal dialog by default; you only add code to prevent it.",
        },
        {
          id: "d",
          text: "Move focus into the dialog by calling focus() on its first control after opening it.",
          why: "showModal focuses the first focusable control, or the one with autofocus, by itself.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlaria-toast-silent",
      chapter: "html-accessibility-depth",
      level: "advanced",
      skill: "diagnose",
      section: "live-regions-speaking-without-moving-focus",
      kind: "single",
      prompt:
        '<p>After saving, a toast component mounts <code>&lt;div role="status"&gt;Saved&lt;/div&gt;</code> into the page and removes it four seconds later. Sighted users see it; screen reader users usually hear nothing. Why?</p>',
      choices: [
        {
          id: "a",
          text: 'role="status" is polite, and polite messages are dropped whenever the page has focus somewhere.',
          why: "Polite messages wait until the screen reader is idle; they are not dropped because something has focus.",
        },
        {
          id: "b",
          text: "Four seconds is too short for any screen reader to start reading a polite message.",
          why: "Short toasts are a problem for reading time, but the message here is not queued at all in the first place.",
        },
        {
          id: "c",
          text: "The region arrived holding its text, so there was no change in a known region to announce.",
          why: "Right. A screen reader reports changes to regions it already tracks. Keep one empty status region from page load and set its text.",
        },
        {
          id: "d",
          text: 'A status role needs aria-live="assertive" as well, or it is treated as plain text.',
          why: 'role="status" already implies aria-live polite and aria-atomic true; adding assertive would only make it interrupt.',
        },
      ],
      answer: "c",
    },
    {
      id: "htmlaria-what-tools-catch",
      chapter: "html-accessibility-depth",
      level: "advanced",
      skill: "concept",
      section: "testing-what-automation-can-and-cannot-see",
      kind: "multi",
      prompt:
        "<p>Which of these can an automated checker such as axe-core reliably flag from the page as it stands? Pick every one.</p>",
      choices: [
        {
          id: "a",
          text: 'A <code>role="tab"</code> element with no <code>tablist</code> around it',
          why: "Right. Required context is a property of one snapshot of the tree, so a rule engine can check it.",
        },
        {
          id: "b",
          text: '<code>aria-expanded="yes"</code> on a button',
          why: "Right. The allowed values are a fixed list, so an invalid value is mechanically decidable.",
        },
        {
          id: "c",
          text: "Focus not returning to the opener when a dialog closes",
          why: "That is behaviour over time, after a user action. A snapshot check cannot see it; a keyboard pass does.",
        },
        {
          id: "d",
          text: 'A button named "Button 3" that ought to say "Delete invoice"',
          why: "The button has a name, so the rule passes. Whether the name is meaningful needs a person.",
        },
        {
          id: "e",
          text: 'A focusable link inside an <code>aria-hidden="true"</code> card',
          why: "Right. Focusability and aria-hidden are both visible in the snapshot, so the conflict can be flagged.",
        },
      ],
      answers: ["a", "b", "e"],
    },
    {
      id: "htmlaria-route-change-order",
      chapter: "html-accessibility-depth",
      level: "advanced",
      skill: "sequence",
      section: "focus-management-in-single-page-apps",
      kind: "order",
      prompt:
        "<p>Put the steps of an accessible client-side route change in order, from the click to the user hearing where they are.</p>",
      items: [
        { id: "click", text: "The user activates the Orders link" },
        { id: "swap", text: "The router replaces the old view with the new one and updates document.title" },
        { id: "tabindex", text: 'Script gives the new view\'s h1 tabindex="-1"' },
        { id: "focus", text: "Script calls focus() on that h1" },
        { id: "hear", text: "The screen reader announces the heading, and the next Tab starts inside the new view" },
      ],
      why: "The heading must exist before it can be made focusable, and it must be focusable before focus() works on it, because an h1 is not focusable by default. Moving focus is what makes the screen reader speak and resets where Tab continues from.",
    },
  ],
};
