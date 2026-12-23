import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmldoc-tag-vs-element",
      chapter: "html-document-structure",
      level: "beginner",
      skill: "concept",
      section: "elements-tags-and-attributes",
      kind: "single",
      prompt:
        "<p>A teammate's page source has no <code>&lt;body&gt;</code> or <code>&lt;/body&gt;</code> anywhere, yet the Elements panel in DevTools shows a <code>body</code> element holding all the content, and <code>document.body</code> works in the console. What explains this?</p>",
      choices: [
        {
          id: "a",
          text: "DevTools reformats the source for display and adds tags it thinks are missing, but the real page has no body element.",
          why: "The Elements panel shows the live DOM, not a prettified copy of the source. document.body returning an element proves the element really exists in the tree.",
        },
        {
          id: "b",
          text: "The body tags are optional but the element is not: the parser creates it when the first content token arrives.",
          why: "Right. The tags are text you may leave out; the body element is part of every document's tree, created by the tree builder when it reaches content.",
        },
        {
          id: "c",
          text: "The browser downloads the page a second time with a corrected template whenever it notices the body tags are missing.",
          why: "Nothing is downloaded again. The repair happens entirely inside the parser, by fixed rules, while the original bytes are read once.",
        },
        {
          id: "d",
          text: "A browser extension or framework script inserted the body after loading, because plain HTML pages cannot work without one.",
          why: "No script is needed. Plain HTML without body tags is valid, and the parser itself creates the element during parsing.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmldoc-void-slash",
      chapter: "html-document-structure",
      level: "beginner",
      skill: "diagnose",
      section: "void-elements-and-the-self-closing-slash",
      kind: "single",
      prompt:
        '<p>A paragraph is written as <code>&lt;p&gt;&lt;span class="dot"/&gt; Online now, last seen today&lt;/p&gt;</code>, copied from a React component. The CSS for <code>.dot</code> draws a green circle, but the whole sentence after it turns green and bold. Why?</p>',
      choices: [
        {
          id: "a",
          text: "The slash on a non-void element is ignored, so the span stays open and the sentence becomes its content.",
          why: "Right. span is not a void element, so the parser treats the tag as an ordinary start tag; the span closes only when the paragraph ends.",
        },
        {
          id: "b",
          text: "The browser turns any empty element into an inline-block that stretches across the rest of its line of text.",
          why: "Empty elements get no special stretching. The span is not empty at all: the text after the tag ended up inside it.",
        },
        {
          id: "c",
          text: "The class selector also matches every later sibling of the span, because class rules cascade sideways in a paragraph.",
          why: "Class selectors match only elements carrying the class, and the cascade never spreads sideways. The text is styled because it is inside the span.",
        },
        {
          id: "d",
          text: "Self-closing tags are XHTML syntax, so the browser renders the rest of the paragraph with quirks-mode text rules.",
          why: "A slash never switches rendering modes; only the doctype does. The parser simply ignores the slash on a non-void element.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmldoc-debug-line-quirks",
      chapter: "html-document-structure",
      level: "beginner",
      skill: "diagnose",
      section: "why-the-doctype-exists-quirks-mode",
      kind: "single",
      prompt:
        "<p>After a server change, every page prints the word <code>DEBUG</code> on a line above <code>&lt;!DOCTYPE html&gt;</code>. Several layouts break: a CSS rule <code>width: 300</code> with no unit suddenly applies, and a table now sits inside a paragraph in the DOM. What happened?</p>",
      choices: [
        {
          id: "a",
          text: "The extra word pushed the meta charset tag past the 1024-byte scan, so the whole page was decoded as windows-1252.",
          why: "Six characters cannot push a tag out of a 1024-byte window, and a wrong encoding garbles characters; it does not change CSS units or the tree.",
        },
        {
          id: "b",
          text: "Text before the doctype selects quirks mode; the doctype is then ignored, and old CSS and parser quirks apply.",
          why: "Right. Only whitespace and comments may precede the doctype. Quirks mode accepts unitless lengths and lets a table start tag go inside an open p.",
        },
        {
          id: "c",
          text: "The word DEBUG is read as an unknown element, and unknown elements disable the stylesheet for everything after them.",
          why: "Bare text is not an element at all, and unknown elements do not disable CSS. The change comes from the rendering mode the doctype selects.",
        },
        {
          id: "d",
          text: "The doctype is still honoured, but the server now sends a different Content-Type header, which switches the CSS engine.",
          why: "Nothing in the scenario changed the header, and the header picks the encoding, not the rendering mode. Text before the doctype is the cause.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmldoc-implied-order",
      chapter: "html-document-structure",
      level: "beginner",
      skill: "sequence",
      section: "when-tags-are-missing-the-parser-adds-them",
      kind: "order",
      prompt:
        "<p>The parser reads <code>&lt;!DOCTYPE html&gt;&lt;title&gt;Shop&lt;/title&gt;&lt;p&gt;Hi</code>. Put the nodes in the order the tree builder creates them.</p>",
      items: [
        { id: "doctype", text: "The doctype node" },
        { id: "html", text: "The html element" },
        { id: "head", text: "The head element" },
        { id: "title", text: "The title element" },
        { id: "body", text: "The body element" },
        { id: "p", text: "The p element" },
      ],
      why: "The doctype token is handled first, in the initial mode. The title start tag then arrives in before html, so html is created, then head in before head, then the title itself in in head. The p start tag cannot go in the head: it closes the head, the body is created in after head, and only then is the p inserted.",
    },
    {
      id: "htmldoc-optional-end-tags",
      chapter: "html-document-structure",
      level: "beginner",
      skill: "tradeoff",
      section: "when-tags-are-missing-the-parser-adds-them",
      kind: "single",
      prompt:
        "<p>A teammate proposes dropping every optional end tag (<code>&lt;/p&gt;</code>, <code>&lt;/li&gt;</code>, <code>&lt;/body&gt;</code>, <code>&lt;/html&gt;</code>) from the site's templates, since the specification allows it and it saves bytes. What is the best response?</p>",
      choices: [
        {
          id: "a",
          text: "Agree: the files get noticeably faster to download, and every browser builds an identical tree, so there is no cost.",
          why: "The tree is identical today, but the saving is a few bytes that compression mostly removes, and the cost is in reading and editing the templates.",
        },
        {
          id: "b",
          text: "Refuse: omitting them is invalid HTML, so the Nu checker will report an error for every paragraph and list item.",
          why: "Omitting these end tags is valid where the specification allows it; the checker does not report them. The argument against is clarity, not validity.",
        },
        {
          id: "c",
          text: "Keep them: the saving is tiny, and a later edit, such as a new element after a p, can silently move where things close.",
          why: "Right. Whether an end tag may be omitted depends on what comes next, so explicit tags keep intent visible and protect the structure when templates change.",
        },
        {
          id: "d",
          text: "Drop only the body and html end tags, since those are the only tags the parser can supply when they are missing.",
          why: "The parser also closes p and li for you, so that reasoning is wrong; and the case for keeping end tags is readability, which applies to all of them.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmldoc-escape-order",
      chapter: "html-document-structure",
      level: "beginner",
      skill: "diagnose",
      section: "character-references",
      kind: "single",
      prompt:
        '<p>A comment box escapes user text with <code>s.replace(/&lt;/g, "&amp;lt;").replace(/&amp;/g, "&amp;amp;")</code> before inserting it as HTML. A user types <code>a &lt; b</code>, and the page shows <code>a &amp;lt; b</code>, with the reference visible. What is wrong?</p>',
      choices: [
        {
          id: "a",
          text: "The page is missing meta charset, so the browser cannot decode named references and prints them as plain text.",
          why: "Character references are decoded by the parser whatever the encoding; the charset only affects how bytes become characters.",
        },
        {
          id: "b",
          text: "The ampersand step runs second and escapes the ampersand the first step added, so one level remains after decoding.",
          why: "Right. Escaping &lt; first creates &amp;lt;, and the second step turns it into &amp;amp;lt;, which displays as the text &amp;lt;. Escape the ampersand first.",
        },
        {
          id: "c",
          text: "References inside a comment box are never decoded, because user content is always placed into a raw-text element.",
          why: "Only script and style hold raw text. Ordinary elements decode references, which is why the output shows one level of escaping removed.",
        },
        {
          id: "d",
          text: "The regular expressions lack the g flag, so only the first match is escaped and the browser mixes both forms.",
          why: "Both expressions have the g flag. The problem is the order of the two replacements, not how many matches each one makes.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmldoc-mojibake",
      chapter: "html-document-structure",
      level: "beginner",
      skill: "diagnose",
      section: "bytes-characters-and-meta-charset",
      kind: "single",
      prompt:
        '<p>A page saved as UTF-8 shows <code>Ã©</code> wherever it should show <code>é</code>. The head has <code>&lt;meta charset="utf-8"&gt;</code>, but only after about 2 KB of inline CSS, and the server sends no charset in its header. What is the most likely cause?</p>',
      choices: [
        {
          id: "a",
          text: "The meta tag sits beyond the first 1024 bytes the browser scans, so it guessed a single-byte encoding.",
          why: "Right. The prescan only looks at the first 1024 bytes. With no header and no early meta tag, the browser guesses, and each byte of é becomes its own character.",
        },
        {
          id: "b",
          text: "Accented letters must be written as numeric references, because raw non-ASCII characters are not allowed in HTML.",
          why: "Raw accented letters are fine in a UTF-8 document. References would hide the symptom, but the cause is that the bytes are being read with the wrong encoding.",
        },
        {
          id: "c",
          text: "Inline CSS forces quirks mode, and quirks mode decodes every page as windows-1252 regardless of what it declares.",
          why: "CSS has no effect on the mode, and the rendering mode has nothing to do with decoding. Encoding is settled before parsing even starts.",
        },
        {
          id: "d",
          text: "The file was saved with a byte order mark, which the browser shows as two visible characters before each accent.",
          why: "A byte order mark sits only at the very start of a file and, if present, tells the browser the file is UTF-8, which would fix the problem.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmldoc-stray-p-end",
      chapter: "html-document-structure",
      level: "beginner",
      skill: "concept",
      section: "how-browsers-recover-from-broken-markup",
      kind: "single",
      prompt:
        "<p>A standards-mode page contains <code>&lt;p&gt;Steps:&lt;ul&gt;&lt;li&gt;Mix&lt;/li&gt;&lt;/ul&gt;&lt;/p&gt;</code>. How many <code>p</code> elements end up in the DOM, and where is the list?</p>",
      choices: [
        {
          id: "a",
          text: "One p with the list inside it, because the parser builds exactly what the source nests and leaves rules to validators.",
          why: "This is one of the rules the parser enforces: a ul start tag closes an open p, so the list cannot end up inside the paragraph.",
        },
        {
          id: "b",
          text: "One p holding Steps:, then the list; the final p end tag is dropped as a stray tag with nothing left to close.",
          why: "Most stray end tags are dropped, but the p end tag is special: with no p open, the parser creates an empty p for it.",
        },
        {
          id: "c",
          text: "None: a list inside a paragraph is a fatal error, so the browser shows all of the markup as plain text instead.",
          why: "HTML has no fatal errors. Every input produces a tree, and the specification defines the repair for this one.",
        },
        {
          id: "d",
          text: "Two: one holding Steps:, the list after it as a sibling, then an empty p made by the stray end tag.",
          why: "Right. The ul closes the open paragraph, and the p end tag that arrives with no p open makes an empty one.",
        },
      ],
      answer: "d",
    },
  ],
};
