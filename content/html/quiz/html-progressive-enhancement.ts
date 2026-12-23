import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlpe-noscript-train",
      chapter: "html-progressive-enhancement",
      level: "intermediate",
      skill: "diagnose",
      section: "noscript-and-its-limits",
      kind: "single",
      prompt:
        "<p>A store page renders its product list only from JavaScript, and has <code>&lt;noscript&gt;&lt;p&gt;Please enable JavaScript.&lt;/p&gt;&lt;/noscript&gt;</code> as its fallback. A customer on a train reports an empty page with no message at all. Their browser has scripting turned on, and the bundle download was cut off. Why was the message not shown?</p>",
      choices: [
        {
          id: "a",
          text: "noscript renders only when scripting is disabled; a script that failed to load leaves scripting enabled.",
          why: "Right. The browser decides from whether scripting is on, not from whether your scripts ran, so every failure except a disabled setting hides the message. Render the list as HTML instead.",
        },
        {
          id: "b",
          text: "noscript content is drawn only after the load event, which never fired because the bundle download stalled.",
          why: "noscript is not tied to the load event. With scripting on, its content is parsed as raw text and never drawn, however the page load ends.",
        },
        {
          id: "c",
          text: "noscript is valid only in the head, so a noscript element placed in the body is ignored by the parser.",
          why: "noscript is allowed in the body with ordinary content. In the head it is restricted to link, style and meta, which is a different rule.",
        },
        {
          id: "d",
          text: "The paragraph inside noscript needs an explicit display: block rule, because user agents hide it by default.",
          why: "No style rule can help: with scripting enabled the content is text, not elements, so there is no paragraph to display.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlpe-throw-after-prevent",
      chapter: "html-progressive-enhancement",
      level: "intermediate",
      skill: "diagnose",
      section: "one-widget-from-baseline-to-enhanced",
      kind: "single",
      prompt:
        '<p>A delete form is enhanced like this:</p><pre><code>form.addEventListener("submit", async (event) =&gt; {\n  event.preventDefault();\n  analytics.track("delete");\n  try { await fetch(form.action, { method: "POST", body: new FormData(form) }); }\n  catch { form.submit(); }\n});</code></pre><p>The analytics script is blocked by a content blocker. What happens when the user presses Delete?</p>',
      choices: [
        {
          id: "a",
          text: "The catch block runs form.submit(), so the comment is deleted with an ordinary page load.",
          why: "The throw happens on the analytics line, before the try starts, so the catch never sees it and form.submit() is never called.",
        },
        {
          id: "b",
          text: "The browser notices the listener threw and carries on with the native submission it would have made.",
          why: "preventDefault() already ran, and an exception does not undo it. The browser does exactly what it was told: nothing.",
        },
        {
          id: "c",
          text: "Nothing happens: the default was prevented, then a ReferenceError ended the listener before any request.",
          why: "Right. Between preventDefault() and finishing the job, every line is part of the core task. Move optional calls after the job or guard them.",
        },
        {
          id: "d",
          text: "The fetch still runs, because an async listener keeps going after an error thrown on one of its earlier lines.",
          why: "An uncaught throw in an async function rejects its promise and stops the function at that line. The fetch below it never runs.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlpe-delete-not-link",
      chapter: "html-progressive-enhancement",
      level: "intermediate",
      skill: "tradeoff",
      section: "start-from-links-and-forms",
      kind: "single",
      prompt:
        '<p>For the no-script baseline of a "Delete comment" control, a teammate suggests <code>&lt;a href="/comments/42/delete"&gt;Delete&lt;/a&gt;</code> because it needs no form markup. You prefer a <code>POST</code> form whose server answers with a 303 redirect. What is the strongest reason?</p>',
      choices: [
        {
          id: "a",
          text: "Links cannot be styled to look like buttons, so the control would not match the rest of the page.",
          why: "Links can be styled any way you like. Looks are not the issue; what the request does is.",
        },
        {
          id: "b",
          text: "Prefetchers, link checkers and crawlers follow GET links, and reload repeats them; changes belong in POST.",
          why: "Right. GET is meant to be safe to repeat. A POST form plus Post/Redirect/Get means only a deliberate press deletes, and reload refetches the page instead.",
        },
        {
          id: "c",
          text: "A link cannot carry the comment's id to the server, while a form can send it in a hidden input.",
          why: "The id is already in the link's path. The problem is the method, not whether the id can be sent.",
        },
        {
          id: "d",
          text: "Screen readers refuse to activate links that point at URLs ending in a verb like delete or remove.",
          why: "Screen readers do not inspect URLs like that. A link that changes data is wrong for everyone, not only for assistive technology.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlpe-in-on-prototype",
      chapter: "html-progressive-enhancement",
      level: "intermediate",
      skill: "concept",
      section: "feature-detection",
      kind: "single",
      prompt:
        "<p>To detect invoker commands, a developer writes <code>if (HTMLButtonElement.prototype.commandForElement) { ... }</code>. In a Chromium browser that supports the feature, this line throws <code>TypeError: Illegal invocation</code>. Which test should they use instead?</p>",
      choices: [
        {
          id: "a",
          text: 'typeof HTMLButtonElement.prototype.commandForElement === "function", since it is a method of every button.',
          why: "commandForElement is a property holding an element or null, not a method, and typeof still reads the getter on the prototype, so it throws too.",
        },
        {
          id: "b",
          text: 'navigator.userAgent.includes("Chrome"), because the feature first shipped in Chromium-based browsers.',
          why: "User-agent sniffing guesses from a name. It is wrong for old Chromium versions, for other engines that add the feature, and for browsers that change their string.",
        },
        {
          id: "c",
          text: '"commandForElement" in HTMLButtonElement.prototype, which asks whether the property exists without reading it.',
          why: "Right. The getter needs a real button, so reading it off the prototype throws; in tests for the key without calling the getter.",
        },
        {
          id: "d",
          text: 'document.createElement("button").commandForElement !== undefined, because only browsers that support it define it.',
          why: "This works in practice, since an element with no target gives null, but it builds an element just to test, and a missing key and a present undefined look alike. in on the prototype is the direct test.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlpe-command-in-form",
      chapter: "html-progressive-enhancement",
      level: "intermediate",
      skill: "concept",
      section: "interactive-html-that-needs-no-script",
      kind: "single",
      prompt:
        '<p>Inside a checkout form, a developer adds <code>&lt;button commandfor="terms" command="show-modal"&gt;Read the terms&lt;/button&gt;</code> to open a dialog. In Chromium the button does nothing and a warning appears in the developer console. What is wrong, and what would an older browser have done?</p>',
      choices: [
        {
          id: "a",
          text: "show-modal is not a built-in command, so it must be written as --show-modal; an older browser would simply ignore the button entirely.",
          why: "show-modal is a built-in command. The two-hyphen prefix is for custom commands, and an older browser would not ignore a button in a form: it would submit.",
        },
        {
          id: "b",
          text: "commandfor cannot point at an element outside the form; an older browser would open the dialog with no command at all.",
          why: "commandfor takes any id in the document. No browser opens a dialog from a button without either commands or script.",
        },
        {
          id: "c",
          text: "Dialogs cannot be opened from inside a form; an older browser would show the dialog without making it modal.",
          why: "A button anywhere can open a dialog. The problem is the button's missing type, not where it sits.",
        },
        {
          id: "d",
          text: 'Without type="button" the button is ambiguous in a form, so no action is taken; an older browser would treat it as a submit button.',
          why: 'Right. Always write type="button" on command buttons. It removes the ambiguity, and in a browser without commands it stops the form from being submitted by accident.',
        },
      ],
      answer: "d",
    },
    {
      id: "htmlpe-works-without-script",
      chapter: "html-progressive-enhancement",
      level: "intermediate",
      skill: "concept",
      section: "interactive-html-that-needs-no-script",
      kind: "multi",
      prompt:
        "<p>A help page will be tested with JavaScript disabled in a current browser. Which of these controls still do their job in that test? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: 'A details element whose summary reads "Shipping times" and whose body holds the table.',
          why: "Works. The browser toggles details from the summary by mouse or keyboard, with no script involved.",
        },
        {
          id: "b",
          text: 'A button with popovertarget="tip" next to a div with id="tip" and the popover attribute.',
          why: "Works. popovertarget is declarative: the browser shows and hides the popover, and light dismiss closes it.",
        },
        {
          id: "c",
          text: "A button with onclick=\"document.getElementById('terms').showModal()\" next to the dialog.",
          why: "Does not work. With scripting off, the onclick attribute never runs, so showModal() is never called.",
        },
        {
          id: "d",
          text: 'A div with role="button" and tabindex="0" that a script would wire to expand a panel.',
          why: "Does not work. The role and tabindex only describe and focus it; the expanding was the script's job, and the script is off.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "htmlpe-enhance-order",
      chapter: "html-progressive-enhancement",
      level: "intermediate",
      skill: "sequence",
      section: "start-from-links-and-forms",
      kind: "order",
      prompt:
        '<p>Put the steps of enhancing a "Save to favourites" button in the order the chapter recommends, from first to last.</p>',
      items: [
        { id: "a", text: "Write a POST form that the server handles with a redirect back to the page." },
        { id: "b", text: "In the script, listen for that form's submit event." },
        { id: "c", text: "Check the element is yours and fetch exists, then call preventDefault()." },
        { id: "d", text: "Send the same request with fetch inside try, and update the button." },
        { id: "e", text: "On failure, call form.submit() to hand the job back to the browser." },
      ],
      why: "The baseline comes first so it exists whatever happens later. The listener only takes over after checking it can do better, the risky work sits inside try, and the fallback is the native submission, which form.submit() triggers without firing submit again.",
    },
  ],
};
