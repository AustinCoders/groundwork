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
  "html-links-images-media": [
    {
      label: "HTML Standard: Links",
      url: "https://html.spec.whatwg.org/multipage/links.html",
      kind: "spec",
      backs:
        "The a element's href, target, download and rel; noopener, noreferrer and opener; and target=_blank getting noopener by default unless rel includes opener.",
    },
    {
      label: "HTML Standard: Embedded content (img)",
      url: "https://html.spec.whatwg.org/multipage/embedded-content.html",
      kind: "spec",
      backs:
        "The img element as a void, replaced element with src, alt, width, height and loading=lazy, and the requirement that images have a text alternative.",
    },
    {
      label: "HTML Standard: Media elements",
      url: "https://html.spec.whatwg.org/multipage/media.html",
      kind: "spec",
      backs:
        "video, audio, source with type tried in order, canPlayType returning empty, maybe or probably, poster, preload, autoplay, muted, controls and track kinds.",
    },
    {
      label: "WHATWG URL Standard",
      url: "https://url.spec.whatwg.org/",
      kind: "spec",
      backs:
        "How a relative URL is parsed against a base: scheme-relative, path-absolute, query-only and fragment-only references, shortening the base path and removing . and .. segments.",
    },
    {
      label: "W3C WAI Images Tutorial: An alt Decision Tree",
      url: "https://www.w3.org/WAI/tutorials/images/decision-tree/",
      kind: "docs",
      backs:
        "Choosing alt text by the image's purpose: functional images, images of text, informative and complex images, and empty alt for decorative images.",
    },
    {
      label: "W3C WAI: Making Audio and Video Media Accessible",
      url: "https://www.w3.org/WAI/media/av/",
      kind: "docs",
      backs:
        "Captions for video, transcripts for audio-only content, audio description for visual information, and accessible media players.",
    },
  ],
  "html-forms-basics": [
    {
      label: "HTML Standard: Forms",
      url: "https://html.spec.whatwg.org/multipage/forms.html",
      kind: "spec",
      backs:
        "The form, label, button, select, optgroup, option, textarea, fieldset and legend elements, the default submit type of button, and the for attribute linking a label to a control.",
    },
    {
      label: "HTML Standard: The input element",
      url: "https://html.spec.whatwg.org/multipage/input.html",
      kind: "spec",
      backs:
        "Input types, the on default value of checkboxes and radios, radio button groups by name, the date value format, readonly, required, minlength, maxlength, pattern and the placeholder advice.",
    },
    {
      label: "HTML Standard: Form control infrastructure and submission",
      url: "https://html.spec.whatwg.org/multipage/form-control-infrastructure.html",
      kind: "spec",
      backs:
        "Constructing the entry list, implicit submission, the GET and POST submission steps, enctype, the disabled attribute and the autocomplete tokens.",
    },
    {
      label: "URL Standard: application/x-www-form-urlencoded",
      url: "https://url.spec.whatwg.org/#application/x-www-form-urlencoded",
      kind: "spec",
      backs:
        "The urlencoded serializer and parser: UTF-8 bytes, the unescaped set of letters, digits and *-._, a space written as +, and the URLSearchParams interface.",
    },
    {
      label: "W3C WAI Forms Tutorial: Labeling Controls",
      url: "https://www.w3.org/WAI/tutorials/forms/labels/",
      kind: "docs",
      backs:
        "Labelling form controls explicitly with the for and id attributes or implicitly by wrapping the control inside the label element.",
    },
  ],
  "html-tables": [
    {
      label: "HTML Standard: Tabular data",
      url: "https://html.spec.whatwg.org/multipage/tables.html",
      kind: "spec",
      backs:
        "The table, caption, colgroup, col, tbody, thead, tfoot, tr, td and th elements, their content order, tables not used as layout aids, colspan and rowspan limits, scope, headers, and the table model's slot grid.",
    },
    {
      label: "HTML Standard: the in table insertion mode",
      url: "https://html.spec.whatwg.org/multipage/parsing.html#parsing-main-intable",
      kind: "spec",
      backs:
        "A tr start tag directly in a table makes the parser insert a tbody first, and content outside cells is foster parented before the table.",
    },
    {
      label: "W3C WAI tutorials: Tables",
      url: "https://www.w3.org/WAI/tutorials/tables/",
      kind: "docs",
      backs:
        "Data tables with one or two header directions use th and scope, irregular and multi-level tables use scope groups or headers and id, captions identify tables, and splitting complex tables is advised.",
    },
    {
      label: "WAI-ARIA 1.2: aria-sort",
      url: "https://www.w3.org/TR/wai-aria-1.2/#aria-sort",
      kind: "spec",
      backs:
        "aria-sort takes ascending, descending, none or other, applies to column and row headers, and should be set on only one header at a time.",
    },
    {
      label: "ARIA Authoring Practices: Sortable table example",
      url: "https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/",
      kind: "docs",
      backs:
        "A sortable data table puts a button in each sortable column header and sets aria-sort on the header of the column that is sorted.",
    },
  ],
  "html-attributes": [
    {
      label: "HTML Standard: Global attributes",
      url: "https://html.spec.whatwg.org/multipage/dom.html#global-attributes",
      kind: "spec",
      backs:
        "The attributes allowed on every HTML element, and the definitions of id, title, lang, translate, dir, class and custom data attributes with the dataset name conversion.",
    },
    {
      label: "HTML Standard: Common microsyntaxes",
      url: "https://html.spec.whatwg.org/multipage/common-microsyntaxes.html",
      kind: "spec",
      backs:
        "Boolean attributes (presence means true; the value is empty or the attribute's name), keywords and enumerated attributes with missing and invalid value defaults, and integer parsing.",
    },
    {
      label: "HTML Standard: Syntax, attributes",
      url: "https://html.spec.whatwg.org/multipage/syntax.html#attributes-2",
      kind: "spec",
      backs:
        "The empty, unquoted, single-quoted and double-quoted attribute syntaxes, the characters an unquoted value may not contain, and that duplicate attribute names are not allowed.",
    },
    {
      label: "HTML Standard: Reflecting content attributes in IDL attributes",
      url: "https://html.spec.whatwg.org/multipage/common-dom-interfaces.html#reflecting-content-attributes-in-idl-attributes",
      kind: "spec",
      backs:
        "How properties reflect attributes: plain strings, booleans, integers, enumerated values limited to known values, and URLs parsed against the document's base URL.",
    },
    {
      label: "HTML Standard: The input element",
      url: "https://html.spec.whatwg.org/multipage/input.html",
      kind: "spec",
      backs:
        "The value attribute gives the default value and checked the default checkedness; once the dirty value or dirty checkedness flag is set, attribute changes no longer update the field.",
    },
    {
      label: "HTML Standard: User interaction",
      url: "https://html.spec.whatwg.org/multipage/interaction.html",
      kind: "spec",
      backs:
        "The hidden attribute and its until-found state with the beforematch event, inert subtrees, tabindex values, the autofocus attribute, and contenteditable with its inherit default.",
    },
  ],
  "html-meta-head": [
    {
      label: "HTML Standard: Document metadata",
      url: "https://html.spec.whatwg.org/multipage/semantics.html",
      kind: "spec",
      backs:
        "The head, title, base, link, meta and style elements; document.title; standard metadata names including description, referrer, theme-color and color-scheme; http-equiv values.",
    },
    {
      label: "HTML Standard: The script element",
      url: "https://html.spec.whatwg.org/multipage/scripting.html",
      kind: "spec",
      backs:
        "Classic and module scripts, the async and defer attributes and their effect only on external classic scripts, nomodule, and module scripts being deferred by default.",
    },
    {
      label: "MDN: The viewport meta tag",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag",
      kind: "docs",
      backs:
        "The layout viewport mobile browsers use by default, width=device-width and initial-scale, and the accessibility problems of user-scalable=no and maximum-scale.",
    },
    {
      label: "Google Search Central: Robots meta tag specifications",
      url: "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag",
      kind: "docs",
      backs:
        "noindex, nofollow, none, nosnippet, max-image-preview, crawler-specific names, the X-Robots-Tag header, and that a page blocked by robots.txt cannot have its noindex seen.",
    },
    {
      label: "Google Search Central: Localized versions of your pages",
      url: "https://developers.google.com/search/docs/specialty/international/localized-versions",
      kind: "docs",
      backs:
        "rel=alternate hreflang links, language and region codes, x-default, and that each version must list itself and every other version, with links in both directions.",
    },
    {
      label: "The Open Graph protocol",
      url: "https://ogp.me/",
      kind: "docs",
      backs:
        "The og: properties written with the property attribute, the four basic properties og:title, og:type, og:image and og:url, and optional ones such as og:description and og:site_name.",
    },
  ],
  "html-landmarks": [
    {
      label: "HTML Accessibility API Mappings (HTML-AAM)",
      url: "https://www.w3.org/TR/html-aam-1.0/",
      kind: "spec",
      backs:
        "How header, footer, main, nav, aside, section, form and search map to landmark roles, including the scoping of header and footer and the accessible-name conditions for section and form.",
    },
    {
      label: "WAI-ARIA 1.2: Landmark roles",
      url: "https://www.w3.org/TR/wai-aria-1.2/#landmark_roles",
      kind: "spec",
      backs:
        "The landmark roles banner, complementary, contentinfo, form, main, navigation, region and search, and the guidance of at most one banner, contentinfo and main per document.",
    },
    {
      label: "HTML Standard: the main element",
      url: "https://html.spec.whatwg.org/multipage/grouping-content.html#the-main-element",
      kind: "spec",
      backs:
        "A document must not have more than one main element without the hidden attribute, and a main element's ancestors are limited to html, body, div, an unnamed form and custom elements.",
    },
    {
      label: "HTML Standard: the search element",
      url: "https://html.spec.whatwg.org/multipage/grouping-content.html#the-search-element",
      kind: "spec",
      backs:
        "The search element represents a part of a document containing form controls or other content for performing a search or filtering operation.",
    },
    {
      label: "ARIA Authoring Practices: Landmark Regions",
      url: "https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/",
      kind: "docs",
      backs:
        "Landmarks identify the regions of a page; repeated landmarks of one role need unique labels; labels should not repeat the role name; all perceivable content should sit inside a landmark.",
    },
    {
      label: "Understanding WCAG 2.2: Bypass Blocks",
      url: "https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html",
      kind: "docs",
      backs:
        "Success criterion 2.4.1 (Level A) requires a way to bypass blocks repeated on multiple pages; skip links, landmarks and headings are among the ways to meet it.",
    },
  ],
  "html-forms-depth": [
    {
      label: "HTML Standard: Form control infrastructure",
      url: "https://html.spec.whatwg.org/multipage/form-control-infrastructure.html",
      kind: "spec",
      backs:
        "Form owners and the form attribute, formaction, formmethod, formenctype and formnovalidate, the formdata event, the three encodings, dirname and the autofill token grammar.",
    },
    {
      label: "HTML Standard: The form element and forms",
      url: "https://html.spec.whatwg.org/multipage/forms.html",
      kind: "spec",
      backs:
        "The form element's requestSubmit() and submit() methods, form.elements, and the datalist and output elements.",
    },
    {
      label: "HTML Standard: The input element",
      url: "https://html.spec.whatwg.org/multipage/input.html",
      kind: "spec",
      backs:
        "Value formats and sanitisation for range, color, date, time, datetime-local, month, week, search, tel and url, the range default value and step rounding, file accept and multiple, image buttons.",
    },
    {
      label: "XMLHttpRequest Standard: the FormData interface",
      url: "https://xhr.spec.whatwg.org/#interface-formdata",
      kind: "spec",
      backs:
        "The FormData constructor with its optional submitter, its TypeError and NotFoundError cases, and append, set, get, getAll, has and delete.",
    },
    {
      label: "HTML Standard: inputmode and enterkeyhint",
      url: "https://html.spec.whatwg.org/multipage/interaction.html#input-modalities:-the-inputmode-attribute",
      kind: "spec",
      backs:
        "The inputmode values (none, text, tel, url, email, numeric, decimal, search) and the enterkeyhint values (enter, done, go, next, previous, search, send).",
    },
    {
      label: "W3C HTML Media Capture",
      url: "https://www.w3.org/TR/html-media-capture/",
      kind: "spec",
      backs:
        "The capture attribute on file inputs and its user and environment values for choosing the front or back camera.",
    },
  ],
  "html-accessibility-fundamentals": [
    {
      label: "W3C: Web Content Accessibility Guidelines (WCAG) 2.2",
      url: "https://www.w3.org/TR/WCAG22/",
      kind: "spec",
      backs:
        "The POUR principles, levels A, AA and AAA, conformance, and the criteria cited: contrast 4.5:1 and 3:1, focus visible and not obscured, target size, label in name, and the relative luminance formula.",
    },
    {
      label: "W3C: Accessible Name and Description Computation 1.2",
      url: "https://www.w3.org/TR/accname-1.2/",
      kind: "spec",
      backs:
        "The order of name sources (hidden, aria-labelledby without chaining, aria-label, native label, content for name-from-content roles, tooltip), and how descriptions are computed.",
    },
    {
      label: "W3C: HTML Accessibility API Mappings",
      url: "https://www.w3.org/TR/html-aam-1.0/",
      kind: "spec",
      backs:
        "The implicit role of each HTML element, such as link only for a with href and generic for div and span, and the per-element name sources such as label, alt, caption, title and placeholder.",
    },
    {
      label: "W3C: Using ARIA",
      url: "https://www.w3.org/TR/using-aria/",
      kind: "docs",
      backs:
        "The five rules of ARIA use: prefer native elements, do not change native semantics, keyboard-operable controls, no presentation or aria-hidden on focusable elements, and names on interactive elements.",
    },
    {
      label: "HTML Standard: the tabindex attribute",
      url: "https://html.spec.whatwg.org/multipage/interaction.html#attr-tabindex",
      kind: "spec",
      backs:
        "tabindex values: negative means focusable but not sequentially, zero follows source order, positive values come first in ascending order, and the integer parsing of the value.",
    },
  ],
  "html-embedded-content": [
    {
      label: "HTML Standard: The iframe, embed and object elements",
      url: "https://html.spec.whatwg.org/multipage/iframe-embed-object.html",
      kind: "spec",
      backs:
        "iframe src, srcdoc (and srcdoc winning over src), name, sandbox tokens, allow, allowfullscreen, width, height, referrerpolicy and loading; embed as a void element; object with fallback content.",
    },
    {
      label: "HTML Standard: Sandboxing",
      url: "https://html.spec.whatwg.org/multipage/browsers.html#sandboxing",
      kind: "spec",
      backs:
        "The sandboxing flags an empty sandbox sets, the sandboxed origin flag that gives a document an opaque origin, and flags inherited by nested frames.",
    },
    {
      label: "HTML Standard: Cross-document messaging",
      url: "https://html.spec.whatwg.org/multipage/web-messaging.html",
      kind: "spec",
      backs:
        'postMessage with a target origin, "*" and "/", structured cloning of the message, and MessageEvent origin, source and data, with the advice to check the origin.',
    },
    {
      label: "W3C Permissions Policy",
      url: "https://www.w3.org/TR/permissions-policy/",
      kind: "spec",
      backs:
        "The allow attribute's syntax, allowlists with *, 'self', 'src' and 'none', 'src' as the default, default allowlists, and frames limited by their parent's policy.",
    },
    {
      label: "HTML Standard: The canvas element",
      url: "https://html.spec.whatwg.org/multipage/canvas.html",
      kind: "spec",
      backs:
        "canvas width and height defaulting to 300 by 150, fallback content, and the origin-clean flag that makes getImageData, toDataURL and toBlob throw after a cross-origin draw.",
    },
    {
      label: "Chrome for Developers: Lazy load third-party resources with facades",
      url: "https://developer.chrome.com/docs/lighthouse/performance/third-party-facades",
      kind: "docs",
      backs:
        "Lighthouse's facade audit: a static stand-in for a third-party embed that loads the real embed on interaction, with lite-youtube-embed as an example.",
    },
  ],
  "html-structured-data": [
    {
      label: "Google Search Central: Introduction to structured data markup",
      url: "https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data",
      kind: "docs",
      backs:
        "Google supports JSON-LD, microdata and RDFa and recommends JSON-LD; structured data helps Google understand a page; testing with the Rich Results Test.",
    },
    {
      label: "Google Search Central: General structured data guidelines",
      url: "https://developers.google.com/search/docs/appearance/structured-data/sd-policies",
      kind: "docs",
      backs:
        "Mark up visible, main, up-to-date content; use the most specific type; no guarantee of rich results; manual actions for spammy markup.",
    },
    {
      label: "schema.org: Data model",
      url: "https://schema.org/docs/datamodel.html",
      kind: "docs",
      backs:
        "Types arranged in a hierarchy from Thing with multiple parents allowed, properties with expected types, and text accepted where a node is expected.",
    },
    {
      label: "W3C: JSON-LD 1.1",
      url: "https://www.w3.org/TR/json-ld11/",
      kind: "spec",
      backs:
        "The @context, @type, @id and @graph keywords, node references, and embedding JSON-LD in HTML in a script element of type application/ld+json.",
    },
    {
      label: "HTML Standard: Microdata",
      url: "https://html.spec.whatwg.org/multipage/microdata.html",
      kind: "spec",
      backs:
        "itemscope, itemtype, itemprop, itemid and itemref, nested items, and how a property's value comes from meta content, URLs, data value, time datetime or text.",
    },
    {
      label: "HTML Standard: The script element",
      url: "https://html.spec.whatwg.org/multipage/scripting.html",
      kind: "spec",
      backs:
        "A script whose type is not a JavaScript MIME type or module is a data block that is not run, and restrictions on script content such as the text </script.",
    },
  ],
  "html-web-components-intro": [
    {
      label: "HTML Standard: Custom elements",
      url: "https://html.spec.whatwg.org/multipage/custom-elements.html",
      kind: "spec",
      backs:
        "Valid custom element names and the reserved names, constructor requirements, lifecycle callbacks and observedAttributes, upgrades, whenDefined and customized built-ins.",
    },
    {
      label: "HTML Standard: The template element",
      url: "https://html.spec.whatwg.org/multipage/scripting.html#the-template-element",
      kind: "spec",
      backs: "Template contents held in a DocumentFragment owned by an inert document, and cloning them for use.",
    },
    {
      label: "DOM Standard: Shadow trees and slots",
      url: "https://dom.spec.whatwg.org/#shadow-trees",
      kind: "spec",
      backs:
        "Shadow roots, open and closed modes, the elements attachShadow accepts, slottables, finding a slot by name, and slotchange.",
    },
    {
      label: "DOM Standard: Dispatching events",
      url: "https://dom.spec.whatwg.org/#concept-event-dispatch",
      kind: "spec",
      backs:
        "The composed flag, retargeting of event.target across shadow boundaries, and composedPath hiding closed shadow trees.",
    },
    {
      label: "CSS Scoping Module Level 1",
      url: "https://www.w3.org/TR/css-scoping-1/",
      kind: "spec",
      backs:
        "Selectors scoped to shadow trees, the :host pseudo-class, and outer-context rules winning over :host rules in the cascade.",
    },
    {
      label: "MDN: Using custom elements",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements",
      kind: "docs",
      backs:
        "A guide to autonomous and customized built-in elements, the four lifecycle callbacks, and observedAttributes with examples.",
    },
  ],
  "html-progressive-enhancement": [
    {
      label: "MDN: Progressive enhancement (glossary)",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement",
      kind: "docs",
      backs:
        "The definition of progressive enhancement as a baseline of essential content and function for every user, with richer layers added for browsers that support them, and its contrast with graceful degradation.",
    },
    {
      label: "HTML Standard: the dialog element",
      url: "https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element",
      kind: "spec",
      backs:
        "show(), showModal(), requestClose(), returnValue, the closedby attribute with any, closerequest and none, and the defaults for modal and non-modal dialogs.",
    },
    {
      label: "HTML Standard: the popover attribute",
      url: "https://html.spec.whatwg.org/multipage/popover.html",
      kind: "spec",
      backs:
        "The popover states auto and manual, light dismiss, the top layer, and buttons that show, hide or toggle a popover through popovertarget and popovertargetaction.",
    },
    {
      label: "HTML Standard: the noscript element",
      url: "https://html.spec.whatwg.org/multipage/scripting.html#the-noscript-element",
      kind: "spec",
      backs:
        "noscript represents nothing when scripting is enabled and its content otherwise, and in the head may contain only link, style and meta elements.",
    },
    {
      label: "MDN: Invoker Commands API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API",
      kind: "docs",
      backs:
        "The command and commandfor attributes, the built-in commands for dialogs and popovers, custom commands starting with two hyphens, and the CommandEvent with its command and source.",
    },
    {
      label: "MDN: CSS.supports()",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/CSS/supports_static",
      kind: "docs",
      backs:
        "CSS.supports() taking a property and value or one condition string, including the selector() function, and returning whether the browser supports it.",
    },
  ],
  "html-constraint-validation": [
    {
      label: "HTML Standard: Constraints (form control infrastructure)",
      url: "https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constraints",
      kind: "spec",
      backs:
        "Candidates and barred controls, the ValidityState flags, setCustomValidity, checkValidity, reportValidity, the invalid event, interactive validation on submit, and novalidate.",
    },
    {
      label: "HTML Standard: The input element",
      url: "https://html.spec.whatwg.org/multipage/input.html",
      kind: "spec",
      backs:
        "The valid email address rule, url, the pattern attribute compiled with the v flag, min, max, step and the step base, minlength and maxlength, readonly, and value sanitisation.",
    },
    {
      label: "MDN: ValidityState",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/ValidityState",
      kind: "docs",
      backs:
        "The eleven ValidityState properties (valueMissing through customError and valid), what sets each one, and that the object is live on every form control.",
    },
    {
      label: "Selectors Level 4: the user-interaction pseudo-classes",
      url: "https://drafts.csswg.org/selectors-4/#user-pseudos",
      kind: "spec",
      backs:
        "The :user-valid and :user-invalid pseudo-classes, which match only after the user has significantly interacted with a field, unlike :valid and :invalid.",
    },
    {
      label: "W3C WAI: Understanding WCAG 2.2, Error Identification",
      url: "https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html",
      kind: "spec",
      backs:
        "Success criterion 3.3.1: when an input error is detected, the item in error is identified and the error is described to the user in text.",
    },
    {
      label: "OWASP Input Validation Cheat Sheet",
      url: "https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html",
      kind: "docs",
      backs:
        "Client-side validation can be bypassed by an attacker, so every input must also be validated on the server, with allow-list rules where possible.",
    },
  ],
  "html-accessibility-depth": [
    {
      label: "W3C: Accessible Rich Internet Applications (WAI-ARIA) 1.2",
      url: "https://www.w3.org/TR/wai-aria-1.2/",
      kind: "spec",
      backs:
        "Role families and abstract roles, states versus properties and their value types, required context and owned roles, children presentational, and the live region attributes and implicit values of status and alert.",
    },
    {
      label: "W3C: ARIA Authoring Practices Guide, patterns",
      url: "https://www.w3.org/WAI/ARIA/apg/patterns/",
      kind: "docs",
      backs:
        "The keyboard models used here: disclosure, tabs with automatic or manual activation, menu button and menu, combobox, and modal dialog, plus roving tabindex and aria-activedescendant.",
    },
    {
      label: "HTML Standard: the dialog element",
      url: "https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element",
      kind: "spec",
      backs:
        "showModal and show, the top layer, blocking the rest of the document, the dialog focusing steps, cancel on Escape, returnValue, and focus returning to the previously focused element on close.",
    },
    {
      label: "W3C: Web Content Accessibility Guidelines (WCAG) 2.2",
      url: "https://www.w3.org/TR/WCAG22/",
      kind: "spec",
      backs:
        "The criteria cited: 2.1.2 No Keyboard Trap, 4.1.3 Status Messages, 3.3.1 Error Identification, 2.2.2 Pause, Stop, Hide, 2.3.1 Three Flashes and 2.3.3 Animation from Interactions.",
    },
    {
      label: "W3C: Media Queries Level 5, user preference media features",
      url: "https://www.w3.org/TR/mediaqueries-5/#mf-user-preferences",
      kind: "spec",
      backs:
        "The prefers-reduced-motion, prefers-contrast, prefers-color-scheme and forced-colors media features that pages and matchMedia can query.",
    },
    {
      label: "EUR-Lex: Directive (EU) 2019/882, the European Accessibility Act",
      url: "https://eur-lex.europa.eu/eli/dir/2019/882/oj",
      kind: "spec",
      backs:
        "The products and services in scope, application from 28 June 2025, and the exemption of microenterprises that provide services.",
    },
  ],
  "html-performance": [
    {
      label: "HTML Standard: link types",
      url: "https://html.spec.whatwg.org/multipage/links.html#linkTypes",
      kind: "spec",
      backs:
        "The preconnect, dns-prefetch, preload, modulepreload and prefetch link types, and the as and crossorigin attributes that preload matching depends on.",
    },
    {
      label: "HTML Standard: lazy loading and fetch priority attributes",
      url: "https://html.spec.whatwg.org/multipage/urls-and-fetching.html#lazy-loading-attributes",
      kind: "spec",
      backs:
        "The loading attribute's lazy and eager states, lazy loading being skipped when scripting is disabled, and the fetchpriority attribute's high, low and auto states.",
    },
    {
      label: "web.dev: Web Vitals",
      url: "https://web.dev/articles/vitals",
      kind: "docs",
      backs:
        "LCP, INP and CLS as the Core Web Vitals, their good and poor thresholds, and assessment at the 75th percentile of page loads split by mobile and desktop.",
    },
    {
      label: "web.dev: Interaction to Next Paint (INP)",
      url: "https://web.dev/articles/inp",
      kind: "docs",
      backs:
        "How INP is measured across clicks, taps and key presses until the next paint, its 200 ms and 500 ms thresholds, and that it replaced FID as a Core Web Vital.",
    },
    {
      label: "MDN: Speculation Rules API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API",
      kind: "docs",
      backs:
        "The speculationrules script type with prefetch and prerender rules, list and document sources, eagerness values, document.prerendering and the prerenderingchange event.",
    },
    {
      label: "GoogleChrome/web-vitals library",
      url: "https://github.com/GoogleChrome/web-vitals",
      kind: "code",
      backs:
        "The onLCP, onINP and onCLS functions, the metric object's name, value, rating and id, and the attribution build that explains each value.",
    },
  ],
  "html-web-components-depth": [
    {
      label: "HTML Standard: Custom elements",
      url: "https://html.spec.whatwg.org/multipage/custom-elements.html",
      kind: "spec",
      backs:
        "Form-associated custom elements, attachInternals and ElementInternals (setFormValue, setValidity, states), the form callbacks, and when an element is barred from validation.",
    },
    {
      label: "HTML Standard: The template element and declarative shadow roots",
      url: "https://html.spec.whatwg.org/multipage/scripting.html#the-template-element",
      kind: "spec",
      backs:
        "The shadowrootmode, shadowrootdelegatesfocus, shadowrootclonable and shadowrootserializable attributes, and the parser attaching a shadow root from the template.",
    },
    {
      label: "HTML Standard: Dynamic markup insertion",
      url: "https://html.spec.whatwg.org/multipage/dynamic-markup-insertion.html",
      kind: "spec",
      backs:
        "setHTMLUnsafe, Document.parseHTMLUnsafe and getHTML with serializableShadowRoots, and innerHTML not creating declarative shadow roots.",
    },
    {
      label: "CSS Shadow Parts",
      url: "https://www.w3.org/TR/css-shadow-parts-1/",
      kind: "spec",
      backs:
        "The part attribute, the ::part() pseudo-element and what may follow it, and the exportparts mapping list with renames.",
    },
    {
      label: "CSS Scoping Module Level 1",
      url: "https://www.w3.org/TR/css-scoping-1/",
      kind: "spec",
      backs:
        ":host, :host() and :host-context(), ::slotted() matching one compound selector, and the cascade comparing outer and inner contexts, reversed for !important.",
    },
    {
      label: "MDN: ElementInternals",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals",
      kind: "docs",
      backs:
        "Reference for every ElementInternals member: form, labels, setFormValue, setValidity, validity, states, shadowRoot and the reflected ARIA properties.",
    },
  ],
  "html-responsive-images": [
    {
      label: "HTML Standard: images (srcset, sizes and selecting an image source)",
      url: "https://html.spec.whatwg.org/multipage/images.html",
      kind: "spec",
      backs:
        "How srcset and sizes are parsed, src as the 1x candidate, width descriptors turned into densities, sizes=auto for lazy images, and the density-corrected natural size.",
    },
    {
      label: "HTML Standard: the picture and source elements",
      url: "https://html.spec.whatwg.org/multipage/embedded-content.html#the-picture-element",
      kind: "spec",
      backs:
        "picture as a container for source elements and one img, sources tried in order with media and type, and width and height on source.",
    },
    {
      label: "HTML Standard: the link element, imagesrcset and imagesizes",
      url: "https://html.spec.whatwg.org/multipage/semantics.html#the-link-element",
      kind: "spec",
      backs:
        "The imagesrcset and imagesizes attributes on link, used to preload a responsive image with the same selection as img.",
    },
    {
      label: "MDN: the img element",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img",
      kind: "docs",
      backs:
        "srcset with x and w descriptors, sizes, currentSrc, loading, decoding and fetchpriority on img, with browser support tables.",
    },
    {
      label: "W3C: CSS Images Module Level 4, image-set()",
      url: "https://www.w3.org/TR/css-images-4/#image-set-notation",
      kind: "spec",
      backs:
        "The image-set() function for CSS images: candidates with resolution descriptors such as 1x and 2x and an optional type() for format fallback.",
    },
  ],
  "html-security": [
    {
      label: "HTML Standard: Parsing HTML documents",
      url: "https://html.spec.whatwg.org/multipage/parsing.html",
      kind: "spec",
      backs:
        "Tokenizer states: data, quoted and unquoted attribute values, raw text for script and style ending at the end tag, and character references decoded in text and attributes.",
    },
    {
      label: "W3C Content Security Policy Level 3",
      url: "https://www.w3.org/TR/CSP3/",
      kind: "spec",
      backs:
        "Nonce and hash sources, 'strict-dynamic', 'unsafe-inline' ignored beside a nonce or hash, 'unsafe-hashes', and the directives a meta element cannot deliver.",
    },
    {
      label: "W3C Subresource Integrity",
      url: "https://www.w3.org/TR/SRI/",
      kind: "spec",
      backs:
        "The integrity attribute, sha256/384/512 metadata, choosing the strongest algorithm, ignoring unknown ones, and the CORS requirement for cross-origin resources.",
    },
    {
      label: "W3C Trusted Types",
      url: "https://w3c.github.io/trusted-types/dist/spec/",
      kind: "spec",
      backs:
        "TrustedHTML, TrustedScript and TrustedScriptURL, policies, the default policy, and the require-trusted-types-for and trusted-types directives.",
    },
    {
      label: "OWASP Cross Site Scripting Prevention Cheat Sheet",
      url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html",
      kind: "docs",
      backs:
        "Output encoding per context (HTML, attribute, JavaScript, CSS, URL), safe sinks such as textContent, and HTML sanitisation with a library such as DOMPurify.",
    },
    {
      label: "web.dev: Mitigate XSS with a strict Content Security Policy",
      url: "https://web.dev/articles/strict-csp",
      kind: "article",
      backs:
        "Nonce- and hash-based strict policies with 'strict-dynamic', object-src 'none', base-uri 'none', and the 'unsafe-inline' https: fallback for old browsers.",
    },
  ],
  "html-seo-sharing-scale": [
    {
      label: "Google Search Central: Understand JavaScript SEO basics",
      url: "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics",
      kind: "docs",
      backs:
        "Crawling, rendering and indexing as separate phases, the render queue for 200 pages, noindex skipping rendering, crawlable a href links, and soft 404 fixes for single-page apps.",
    },
    {
      label: "Google Search Central: Consolidate duplicate URLs",
      url: "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls",
      kind: "docs",
      backs:
        "Redirects, rel=canonical and sitemap inclusion as canonicalization signals of differing strength, absolute canonical URLs, and not using robots.txt or noindex to choose a canonical.",
    },
    {
      label: "RFC 9309: Robots Exclusion Protocol",
      url: "https://www.rfc-editor.org/rfc/rfc9309",
      kind: "spec",
      backs:
        "Groups of user-agent lines, allow and disallow rules, the * and $ special characters, the longest match winning with allow on ties, and caching and error handling of robots.txt.",
    },
    {
      label: "sitemaps.org: Sitemaps XML format",
      url: "https://www.sitemaps.org/protocol.html",
      kind: "spec",
      backs:
        "The urlset and sitemapindex formats, the 50,000 URL and 50 MB uncompressed limits, entity escaping of loc values, the W3C datetime lastmod, and which URLs a sitemap may list.",
    },
    {
      label: "Google Search Central: Tell Google about localized versions of your page",
      url: "https://developers.google.com/search/docs/specialty/international/localized-versions",
      kind: "docs",
      backs:
        "hreflang in HTML, HTTP headers or sitemaps, ISO 639-1 language and ISO 3166-1 alpha-2 region codes, x-default, self links and the requirement for return links.",
    },
    {
      label: "Google Search Central: Large site owner's guide to managing your crawl budget",
      url: "https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget",
      kind: "docs",
      backs:
        "Crawl capacity limit and crawl demand, which sites need to think about crawl budget, and the URL patterns, soft errors and duplicates that waste crawling.",
    },
  ],
};
