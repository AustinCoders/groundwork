import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "strnum-family-emoji-counts",
      chapter: "strings-numbers-math",
      level: "beginner",
      skill: "estimate",
      section: "three-ways-to-count-a-string",
      kind: "single",
      prompt:
        '<p>The family emoji <code>"👨‍👩‍👧"</code> is three people (each a code point above <code>U+FFFF</code>) joined by two invisible zero-width-joiner code points (<code>U+200D</code>). A reader sees one character. What do <code>s.length</code>, <code>[...s].length</code> and a grapheme count from <code>Intl.Segmenter</code> give?</p>',
      choices: [
        {
          id: "a",
          text: "1, 1 and 1: the engine knows it is one emoji.",
          why: "Only grapheme segmentation knows the joiners glue the people into one character. length and spreading work at lower levels and count more.",
        },
        {
          id: "b",
          text: "5, 5 and 1: length counts code points.",
          why: "Spreading counts code points, 5 here, but length counts UTF-16 code units, and each person takes a surrogate pair.",
        },
        {
          id: "c",
          text: "8, 5 and 1: units, code points, graphemes.",
          why: "Three people at 2 units each plus two joiners at 1 unit each is 8 units. That is 5 code points, and segmentation joins them into 1 grapheme.",
        },
        {
          id: "d",
          text: "8, 8 and 3: one count per person and per unit.",
          why: "Spreading iterates by code point and never splits a pair, so it cannot give 8. A grapheme count of 3 would ignore the joiners.",
        },
      ],
      answer: "c",
    },
    {
      id: "strnum-search-misses-cafe",
      chapter: "strings-numbers-math",
      level: "beginner",
      skill: "diagnose",
      section: "normalization-the-same-text-different-code-units",
      kind: "single",
      prompt:
        "<p>A file browser stores names read from a shared drive and lets users search them. Searching for <code>café</code> typed on a phone finds nothing, although a file named <code>café.txt</code> is clearly listed. <code>name.includes(query)</code> is false, and <code>query.length</code> is 4 while the matching part of the name is 5 units long. What is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "Normalize names and queries with normalize() as they enter the system.",
          why: "The name holds e plus a combining accent, the query holds the single precomposed é. Normalizing both to NFC makes the same text the same code units.",
        },
        {
          id: "b",
          text: "Lowercase both sides with toLowerCase() before calling includes on them.",
          why: "Case is not the difference here. Lowercasing leaves the combining accent as a separate code point, so the strings still differ.",
        },
        {
          id: "c",
          text: "Use localeCompare, which treats both spellings of é as the same text.",
          why: "localeCompare answers which of two whole strings sorts first. It does not search inside a longer name, and the cleaner fix is to store one form.",
        },
        {
          id: "d",
          text: 'Split both strings with split("") and compare the arrays.',
          why: "Splitting by code unit keeps the extra accent unit in one array and not the other, so the arrays differ in length just as the strings did.",
        },
      ],
      answer: "a",
    },
    {
      id: "strnum-sum-above-point-three",
      chapter: "strings-numbers-math",
      level: "beginner",
      skill: "concept",
      section: "why-0-1-0-2-is-not-0-3",
      kind: "single",
      prompt:
        "<p><code>0.1 + 0.2</code> gives <code>0.30000000000000004</code>, while typing <code>0.3</code> gives a double that prints as <code>0.3</code>. Which explanation is correct?</p>",
      choices: [
        {
          id: "a",
          text: "Addition in JavaScript is inexact; Python and Java would print 0.3 for the same sum.",
          why: "The addition is correctly rounded, and Python and Java print the same 0.30000000000000004 because they use the same doubles.",
        },
        {
          id: "b",
          text: "Both inputs are stored a bit high, and their exact sum is a tie that rounds upward.",
          why: "Both inputs round up when stored. Their exact sum sits exactly between the double for 0.3 and the next one, and round-half-to-even picks the upper double.",
        },
        {
          id: "c",
          text: "The engine keeps 17 decimal digits, and the 17th digit of 0.1 + 0.2 happens to be a 4.",
          why: "Doubles store binary digits, not decimal ones. The 17 digits are only what printing needs to identify the double uniquely.",
        },
        {
          id: "d",
          text: "0.3 is stored exactly, so any rounding error in the sum, however small, makes them differ.",
          why: "0.3 is not exact either: it is stored slightly below 0.3. Printing shows 0.3 only because that is the shortest string that reads back as that double.",
        },
      ],
      answer: "b",
    },
    {
      id: "strnum-epsilon-too-small",
      chapter: "strings-numbers-math",
      level: "beginner",
      skill: "diagnose",
      section: "comparing-doubles-number-epsilon-and-tolerances",
      kind: "single",
      prompt:
        "<p>A test checks computed prices with <code>Math.abs(a - b) &lt; Number.EPSILON</code>. It passes for values near 1 but fails for two totals near 1500 that differ only by one rounding step. Why?</p>",
      choices: [
        {
          id: "a",
          text: "Number.EPSILON changes with the size of the numbers being compared.",
          why: "It is a fixed constant, 2 to the -52. The problem is that the real gap between doubles does change with size, and the constant does not follow it.",
        },
        {
          id: "b",
          text: "Values near 1500 are already past MAX_SAFE_INTEGER, so they lose precision.",
          why: "1500 is far below 2 to the 53. Precision is fine; the tolerance is simply too small for numbers of that size.",
        },
        {
          id: "c",
          text: "Math.abs rounds its result, which hides small differences near 1500.",
          why: "Math.abs only removes the sign. The difference it returns is exact; it is just larger than Number.EPSILON.",
        },
        {
          id: "d",
          text: "EPSILON is the gap near 1; near 1500 a rounding step is 1024 times larger.",
          why: "Between 1024 and 2048 the gap is 2 to the -42. A tolerance must scale with the values, which is what a relative tolerance does.",
        },
      ],
      answer: "d",
    },
    {
      id: "strnum-cart-representation",
      chapter: "strings-numbers-math",
      level: "beginner",
      skill: "tradeoff",
      section: "rounding-four-directions-and-the-tofixed-traps",
      kind: "single",
      prompt:
        "<p>A shopping cart adds item prices, applies a 7.5% discount, and shows a total. Which design keeps the stored amounts exact and the rounding under your control?</p>",
      choices: [
        {
          id: "a",
          text: "Store prices in dollars, and call toFixed(2) on every intermediate result to keep two decimals.",
          why: "toFixed returns a string, so the next + concatenates, and it rounds the stored double, so values like 1.005 round the wrong way.",
        },
        {
          id: "b",
          text: "Store integer cents, round the discount once by a stated rule, and format last.",
          why: "Integer cents add exactly. The one division that makes fractions is rounded once on purpose, and formatting happens last.",
        },
        {
          id: "c",
          text: "Store prices as bigint dollars, so nothing can lose precision.",
          why: "bigint has no fractions, so whole dollars lose the cents entirely, and the 7.5% discount cannot be applied without converting.",
        },
        {
          id: "d",
          text: "Store dollars as doubles and compare totals with a Number.EPSILON tolerance.",
          why: "A tolerance helps compare results; it does not make them exact, and EPSILON is the wrong size for amounts far from 1.",
        },
      ],
      answer: "b",
    },
    {
      id: "strnum-json-id-changes",
      chapter: "strings-numbers-math",
      level: "beginner",
      skill: "diagnose",
      section: "safe-integers-and-bigint-as-the-escape-hatch",
      kind: "single",
      prompt:
        '<p>An API returns <code>{"id": 1234567890123456789}</code>. After <code>JSON.parse</code>, the app requests <code>/items/1234567890123456800</code> and gets a 404. No error was thrown anywhere. What happened, and what is the fix?</p>',
      choices: [
        {
          id: "a",
          text: "Past 2 to the 53, JSON.parse rounded it to a double; have the API send it as a string.",
          why: "JSON.parse makes every number a double, and past 2 to the 53 neighbouring integers share a double. A string carries the digits unchanged.",
        },
        {
          id: "b",
          text: "JSON.parse truncated the id to 32 bits; wrap it in BigInt(data.id) right after parsing.",
          why: "Nothing is cut to 32 bits; it was rounded to a double. Wrapping after parsing is too late, because the digits were already lost.",
        },
        {
          id: "c",
          text: "The server sent a wrong id; nothing on the client can change a number.",
          why: "The digits changed during parsing on the client. The server's id was fine.",
        },
        {
          id: "d",
          text: "The URL builder used toFixed, which rounded the last digits.",
          why: "No rounding function was called. The value was already wrong the moment JSON.parse produced it.",
        },
      ],
      answer: "a",
    },
    {
      id: "strnum-number-accepts",
      chapter: "strings-numbers-math",
      level: "beginner",
      skill: "concept",
      section: "turning-text-into-numbers",
      kind: "multi",
      prompt:
        "<p>A form reads quantities with <code>Number(field.value)</code> and treats anything that is not <code>NaN</code> as valid. Which of these inputs does that check let through as a number?</p>",
      choices: [
        {
          id: "a",
          text: '"" (the empty string)',
          why: 'Number("") is 0, so an empty field passes as zero. A strict reader must reject the empty string first.',
        },
        {
          id: "b",
          text: '"12px"',
          why: 'Number is strict: the whole trimmed string must be a number, so "12px" gives NaN and is rejected.',
        },
        {
          id: "c",
          text: '" 7 " (with spaces)',
          why: "Number trims whitespace before converting, so this reads as 7.",
        },
        {
          id: "d",
          text: '"1,000"',
          why: "A comma is not part of number syntax, so Number gives NaN. parseInt would quietly return 1 instead.",
        },
        {
          id: "e",
          text: '"0x10"',
          why: "Number understands hex literals, so this reads as 16, which a quantity field probably did not intend.",
        },
      ],
      answers: ["a", "c", "e"],
    },
    {
      id: "strnum-reset-token-source",
      chapter: "strings-numbers-math",
      level: "beginner",
      skill: "tradeoff",
      section: "math-random-is-not-for-secrets",
      kind: "single",
      prompt:
        "<p>You need a password reset token and a dice roll for a board game. Which pairing of random sources fits both jobs?</p>",
      choices: [
        {
          id: "a",
          text: "Math.random for both; with enough digits it is unguessable.",
          why: "More digits do not help: the generator's state can be recovered from earlier outputs, so later values, however long, are predictable.",
        },
        {
          id: "b",
          text: "crypto.getRandomValues for both, since it is always better.",
          why: "It would work for the dice too, but it is slower and needs care to avoid modulo bias. The game gains nothing from unpredictability.",
        },
        {
          id: "c",
          text: "Math.random with Math.round for the dice, and Date.now() for the token string.",
          why: "Math.round makes the two end faces half as likely, and a timestamp is easy to guess, so both choices are wrong.",
        },
        {
          id: "d",
          text: "crypto for the token, and Math.floor(Math.random() * 6) + 1 for the dice.",
          why: "Secrets need a source an attacker cannot predict. A game needs only speed and an even spread, which the floor formula gives.",
        },
      ],
      answer: "d",
    },
  ],
};
