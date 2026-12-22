import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "todo-derived-count",
      chapter: "guided-project-todo",
      level: "beginner",
      skill: "concept",
      section: "plan-the-state-before-the-markup",
      kind: "single",
      prompt:
        "<p>A teammate adds <code>remaining: 3</code> to the to-do app's state and updates it by hand in the add, toggle and delete branches of <code>update</code>. What is the best review comment?</p>",
      choices: [
        {
          id: "a",
          text: "Fine, as long as clearCompleted and every future action also update it.",
          why: "That fixes today's gap and leaves the real problem: every future action must remember a second copy of a fact the todos array already holds.",
        },
        {
          id: "b",
          text: "Keep it, but save it to localStorage too so it survives a reload.",
          why: "Saving a second copy makes it worse: a stored count can disagree with the stored list after any bug or older version.",
        },
        {
          id: "c",
          text: "Remove it and compute it in view from todos.",
          why: "The count is a function of todos. Computing it on every render means it can never drift, which is the point of a single source of truth.",
        },
        {
          id: "d",
          text: "Move it into the DOM as a data attribute on the counter element, where render can read it back.",
          why: "Then the page becomes a source of data, which breaks the rule that the page is only a picture of the state.",
        },
      ],
      answer: "c",
    },
    {
      id: "todo-mutating-toggle",
      chapter: "guided-project-todo",
      level: "beginner",
      skill: "diagnose",
      section: "every-change-is-a-pure-function",
      kind: "single",
      prompt:
        "<p>Someone rewrites the toggle branch as <code>const t = state.todos.find((x) =&gt; x.id === action.id); t.done = !t.done; return { ...state };</code>. The checkbox ticks on screen, but after a reload the task is not done. <code>dispatch</code> saves only when <code>next.todos !== before.todos</code>. Why was it lost?</p>",
      choices: [
        {
          id: "a",
          text: "The todos array is the same one, so dispatch skipped the save.",
          why: "Right. The change was made inside the old array, so next.todos === before.todos and dispatch decided nothing worth saving had happened.",
        },
        {
          id: "b",
          text: "find returns a copy of the task, so the change never reached the array that gets saved.",
          why: "find returns the object itself, not a copy. The mutation did reach the array, which is exactly why the old state changed too.",
        },
        {
          id: "c",
          text: "localStorage cannot store booleans, so the done field was dropped from the saved JSON.",
          why: "The whole list is saved as a JSON string, and JSON keeps booleans. Here the save never ran at all.",
        },
        {
          id: "d",
          text: "render read the checkbox before update ran and saved the old value.",
          why: "render never reads the page and never saves. The save decision is made in dispatch by comparing the arrays.",
        },
      ],
      answer: "a",
    },
    {
      id: "todo-label-double-click",
      chapter: "guided-project-todo",
      level: "beginner",
      skill: "diagnose",
      section: "events-one-listener-on-the-list",
      kind: "single",
      prompt:
        "<p>An early version has a delegated <code>click</code> listener on the list that flips a task's <code>done</code> whenever a click lands inside its row's <code>&lt;label&gt;</code> or checkbox, then updates the count text (it does not rebuild the rows). Clicking the checkbox changes the count, but clicking the task's text leaves the count where it was. What is happening?</p>",
      choices: [
        {
          id: "a",
          text: "Labels do not fire click events, so the click on the text never reaches the list.",
          why: "Labels do fire click. The problem is the opposite: more clicks arrive than the listener expects.",
        },
        {
          id: "b",
          text: "A second click follows on the checkbox, so done flips twice.",
          why: "Clicking a label sends a synthetic click to its control. Both clicks bubble to the list, and the two flips cancel out. A change listener fires once, only when the box really changed.",
        },
        {
          id: "c",
          text: "The checkbox's own default action unticks the box again after the listener has run.",
          why: "The box is ticked once, by the label's synthetic click. The extra flip is in the state, from the listener running twice.",
        },
        {
          id: "d",
          text: "preventDefault was not called, so the browser reloaded the page and the state reset.",
          why: "A label click has no navigation or submit to prevent. The page stays, and the listener simply runs twice.",
        },
      ],
      answer: "b",
    },
    {
      id: "todo-focus-after-delete",
      chapter: "guided-project-todo",
      level: "beginner",
      skill: "tradeoff",
      section: "keyboard-and-screen-readers",
      kind: "single",
      prompt:
        "<p>A keyboard user presses Delete on the second of five tasks. The render removes the row, including the button that had focus. Where should the app put focus?</p>",
      choices: [
        {
          id: "a",
          text: "Nowhere: the browser moves focus on to the next control in the list by itself.",
          why: "When the focused element is removed, focus falls to the document body, so the next Tab starts again from the top of the page.",
        },
        {
          id: "b",
          text: "The New task field at the top, every time.",
          why: "Safe when the list is empty, but deleting several tasks in a row would mean tabbing back down the list after each one.",
        },
        {
          id: "c",
          text: "The row that took its place, else the one before, else the New task field.",
          why: "The user stays where they were working, can delete again straight away, and the fallbacks cover the last row and an empty list.",
        },
        {
          id: "d",
          text: "The live region, so the screen reader reads out the announcement about the delete.",
          why: "A live region is read out without focus, and it is not a control. Focusing it strands keyboard users in text.",
        },
      ],
      answer: "c",
    },
    {
      id: "todo-storage-failures",
      chapter: "guided-project-todo",
      level: "beginner",
      skill: "diagnose",
      section: "saving-to-localstorage-and-when-it-fails",
      kind: "multi",
      prompt:
        "<p>You are reviewing the app's <code>save</code> and <code>load</code>. Which of these can really happen, and so must be handled? Pick every one that applies.</p>",
      choices: [
        {
          id: "a",
          text: "setItem throws because the origin's storage quota is full.",
          why: "Real: the write is refused with an exception, usually named QuotaExceededError, and the save did not happen.",
        },
        {
          id: "b",
          text: "Merely reading window.localStorage throws because the user blocked site data.",
          why: "Real in some browsers: a SecurityError is thrown by the property read itself, so the read belongs inside the try.",
        },
        {
          id: "c",
          text: "getItem returns a string that JSON.parse rejects.",
          why: "Real: the stored text may be cut off, hand-edited or from an older version, and JSON.parse throws a SyntaxError on it.",
        },
        {
          id: "d",
          text: "setItem stores the todos array as an object, so it must not be passed through JSON.",
          why: "Not real: Web Storage keeps strings only. Passing an array stores its toString, which loses the objects, so JSON is required.",
        },
        {
          id: "e",
          text: "setItem returns false when the write fails, and the app must check it.",
          why: "Not real: setItem returns undefined. Failure is reported only by throwing, which is why the call sits in a try.",
        },
      ],
      answers: ["a", "b", "c"],
    },
    {
      id: "todo-index-as-id",
      chapter: "guided-project-todo",
      level: "beginner",
      skill: "tradeoff",
      section: "ids-that-survive-a-reload",
      kind: "single",
      prompt:
        "<p>To save typing, a teammate proposes giving each row <code>data-id</code> equal to its position in the visible list, and deleting with <code>todos.splice(index, 1)</code>. What breaks first?</p>",
      choices: [
        {
          id: "a",
          text: "Nothing: positions are unique, so they work as ids.",
          why: "They are unique at one moment only. A filter or a delete changes which task sits at each position.",
        },
        {
          id: "b",
          text: "Saving: positions are numbers, and localStorage keeps only strings.",
          why: "Numbers save fine as JSON. The problem is what the number means, not whether it can be stored.",
        },
        {
          id: "c",
          text: "Under a filter, Delete can remove a different task.",
          why: "Visible positions and array positions differ as soon as a filter hides a task, so the wrong task is deleted. An id names one task for its whole life.",
        },
        {
          id: "d",
          text: "Rendering: two rows on screen would end up sharing the same position.",
          why: "Rows in one render have different positions. The trouble comes when the position is used later, against a different list.",
        },
      ],
      answer: "c",
    },
    {
      id: "todo-loop-order",
      chapter: "guided-project-todo",
      level: "beginner",
      skill: "sequence",
      section: "events-one-listener-on-the-list",
      kind: "order",
      prompt:
        "<p>A keyboard user presses Space on a task's checkbox. Put the steps of the state, render, events loop in the order the app runs them.</p>",
      items: [
        { id: "change", text: "The browser ticks the box and fires change, which bubbles to the list." },
        { id: "action", text: "The list's listener finds the row's id and builds a toggle action." },
        { id: "update", text: "update returns a new state with that task's done flipped." },
        { id: "save", text: "save writes the new todos to localStorage inside a try." },
        { id: "render", text: "render replaces the rows from view(state)." },
        { id: "focus", text: "Focus goes back to the new checkbox and the live region announces the change." },
      ],
      why: "Events only produce actions; update is the one place state changes; side effects follow from the new state. Focus can be restored only after render, because the element to focus does not exist before it.",
    },
  ],
};
