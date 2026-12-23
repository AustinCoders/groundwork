import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlland-which-header-is-banner",
      chapter: "html-landmarks",
      level: "intermediate",
      skill: "concept",
      section: "from-element-to-landmark-role",
      kind: "single",
      prompt:
        '<p>A page has three <code>header</code> elements: one inside <code>&lt;div class="top"&gt;</code> directly in <code>body</code>, one inside <code>main</code> holding the <code>h1</code>, and one inside each <code>article</code> in a list of posts. Which of them does the browser map to the <code>banner</code> landmark?</p>',
      choices: [
        {
          id: "a",
          text: "Only the one inside main, because it holds the page's h1 and so introduces the page.",
          why: "main is one of the scoping elements. A header inside it introduces the main region, so it maps to no landmark, whatever heading it holds.",
        },
        {
          id: "b",
          text: "Only the one in the div, because a div does not scope a header and the others are scoped.",
          why: "Right. A header is a banner only when no ancestor is article, aside, main, nav or section. A div is not on that list, so wrapping for layout keeps the banner.",
        },
        {
          id: "c",
          text: "All of them, because every header element maps to banner wherever it sits in the page.",
          why: "If that were so, a blog index would list a banner per post. The mapping depends on ancestors precisely to stop that.",
        },
        {
          id: "d",
          text: "None of them, because the div wrapper hides the first and the other two are nested in landmarks.",
          why: "A div changes nothing about the role. Only the five scoping elements turn a header into a non-landmark.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlland-sections-missing",
      chapter: "html-landmarks",
      level: "intermediate",
      skill: "concept",
      section: "from-element-to-landmark-role",
      kind: "single",
      prompt:
        "<p>A landing page is built from nine <code>section</code> elements, each starting with an <code>h2</code>. A screen reader user reports that the landmark list shows only banner, main and contentinfo, with none of the nine sections. What explains it?</p>",
      choices: [
        {
          id: "a",
          text: "Screen readers list a section only when it is a direct child of body, not when it is inside main.",
          why: "Position does not matter for section. A named section inside main is listed as a region nested under main.",
        },
        {
          id: "b",
          text: "The h2 headings should have been h1 headings, since every section starts a new outline level.",
          why: "Heading levels do not affect landmark roles, and the outline algorithm that would have reset levels per section was never implemented.",
        },
        {
          id: "c",
          text: "A section becomes a region landmark only when it has an accessible name, and none of these has one.",
          why: "Right. Without aria-labelledby, aria-label or title, a section maps to no landmark. A heading inside it does not name it unless aria-labelledby points at that heading.",
        },
        {
          id: "d",
          text: "The browser caps the landmark list at three entries and quietly drops the rest to keep it short enough to use.",
          why: "There is no cap. Every element that maps to a landmark role is in the tree and in the list.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlland-labelledby-typo",
      chapter: "html-landmarks",
      level: "intermediate",
      skill: "diagnose",
      section: "naming-a-landmark",
      kind: "single",
      prompt:
        '<p>After a refactor renamed the heading\'s id from <code>reviews-title</code> to <code>reviews-heading</code>, the markup is <code>&lt;section aria-labelledby="reviews-title"&gt;&lt;h2 id="reviews-heading"&gt;Reviews&lt;/h2&gt;...</code>. The Reviews region has vanished from the landmark list and no tool reported an error. Why?</p>',
      choices: [
        {
          id: "a",
          text: "The reference finds nothing and there is no other name source, so the section is unnamed and not a region.",
          why: "Right. A missing id yields no text and the browser falls back to aria-label and title. With neither, the section is unnamed and maps to no landmark, silently.",
        },
        {
          id: "b",
          text: "aria-labelledby only works on nav and aside, so the section was never a region in the first place.",
          why: 'aria-labelledby names any landmark, sections included. Before the rename this section was listed as region "Reviews".',
        },
        {
          id: "c",
          text: "The browser treats a broken reference as an error and drops the whole section and its content from the accessibility tree.",
          why: "The section and its content stay in the tree; only its name is lost. Losing the name is what costs it the region role.",
        },
        {
          id: "d",
          text: 'The section is still listed, but under the name "reviews-title", which users skip because it reads as code.',
          why: "An id is never used as a name. The reference either finds an element's text or contributes nothing.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlland-three-navs",
      chapter: "html-landmarks",
      level: "intermediate",
      skill: "tradeoff",
      section: "several-landmarks-of-the-same-kind",
      kind: "single",
      prompt:
        '<p>An article page has a primary menu in the header, a breadcrumb trail above the title, and a footer menu, all three in <code>nav</code> elements with no names. Only the footer menu has a visible heading, "Explore". Which labelling gives the clearest landmark list?</p>',
      choices: [
        {
          id: "a",
          text: 'Add role="navigation" to all three, so screen readers are sure to recognise each one as a menu.',
          why: "nav already has the navigation role, so this changes nothing. The list would still say navigation three times with nothing to tell them apart.",
        },
        {
          id: "b",
          text: 'aria-label="Primary navigation", "Breadcrumb navigation" and "Footer navigation" on the three navs.',
          why: 'The names are unique, but each repeats the role, so a screen reader says "Primary navigation, navigation". Drop the word navigation.',
        },
        {
          id: "c",
          text: 'Name only the first nav "Primary", since the other two sit inside main and footer and users can find them from those landmarks.',
          why: "Two unnamed navigation landmarks remain, and users cannot tell them apart in a list. Every repeated role needs a name.",
        },
        {
          id: "d",
          text: 'aria-label="Primary" and "Breadcrumb" on two, and aria-labelledby at the "Explore" heading on the third.',
          why: "Right. Every pair of role and name is unique, no name repeats the role, and the one with a visible heading reuses it, so sighted and screen reader users get the same word.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlland-spa-two-mains",
      chapter: "html-landmarks",
      level: "intermediate",
      skill: "diagnose",
      section: "one-main-one-banner-one-contentinfo",
      kind: "single",
      prompt:
        '<p>A single-page app keeps its Inbox and Settings views in the page at once, each in its own <code>main</code>, and shows one by giving the other <code>class="is-off"</code> with <code>display: none</code> in CSS. The HTML validator reports more than one main element. What change satisfies the standard?</p>',
      choices: [
        {
          id: "a",
          text: "Replace the second main with a section, and keep using the CSS class to switch which of the two views is visible.",
          why: "That removes the error, but the Settings view then loses its main role whenever it is the one on screen. Each view should be the main while it shows.",
        },
        {
          id: "b",
          text: "Give the view that is off the hidden attribute instead of the class, so only one main is ever not hidden.",
          why: "Right. The standard allows several main elements as long as all but one have the hidden attribute. CSS hiding has a similar effect in the tree, but the rule is written in terms of hidden.",
        },
        {
          id: "c",
          text: 'Add aria-label="Inbox" and aria-label="Settings" so the two main landmarks have different names.',
          why: "Names solve duplicate navs, not duplicate mains. The one-visible-main rule is about how many there are, not whether they can be told apart.",
        },
        {
          id: "d",
          text: "Wrap each main in an article so that each one is scoped to its own view of the application.",
          why: "main must not be inside article, so this adds a second error. main belongs in body or in a plain wrapper div.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlland-skip-link-needed",
      chapter: "html-landmarks",
      level: "intermediate",
      skill: "tradeoff",
      section: "skip-links-still-matter",
      kind: "single",
      prompt:
        '<p>A site already has a correct <code>main</code>, a labelled <code>nav</code> and a banner. In review, a developer proposes deleting the "Skip to main content" link because "the landmarks already let users jump past the menu". What is the strongest reason to keep it?</p>',
      choices: [
        {
          id: "a",
          text: "WCAG 2.4.1 is met only by a skip link, so landmarks alone would fail the audit at Level A.",
          why: "WCAG accepts landmarks as one way to meet Bypass Blocks. The case for the link is about who it serves, not about the audit.",
        },
        {
          id: "b",
          text: "Screen readers ignore landmarks unless a skip link pointing at main is present on the same page.",
          why: "Screen readers list and jump to landmarks with or without any link. The link is not for them.",
        },
        {
          id: "c",
          text: "Sighted keyboard users have no landmark keys, so without it they tab through the whole menu on every page.",
          why: "Right. Landmarks help only users whose software exposes them. The skip link is the bypass for people who navigate with Tab alone.",
        },
        {
          id: "d",
          text: "Search engines use the skip link to find the main content, and pages without one rank lower in search results.",
          why: "Nothing suggests search engines rank on skip links. The link exists for keyboard users.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlland-testing-levels",
      chapter: "html-landmarks",
      level: "intermediate",
      skill: "concept",
      section: "testing-landmarks",
      kind: "single",
      prompt:
        "<p>An axe scan of a page passes every landmark rule: one main, no duplicate banner or contentinfo, unique role and name pairs, all content inside landmarks. What can it still not tell you, which a pass with NVDA's elements list or the VoiceOver rotor would?</p>",
      choices: [
        {
          id: "a",
          text: "Whether the names make sense to a listener and whether each listed region is worth jumping to.",
          why: 'Right. Tools check the mechanical rules. Whether "Primary" is a clear name, or whether a region deserves its entry, takes a human reading the list.',
        },
        {
          id: "b",
          text: "Whether the page has a main landmark at all, since axe reads the HTML source and not the browser's tree.",
          why: "axe runs in the browser against the rendered page and has a rule for exactly that. Missing main is one of the things it catches.",
        },
        {
          id: "c",
          text: "Whether two navigation landmarks share a name, because axe compares only roles and never accessible names.",
          why: "axe's landmark-unique rule compares role and name together, so duplicate names are reported.",
        },
        {
          id: "d",
          text: "Whether the banner is at the top level, since nesting can only be seen by moving through the page by keys.",
          why: "axe checks that banner and contentinfo are top-level landmarks. Nesting is visible in the tree, which the tool reads.",
        },
      ],
      answer: "a",
    },
  ],
};
