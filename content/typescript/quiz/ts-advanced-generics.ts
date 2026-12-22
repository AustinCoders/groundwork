import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsadvgen-callback-variance",
      chapter: "ts-advanced-generics",
      level: "advanced",
      skill: "concept",
      section: "variance-worked-out-from-assignability",
      kind: "single",
      prompt:
        "<p>Given <code>Dog</code> assignable to <code>Animal</code>, and <code>type Source&lt;T&gt; = { subscribe: (listener: (value: T) =&gt; void) =&gt; void }</code>, which assignments compile under <code>strict</code>?</p>",
      choices: [
        {
          id: "a",
          text: "Only Source&lt;Animal&gt; to Source&lt;Dog&gt;: T sits inside a parameter, so the type is contravariant.",
          why: "T is inside a parameter of a parameter. One flip makes it an input, the second flips it back to an output, so the direction is not reversed.",
        },
        {
          id: "b",
          text: "Only Source&lt;Dog&gt; to Source&lt;Animal&gt;: two parameter lists cancel, so the type is covariant.",
          why: "A Source&lt;Dog&gt; calls your listener with dogs. A listener written for any animal handles them, so the dog source can stand in for an animal source, and not the reverse.",
        },
        {
          id: "c",
          text: "Neither: T appears in a function type, which always makes a generic invariant.",
          why: "Invariance needs T in both an input and an output position. Here every occurrence is an output, so one direction is allowed.",
        },
        {
          id: "d",
          text: "Both: function types are compared bivariantly whenever they are nested.",
          why: "Bivariance applies to method-syntax parameters, or when T does not appear at all. These are property-syntax function types, checked strictly.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsadvgen-annotation-checked",
      chapter: "ts-advanced-generics",
      level: "advanced",
      skill: "concept",
      section: "variance-annotations-in-and-out",
      kind: "single",
      prompt:
        "<p>A library declares <code>interface Queue&lt;out T&gt; { peek: () =&gt; T; push: (item: T) =&gt; void }</code> so that a <code>Queue&lt;Dog&gt;</code> can be passed where a <code>Queue&lt;Animal&gt;</code> is expected. What does the compiler do?</p>",
      choices: [
        {
          id: "a",
          text: "Accepts the declaration and treats Queue as covariant from then on, because variance annotations override the measured structure.",
          why: "Annotations are checked against the structure. A claim looser than the structure supports is rejected, so out cannot paper over push.",
        },
        {
          id: "b",
          text: "Ignores the annotation, because in and out are documentation only.",
          why: "They are not comments. The compiler verifies them and, when accepted, uses them in place of measured variance.",
        },
        {
          id: "c",
          text: "Reports TS2636 at the declaration: push takes T in, so Queue&lt;sub-T&gt; is not assignable to Queue&lt;super-T&gt;.",
          why: "The checker tests the claimed direction with marker types. push puts T in an input position, so the covariant claim fails where the type is declared.",
        },
        {
          id: "d",
          text: "Accepts it, but reports an error at every call to push with a subtype.",
          why: "The problem is found once, at the declaration. Calls are not where an inconsistent annotation is reported.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsadvgen-phantom-builder",
      chapter: "ts-advanced-generics",
      level: "advanced",
      skill: "diagnose",
      section: "builders-that-remember-which-steps-ran",
      kind: "single",
      prompt:
        "<p>A builder is declared <code>class B&lt;S extends { done: boolean }&gt;</code>. Its steps return <code>B&lt;{ done: true }&gt;</code> and <code>build(this: B&lt;{ done: true }&gt;)</code> should refuse unfinished builders, yet <code>new B&lt;{ done: false }&gt;().build()</code> compiles. No member's type uses <code>S</code>. What is the cause and fix?</p>",
      choices: [
        {
          id: "a",
          text: "this parameters are not checked on class methods; move the check into the constructor.",
          why: "this parameters are checked: once S matters, the same call reports TS2684. The constructor cannot see which steps run later.",
        },
        {
          id: "b",
          text: "S is a phantom parameter, so every B&lt;X&gt; has the same structure and passes; add a declare field of type S or mark it out S.",
          why: "With S absent from the structure, the type measures as bivariant. A type-only field or an out annotation makes B covariant in S, so { done: false } no longer fits { done: true }.",
        },
        {
          id: "c",
          text: 'Boolean literal types widen to boolean inside generics; use the strings "yes" and "no" instead.',
          why: "The type arguments keep their literal types. Strings would hit the same problem, because the issue is that S is unused, not its type.",
        },
        {
          id: "d",
          text: "The class needs in out S, because a builder both reads and writes its state.",
          why: "in out would also make the state count, but it is stricter than needed: covariance is enough, and it lets a state with extra completed flags pass build.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsadvgen-compose-order",
      chapter: "ts-advanced-generics",
      level: "advanced",
      skill: "diagnose",
      section: "generic-functions-passed-to-generic-functions",
      kind: "single",
      prompt:
        "<p>With generic <code>box&lt;T&gt;(v: T)</code> and <code>list&lt;T&gt;(x: T): T[]</code>, <code>pipe(box, list)</code> gives <code>&lt;T&gt;(a: T) =&gt; { value: T }[]</code>, but <code>compose(list, box)</code>, the same composition written right to left, is error TS2345. Why?</p>",
      choices: [
        {
          id: "a",
          text: "compose runs its two functions in the wrong order at run time, and the compiler detects that ordering mistake while it checks the call.",
          why: "Both run box first and list second. The compiler does not judge run-time order; the difference is in how inference reads the arguments.",
        },
        {
          id: "b",
          text: "Higher-order inference only works for functions named pipe in the standard library.",
          why: "There is no special name. Any generic function whose parameters and result are plain function types gets the same treatment.",
        },
        {
          id: "c",
          text: "list returns an array, and arrays cannot be inferred through a function parameter.",
          why: "pipe(box, list) infers through the same array type without trouble. The failure comes from argument order.",
        },
        {
          id: "d",
          text: "Inference reads arguments left to right; in compose the first argument needs a type that only the second argument supplies.",
          why: "In pipe the step that determines the type parameter comes first. In compose, list is checked while B is still unknown, so the generic cannot be lifted and the call fails.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsadvgen-overload-union",
      chapter: "ts-advanced-generics",
      level: "advanced",
      skill: "tradeoff",
      section: "overloads-generics-or-a-conditional-return-type",
      kind: "single",
      prompt:
        '<p><code>load(mode)</code> returns <code>Item</code> for <code>"one"</code> and <code>Item[]</code> for <code>"many"</code>. It is written as two overloads. Many callers hold <code>mode</code> as the union <code>"one" | "many"</code> from a settings object. What is the most direct fix that keeps literal calls precise?</p>',
      choices: [
        {
          id: "a",
          text: 'Add a third overload, (mode: "one" | "many"): Item | Item[], after the two literal ones.',
          why: "Each overload is tried on its own, so a union argument fails both literal ones with TS2769. A union overload placed after them catches it, while literal calls still match the precise signatures first.",
        },
        {
          id: "b",
          text: "Replace the overloads with a plain union return type for every call.",
          why: "That accepts union callers but throws away the precise result for every literal call, which the question asked to keep.",
        },
        {
          id: "c",
          text: 'Tell callers to assert their argument as "one" before calling.',
          why: 'An assertion lies whenever the setting is "many", and the result type would then be wrong at run time.',
        },
        {
          id: "d",
          text: 'Put the two overloads in the opposite order, so the compiler tries the "many" signature first.',
          why: "Order does not help: neither literal overload accepts the whole union, whichever is tried first.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsadvgen-fbound-method-syntax",
      chapter: "ts-advanced-generics",
      level: "advanced",
      skill: "diagnose",
      section: "constraints-that-mention-the-type-being-constrained",
      kind: "single",
      prompt:
        "<p><code>max&lt;T extends Comparable&lt;T&gt;&gt;(items: T[])</code> uses <code>interface Comparable&lt;T&gt; { compareTo(other: T): number }</code>. A call mixing <code>Money</code> and <code>Version</code> objects compiles, then returns nonsense. Why did the constraint not reject it?</p>",
      choices: [
        {
          id: "a",
          text: "F-bounded constraints are only checked when T is written explicitly at the call.",
          why: "Inferred type arguments are checked against constraints too. With the right interface the same inferred call is an error.",
        },
        {
          id: "b",
          text: "Money | Version is inferred, and unions always satisfy constraints their members satisfy.",
          why: "A union must itself satisfy the constraint. With a strict check, neither class can compare itself with the union, so the call would fail.",
        },
        {
          id: "c",
          text: "compareTo is declared with method syntax, so its parameter is compared in both directions and Money passes for Comparable&lt;Money | Version&gt;.",
          why: "Method parameters are bivariant even under strict. Writing compareTo: (other: T) =&gt; number in the interface restores the contravariant check and rejects the mixed call.",
        },
        {
          id: "d",
          text: "Classes are compared by name, and both classes declare a compareTo method.",
          why: "TypeScript compares classes by structure, not by name. The cause is the method-syntax parameter in the constraint.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsadvgen-return-context",
      chapter: "ts-advanced-generics",
      level: "advanced",
      skill: "concept",
      section: "inference-from-where-the-result-goes",
      kind: "single",
      prompt:
        '<p>With <code>cell&lt;T&gt;(initial: T): Cell&lt;T&gt;</code>, where <code>Cell</code> has both <code>get: () =&gt; T</code> and <code>set: (v: T) =&gt; void</code>, the line <code>const c: Cell&lt;string | number&gt; = cell("x")</code> is an error. Why, and where is the fix?</p>',
      choices: [
        {
          id: "a",
          text: 'The argument\'s inference, string, outranks the annotation; Cell is invariant, so write cell&lt;string | number&gt;("x").',
          why: "Arguments are the stronger inference source, giving Cell&lt;string&gt;. Because set takes T in, Cell&lt;string&gt; cannot become Cell&lt;string | number&gt;. Stating T at the call fixes it at the source.",
        },
        {
          id: "b",
          text: "Annotations are never used for inference on a generic call; assert the result with as Cell&lt;string | number&gt; instead.",
          why: "The expected type is used, at lower priority, and it keeps literals literal. An assertion would hide the mismatch rather than fix where T is chosen.",
        },
        {
          id: "c",
          text: '"x" is inferred as the literal "x", and literals cannot widen to unions.',
          why: "Without the annotation T widens to string; the error message reports Cell&lt;string&gt;. Literals can widen; invariance is what blocks the assignment.",
        },
        {
          id: "d",
          text: "Cell is covariant, so Cell&lt;string&gt; should fit, and this is a compiler bug.",
          why: "Cell takes T in through set, so it is invariant. The error is correct: c.set(42) would otherwise put a number into a cell of strings.",
        },
      ],
      answer: "a",
    },
  ],
};
