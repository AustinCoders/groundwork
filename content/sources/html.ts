import type { TopicSources } from "./types";

export const htmlSources: TopicSources = {
  "html-document-structure": [
    {
      label: "HTML Standard: Writing HTML documents",
      url: "https://html.spec.whatwg.org/multipage/syntax.html",
      kind: "spec",
      backs:
        "The doctype, the list of void elements, start and end tag and attribute syntax, optional tags, comments, character references and the trailing slash on void elements.",
    },
    {
      label: "HTML Standard: Parsing HTML documents",
      url: "https://html.spec.whatwg.org/multipage/parsing.html",
      kind: "spec",
      backs:
        "Encoding sniffing and the 1024-byte prescan, the tokenizer, insertion modes, implied html, head and body, the stray p and br end tags, and the adoption agency algorithm.",
    },
    {
      label: "Quirks Mode Standard",
      url: "https://quirks.spec.whatwg.org/",
      kind: "spec",
      backs:
        "The CSS quirks: hashless hex colours, unitless lengths, the body filling the viewport, and line-height differences for images in table cells.",
    },
    {
      label: "HTML Standard: The lang and xml:lang attributes",
      url: "https://html.spec.whatwg.org/multipage/dom.html#the-lang-and-xml:lang-attributes",
      kind: "spec",
      backs:
        "lang takes a BCP 47 language tag, is inherited by descendants, and can be set on any element to mark a passage in another language.",
    },
    {
      label: "W3C Internationalization: Declaring character encodings in HTML",
      url: "https://www.w3.org/International/questions/qa-html-encoding-declarations",
      kind: "article",
      backs:
        "Use UTF-8, declare it with meta charset early in the head, and the HTTP header and byte order mark take precedence over the in-document declaration.",
    },
    {
      label: "W3C Nu Html Checker",
      url: "https://validator.w3.org/nu/",
      kind: "docs",
      backs:
        "Checks a document by URL, file upload or pasted text and reports conformance errors and warnings with line and column numbers.",
    },
  ],
  "html-semantic-elements": [
    {
      label: "HTML Standard: Sections",
      url: "https://html.spec.whatwg.org/multipage/sections.html",
      kind: "spec",
      backs:
        "The meanings of article, section, nav, aside, header, footer, address and h1 to h6, heading ranks defining the document's structure, hgroup, and a section normally being identified by a heading.",
    },
    {
      label: "HTML Standard: Grouping content",
      url: "https://html.spec.whatwg.org/multipage/grouping-content.html",
      kind: "spec",
      backs:
        "p, blockquote, ol with start, reversed and type, li value, ul, dl groups with optional div wrappers, figure and figcaption, main and the one-visible-main rule, and div.",
    },
    {
      label: "HTML Standard: Text-level semantics",
      url: "https://html.spec.whatwg.org/multipage/text-level-semantics.html",
      kind: "spec",
      backs:
        "em, strong, small, s, cite (not a person's name), q, dfn, abbr, time and its datetime formats, code, var, samp, kbd, sub, sup, i, b, mark, span, br and wbr.",
    },
    {
      label: "W3C WAI tutorials: Headings",
      url: "https://www.w3.org/WAI/tutorials/page-structure/headings/",
      kind: "docs",
      backs:
        "Screen reader users navigate by headings, heading ranks convey structure, skipping ranks is to be avoided, and a page usually has one h1 describing its main content.",
    },
    {
      label: "W3C: Using ARIA (first rule of ARIA use)",
      url: "https://www.w3.org/TR/using-aria/",
      kind: "docs",
      backs:
        "Use a native HTML element with the semantics and behaviour you need instead of repurposing a generic element with ARIA roles; a role does not add keyboard behaviour.",
    },
  ],
};
