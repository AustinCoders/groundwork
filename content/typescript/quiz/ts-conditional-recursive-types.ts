import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsrec-circular-alias",
      chapter: "ts-conditional-recursive-types",
      level: "advanced",
      skill: "concept",
      section: "a-type-that-refers-to-itself",
      kind: "single",
      prompt:
        "<p>In one file, <code>type Json = string | number | boolean | null | Json[] | { [key: string]: Json }</code> compiles, but <code>type Loop = Loop | string</code> fails with TS2456, \"Type alias 'Loop' circularly references itself\". What is the difference?</p>",
      choices: [
        {
          id: "a",
          text: "Json has more than two members, and the compiler only allows self-reference in larger unions.",
          why: "The number of members plays no part. A two-member type such as { next: Node } | null is fine, because the name sits inside an object member.",
        },
        {
          id: "b",
          text: "Json names itself only inside an array element and a property type, which are resolved lazily; Loop names itself as a direct union member.",
          why: "Array elements, object members and generic type arguments are deferred, so the compiler can record them without expanding them. A direct union member must be known before the union exists, so there is no first step.",
        },
        {
          id: "c",
          text: "Recursive type aliases are allowed only when the type also includes null, which acts as the base case.",
          why: "A base case matters for types that compute something, not for describing data. TreeNode with a children array has no null and is fine.",
        },
        {
          id: "d",
          text: "Loop would have to be written as an interface; type aliases can never refer to themselves.",
          why: "Since TypeScript 3.7 type aliases can refer to themselves through deferred positions, which is exactly why Json compiles.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsrec-naive-deep-function",
      chapter: "ts-conditional-recursive-types",
      level: "advanced",
      skill: "diagnose",
      section: "deep-types-over-objects",
      kind: "single",
      prompt:
        '<p>A team adds <code>type DeepReadonly&lt;T&gt; = { readonly [K in keyof T]: DeepReadonly&lt;T[K]&gt; }</code> and wraps their store type with it. Now <code>store.onChange(handler)</code> fails with TS2349, "This expression is not callable", and <code>store.createdAt.getTime()</code> fails the same way. What is the cause?</p>',
      choices: [
        {
          id: "a",
          text: "readonly properties cannot hold functions, so TypeScript forbids calling them.",
          why: "A readonly property can hold a function and be called; readonly only stops reassigning the property. The problem is what the mapping did to the function's type.",
        },
        {
          id: "b",
          text: "The recursion never stops, so the compiler gives the deep properties the type any.",
          why: "The walk does stop, at primitives. If the result were any, every call would be allowed, not refused.",
        },
        {
          id: "c",
          text: "The mapping also walks function types and Date's methods, and a mapped function type keeps no call signature.",
          why: "keyof of a function type sees no properties, so the mapping gives {}, which cannot be called. Date is made of methods, so each method becomes {} too. A leaf check before the mapping returns those types unchanged.",
        },
        {
          id: "d",
          text: "Date and functions are both classes, and mapped types turn every class instance into an interface with no methods.",
          why: "Functions are not class instances, and mapped types do not convert classes to interfaces. The mapping simply replaces each member's type, including methods, with a mapped version.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsrec-reverse-plain-array",
      chapter: "ts-conditional-recursive-types",
      level: "advanced",
      skill: "diagnose",
      section: "recursion-over-tuples",
      kind: "single",
      prompt:
        "<p>With <code>type Reverse&lt;T extends unknown[]&gt; = T extends [infer H, ...infer R] ? [...Reverse&lt;R&gt;, H] : [];</code>, a function typed to return <code>Reverse&lt;typeof items&gt;</code> where <code>items: string[]</code> is said to return <code>[]</code>, and callers get errors reading element 0. Why?</p>",
      choices: [
        {
          id: "a",
          text: "string[] might be empty, so it does not match [infer H, ...infer R], and the false branch says empty tuple.",
          why: 'The pattern needs at least one element, and an array of unknown length does not guarantee one. A guard such as number extends T["length"] ? T : ... handles arrays before the match.',
        },
        {
          id: "b",
          text: "infer cannot be used with spread syntax, so R is always the empty tuple.",
          why: "...infer R is the standard way to capture the rest of a tuple; Reverse&lt;[1, 2, 3]&gt; correctly gives [3, 2, 1].",
        },
        {
          id: "c",
          text: "The recursion is too deep for a string array of unknown length, so the compiler gives up and returns the base case.",
          why: "Hitting the depth limit reports TS2589. Here there is no error at all: the first match already failed.",
        },
        {
          id: "d",
          text: "Conditional types distribute over the array's elements, and string distributes to never.",
          why: "Distribution happens over union members, not array elements, and string[] is not a union.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsrec-infer-leftmost",
      chapter: "ts-conditional-recursive-types",
      level: "advanced",
      skill: "concept",
      section: "recursion-over-strings",
      kind: "single",
      prompt:
        '<p>What is <code>"v1.2.3" extends &#96;&#36;{infer Major}.&#36;{infer Rest}&#96; ? [Major, Rest] : never</code>?</p>',
      choices: [
        {
          id: "a",
          text: '["v1.2", "3"], because infer captures as much as it can.',
          why: "That would be a greedy match. An infer followed by fixed text stops at the first place that text appears.",
        },
        {
          id: "b",
          text: "never, because the string contains more than one dot.",
          why: "Extra dots are fine: the last infer, Rest, takes everything after the first one.",
        },
        {
          id: "c",
          text: '["v", "1.2.3"], because an infer placed before fixed text always captures exactly one character.',
          why: 'One character is the rule only when an infer is followed directly by another infer. Here Major is followed by the fixed text ".".',
        },
        {
          id: "d",
          text: '["v1", "2.3"]: the cut is at the leftmost dot and the last infer takes the rest.',
          why: 'Major captures up to the first "." and Rest takes everything after it, which is why Split built on this pattern cuts at the leftmost separator each time.',
        },
      ],
      answer: "d",
    },
    {
      id: "tsrec-tail-position",
      chapter: "ts-conditional-recursive-types",
      level: "advanced",
      skill: "concept",
      section: "how-deep-the-compiler-will-go",
      kind: "single",
      prompt:
        "<p>A type <code>Count&lt;T&gt;</code> builds a tuple of zeros as long as the tuple <code>T</code>. It fails with TS2589 when <code>T</code> has 200 elements. Which definition lets the compiler evaluate it as a loop, so 200 elements work?</p>",
      choices: [
        {
          id: "a",
          text: "T extends [unknown, ...infer R] ? [0, ...Count&lt;R&gt;] : []",
          why: "The spread around Count&lt;R&gt; still has work to do after the recursive call returns, so every level stays open. That is the pending shape the depth limit counts, and it is the version that fails.",
        },
        {
          id: "b",
          text: "T extends [unknown, ...infer R] ? Count&lt;R, [...Acc, 0]&gt; : Acc",
          why: "The branch is the recursive instantiation and nothing else; the tuple grows in the accumulator before the call. That is tail position, which the compiler has run as a loop since TypeScript 4.5.",
        },
        {
          id: "c",
          text: "T extends [unknown, ...infer R] ? Readonly&lt;Count&lt;R, [...Acc, 0]&gt;&gt; : Acc",
          why: "The accumulator is right, but wrapping the call in Readonly leaves work to do after it returns, so the call is no longer in tail position. Checked against the compiler, this version still fails with TS2589.",
        },
        {
          id: "d",
          text: "Keep the first definition and add // @ts-ignore above each use with a long tuple.",
          why: "That hides the error at one call site while the type still fails, and its result may quietly become any. The fix belongs in the type.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsrec-infer-number",
      chapter: "ts-conditional-recursive-types",
      level: "advanced",
      skill: "concept",
      section: "infer-with-an-extends-constraint",
      kind: "single",
      prompt:
        '<p>Given <code>type ToNumber&lt;S extends string&gt; = S extends &#96;&#36;{infer N extends number}&#96; ? N : never;</code>, what are <code>ToNumber&lt;"42"&gt;</code> and <code>ToNumber&lt;"007"&gt;</code>?</p>',
      choices: [
        {
          id: "a",
          text: "42 and 7: the text is parsed like Number() would parse it.",
          why: "Parsing like Number() would throw away the leading zeros. The compiler refuses to make a literal when that loses information.",
        },
        {
          id: "b",
          text: "42 and never: leading zeros mean the text is not a number at all.",
          why: '"007" is numeric text, so the match succeeds. It just does not become a literal; it falls back to the constraint.',
        },
        {
          id: "c",
          text: "42 and number: a literal is produced only when printing it gives back the same text.",
          why: '42 prints as "42", so the literal is exact. 7 prints as "7", not "007", so the compiler keeps the constraint, number. The run-time twin is String(Number(s)) === s.',
        },
        {
          id: "d",
          text: "number and number: infer with a constraint always produces the constraint type itself.",
          why: 'For a string that round-trips, such as "42", the compiler produces the literal 42; that is what makes Segments&lt;"items.0.sku"&gt; give a 0 at index 1.',
        },
      ],
      answer: "c",
    },
    {
      id: "tsrec-paths-slow",
      chapter: "ts-conditional-recursive-types",
      level: "advanced",
      skill: "tradeoff",
      section: "keeping-recursive-types-fast",
      kind: "single",
      prompt:
        "<p>A typed <code>get&lt;T, P extends Paths&lt;T&gt;&gt;(obj, path)</code> works well on small types. On a large generated API type, the editor takes seconds after every keystroke, and <code>--extendedDiagnostics</code> shows hundreds of thousands of instantiations. Which change cuts the cost the most, and what does it give up?</p>",
      choices: [
        {
          id: "a",
          text: "Take P extends string and check only that path with PathValue, mapping a bad path to never; it gives up autocompletion and the list of valid paths in errors.",
          why: "Checking one path costs work proportional to its length, not to the size of the type: 240 instantiations against about 207,000 in the chapter's measurement. Callers get a vaguer error and no suggestions.",
        },
        {
          id: "b",
          text: "Rewrite Paths with an accumulator so it is tail-recursive; it gives up nothing.",
          why: "Tail position raises the depth limit; it does not reduce the number of paths. The union is just as large, so the work is just as large.",
        },
        {
          id: "c",
          text: "Wrap the call sites in a cast to any; it gives up the type of the result.",
          why: "Paths&lt;T&gt; is still computed for the signature, so the cost stays, and the casts throw away the checking the type was written for.",
        },
        {
          id: "d",
          text: "Replace the template literal types with string; it gives up nothing, because paths are strings anyway.",
          why: "Without template literals, Paths cannot build dotted strings at all, so every path would be accepted and nothing would be checked.",
        },
      ],
      answer: "a",
    },
  ],
};
