import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsfn-annotate-exported-return",
      chapter: "ts-functions",
      level: "beginner",
      skill: "tradeoff",
      section: "return-types-let-it-infer-or-write-it-down",
      kind: "single",
      prompt:
        "<p>An exported <code>loadConfig(path: string)</code> has no return type and four return statements. A teammate edits one branch and forgets its <code>return</code>. Nothing fails in <code>config.ts</code>; instead three other files report errors where they read <code>loadConfig(p).port</code>. What change would have put the error on the line that caused it?</p>",
      choices: [
        {
          id: "a",
          text: "Annotate the return type of loadConfig with the config type it is meant to return.",
          why: "With a stated return type, the compiler checks every path in the body against it and reports the missing return (TS2366) or bad return (TS2322) inside loadConfig itself.",
        },
        {
          id: "b",
          text: "Annotate the variables in the three calling files with the config type.",
          why: "That still reports the problem at the callers. The function's own inferred type, now including undefined, is the thing that changed, and only an annotation on it stops that.",
        },
        {
          id: "c",
          text: "Turn on strict mode, which makes the compiler infer return types more carefully.",
          why: "Inference was already correct: it honestly added undefined for the path with no return. Strict mode does not change what you meant; only an annotation records it.",
        },
        {
          id: "d",
          text: "Add a parameter type to path, so the compiler can follow every branch of the function.",
          why: "path is already typed as string. Parameter types do not affect how the return type is inferred from the return statements.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsfn-optional-vs-undefined",
      chapter: "ts-functions",
      level: "beginner",
      skill: "concept",
      section: "optional-and-default-parameters",
      kind: "single",
      prompt:
        '<p>A helper is declared as <code>function send(to: string, cc: string | undefined)</code>. The call <code>send("ana@example.com")</code> fails with <code>TS2554: Expected 2 arguments, but got 1</code>. Inside the body, <code>cc</code> is typed <code>string | undefined</code> either way. What declaration lets callers leave <code>cc</code> out?</p>',
      choices: [
        {
          id: "a",
          text: "Keep it as is, because string | undefined already means the argument is optional.",
          why: "A union with undefined says what value may be passed, not that the argument may be omitted. The argument must still be written, even if it is undefined.",
        },
        {
          id: "b",
          text: "Swap the order so cc comes first, since the last parameter is always required.",
          why: "Nothing makes the last parameter required. Moving cc first would make things worse: an optional parameter must come after the required ones.",
        },
        {
          id: "c",
          text: "Write cc?: string, which lets callers omit it and still types it string | undefined inside.",
          why: "The question mark is what tells callers the argument may be left out. Inside the body the type is still string | undefined, so the compiler makes you handle the missing case.",
        },
        {
          id: "d",
          text: "Write cc: string = undefined, which gives the parameter a default.",
          why: "undefined is not a string, so this default does not type-check. A default needs a real fallback value, such as an empty string.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsfn-spread-into-fixed",
      chapter: "ts-functions",
      level: "beginner",
      skill: "diagnose",
      section: "rest-parameters-and-spread-arguments",
      kind: "single",
      prompt:
        "<p><code>const size = [1920, 1080];</code> then <code>resize(...size)</code>, where <code>resize(width: number, height: number)</code>. The compiler reports <code>TS2556: A spread argument must either have a tuple type or be passed to a rest parameter</code>. The array obviously has two numbers. Why is the call rejected?</p>",
      choices: [
        {
          id: "a",
          text: "Spreading arrays into calls is not allowed in TypeScript; arguments must be listed.",
          why: "Spreading is allowed: into a rest parameter always, and into fixed parameters when the type records the length, as a tuple does.",
        },
        {
          id: "b",
          text: "size is inferred as number[], which records no length, so two arguments cannot be proven.",
          why: "The literal's type is number[]: it could hold zero items or fifty. Annotating it as [number, number], or writing as const, gives a tuple and the call compiles.",
        },
        {
          id: "c",
          text: "size was declared with const, and spreading a const array would let resize change it.",
          why: "const only stops the variable being reassigned, and spreading copies the values into arguments anyway. The problem is the missing length in the type.",
        },
        {
          id: "d",
          text: "resize needs a rest parameter, because only rest parameters can receive arguments from a spread.",
          why: "Fixed parameters can receive a spread too, as long as the spread value has a tuple type that lines up with them.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsfn-moved-callback-any",
      chapter: "ts-functions",
      level: "beginner",
      skill: "diagnose",
      section: "contextual-typing-callbacks-without-annotations",
      kind: "single",
      prompt:
        "<p>This compiles under <code>strict</code>: <code>prices.map((p) =&gt; p * 1.2)</code>, where <code>prices</code> is <code>number[]</code>. A refactor moves the callback out to <code>function addTax(p) { return p * 1.2; }</code> and calls <code>prices.map(addTax)</code>. Now the compiler reports <code>TS7006: Parameter 'p' implicitly has an 'any' type</code>. Why did the same parameter lose its type?</p>",
      choices: [
        {
          id: "a",
          text: "map only infers callback types for arrow functions, never for function declarations.",
          why: "A function expression written inline gets contextual types too. What matters is where the function is written, not which syntax it uses.",
        },
        {
          id: "b",
          text: "The declaration is hoisted, and hoisted functions are checked with the strict rules turned off for their parameters.",
          why: "Hoisting is a run-time behaviour and has nothing to do with type checking. The declaration is checked under the same strict rules as everything else.",
        },
        {
          id: "c",
          text: "Calling a declared function through map loses its types because map passes three arguments.",
          why: "Passing extra arguments is fine and would not cause an implicit any. The parameter had no type before map was ever involved.",
        },
        {
          id: "d",
          text: "Inline, p took its type from map's callback slot; a separate declaration has no slot to borrow from.",
          why: "This is contextual typing. Written inside map's argument, the arrow is typed from map's parameter type. Declared on its own line, addTax is checked alone, so p needs an annotation.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsfn-void-callback-rules",
      chapter: "ts-functions",
      level: "beginner",
      skill: "concept",
      section: "void-in-a-callback-type-means-ignored-not-undefined",
      kind: "multi",
      prompt:
        "<p>Given <code>type Visit = (n: number) =&gt; void</code> and <code>const seen: number[] = []</code>, which of these statements are true under <code>strict</code>? Choose every one that is.</p>",
      choices: [
        {
          id: "a",
          text: "<code>const v: Visit = (n) =&gt; seen.push(n);</code> compiles, even though push returns a number.",
          why: "A void return in a function type means the caller will ignore the result, so a function returning anything is acceptable there.",
        },
        {
          id: "b",
          text: "<code>function rec(): void { return seen.push(1); }</code> compiles for the same reason.",
          why: "On a function you write, : void is your claim that it returns nothing, so returning a number is an error (TS2322). Only a void slot in a function type accepts any return.",
        },
        {
          id: "c",
          text: "When v(5) runs, it returns the new length of seen, even though its type says void.",
          why: "Types never change what code does. The arrow still returns what push returns; void only stops the caller using that value.",
        },
        {
          id: "d",
          text: "<code>const total: number = v(5);</code> compiles, because the value really is a number.",
          why: "The compiler goes by the type, which is void, and void is not assignable to number. That is the point of void: the result may not be used.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "tsfn-overload-union-argument",
      chapter: "ts-functions",
      level: "beginner",
      skill: "diagnose",
      section: "overloads-when-the-output-depends-on-the-input",
      kind: "single",
      prompt:
        "<p><code>parse</code> has two overloads, <code>(input: string): number</code> and <code>(input: string[]): number[]</code>, and an implementation taking <code>string | string[]</code>. A caller has <code>raw: string | string[]</code> and writes <code>parse(raw)</code>, which fails with <code>TS2769: No overload matches this call</code>. Why, given the implementation accepts exactly that type?</p>",
      choices: [
        {
          id: "a",
          text: "The overloads cannot be called with variables, only with literal values the compiler can see at the call site.",
          why: "Variables are fine: parse(s) works when s is a string. The trouble is the union type of raw, not that it is a variable.",
        },
        {
          id: "b",
          text: "The overloads are in the wrong order; putting string[] first would make the call match.",
          why: "Order decides which overload wins when several match. Here none matches in either order, because each covers only half of the union.",
        },
        {
          id: "c",
          text: "The implementation's return type, number | number[], conflicts with the overloads' return types.",
          why: "The implementation's return type covers both overloads, which is what TypeScript requires. The error is about the argument, not the return type.",
        },
        {
          id: "d",
          text: "The implementation signature is hidden from callers, and neither overload accepts the whole union.",
          why: "Callers see only the overloads. Each overload must accept the argument's entire type; string rejects the array part and string[] rejects the string part. A third overload taking the union fixes it.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsfn-handler-assignability",
      chapter: "ts-functions",
      level: "beginner",
      skill: "concept",
      section: "when-one-function-type-can-stand-in-for-another",
      kind: "multi",
      prompt:
        "<p>With <code>strict</code> on, <code>type OnText = (value: string) =&gt; void</code>. Which of these functions can be assigned to a variable of type <code>OnText</code>? Choose every one that can.</p>",
      choices: [
        {
          id: "a",
          text: "<code>(value: string | number) =&gt; void</code>",
          why: "Callers of OnText pass strings, and this function accepts strings and more. Accepting a wider parameter type is safe.",
        },
        {
          id: "b",
          text: "<code>() =&gt; void</code>",
          why: "Taking fewer parameters than the slot offers is safe: the extra argument is simply ignored.",
        },
        {
          id: "c",
          text: "<code>(value: string, index: number) =&gt; void</code>",
          why: "This function needs a second argument that OnText's callers never pass, so it is rejected: the target signature provides too few arguments.",
        },
        {
          id: "d",
          text: "<code>(value: number) =&gt; void</code>",
          why: "OnText's callers pass strings, and this function accepts only numbers, so a string would arrive where a number is expected. The parameter check rejects it.",
        },
        {
          id: "e",
          text: "<code>(value: string) =&gt; number</code>",
          why: "OnText returns void, which means callers ignore the result, so a function returning a number fits.",
        },
      ],
      answers: ["a", "b", "e"],
    },
    {
      id: "tsfn-this-parameter",
      chapter: "ts-functions",
      level: "beginner",
      skill: "diagnose",
      section: "typing-this",
      kind: "single",
      prompt:
        '<p>A function is declared <code>function describe(this: { name: string }, prefix: string)</code>. A teammate is surprised that <code>describe("hi ")</code> is a compile error while <code>describe.call(user, "hi ")</code> is fine, and also that <code>describe.length</code> is 1 at run time. Which explanation covers both?</p>',
      choices: [
        {
          id: "a",
          text: 'this is a real first parameter, so describe("hi ") passes "hi " as this.',
          why: "If it were real, length would be 2. The this parameter is a compile-time fiction that is deleted from the output.",
        },
        {
          id: "b",
          text: "this is a type-only parameter: calls are checked for a fitting receiver, then it is deleted.",
          why: "A plain call has no receiver, which TypeScript models as void, and void does not fit { name: string } (TS2684). call supplies one. The emitted JavaScript is function describe(prefix), so length is 1.",
        },
        {
          id: "c",
          text: "Functions with a this parameter can only be called with call, apply or bind.",
          why: 'A method call through an object of the right shape also works, such as card.describe("hi ") where card has a name and holds describe.',
        },
        {
          id: "d",
          text: "length ignores the first parameter of every function that uses this.",
          why: "length is plain JavaScript and knows nothing about this. It is 1 because the compiler removed the this parameter from the emitted code.",
        },
      ],
      answer: "b",
    },
  ],
};
