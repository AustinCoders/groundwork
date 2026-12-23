import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlsd-eligible-not-shown",
      chapter: "html-structured-data",
      level: "intermediate",
      skill: "concept",
      section: "what-structured-data-is-for",
      kind: "single",
      prompt:
        '<p>A shop owner asks: "If we add Product markup that passes Google\'s Rich Results Test, will our prices start showing in Google results?" Which answer is accurate?</p>',
      choices: [
        {
          id: "a",
          text: "Yes: valid markup for a supported type obliges Google to show the feature once the page is recrawled.",
          why: "Google states that valid markup does not guarantee a rich result. Nothing obliges it to show a feature for a given page or query.",
        },
        {
          id: "b",
          text: "It makes the page eligible; Google still decides per page and per query whether to show it.",
          why: "Right. A clean Rich Results Test means eligible. Whether the price appears is decided later by the search engine, and it can differ between queries.",
        },
        {
          id: "c",
          text: "Only if the same facts are also written as microdata, because Google displays prices from microdata alone.",
          why: "Google reads JSON-LD, microdata and RDFa, and recommends JSON-LD. Writing one item in two syntaxes risks two contradicting descriptions.",
        },
        {
          id: "d",
          text: "Only after the markup is uploaded through a structured data submission form in Search Console.",
          why: "There is no such upload. Google reads markup from the crawled page; Search Console only reports what it found there.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlsd-microdata-nearest-scope",
      chapter: "html-structured-data",
      level: "intermediate",
      skill: "diagnose",
      section: "three-syntaxes-one-graph",
      kind: "single",
      prompt:
        '<p>An extractor reads this markup as a Product with <b>no name</b> and a Brand with <b>two</b> names. Why?</p><pre><code>&lt;div itemscope itemtype="https://schema.org/Product"&gt;\n  &lt;div itemprop="brand" itemscope itemtype="https://schema.org/Brand"&gt;\n    &lt;h1 itemprop="name"&gt;Steel kettle&lt;/h1&gt;\n    &lt;span itemprop="name"&gt;Chai Co&lt;/span&gt;\n  &lt;/div&gt;\n&lt;/div&gt;</code></pre>',
      choices: [
        {
          id: "a",
          text: "The h1 sits inside the Brand's itemscope, so its itemprop belongs to the Brand, the nearest item.",
          why: "Right. An itemprop belongs to its nearest itemscope ancestor. Move the h1 out of the brand's div, or put the brand's itemscope on a smaller element.",
        },
        {
          id: "b",
          text: "Headings cannot carry itemprop, so the extractor moves the h1's text to the next item it finds.",
          why: "Any element can carry itemprop; a heading's value is simply its text. Extractors do not move values between items.",
        },
        {
          id: "c",
          text: "Two properties called name in one block conflict, and extractors give every name to the last item.",
          why: "Repeated names are allowed and are matched to items by position in the tree, not by order in the file. The h1 is inside the Brand, so it is the Brand's.",
        },
        {
          id: "d",
          text: "The Brand needs an itemid to be told apart from the Product, without which their properties merge.",
          why: "itemid is an optional global identifier. Items are separated by itemscope alone; the problem is where that itemscope sits.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlsd-price-format",
      chapter: "html-structured-data",
      level: "intermediate",
      skill: "concept",
      section: "worked-examples",
      kind: "single",
      prompt:
        "<p>The page shows a kettle at <b>&#8377;2,499</b>. Which Offer properties describe that price correctly for schema.org readers?</p>",
      choices: [
        {
          id: "a",
          text: '"price": "₹2,499", "priceCurrency": "INR", so the marked value matches the shown text exactly',
          why: "Matching the page means the same value, not the same display text. price takes a plain number; the sign and the comma make it unreadable as one.",
        },
        {
          id: "b",
          text: '"price": "2,499", "priceCurrency": "Rupees", with the currency written as a word for clarity',
          why: "Thousands separators are not allowed in price, and priceCurrency takes a three-letter ISO 4217 code such as INR, not a word.",
        },
        {
          id: "c",
          text: '"price": "2499.00", "priceCurrency": "INR"',
          why: "Right. A plain number with a dot for decimals, and the ISO 4217 code. The display form stays on the page for people.",
        },
        {
          id: "d",
          text: '"price": "2.499,00", "priceCurrency": "INR", using a comma for decimals as many locales do',
          why: "Whatever the page's locale, price uses a dot for decimals and no grouping. 2.499,00 would read as a different number or none.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlsd-shared-organization",
      chapter: "html-structured-data",
      level: "intermediate",
      skill: "tradeoff",
      section: "nesting-id-references-and-graph",
      kind: "single",
      prompt:
        "<p>A blog's home page lists 20 posts, and its JSON-LD describes the site and every post. The same organisation publishes all of them, with a name, logo and four profile links. How should the markup express the publisher?</p>",
      choices: [
        {
          id: "a",
          text: "Nest a full Organization node in every post's publisher, so each post stands alone if a reader looks at it in isolation.",
          why: "It works, but repeats the logo and profiles 21 times in one page, and the copies drift apart the first time someone edits one template and not another.",
        },
        {
          id: "b",
          text: 'Write publisher as the plain string "Chai Co" on every post, which schema.org accepts and keeps the block short.',
          why: "schema.org tolerates text where a node is expected, but a string carries no logo, URL or profiles, and the features that read publisher ask for the node.",
        },
        {
          id: "c",
          text: "Define the Organization once with an @id in the page's @graph, and give each post a reference to that @id.",
          why: "Right. One definition, many references, all inside one graph. The facts live in one place and cannot disagree with themselves.",
        },
        {
          id: "d",
          text: "Give every post its own script block, each defining the Organization again with the same @id, so the blocks merge later.",
          why: "Same-@id nodes do describe one thing in JSON-LD's model, but not every reader joins separate blocks, and the repetition is back. One block with one graph is the safe habit.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlsd-script-escape",
      chapter: "html-structured-data",
      level: "intermediate",
      skill: "diagnose",
      section: "serving-it-safely",
      kind: "single",
      prompt:
        "<p>A product page renders its reviews into JSON-LD with <code>JSON.stringify</code>. After a customer posts a review containing <code>&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;</code>, the page shows an alert and the JSON-LD stops parsing. Which fix is right?</p>",
      choices: [
        {
          id: "a",
          text: "HTML-encode the JSON string, turning every &lt; into &amp;lt;, before putting it inside the script element.",
          why: "Script element contents are not entity-decoded, so the JSON would contain the literal text &amp;lt; and every review would be corrupted for readers.",
        },
        {
          id: "b",
          text: "Change the type to application/json, which the HTML parser treats as opaque data it never ends early.",
          why: "Any non-JavaScript type makes a data block, and every data block still ends at the first &lt;/script. The type changes nothing here, and readers expect ld+json.",
        },
        {
          id: "c",
          text: "Move the block into the head, where the parser handles script elements more strictly than in the body.",
          why: "The parser ends a script element at &lt;/script wherever it is. The head gives no protection, and the leaked markup would still run.",
        },
        {
          id: "d",
          text: "After stringifying, replace every &lt; with \\u003c, which JSON.parse reads as &lt; but the HTML parser cannot see.",
          why: "Right. It is a JSON escape, so the data is unchanged for JSON readers, while the HTML parser never meets a &lt;/script in the block.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlsd-sitewide-rating",
      chapter: "html-structured-data",
      level: "intermediate",
      skill: "tradeoff",
      section: "keep-it-true-markup-must-match-the-page",
      kind: "single",
      prompt:
        '<p>Marketing wants the shared footer template to add an <code>Organization</code> with <code>aggregateRating</code> 4.8 (from a review site) to every page, "so we get stars everywhere". What do you advise?</p>',
      choices: [
        {
          id: "a",
          text: "Do it, since a rating that is true somewhere on the web is accurate wherever it is placed.",
          why: "Accuracy is not the only rule. Markup must describe the page's main content with reviews visible on it, and Google does not show stars for a business's reviews of itself.",
        },
        {
          id: "b",
          text: "Do not: markup has to describe each page's own visible content, and self-serving ratings are not shown.",
          why: "Right. Put ratings only on pages that show the reviews behind them, such as product pages with real customer reviews, and leave the footer out of it.",
        },
        {
          id: "c",
          text: "Do it, but only as microdata on the footer text, because microdata is exempt from the visibility rule.",
          why: "No syntax is exempt. The guidelines apply to the facts, however they are written, and a rating in the footer is still not about the page.",
        },
        {
          id: "d",
          text: "Do it, but hide the rating with display: none so visitors are not distracted by it on every page.",
          why: "Marking up content no visitor can reach is exactly what the guidelines forbid, and it is the kind of markup that earns a manual action.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlsd-testing-order",
      chapter: "html-structured-data",
      level: "intermediate",
      skill: "sequence",
      section: "testing-it",
      kind: "order",
      prompt:
        "<p>A team is adding JSON-LD to every product template. Put these checks in the order they should run, from the cheapest and earliest to the last line of defence.</p>",
      items: [
        { id: "unit", text: "A build test parses every ld+json block and checks required properties" },
        { id: "vocab", text: "The Schema Markup Validator checks the vocabulary on a sample page" },
        { id: "rich", text: "Google's Rich Results Test checks eligibility for Google's features" },
        { id: "console", text: "Search Console's rich result reports watch the whole site after deploy" },
      ],
      why: "The build test runs on every change and catches broken JSON before it ships. The vocabulary check comes next because Google-specific eligibility only makes sense once the markup is valid schema.org. The Rich Results Test checks one page against Google's rules, and Search Console catches what only shows up across thousands of crawled pages.",
    },
  ],
};
