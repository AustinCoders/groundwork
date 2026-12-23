import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlfd-fetch-content-type",
      chapter: "html-forms-depth",
      level: "intermediate",
      skill: "diagnose",
      section: "the-formdata-api",
      kind: "single",
      prompt:
        '<p>An upload form works when submitted normally. A developer switches to <code>fetch(url, { method: "POST", body: new FormData(form), headers: { "Content-Type": "multipart/form-data" } })</code> and the server now reports that the body has no parts. What broke it?</p>',
      choices: [
        {
          id: "a",
          text: "FormData built from a form leaves file inputs out, so the body only has text fields.",
          why: "new FormData(form) includes file inputs as File values, exactly as a submission does. Files are not what went missing.",
        },
        {
          id: "b",
          text: "The hand-written header has no boundary, so the server cannot split the body.",
          why: "Right. fetch would have written multipart/form-data; boundary=... itself. A header you set wins, and without the boundary the parser cannot find any part.",
        },
        {
          id: "c",
          text: "fetch sends FormData as urlencoded text unless the request also sets mode to cors.",
          why: "A FormData body is always serialised as multipart by fetch, whatever the mode. The mode controls cross-origin rules, not the body format.",
        },
        {
          id: "d",
          text: "The method must be written in upper case for fetch to attach a multipart body at all.",
          why: "fetch normalises post to POST, and the body is attached either way. The problem is the header, not the method's case.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlfd-form-attribute-typo",
      chapter: "html-forms-depth",
      level: "intermediate",
      skill: "diagnose",
      section: "controls-outside-the-form-the-form-attribute",
      kind: "single",
      prompt:
        '<p>Inside <code>&lt;form id="checkout"&gt;</code> sits <code>&lt;input name="coupon" form="chekout"&gt;</code>. The field is visibly inside the form, yet the server never receives <code>coupon</code>, and <code>input.form</code> reads <code>null</code>. Why?</p>',
      choices: [
        {
          id: "a",
          text: "The form attribute replaces the parent rule; it names no form, so the field has no owner.",
          why: "Right. Once the attribute is present, only the named id counts. No form has that id, so the field belongs to nothing and is never submitted.",
        },
        {
          id: "b",
          text: "The browser falls back to the parent form, but a field with a form attribute is always sent last.",
          why: "There is no fallback. If the attribute names a missing id, the parent form is ignored and the field is not sent at all.",
        },
        {
          id: "c",
          text: "A coupon field needs autocomplete off; otherwise the browser leaves it out of the request.",
          why: "autocomplete only hints at autofill. It has no effect on which fields are submitted.",
        },
        {
          id: "d",
          text: "Fields with a form attribute are sent only when the submit button sits outside the form.",
          why: "Where the button sits does not matter. Ownership is decided per field, by its own form attribute or its parent form.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlfd-formmethod-delete",
      chapter: "html-forms-depth",
      level: "intermediate",
      skill: "diagnose",
      section: "the-submitter-decides-formaction-and-friends",
      kind: "single",
      prompt:
        '<p>A POST form has a button <code>&lt;button name="intent" value="delete" formaction="/posts/7/delete" formmethod="delete"&gt;</code>. Server logs show the delete arriving as a GET with the fields in the URL. What happened?</p>',
      choices: [
        {
          id: "a",
          text: "formmethod is only read when the form has no method of its own, so the form's POST was ignored by mistake.",
          why: "The submitter's attribute is used whenever it is present, and it was. The surprise is what its invalid value means.",
        },
        {
          id: "b",
          text: "Browsers send DELETE from forms, but proxies rewrite DELETE requests that carry a body into GET.",
          why: "Forms never send DELETE. The browser itself chose GET before any proxy was involved.",
        },
        {
          id: "c",
          text: "delete is not a form method; the invalid value means GET even though the form says POST.",
          why: "Right. HTML forms know get, post and dialog. The invalid value default of formmethod is GET, and the submitter's value wins over the form's.",
        },
        {
          id: "d",
          text: "formaction always turns the submission into a GET, because it is treated like following a link.",
          why: "formaction only changes the URL. A button with formaction and no formmethod still uses the form's POST.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlfd-submit-vs-requestsubmit",
      chapter: "html-forms-depth",
      level: "intermediate",
      skill: "concept",
      section: "submitting-from-script-submit-event-requestsubmit-and-submit",
      kind: "single",
      prompt:
        "<p>A single-page app intercepts its form with a <code>submit</code> listener that calls <code>preventDefault()</code> and sends the data with <code>fetch</code>. A new keyboard shortcut calls <code>form.submit()</code>, and pressing it causes a full page load with an empty required field sent. Which statement explains both symptoms?</p>",
      choices: [
        {
          id: "a",
          text: "submit() fires the submit event only after the request is sent, so preventDefault() comes too late to stop it.",
          why: "submit() does not fire the submit event at all, before or after. That is why the listener never ran.",
        },
        {
          id: "b",
          text: "submit() skips both the checks and the submit event, so neither the validation nor the listener runs.",
          why: "Right. requestSubmit() behaves like a button press, with checks and the event; submit() joins the process after both.",
        },
        {
          id: "c",
          text: "submit() runs the checks, but keyboard shortcuts are not trusted input, so the browser hides the error.",
          why: "submit() never runs the checks, whoever calls it. And the missing listener call is not about trusted input.",
        },
        {
          id: "d",
          text: "submit() needs a submitter argument; without one it falls back to the default button and its formaction.",
          why: "That describes neither method. submit() takes no argument and sends no button; requestSubmit() takes an optional submitter.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlfd-encoding-choice",
      chapter: "html-forms-depth",
      level: "intermediate",
      skill: "tradeoff",
      section: "three-encodings-three-request-bodies",
      kind: "single",
      prompt:
        '<p>A settings page posts 30 short text and checkbox fields and no files. A teammate suggests making it <code>multipart/form-data</code> "so it is ready for uploads later". What is the honest trade-off?</p>',
      choices: [
        {
          id: "a",
          text: "None: multipart is the modern default and is smaller than urlencoded for any form with more than ten fields.",
          why: "Each multipart part carries its own boundary line and headers, so many short fields make the body larger, not smaller.",
        },
        {
          id: "b",
          text: "Multipart would escape every value with percent signs, which makes the short fields about three times larger.",
          why: "It is the other way round: multipart sends values raw. The cost is the per-part headers, not escaping.",
        },
        {
          id: "c",
          text: "Multipart adds a boundary and headers to every part, so this body grows; urlencoded suits it until a file appears.",
          why: "Right. Urlencoded is compact for short text; multipart wins only when raw bytes, such as a file, would otherwise be escaped.",
        },
        {
          id: "d",
          text: "Multipart drops unchecked checkboxes while urlencoded sends them as off, so the server logic would change.",
          why: "Unchecked checkboxes send nothing in every encoding. The encoding only changes how the same entry list is written.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlfd-empty-file-part",
      chapter: "html-forms-depth",
      level: "intermediate",
      skill: "diagnose",
      section: "file-uploads-what-the-browser-sends-and-what-it-does-not",
      kind: "single",
      prompt:
        '<p>A multipart form has an optional <code>&lt;input type="file" name="cv"&gt;</code>. The server code says "if the request has a <code>cv</code> part, save the upload", and it keeps saving empty files for users who attached nothing. Why?</p>',
      choices: [
        {
          id: "a",
          text: "Browsers send a placeholder file containing the input's label text when no file is chosen.",
          why: "No placeholder content is sent. The part exists, but its file name is empty and it has no bytes.",
        },
        {
          id: "b",
          text: "The file input is required by default, so the browser attaches the user's last chosen file again.",
          why: "File inputs are optional unless marked required, and browsers never reuse a file the user did not pick.",
        },
        {
          id: "c",
          text: "An unselected file input is sent only with multiple; without it, the part appears because of a framework bug.",
          why: "The part appears in every browser, with or without multiple. It is the standard behaviour, not a framework bug.",
        },
        {
          id: "d",
          text: 'An empty file input still sends a part: filename="", type application/octet-stream, no bytes.',
          why: "Right. The field is part of the entry list even when empty, so the server must check for an empty name or zero size.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlfd-submission-order",
      chapter: "html-forms-depth",
      level: "intermediate",
      skill: "sequence",
      section: "submitting-from-script-submit-event-requestsubmit-and-submit",
      kind: "order",
      prompt:
        "<p>A user presses a submit button on a form with no <code>novalidate</code>. Put what the browser does in order, from the checks to the request.</p>",
      items: [
        { id: "checks", text: "Check every field, firing invalid on failures and stopping if any fail." },
        { id: "submit", text: "Fire the cancelable submit event, with event.submitter set to the button." },
        { id: "formdata", text: "Build the entry list and fire the formdata event with it." },
        { id: "send", text: "Encode the list for the method and enctype and send the request." },
      ],
      why: "The checks come first so that an invalid form never reaches submit listeners. The submit event comes before the entry list, so cancelling it stops the work. The formdata event exposes the finished list before it is encoded, and only then is the request sent.",
    },
  ],
};
