import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmltable-which-content",
      chapter: "html-tables",
      level: "beginner",
      skill: "concept",
      section: "a-table-is-for-data-you-read-in-two-directions",
      kind: "single",
      prompt:
        "<p>Four parts of a school website are being marked up. Which one is tabular data that belongs in a <code>table</code>?</p>",
      choices: [
        {
          id: "a",
          text: "A row of three teacher profile cards, each with a photo, a name and a bio.",
          why: "Each card is a self-contained item. Nobody compares one card's bio with another card's photo, so this is a list of articles, not a grid.",
        },
        {
          id: "b",
          text: "The weekly timetable, with periods down the side and days across the top.",
          why: "Right. Every lesson is defined by a period and a day at once, and readers compare along both directions, which is exactly what a table is for.",
        },
        {
          id: "c",
          text: "The page header, with the school logo on the left and the menu on the right.",
          why: "That is two boxes placed side by side: layout. The standard says tables must not be used as layout aids; CSS places these.",
        },
        {
          id: "d",
          text: "A fact box of labels and values such as Founded: 1962 and Students: 1,400.",
          why: "Each value has only one label, so a description list (dl) is the closer fit. It is one-dimensional data, not a two-way grid.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmltable-selector-misses",
      chapter: "html-tables",
      level: "beginner",
      skill: "diagnose",
      section: "row-groups-thead-tbody-and-tfoot",
      kind: "single",
      prompt:
        "<p>The markup is <code>&lt;table&gt;&lt;tr&gt;...&lt;/tr&gt;&lt;tr&gt;...&lt;/tr&gt;&lt;/table&gt;</code> with no row groups, and the stylesheet has <code>table &gt; tr { background: #eef; }</code>. No row turns blue in any browser. Why?</p>",
      choices: [
        {
          id: "a",
          text: "The parser wrapped the rows in a tbody it created, so no tr is a direct child of table.",
          why: "Right. A tr start tag directly in a table makes the parser insert a tbody first. The DOM is table > tbody > tr, so the child combinator never matches.",
        },
        {
          id: "b",
          text: "Rows cannot take a background in CSS; only individual td and th cells can be coloured.",
          why: "Rows can have backgrounds. The rule simply matches no element, because of what the parser built from the markup.",
        },
        {
          id: "c",
          text: "The markup is invalid without a thead, so browsers ignore every style aimed at the rows.",
          why: "Bare rows in a table are valid, and invalid markup does not switch styles off. The tree just has one more element than the source.",
        },
        {
          id: "d",
          text: "The browser's default table styles have a higher specificity than the author's rule.",
          why: "Author rules beat browser defaults whatever the specificity. Here the selector is not losing a contest; it matches nothing.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmltable-row-header",
      chapter: "html-tables",
      level: "beginner",
      skill: "concept",
      section: "scope-which-way-a-header-points",
      kind: "single",
      prompt:
        "<p>An exam marks table has subjects across the top and one student per row. The first cell of each body row holds the student's name. How should that cell be written?</p>",
      choices: [
        {
          id: "a",
          text: "<code>&lt;td&gt;&lt;b&gt;Asha&lt;/b&gt;&lt;/td&gt;</code>, so the name stands out from the marks.",
          why: "Bold only changes the look. The cell is still a data cell, so the marks to its right are never announced with the student's name.",
        },
        {
          id: "b",
          text: '<code>&lt;th scope="col"&gt;Asha&lt;/th&gt;</code>, because it is a header cell.',
          why: 'It is a header, but it labels the cells across its row, not down its column. scope="col" would point it the wrong way.',
        },
        {
          id: "c",
          text: '<code>&lt;th scope="row"&gt;Asha&lt;/th&gt;</code>, a header for its row.',
          why: 'Right. The name labels every mark in its row, so it is a row header, and scope="row" says which way it points instead of leaving it to a guess.',
        },
        {
          id: "d",
          text: '<code>&lt;td scope="row"&gt;Asha&lt;/td&gt;</code>, which keeps it a cell but marks the row.',
          why: "scope belongs on th. A td with scope is not a header, so it does not label the row, and the attribute is not valid there.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmltable-place-order",
      chapter: "html-tables",
      level: "beginner",
      skill: "sequence",
      section: "colspan-and-rowspan",
      kind: "order",
      prompt:
        "<p>Put the steps of placing one cell into the table grid in the order the chapter's procedure runs them, starting from a new row.</p>",
      items: [
        { id: "reset", text: "Set the cursor to column 0 for the new row" },
        { id: "skip", text: "Move the cursor right while the slot at (row, cursor) is already taken" },
        { id: "fill", text: "Fill the slots covered by the cell's rowspan and colspan from (row, cursor)" },
        { id: "advance", text: "Move the cursor right by the cell's colspan" },
      ],
      why: "The cursor starts at column 0 on every row. Slots taken by rowspans from earlier rows must be skipped before the cell is placed, or it would land on top of them. Only then is the cell placed across its spans, and the cursor jumps past its full width so the next cell starts after it.",
    },
    {
      id: "htmltable-complex-headers",
      chapter: "html-tables",
      level: "beginner",
      skill: "tradeoff",
      section: "complex-tables-headers-and-id-and-how-to-avoid-them",
      kind: "single",
      prompt:
        '<p>A costs table has two levels of column headers (trip, then Plan or Actual) and a teammate has wired every data cell with <code>headers="..."</code> lists of ids. It works in testing. What is the strongest reason to restructure it anyway?</p>',
      choices: [
        {
          id: "a",
          text: "The headers attribute was removed from HTML, so the table will stop validating soon.",
          why: "headers is a current, valid attribute and the right tool for a truly irregular table. The concern is its cost, not its status.",
        },
        {
          id: "b",
          text: "Every cell carries a hand-kept id list that breaks silently on a typo or a new column.",
          why: "Right. A wrong id drops a header with no error, multi-level tables are where screen reader support is weakest, and two simple tables or one flat header row avoid both.",
        },
        {
          id: "c",
          text: "Browsers render cells with a headers attribute more slowly than cells with scope.",
          why: "Rendering speed is not the issue here; the attribute only affects how headers are associated, not how fast anything draws.",
        },
        {
          id: "d",
          text: "headers only works on th cells, so the data cells' attributes are all ignored.",
          why: "It is the other way round: headers goes on the cell being described, usually a td, and lists the ids of th cells.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmltable-scroll-keyboard",
      chapter: "html-tables",
      level: "beginner",
      skill: "diagnose",
      section: "wide-tables-on-narrow-screens",
      kind: "single",
      prompt:
        '<p>A wide fares table sits in <code>&lt;div style="overflow-x: auto"&gt;</code>. Mouse and touch users can scroll it sideways, but keyboard users report they cannot reach the columns on the right. What fixes it best?</p>',
      choices: [
        {
          id: "a",
          text: 'Give the wrapper <code>tabindex="0"</code>, <code>role="region"</code> and an <code>aria-labelledby</code> naming it.',
          why: "Right. tabindex lets the box take focus so arrow keys scroll it, and the role with a name tells screen reader users what they have tabbed onto.",
        },
        {
          id: "b",
          text: 'Add <code>tabindex="0"</code> to every <code>td</code>, so keyboard users can tab through all of the cells.',
          why: "That adds dozens of tab stops of plain text, which is tiring and still announces nothing about the scrolling box. One focusable, named wrapper is enough.",
        },
        {
          id: "c",
          text: 'Add <code>role="grid"</code> to the table, so that the arrow keys move between its cells.',
          why: "role=grid only promises spreadsheet-style keys; you would have to build that behaviour, and it changes how the table is read. It does not make the box scroll.",
        },
        {
          id: "d",
          text: "Set <code>display: block</code> on the table, so that it scrolls by itself instead of the div.",
          why: "Restyling the table element can strip its table semantics in some browsers, and the box still cannot take focus, so keyboard users are no better off.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmltable-aria-sort",
      chapter: "html-tables",
      level: "beginner",
      skill: "concept",
      section: "sortable-tables-and-aria-sort",
      kind: "multi",
      prompt:
        "<p>A product table can be sorted by clicking its column headers. Which of these are correct? Pick every one that is.</p>",
      choices: [
        {
          id: "a",
          text: "Each sortable <code>th</code> contains a <code>button</code> that triggers the sort.",
          why: "Right. A button can take focus and responds to Enter and Space; a click handler on the th alone works only with a mouse.",
        },
        {
          id: "b",
          text: "<code>aria-sort</code> goes on the <code>th</code> of the column that is currently sorted.",
          why: "Right. The attribute describes the column, so it sits on the header cell, not on the button inside it.",
        },
        {
          id: "c",
          text: 'Every header keeps <code>aria-sort="ascending"</code> so users know all columns can be sorted.',
          why: "aria-sort reports the current sort, not the ability to sort. It belongs on one header at a time; the buttons already show which columns are sortable.",
        },
        {
          id: "d",
          text: "A price column sorts on a number per cell, such as a <code>data-value</code>, not the displayed text.",
          why: 'Right. As text, "₹1,200" sorts before "₹80". Keeping a numeric key beside the display text gives the order readers expect.',
        },
      ],
      answers: ["a", "b", "d"],
    },
    {
      id: "htmltable-unlabelled-values",
      chapter: "html-tables",
      level: "beginner",
      skill: "diagnose",
      section: "how-a-screen-reader-reads-a-table",
      kind: "single",
      prompt:
        '<p>A pricing table looks perfect. A screen reader user moving across a row hears only "₹499", "₹999", "Yes", with no column names, and has to count columns to know what each value means. What is the most likely cause?</p>',
      choices: [
        {
          id: "a",
          text: "The table has no caption, so the screen reader cannot work out any of its headers.",
          why: "A caption names the whole table; it does not label cells. Missing one is a problem, but cells would still be read with their headers.",
        },
        {
          id: "b",
          text: "The header row is made of bold, centred td cells styled to look like headers.",
          why: "Right. Only th cells are exposed as headers. Styled td cells look the same and give the screen reader no header to announce as the column changes.",
        },
        {
          id: "c",
          text: "The rows are not wrapped in a tbody, so the screen reader treats the table as layout.",
          why: "The parser adds a tbody anyway, and row groups do not decide which headers a cell gets. The header cells themselves are missing.",
        },
        {
          id: "d",
          text: "The screen reader only announces headers when the table also has a colgroup element.",
          why: "colgroup is optional and rarely used. Header announcements come from th cells and their scope.",
        },
      ],
      answer: "b",
    },
  ],
};
