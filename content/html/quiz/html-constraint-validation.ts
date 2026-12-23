import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlcv-readonly-required",
      chapter: "html-constraint-validation",
      level: "intermediate",
      skill: "diagnose",
      section: "which-controls-are-checked",
      kind: "single",
      prompt:
        '<p>A checkout form has <code>&lt;input name="plan" required readonly&gt;</code>, which a script is meant to fill in. The script failed, the field stayed empty, and the form submitted anyway with <code>plan=</code>. Why did <code>required</code> not stop it?</p>',
      choices: [
        {
          id: "a",
          text: "A readonly field is barred from constraint validation, so its required is never checked.",
          why: "Right. The user cannot change a readonly field, so an error there would trap them. willValidate is false and checkValidity() returns true, whatever the attributes say.",
        },
        {
          id: "b",
          text: "required is only enforced after the user has typed in a field, and nobody can type into a readonly one at all.",
          why: "That user-edit rule belongs to minlength and maxlength. An ordinary empty required field fails at once, even when nobody has touched it.",
        },
        {
          id: "c",
          text: "A readonly field submits its value attribute, and the check runs against that instead.",
          why: "A readonly field submits its current value, and there is no check at all, because readonly bars the field from validation.",
        },
        {
          id: "d",
          text: "Readonly fields are only checked when the form is submitted through requestSubmit().",
          why: "requestSubmit() runs the same checks as a button press, and both skip barred fields such as readonly ones.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlcv-pattern-ignored",
      chapter: "html-constraint-validation",
      level: "intermediate",
      skill: "diagnose",
      section: "pattern-anchored-and-compiled-with-the-v-flag",
      kind: "single",
      prompt:
        '<p>A username field has <code>pattern="[\\w-]+"</code>. It accepts <code>!!!</code> without complaint, and the console shows a message that the pattern is not a valid regular expression. What is going on?</p>',
      choices: [
        {
          id: "a",
          text: "Patterns are only checked on fields that also carry required, and this one does not.",
          why: "pattern works on optional fields too; only an empty value skips it. The problem is that this pattern never compiled.",
        },
        {
          id: "b",
          text: "Under the v flag a bare hyphen in a class is a syntax error, so the pattern is ignored.",
          why: "Right. The browser compiles patterns with the v flag, which reserves - inside a class. A pattern that does not compile is dropped, so the field accepts anything. Write [\\w\\-]+.",
        },
        {
          id: "c",
          text: "The browser anchors only the start of the pattern, so any value that contains a word character somewhere passes.",
          why: "The browser anchors both ends and wraps the pattern in a group. Anchoring is not the issue; the pattern failed to compile.",
        },
        {
          id: "d",
          text: "With the unicodeSets flag, \\w matches every printable character, including punctuation.",
          why: "\\w still means letters, digits and underscore under the v flag. Here it never ran, because the class around it is invalid.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlcv-step-base",
      chapter: "html-constraint-validation",
      level: "intermediate",
      skill: "concept",
      section: "min-max-and-step",
      kind: "single",
      prompt:
        '<p>A field is written as <code>&lt;input type="number" name="weight" value="2.5"&gt;</code>, with no <code>min</code> or <code>step</code>. A user replaces the value with <code>3</code> and the browser reports a step mismatch. Why is 3 not allowed?</p>',
      choices: [
        {
          id: "a",
          text: "With no min, the value attribute is the step base, so the allowed values are 2.5, 3.5 and so on.",
          why: "Right. The default step is 1, counted from the base. The base is min when there is one, otherwise the value attribute, so 3 is half a step off.",
        },
        {
          id: "b",
          text: "A number field rejects any value that differs from its value attribute until the form is reset.",
          why: "Users may change a number field freely. Only values that are not a whole number of steps from the base are rejected.",
        },
        {
          id: "c",
          text: "The default step for number is 0.5, and the browser rounds 3 down to 2.5 before comparing it.",
          why: "The default step for number is 1, and the browser does not round a typed value; it reports the mismatch and names the nearest valid values.",
        },
        {
          id: "d",
          text: "Number fields accept only whole numbers, and a decimal in the markup switches the field into a decimal-only mode.",
          why: "There is no decimal-only mode. Whole numbers are rejected here only because the steps happen to start at 2.5.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlcv-invalid-listener",
      chapter: "html-constraint-validation",
      level: "intermediate",
      skill: "diagnose",
      section: "checkvalidity-reportvalidity-and-the-invalid-event",
      kind: "single",
      prompt:
        '<p>To log every failed field, a developer writes <code>form.addEventListener("invalid", (e) =&gt; log(e.target.name))</code>. Pressing submit on a form with three empty required fields shows the browser\'s message, but nothing is logged. What is the fix?</p>',
      choices: [
        {
          id: "a",
          text: "invalid fires only from checkValidity(), so call it from a submit listener and log there.",
          why: "A submit press fires invalid too. And a submit listener would not run here: an invalid form stops before the submit event.",
        },
        {
          id: "b",
          text: "invalid does not bubble, so pass true as the third argument to hear it in the capture phase.",
          why: "Right. The event is fired at each field and stops there. A capture listener on the form sees it on the way down, once per failing field.",
        },
        {
          id: "c",
          text: "invalid is fired at the form itself only when novalidate is set, so add the attribute.",
          why: "invalid is always fired at the failing fields, and novalidate stops a submit press from firing it at all.",
        },
        {
          id: "d",
          text: "The browser holds back invalid events while its own message bubble is on screen, so each one is swallowed.",
          why: "The events fire before the bubble appears, and listeners can cancel them to suppress it. They are missed here because they do not bubble.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlcv-stuck-custom-error",
      chapter: "html-constraint-validation",
      level: "intermediate",
      skill: "diagnose",
      section: "setcustomvalidity-rules-the-attributes-cannot-express",
      kind: "single",
      prompt:
        '<p>After a failed submit, the server says the coupon has expired and the page calls <code>coupon.setCustomValidity("That coupon has expired.")</code>. The user types a different, valid coupon, but the form still refuses to submit with the same message. Why?</p>',
      choices: [
        {
          id: "a",
          text: "The browser caches validity per field, so the new code is checked only after the field loses focus.",
          why: "ValidityState is live and updates with every change. The field fails because the custom error was never cleared.",
        },
        {
          id: "b",
          text: "setCustomValidity also makes the field readonly, so the browser ignores what the user types next.",
          why: "setCustomValidity changes only the custom error. The new value is in the field; the old verdict is still attached to it.",
        },
        {
          id: "c",
          text: 'A custom error stays until setCustomValidity("") runs; a new value does not clear it.',
          why: "Right. The custom error is independent of the value. Clear it on the next input, and let the server judge the new coupon on the next submit.",
        },
        {
          id: "d",
          text: "Custom errors are only cleared when the form is reset, so the user must reset and fill everything in again.",
          why: "Reset is not the mechanism. Calling setCustomValidity with the empty string clears the custom error at any time.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlcv-user-invalid",
      chapter: "html-constraint-validation",
      level: "intermediate",
      skill: "tradeoff",
      section: "invalid-versus-user-invalid",
      kind: "single",
      prompt:
        "<p>A designer wants invalid fields on a signup form to get a red border. Users should not see red on a form they have not used yet, but should see it on a field they got wrong. Which approach fits?</p>",
      choices: [
        {
          id: "a",
          text: "input:invalid, because it updates on every key and gives the fastest possible feedback.",
          why: "It also matches on page load, so the empty form starts out red, and it flashes while a valid address is still being typed.",
        },
        {
          id: "b",
          text: "form:invalid input, because a form only matches :invalid after a submit attempt has failed.",
          why: "A form matches :invalid whenever any field inside it is invalid, including on page load, so this paints the fresh form red too.",
        },
        {
          id: "c",
          text: 'aria-invalid="true" in the initial HTML of every required field, styled red, so all users learn about them early.',
          why: "That announces and shows errors before the user has done anything, the same problem as :invalid, told to screen reader users too.",
        },
        {
          id: "d",
          text: "input:user-invalid, which waits until the user has changed and left a field or tried to submit.",
          why: "Right. It only matches once the user has interacted, so errors answer something the user did instead of greeting them on arrival.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlcv-server-still-checks",
      chapter: "html-constraint-validation",
      level: "intermediate",
      skill: "tradeoff",
      section: "the-server-checks-everything-again",
      kind: "single",
      prompt:
        '<p>Every rule of a signup form is written as HTML attributes, and the form does not use <code>novalidate</code>. A teammate proposes removing the server\'s validation code because "the browser already blocks bad input". What is the right response?</p>',
      choices: [
        {
          id: "a",
          text: "Agree, as long as no button has formnovalidate, since the browser then blocks every bad request.",
          why: "The browser only blocks requests it sends itself from this page. A request written by hand, or from an edited page, never meets these checks.",
        },
        {
          id: "b",
          text: "Disagree: the user controls the browser, so the server must check every rule again.",
          why: "Right. Attributes can be removed, submit() skips checks, and a request can be sent without a browser. The server also owns rules like uniqueness.",
        },
        {
          id: "c",
          text: "Agree, provided the server checks the Referer header so that requests from other pages are refused.",
          why: "Referer can be forged or left out by any client that is not a browser, so it proves nothing about whether the values were checked.",
        },
        {
          id: "d",
          text: "Disagree, but only for file uploads; text fields are fully covered once the attributes are in place.",
          why: "Text fields are just as easy to bypass. Every field needs checking on the server, not only files.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlcv-submit-order",
      chapter: "html-constraint-validation",
      level: "intermediate",
      skill: "sequence",
      section: "checkvalidity-reportvalidity-and-the-invalid-event",
      kind: "order",
      prompt:
        "<p>A form without <code>novalidate</code> has two empty required fields, <code>name</code> then <code>email</code>, and no invalid listeners. The user presses the submit button. Put what the browser does in order.</p>",
      items: [
        { id: "first", text: "Fire invalid at the name field." },
        { id: "second", text: "Fire invalid at the email field." },
        { id: "report", text: "Focus the name field and show its message." },
        { id: "stop", text: "Stop the submission without firing the submit event." },
      ],
      why: "The checks fire invalid at every failing field in document order before reporting anything, so a capture listener sees both. Then the first field whose event was not cancelled is focused with a message. The submission ends there, so submit listeners never run for an invalid form.",
    },
  ],
};
