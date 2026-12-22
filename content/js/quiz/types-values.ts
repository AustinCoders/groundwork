import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "types-the-eight",
      chapter: "types-values",
      level: "beginner",
      skill: "concept",
      section: "eight-types-and-why-each-one-exists",
      kind: "single",
      prompt:
        "<p>A colleague lists JavaScript's types as: string, number, boolean, null, undefined, array, function and object. Which correction makes the list exactly right?</p>",
      choices: [
        {
          id: "a",
          text: "Remove array and function, and add bigint and symbol.",
          why: "Arrays and functions are kinds of object, not types of their own. The two missing primitives are bigint and symbol, which makes eight: seven primitives plus object.",
        },
        {
          id: "b",
          text: "Remove null, because typeof null says object, and add bigint.",
          why: "typeof null is a historical bug, not a type rule. Null is its own primitive type with exactly one value, so removing it makes the list wrong.",
        },
        {
          id: "c",
          text: "Add integer and float as separate types next to number.",
          why: "Number is one 64-bit floating-point type for whole numbers and fractions alike. The only other numeric type is bigint, for integers past 2^53.",
        },
        {
          id: "d",
          text: "Nothing: typeof returns each of those eight names.",
          why: 'typeof never returns "array" or "null". It says "object" for both, which is exactly why it is a poor guide to the type list.',
        },
      ],
      answer: "a",
    },
    {
      id: "types-cancel-bug",
      chapter: "types-values",
      level: "beginner",
      skill: "diagnose",
      section: "primitives-are-values-objects-are-places",
      kind: "single",
      prompt:
        '<p>A settings screen starts editing with <code>const draft = settings;</code> and then runs <code>draft.theme = "dark";</code>. The user clicks Cancel, which throws <code>draft</code> away, yet <code>settings.theme</code> is already <code>"dark"</code>. Why?</p>',
      choices: [
        {
          id: "a",
          text: "const made settings read-only, so the write was redirected to draft and then merged back.",
          why: "const only stops the name being reassigned; it does not redirect or merge anything. Nothing in the language copies writes from one object to another.",
        },
        {
          id: "b",
          text: "draft holds a copy of the reference, so both names point at the same object.",
          why: "Assignment copies what the variable holds, and for an object that is the arrow. There was only ever one object, so the edit is seen through both names.",
        },
        {
          id: "c",
          text: 'Strings are mutable, so "dark" overwrote the string that both objects shared.',
          why: "Strings are immutable. The write replaced the value of the theme property on one object; no string was edited in place.",
        },
        {
          id: "d",
          text: "Objects are copied lazily, and the first write triggered a copy back to settings.",
          why: "JavaScript has no copy-on-write for objects. Assignment never copies an object at all, lazily or otherwise.",
        },
      ],
      answer: "b",
    },
    {
      id: "types-big-id",
      chapter: "types-values",
      level: "beginner",
      skill: "diagnose",
      section: "number-and-bigint-two-kinds-of-number",
      kind: "single",
      prompt:
        "<p>An API returns order IDs as JSON numbers, for example <code>9007199254740993</code>. After <code>JSON.parse</code> the ID reads <code>9007199254740992</code>, and looking the order up fails. What happened, and what is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "JSON.parse keeps only 16 digits; a different JSON library would fix it.",
          why: "The parser is not cutting digits. Any number stored as a double has the same limit, so another parser that produces numbers loses the same digit.",
        },
        {
          id: "b",
          text: "The ID overflowed to Infinity; checking Number.isFinite before using it would fix it.",
          why: "Doubles reach about 1.8 × 10^308 before Infinity. This ID is far below that; it lost precision, not range, and Number.isFinite would say true.",
        },
        {
          id: "c",
          text: "It is past 2^53 − 1, so it was rounded; send IDs as strings.",
          why: "A double is exact only up to Number.MAX_SAFE_INTEGER. 2^53 + 1 cannot be stored and rounds to 2^53. Strings keep every digit, and BigInt can do exact maths on them if needed.",
        },
        {
          id: "d",
          text: "Numbers are 32-bit in JavaScript; parseInt would read the full 64 bits.",
          why: "Numbers are 64-bit doubles, and parseInt returns the same Number type, so it rounds the same way.",
        },
      ],
      answer: "c",
    },
    {
      id: "types-copy-strategy",
      chapter: "types-values",
      level: "beginner",
      skill: "tradeoff",
      section: "copying-what-each-kind-of-copy-shares",
      kind: "single",
      prompt:
        "<p>An editor keeps its state in one object holding thousands of items. On every keystroke it changes one item's <code>title</code>, and the previous state object must stay exactly as it was so the editor can undo and can spot changes with <code>!==</code>. Which update fits best?</p>",
      choices: [
        {
          id: "a",
          text: "structuredClone the whole state, then edit the title in the clone.",
          why: "Correct but costly: it copies every item on every keystroke, O(n) work for a one-field change, and it would throw if the state ever held a function.",
        },
        {
          id: "b",
          text: "Edit the title in place, then assign the same object back to the state variable.",
          why: "This changes the previous state too, so undo is lost, and the object is still === to itself, so nothing can detect the change.",
        },
        {
          id: "c",
          text: "Round-trip the state through JSON.stringify and JSON.parse, then edit the copy.",
          why: "It copies everything like structuredClone, but also turns dates into strings and drops undefined values and functions without a word.",
        },
        {
          id: "d",
          text: "Copy only the objects on the path to the item; share the rest.",
          why: "Only the objects on the path to the change are copied, so the cost tracks the depth, not the size. The old state is untouched, and the new one is !== at every changed level.",
        },
      ],
      answer: "d",
    },
    {
      id: "types-null-guard",
      chapter: "types-values",
      level: "beginner",
      skill: "diagnose",
      section: "typeof-and-its-two-lies",
      kind: "single",
      prompt:
        '<p><code>function label(v) { if (typeof v === "object") return v.name; return String(v); }</code> crashes with <code>TypeError: Cannot read properties of null</code>. What is the right fix?</p>',
      choices: [
        {
          id: "a",
          text: "Check v !== null as well, before reading v.name.",
          why: 'typeof null is "object", the first lie, so the guard lets null through. Adding v !== null closes the gap and keeps every other case the same.',
        },
        {
          id: "b",
          text: 'Compare typeof v with "null" and return early when it matches.',
          why: 'typeof never returns "null", so that test is always false and the crash stays. Null can only be detected by comparing with null itself.',
        },
        {
          id: "c",
          text: "Wrap the property read in try and catch, and return an empty string on error.",
          why: "That hides the crash instead of fixing the check, and it would also hide unrelated errors thrown by a getter on name.",
        },
        {
          id: "d",
          text: "Replace the typeof test with Array.isArray(v).",
          why: "That answers a different question. Plain objects with a name would no longer be read, and arrays rarely have a name property.",
        },
      ],
      answer: "a",
    },
    {
      id: "types-boxed-flag",
      chapter: "types-values",
      level: "beginner",
      skill: "diagnose",
      section: "wrapper-objects-how-a-primitive-has-methods",
      kind: "single",
      prompt:
        "<p>An old library returns feature flags as <code>new Boolean(false)</code>. The code <code>if (flags.beta) showBeta();</code> shows the beta screen to everyone. Why?</p>",
      choices: [
        {
          id: "a",
          text: "new Boolean(false) becomes true when it is created, because new flips its argument.",
          why: "new does not change the stored value: flags.beta.valueOf() is still false. The problem is in how the if test treats the wrapper.",
        },
        {
          id: "b",
          text: "if compares with ==, and the wrapper is not == false.",
          why: "if does not compare with anything; it converts the value to a boolean. (In fact new Boolean(false) == false is true, which makes this bug harder to spot.)",
        },
        {
          id: "c",
          text: "It is an object, and every object is truthy, whatever it wraps.",
          why: "Converting to a boolean checks only whether the value is one of the falsy primitives. Any object, even one wrapping false, converts to true.",
        },
        {
          id: "d",
          text: "Wrapper objects are only unwrapped in strict mode, and the library runs sloppy.",
          why: "Strict mode does not change truthiness. A wrapper object is truthy in every mode; unwrap it with valueOf() or avoid creating it.",
        },
      ],
      answer: "c",
    },
    {
      id: "types-patch-rule",
      chapter: "types-values",
      level: "beginner",
      skill: "tradeoff",
      section: "null-and-undefined-two-kinds-of-nothing",
      kind: "single",
      prompt:
        "<p>You are designing a <code>PATCH /profile</code> endpoint that takes JSON. Clients send only the fields they change, and they also need a way to clear the phone number. Which rule should the server follow?</p>",
      choices: [
        {
          id: "a",
          text: "Treat null like a missing field: both mean leave it as it is.",
          why: 'Then there is no way left to say "clear this field", so a phone number, once saved, can never be removed.',
        },
        {
          id: "b",
          text: "Ask clients to send an empty string to clear a field.",
          why: "That overloads a real value: for some fields an empty string is valid data, and the client has to know which fields use the trick.",
        },
        {
          id: "c",
          text: "Ask clients to set the field to undefined to clear it.",
          why: "JSON has no undefined. JSON.stringify drops the key, so the server receives nothing and leaves the field alone, the opposite of what was asked.",
        },
        {
          id: "d",
          text: "Absent key: leave it. Key holding null: clear it.",
          why: "This uses both kinds of nothing for what they mean, and JSON carries it intact: null survives the trip, and an absent key is simply absent.",
        },
      ],
      answer: "d",
    },
    {
      id: "types-to-primitive-order",
      chapter: "types-values",
      level: "beginner",
      skill: "sequence",
      section: "converting-between-types",
      kind: "order",
      prompt:
        "<p><code>Number([5])</code> returns <code>5</code>. Put the steps the language takes to get there in order.</p>",
      items: [
        { id: "symbol", text: "Look for a Symbol.toPrimitive method on the array, and find none" },
        { id: "valueof", text: "Call valueOf, which returns the array itself, not a primitive" },
        { id: "tostring", text: 'Call toString, which joins the elements and returns the string "5"' },
        { id: "tonumber", text: 'Convert the string "5" to the number 5' },
      ],
      why: "An object has to become a primitive before it can become a number. Symbol.toPrimitive is checked first; without it, a number conversion tries valueOf before toString and takes the first primitive. An array's valueOf returns the array, so toString's \"5\" is used, and only then does the string become a number.",
    },
  ],
};
