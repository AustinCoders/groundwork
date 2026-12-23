import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlform-id-without-name",
      chapter: "html-forms-basics",
      level: "beginner",
      skill: "diagnose",
      section: "a-form-collects-named-values-and-sends-them",
      kind: "single",
      prompt:
        '<p>A signup form has <code>&lt;label for="email"&gt;Email&lt;/label&gt;&lt;input id="email" type="email"&gt;</code>. The label works, a script can read the value, but the server never receives an email field. What is wrong?</p>',
      choices: [
        {
          id: "a",
          text: "The input has no name attribute, so the browser leaves it out of the submission.",
          why: "Right. The id is for the page (labels, CSS, scripts); the name is the key the value is sent under. A field with no name is never sent.",
        },
        {
          id: "b",
          text: "Email fields are only sent when the form uses POST with multipart encoding.",
          why: "Email fields are sent with any method and either encoding. Only file inputs need multipart/form-data to send their contents.",
        },
        {
          id: "c",
          text: "The label's for attribute takes the field over, so its value is sent as the label text.",
          why: "A label gives the field its accessible name and a click target. It has no effect on what the field submits.",
        },
        {
          id: "d",
          text: "The browser sends the id as the key, and the server is looking for a different key.",
          why: "Browsers never use the id as the submission key. Without a name there is no pair at all, under any key.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlform-get-action-query",
      chapter: "html-forms-basics",
      level: "beginner",
      skill: "diagnose",
      section: "action-and-method-where-and-how-it-is-sent",
      kind: "single",
      prompt:
        '<p>A search form is written <code>&lt;form action="/search?lang=en"&gt;&lt;input name="q"&gt;&lt;button&gt;Go&lt;/button&gt;&lt;/form&gt;</code>. Searching for <code>chai</code> loads <code>/search?q=chai</code> and the results come back in the wrong language. Which change fixes it?</p>',
      choices: [
        {
          id: "a",
          text: "Write the action as /search?lang=en&amp; so the browser appends the new pairs after it.",
          why: "A trailing &amp; changes nothing: a GET submission replaces the whole query of the action URL, whatever it ends with.",
        },
        {
          id: "b",
          text: 'Add method="get" explicitly, since only the default method throws the query away.',
          why: "get is the default, so writing it explicitly behaves exactly the same way and still replaces the query.",
        },
        {
          id: "c",
          text: 'Move lang into the form as a hidden field: name="lang" value="en".',
          why: "Right. GET discards any query in the action and writes the form's pairs in its place, so a fixed value has to be one of those pairs.",
        },
        {
          id: "d",
          text: "Put lang=en in the fragment instead, as /search#lang=en, which the server then reads.",
          why: "The fragment is kept by the browser, but it is never sent to the server, so the server still cannot see lang.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlform-get-or-post",
      chapter: "html-forms-basics",
      level: "beginner",
      skill: "tradeoff",
      section: "action-and-method-where-and-how-it-is-sent",
      kind: "single",
      prompt:
        '<p>A shop has two new forms: one filters the product list by price and colour, the other changes the account\'s email address. A teammate wants POST for both, "because POST is more secure". What is the better choice and reason?</p>',
      choices: [
        {
          id: "a",
          text: "POST for both: the body is encrypted, while the URL is sent as plain text even on HTTPS.",
          why: "HTTPS encrypts the URL's path and query and the body alike. POST does not add encryption; it only moves the data out of the URL.",
        },
        {
          id: "b",
          text: "GET to filter, so results can be bookmarked; POST to change the email, a change of data.",
          why: "Right. Reading uses GET and gets a shareable URL; a change uses POST, which keeps the data out of history and logs and warns before resending.",
        },
        {
          id: "c",
          text: "GET for both: forms are simpler that way, and the server can read either method the same.",
          why: "A change sent by GET lands in history and logs and is repeated by any reload or prefetch. Changes belong in POST.",
        },
        {
          id: "d",
          text: "POST for the filter, since it has several fields, and GET for the single email field.",
          why: "The number of fields does not decide the method. What matters is whether submitting only reads or changes something.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlform-what-is-sent",
      chapter: "html-forms-basics",
      level: "beginner",
      skill: "concept",
      section: "what-gets-submitted-name-and-value-pairs",
      kind: "multi",
      prompt:
        '<p>A form holds the fields below and is submitted with its only button, <code>&lt;button type="submit"&gt;Send&lt;/button&gt;</code>, which has no name. Which pairs are in the submission? Choose every one that is sent.</p>',
      choices: [
        {
          id: "a",
          text: '<code>q=</code> from an empty <code>&lt;input name="q"&gt;</code>',
          why: "Sent. Text fields always count, even empty, so the server sees q with an empty value.",
        },
        {
          id: "b",
          text: '<code>hot=on</code> from a checked <code>&lt;input type="checkbox" name="hot"&gt;</code>',
          why: "Sent. A checked box with no value attribute sends the value on.",
        },
        {
          id: "c",
          text: '<code>iced=off</code> from an unchecked <code>&lt;input type="checkbox" name="iced"&gt;</code>',
          why: "Not sent. An unchecked box adds no pair at all; HTML has no off value for it.",
        },
        {
          id: "d",
          text: '<code>city=Pune</code> from <code>&lt;input name="city" value="Pune" disabled&gt;</code>',
          why: "Not sent. Disabled fields are always left out of the submission, whatever they hold.",
        },
        {
          id: "e",
          text: '<code>plan=free</code> from <code>&lt;input name="plan" value="free" readonly&gt;</code>',
          why: "Sent. A readonly field cannot be edited, but its value still goes with the form.",
        },
      ],
      answers: ["a", "b", "e"],
    },
    {
      id: "htmlform-radio-names",
      chapter: "html-forms-basics",
      level: "beginner",
      skill: "diagnose",
      section: "input-types-at-a-beginner-level",
      kind: "single",
      prompt:
        '<p>A size picker is written as three radios: <code>name="small"</code>, <code>name="medium"</code> and <code>name="large"</code>, each with a label. Users report they can select all three, and once one is picked it cannot be unpicked. What fixes it?</p>',
      choices: [
        {
          id: "a",
          text: "Wrap the three radios in a fieldset, which is what joins radio buttons into one group.",
          why: "A fieldset and legend give the group a caption for screen readers, but they do not group radios. Only the shared name does.",
        },
        {
          id: "b",
          text: "Give the three radios the same id, so the browser knows they belong to one question.",
          why: "Ids must be unique on a page, and they play no part in grouping. Duplicate ids also break the labels.",
        },
        {
          id: "c",
          text: "Switch them to checkboxes, since radio buttons cannot be unpicked once chosen anyway.",
          why: "Checkboxes allow several choices, which is the opposite of a size picker. Radios are right once they are grouped.",
        },
        {
          id: "d",
          text: 'Give all three name="size" and the values s, m and l, so they form one group.',
          why: "Right. Radios with the same name form a group where checking one unchecks the others, and the value says which was chosen.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlform-button-default",
      chapter: "html-forms-basics",
      level: "beginner",
      skill: "diagnose",
      section: "buttons-submit-is-the-default",
      kind: "single",
      prompt:
        '<p>Inside a checkout form, <code>&lt;button onclick="addAddress()"&gt;Add another address&lt;/button&gt;</code> adds a new set of fields, and then the page reloads and the new fields vanish. What is happening?</p>',
      choices: [
        {
          id: "a",
          text: "addAddress throws an error after it adds the fields, and a script error reloads the page.",
          why: "Script errors are reported in the console; they never reload the page. The reload is a form submission.",
        },
        {
          id: "b",
          text: "The button has no type, so it is a submit button: after the handler runs, the form submits.",
          why: 'Right. A button\'s default type is submit. Adding type="button" leaves only the click handler.',
        },
        {
          id: "c",
          text: "Inline onclick handlers run after the default action, so the page has gone before they finish.",
          why: "Click handlers run before the default action. The fields are added, and then the submission loads a new page.",
        },
        {
          id: "d",
          text: "Changing the number of fields in a form makes the browser re-render it from the server.",
          why: "Adding fields to the DOM never triggers a reload. Only the submission, caused by the default button type, does.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlform-disabled-or-readonly",
      chapter: "html-forms-basics",
      level: "beginner",
      skill: "tradeoff",
      section: "disabled-and-readonly-what-each-one-sends",
      kind: "single",
      prompt:
        "<p>An upgrade form shows the user's current plan, <code>free</code>, in a text field they must not edit, and the server needs that value to work out the upgrade price. Which attribute fits, and what must the server still do?</p>",
      choices: [
        {
          id: "a",
          text: "disabled: the field cannot change, so the server can trust whatever value arrives.",
          why: "A disabled field is not sent at all, so the server would get no plan. And no attribute makes a value trustworthy.",
        },
        {
          id: "b",
          text: 'type="hidden": hidden values cannot be edited, so the server can rely on them.',
          why: "Hidden fields are easy to change in the developer tools, and the user would no longer see their plan either.",
        },
        {
          id: "c",
          text: "readonly: the value is sent, but the server must look up the plan itself, not trust it.",
          why: "Right. readonly fields are visible, focusable and submitted. Any submitted value can be edited, so the price comes from the server's own record.",
        },
        {
          id: "d",
          text: "readonly together with required, so the browser rejects any value that was changed.",
          why: "Readonly fields are barred from validation, so required does nothing here, and the browser never knows the original value.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlform-submit-order",
      chapter: "html-forms-basics",
      level: "beginner",
      skill: "sequence",
      section: "a-form-collects-named-values-and-sends-them",
      kind: "order",
      prompt:
        "<p>A user presses the submit button of a GET search form whose fields are all valid, and no script cancels anything. Put what the browser does in order.</p>",
      items: [
        { id: "check", text: "Checks the fields against their validation attributes." },
        { id: "event", text: "Fires the <code>submit</code> event on the form." },
        { id: "list", text: "Builds the list of name and value pairs from the named, enabled fields." },
        { id: "encode", text: "Encodes the pairs as <code>q=masala+chai&amp;size=l</code>." },
        { id: "load", text: "Loads the action URL with that text as its query." },
      ],
      why: "Validation comes first, because a failing field stops everything and no submit event fires. The submit event comes next so a script can still cancel it. Only then is the entry list built, encoded and, for GET, written into the URL that the browser loads.",
    },
  ],
};
