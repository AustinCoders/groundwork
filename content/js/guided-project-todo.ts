import type { Chapter } from "../types";

export const guidedProjectTodo: Chapter = {
  id: "guided-project-todo",
  num: "B17",
  title: "Guided project: build a to-do app",
  short: "Guided project",
  levels: ["beginner"],
  prerequisites: ["functions-basics", "objects-arrays-basics", "closures", "dom-events", "basic-async", "errors-tools"],
  practice: ["ex-todo-more-actions", "ex-todo-toggle", "ex-todo-filter", "ex-todo-storage", "ex-todo-next-id"],
  ready: true,
  subtitle: "State, render, events: the loop every interface runs, built once by hand.",
  body: `<h3>What you are building, and the loop behind it</h3>
<p>
  A to-do list you can add to, tick off, rename, filter and delete, that
  is still there after a reload, that works with only a keyboard, and that
  tells a screen reader what just happened. No framework and no build step:
  one HTML page and one script.
</p>
<p>
  Most to-do tutorials reach into the page from every handler: find the
  row, flip a class, fix a counter. Soon the counter says 3 while the
  list shows 2. This chapter
  builds it the way interface libraries work underneath: keep the data in
  one place, draw the page from it, and let events only ask for the data
  to change. Most of the pieces come from earlier chapters; the three
  that are new here (moving focus, live regions and
  <code>localStorage</code>) are taught when the app needs them. Here is
  where the others were taught:
</p>
<ul>
  <li><a href="/notes/objects-arrays-basics#copying-without-mutating">Objects and arrays</a>: spread, <code>map</code> and <code>filter</code> to build a changed copy.</li>
  <li><a href="/notes/functions-basics#pure-functions-and-side-effects">Functions</a>: pure functions, and where side effects belong.</li>
  <li><a href="/notes/closures#private-state-and-the-module-pattern">Closures</a>: a counter that only one function can touch.</li>
  <li><a href="/notes/dom-events#delegation-one-listener-for-many-children">DOM and events</a>: delegation, <code>closest</code>, and <a href="/notes/dom-events#textcontent-innerhtml-and-xss">why text goes in with <code>textContent</code></a>.</li>
  <li><a href="/notes/basic-async#fetch-at-a-basic-level">Callbacks and promises</a>: <code>JSON.stringify</code> and <code>JSON.parse</code>.</li>
  <li><a href="/notes/errors-tools#try-catch-and-finally">Errors and tools</a>: <code>try</code>/<code>catch</code> around the calls that can fail.</li>
</ul>

<figure>
  <svg viewBox="0 0 680 410" class="dg" role="img" aria-label="The state, render, events loop: state goes through a pure view function and render to the page; a user event reaches a listener, which builds an action; a pure update function turns the old state and the action into the next state; save writes the todos to localStorage, and load reads them once at startup">
    <g class="rough">
      <rect class="boxy" x="250" y="16" width="180" height="62" rx="8" />
      <rect class="boxg" x="470" y="110" width="190" height="56" rx="8" />
      <rect class="box" x="470" y="250" width="190" height="56" rx="8" />
      <rect class="box" x="250" y="334" width="180" height="56" rx="8" />
      <rect class="box" x="20" y="250" width="190" height="56" rx="8" />
      <rect class="boxg" x="20" y="110" width="190" height="56" rx="8" />
      <rect class="box dash" x="262" y="176" width="156" height="58" rx="8" />
    </g>
    <text class="lbl" x="340" y="42" text-anchor="middle">state</text>
    <text class="sm" x="340" y="62" text-anchor="middle">{ todos, filter, editingId }</text>
    <text class="lbl gr" x="565" y="134" text-anchor="middle">view(state)</text>
    <text class="sm" x="565" y="154" text-anchor="middle">pure: what to draw</text>
    <text class="lbl" x="565" y="274" text-anchor="middle">render()</text>
    <text class="sm" x="565" y="294" text-anchor="middle">the only DOM writer</text>
    <text class="lbl" x="340" y="358" text-anchor="middle">listener</text>
    <text class="sm" x="340" y="378" text-anchor="middle">click, change, submit</text>
    <text class="lbl" x="115" y="274" text-anchor="middle">action</text>
    <text class="sm" x="115" y="294" text-anchor="middle">{ type: "toggle", id }</text>
    <text class="lbl gr" x="115" y="134" text-anchor="middle">update(state, action)</text>
    <text class="sm" x="115" y="154" text-anchor="middle">pure: the next state</text>
    <text class="lbl" x="340" y="202" text-anchor="middle">localStorage</text>
    <text class="sm" x="340" y="222" text-anchor="middle">a copy, not the truth</text>
    <line class="ln" x1="430" y1="56" x2="510" y2="108" marker-end="url(#arrow)" />
    <line class="ln" x1="565" y1="166" x2="565" y2="248" marker-end="url(#arrow)" />
    <line class="lnr" x1="500" y1="306" x2="432" y2="350" marker-end="url(#arrow)" />
    <line class="ln" x1="250" y1="350" x2="180" y2="308" marker-end="url(#arrow)" />
    <line class="ln" x1="115" y1="250" x2="115" y2="168" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="108" x2="250" y2="58" marker-end="url(#arrow)" />
    <line class="ln dash" x1="320" y1="80" x2="320" y2="174" marker-end="url(#arrow)" />
    <line class="ln dash" x1="360" y1="174" x2="360" y2="82" marker-end="url(#arrow)" />
    <text class="sm" x="314" y="132" text-anchor="end">save</text>
    <text class="sm" x="366" y="132">load, once</text>
    <text class="sm rd" x="470" y="345">the user acts</text>
    <text class="sm" x="128" y="215">dispatch</text>
  </svg>
  <figcaption>The whole app is this loop. Only two boxes touch the outside world: render writes the page and save writes storage. The two green boxes are pure functions, so they can be tested without a browser. The page is never read back as data.</figcaption>
</figure>

<p>
  Read it clockwise from the top. A listener turns what the user did into
  an <b>action</b>, a small object saying what was asked for, and
  <code>update</code> turns the old state and that action into the next
  state. Storage hangs off the side.
</p>

<p>The sections follow the build order; each step runs before the next starts:</p>
<ol>
  <li>Write down the state, and nothing that can be computed from it.</li>
  <li>Write <code>update</code> and drive it from a list of actions in the console. No page yet.</li>
  <li>Write <code>view</code>, the derived values, the same way.</li>
  <li>Write the static HTML, then <code>render</code>, and call it once with hand-made state.</li>
  <li>Add the listeners and <code>dispatch</code>: now it is an app.</li>
  <li>Add editing, then the filters.</li>
  <li>Fix focus and announcements, testing with the keyboard only.</li>
  <li>Save and load, then make the ids survive a reload.</li>
</ol>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The state is the
  truth and the page is a picture of it. Handlers never edit the
  picture; they ask for new state, and the picture is redrawn."
</div>

<h3>The finished app, to try first</h3>
<p>
  Here is where you will end up. Every section below builds one part of
  it. The demo runs the same functions you will read, written with
  <code>var</code> and <code>Object.assign</code> so it can sit safely
  inside this page. Try it with
  the mouse, then put the mouse down: <kbd>Tab</kbd> to move,
  <kbd>Space</kbd> to tick, <kbd>Enter</kbd> to add or save,
  <kbd>Escape</kbd> to cancel an edit. The panel under the app prints
  the action and the state after every change, so you can watch the loop
  turn.
</p>

<div class="demo">
  <div class="demo__bar">A to-do app in one loop</div>
  <div class="demo__body">
    <div class="dom-sandbox" id="gtd-app">
      <form id="gtd-new" style="flex-wrap:wrap;align-items:center;margin-bottom:10px">
        <label for="gtd-title">New task</label>
        <input id="gtd-title" type="text" autocomplete="off" />
        <button class="btn" type="submit">Add</button>
      </form>
      <div id="gtd-filters" role="group" aria-label="Show tasks" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
        <button class="btn" type="button" data-filter="all" aria-pressed="true">All</button>
        <button class="btn" type="button" data-filter="active" aria-pressed="false">Active</button>
        <button class="btn" type="button" data-filter="completed" aria-pressed="false">Completed</button>
      </div>
      <ul id="gtd-list" aria-label="Tasks" style="list-style:none;padding-left:0"></ul>
      <p id="gtd-empty"></p>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <p id="gtd-count" style="margin:0"></p>
        <button class="btn" type="button" id="gtd-clear">Clear completed</button>
      </div>
      <p id="gtd-note" style="margin-top:8px"></p>
      <p id="gtd-live" role="status" class="visually-hidden"></p>
    </div>
    <div class="demo__ctl">
      <label class="ev-check"><input type="checkbox" id="gtd-full" /> Pretend localStorage is full</label>
      <button class="btn btn--ghost" id="gtd-reset" type="button">Reset the demo</button>
    </div>
    <p class="demo__note">Reload the page and the list comes back from localStorage. Tick "Pretend localStorage is full" and change something: the app keeps working in memory and says it could not save. Try a title like &lt;img src=x onerror=alert(1)&gt;: it shows as text.</p>
    <div class="demo__term" id="gtd-log"></div>
  </div>
</div>
<script>
(function () {
  var root = document.getElementById("gtd-app");
  if (!root) return;
  if (root.dataset.demoInit) return;
  root.dataset.demoInit = "1";

  var KEY = "groundwork:guided-todo:v1";
  var form = document.getElementById("gtd-new");
  var input = document.getElementById("gtd-title");
  var list = document.getElementById("gtd-list");
  var filters = document.getElementById("gtd-filters");
  var countEl = document.getElementById("gtd-count");
  var emptyEl = document.getElementById("gtd-empty");
  var clearBtn = document.getElementById("gtd-clear");
  var live = document.getElementById("gtd-live");
  var note = document.getElementById("gtd-note");
  var full = document.getElementById("gtd-full");
  var logEl = document.getElementById("gtd-log");
  var resetBtn = document.getElementById("gtd-reset");

  var SEED = [
    { id: "t1", title: "Add a task with only the keyboard", done: false },
    { id: "t2", title: "Tick this one off, then delete it", done: false },
    { id: "t3", title: "Read the section on state", done: true }
  ];

  function update(state, action) {
    switch (action.type) {
      case "add": {
        var title = action.title.trim();
        if (title === "") return state;
        return Object.assign({}, state, { todos: state.todos.concat([{ id: action.id, title: title, done: false }]) });
      }
      case "toggle":
        return Object.assign({}, state, { todos: state.todos.map(function (t) {
          return t.id === action.id ? Object.assign({}, t, { done: !t.done }) : t;
        }) });
      case "delete":
        return Object.assign({}, state, { todos: state.todos.filter(function (t) { return t.id !== action.id; }) });
      case "clearCompleted":
        return Object.assign({}, state, { todos: state.todos.filter(function (t) { return !t.done; }) });
      case "filter":
        return Object.assign({}, state, { filter: action.filter });
      case "startEdit":
        return Object.assign({}, state, { editingId: action.id });
      case "cancelEdit":
        return Object.assign({}, state, { editingId: null });
      case "saveEdit": {
        var next = action.title.trim();
        if (next === "") return Object.assign({}, state, { editingId: null });
        return Object.assign({}, state, { editingId: null, todos: state.todos.map(function (t) {
          return t.id === action.id ? Object.assign({}, t, { title: next }) : t;
        }) });
      }
      default:
        return state;
    }
  }

  function plural(n) { return n + (n === 1 ? " task" : " tasks"); }

  function view(state) {
    var visible = state.todos.filter(function (t) {
      if (state.filter === "active") return !t.done;
      if (state.filter === "completed") return t.done;
      return true;
    });
    var remaining = state.todos.filter(function (t) { return !t.done; }).length;
    var emptyText = "";
    if (state.todos.length === 0) emptyText = "Nothing to do. Add a task above.";
    else if (visible.length === 0) emptyText = "No " + state.filter + " tasks.";
    return { visible: visible, remaining: remaining, countText: plural(remaining) + " left", emptyText: emptyText };
  }

  function isTodo(t) {
    return t !== null && typeof t === "object" &&
      typeof t.id === "string" && typeof t.title === "string" && typeof t.done === "boolean";
  }

  function deserialize(raw) {
    if (raw === null) return [];
    var data;
    try { data = JSON.parse(raw); } catch (e) { return []; }
    if (Array.isArray(data)) data = { version: 1, todos: data };
    if (!data || data.version !== 1 || !Array.isArray(data.todos)) return [];
    return data.todos.filter(isTodo);
  }

  function serialise(todos) {
    return JSON.stringify({ version: 1, todos: todos });
  }

  function storage() {
    try { return window.localStorage; } catch (e) { return null; }
  }

  function save(todos) {
    try {
      var store = storage();
      if (!store) throw new Error("localStorage is not available");
      if (full.checked) throw new DOMException("Simulated: the quota has been exceeded.", "QuotaExceededError");
      store.setItem(KEY, serialise(todos));
      note.textContent = "";
      return "saved";
    } catch (e) {
      note.textContent = "Could not save (" + e.name + "). The list still works, but changes will be lost when you leave this page.";
      return "not saved: " + e.name;
    }
  }

  function load() {
    try {
      var store = storage();
      if (!store) return null;
      var raw = store.getItem(KEY);
      return raw === null ? null : deserialize(raw);
    } catch (e) {
      return null;
    }
  }

  var lastNumber = 0;
  function rememberIds(todos) {
    todos.forEach(function (t) {
      if (/^t[0-9]+$/.test(t.id)) lastNumber = Math.max(lastNumber, Number(t.id.slice(1)));
    });
  }
  function nextId() { lastNumber += 1; return "t" + lastNumber; }

  function button(text, action, name) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.textContent = text;
    b.dataset.action = action;
    b.setAttribute("aria-label", text + " " + name);
    return b;
  }

  function row(todo, editing) {
    var li = document.createElement("li");
    li.dataset.id = todo.id;
    li.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:4px 0";
    if (editing) {
      var f = document.createElement("form");
      f.dataset.action = "saveEdit";
      f.style.cssText = "flex-wrap:wrap;align-items:center";
      var lab = document.createElement("label");
      lab.className = "visually-hidden";
      lab.htmlFor = "gtd-edit-" + todo.id;
      lab.textContent = "Edit task";
      var field = document.createElement("input");
      field.type = "text";
      field.id = "gtd-edit-" + todo.id;
      field.value = todo.title;
      field.dataset.role = "edit";
      var saveBtn = document.createElement("button");
      saveBtn.type = "submit";
      saveBtn.className = "btn";
      saveBtn.textContent = "Save";
      f.append(lab, field, saveBtn, button("Cancel", "cancelEdit", "editing " + todo.title));
      li.append(f);
      return li;
    }
    var box = document.createElement("input");
    box.type = "checkbox";
    box.id = "gtd-cb-" + todo.id;
    box.checked = todo.done;
    box.dataset.action = "toggle";
    var label = document.createElement("label");
    label.htmlFor = box.id;
    label.textContent = todo.title;
    label.style.flex = "1";
    if (todo.done) label.style.textDecoration = "line-through";
    li.append(box, label, button("Edit", "startEdit", todo.title), button("Delete", "delete", todo.title));
    return li;
  }

  var state = { todos: [], filter: "all", editingId: null };

  function render() {
    var v = view(state);
    list.replaceChildren.apply(list, v.visible.map(function (t) { return row(t, t.id === state.editingId); }));
    emptyEl.textContent = v.emptyText;
    countEl.textContent = v.countText;
    filters.querySelectorAll("button").forEach(function (b) {
      var on = b.dataset.filter === state.filter;
      b.setAttribute("aria-pressed", String(on));
      b.style.fontWeight = on ? "700" : "";
      b.style.textDecoration = on ? "underline" : "";
    });
  }

  function findRow(id) {
    for (var i = 0; i < list.children.length; i++) {
      if (list.children[i].dataset.id === id) return list.children[i];
    }
    return null;
  }

  function focusPart(li, part) {
    if (!li) return false;
    var el = li.querySelector('[data-action="' + part + '"], [data-role="' + part + '"]');
    if (!el) return false;
    el.focus();
    return true;
  }

  function restoreFocus(intent) {
    if (!intent) return;
    if (intent.id && focusPart(findRow(intent.id), intent.part)) return;
    if (typeof intent.index === "number" && list.children.length > 0) {
      var at = Math.min(intent.index, list.children.length - 1);
      if (focusPart(list.children[at], "toggle")) return;
    }
    input.focus();
  }

  function titleOf(s, id) {
    var t = s.todos.find(function (x) { return x.id === id; });
    return t ? t.title : "";
  }

  function describe(action, before, after) {
    var left = plural(view(after).remaining) + " left.";
    switch (action.type) {
      case "add": return "Added " + titleOf(after, action.id) + ". " + left;
      case "toggle": return titleOf(after, action.id) + (titleOf(after, action.id) && after.todos.find(function (t) { return t.id === action.id; }).done ? " done. " : " not done. ") + left;
      case "delete": return "Deleted " + titleOf(before, action.id) + ". " + left;
      case "clearCompleted": return "Cleared " + plural(before.todos.length - after.todos.length) + ". " + left;
      case "filter": return "Showing " + action.filter + " tasks: " + view(after).visible.length + ".";
      case "saveEdit":
        return titleOf(before, action.id) === titleOf(after, action.id) ? "Title not changed." : "Renamed to " + titleOf(after, action.id) + ".";
      default: return "";
    }
  }

  function showLog(action, saved) {
    var lines = ["dispatch " + JSON.stringify(action)];
    if (saved) lines.push("  save: " + saved);
    lines.push("  filter: " + state.filter + ", editingId: " + state.editingId);
    if (state.todos.length === 0) lines.push("  todos: []");
    state.todos.forEach(function (t) {
      lines.push("  " + t.id + " " + (t.done ? "[x] " : "[ ] ") + JSON.stringify(t.title));
    });
    logEl.replaceChildren.apply(logEl, lines.map(function (text, i) {
      var div = document.createElement("div");
      div.className = i === 0 ? "ok" : "dim";
      div.textContent = text;
      return div;
    }));
  }

  function dispatch(action, intent) {
    var before = state;
    var next = update(state, action);
    if (next === state) return;
    state = next;
    var saved = next.todos !== before.todos ? save(state.todos) : "";
    render();
    restoreFocus(intent);
    var failed = saved.indexOf("not saved") === 0;
    live.textContent = describe(action, before, state) + (failed ? " Not saved." : "");
    showLog(action, saved);
  }

  function indexOf(li) {
    return Array.prototype.indexOf.call(list.children, li);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (input.value.trim() === "") {
      live.textContent = "Type a task first.";
      input.focus();
      return;
    }
    dispatch({ type: "add", id: nextId(), title: input.value });
    input.value = "";
  });

  list.addEventListener("change", function (e) {
    var box = e.target.closest('[data-action="toggle"]');
    if (!box) return;
    var li = box.closest("li");
    dispatch({ type: "toggle", id: li.dataset.id }, { id: li.dataset.id, part: "toggle", index: indexOf(li) });
  });

  list.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-action]");
    if (!btn) return;
    var li = btn.closest("li");
    var id = li.dataset.id;
    var act = btn.dataset.action;
    if (act === "delete") dispatch({ type: "delete", id: id }, { part: "toggle", index: indexOf(li) });
    else if (act === "startEdit") dispatch({ type: "startEdit", id: id }, { id: id, part: "edit" });
    else if (act === "cancelEdit") dispatch({ type: "cancelEdit" }, { id: id, part: "startEdit" });
  });

  list.addEventListener("submit", function (e) {
    var f = e.target.closest('form[data-action="saveEdit"]');
    if (!f) return;
    e.preventDefault();
    var id = f.closest("li").dataset.id;
    var field = f.querySelector('[data-role="edit"]');
    dispatch({ type: "saveEdit", id: id, title: field.value }, { id: id, part: "startEdit" });
  });

  list.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !e.target.closest('[data-role="edit"]')) return;
    var id = e.target.closest("li").dataset.id;
    dispatch({ type: "cancelEdit" }, { id: id, part: "startEdit" });
  });

  filters.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-filter]");
    if (!b) return;
    dispatch({ type: "filter", filter: b.dataset.filter });
  });

  clearBtn.addEventListener("click", function () {
    if (!state.todos.some(function (t) { return t.done; })) {
      live.textContent = "No completed tasks to clear.";
      return;
    }
    dispatch({ type: "clearCompleted" });
  });

  function start(todos, message) {
    state = { todos: todos, filter: "all", editingId: null };
    lastNumber = 0;
    rememberIds(state.todos);
    render();
    showLog({ type: "start" }, "");
    logEl.firstChild.textContent = message;
  }

  resetBtn.addEventListener("click", function () {
    try { var store = storage(); if (store) store.removeItem(KEY); } catch (e) {}
    full.checked = false;
    note.textContent = "";
    start(SEED.map(function (t) { return Object.assign({}, t); }), "reset: storage cleared, example tasks back");
  });

  var loaded = load();
  if (!storage()) note.textContent = "localStorage is blocked here, so the list lasts only until you leave the page.";
  if (loaded === null) start(SEED.map(function (t) { return Object.assign({}, t); }), "load: nothing saved yet, starting with example tasks");
  else start(loaded, "load: read " + plural(loaded.length) + " from localStorage");
})();
</script>

<h3>Plan the state before the markup</h3>
<p>
  Before any HTML, write down what the app has to remember. Not what it
  shows: what it <em>remembers</em>. Everything on screen should be
  computable from that and nothing else. For this app it is three things:
</p>
<pre><code>const state = {
  todos: [                                    <span class="c">// the tasks, in the order they were added</span>
    { id: "t1", title: "Buy milk", done: false },
    { id: "t2", title: "Walk dog", done: true },
  ],
  filter: "all",                              <span class="c">// "all" | "active" | "completed"</span>
  editingId: null,                            <span class="c">// the id being renamed, or null</span>
};</code></pre>
<p>
  <b>One object, one answer.</b> "Is this task done?" is answered in
  exactly one place, the <code>done</code> field: not a CSS class, not the
  checkbox, not a counter. Two copies of an answer eventually disagree,
  and the bug is in whichever line forgot the second copy. That is what a
  <b>single source of truth</b> means.
</p>
<p>
  <b>An array of plain objects.</b> No methods, no DOM nodes:
  <code>JSON.stringify</code> saves it as is, and the functions that
  change it run in a test with no browser.
</p>
<p>
  <b>Every task has an id, not a position.</b> Positions shift on every
  delete and under a filter; an id names a task for its whole life.
</p>
<p>
  <b>The filter and the edit are state too</b>, because they change what
  is drawn. But nobody wants to reload into the middle of an edit, so
  only <code>todos</code> is saved.
</p>
<p>
  <b>What is left out.</b> The count of tasks left, the visible rows and
  the empty message can each be worked out from <code>todos</code> and
  <code>filter</code> in one line. Storing them would make a second copy
  that can go stale. Store the least you can and compute the rest.
</p>

<h3>Every change is a pure function</h3>
<p>
  The user can ask for eight things: add, toggle, delete, clear the
  completed ones, change the filter, start an edit, save it, or cancel it.
  Each request becomes an action object, and one function,
  <code>update</code>, knows what every action does to the state:
</p>
<pre><code>function update(state, action) {
  switch (action.type) {
    case "add": {
      const title = action.title.trim();
      if (title === "") return state;                  <span class="c">// nothing to add: same state back</span>
      const todo = { id: action.id, title, done: false };
      return { ...state, todos: [...state.todos, todo] };
    }
    case "toggle":
      return { ...state, todos: state.todos.map((t) =&gt;
        t.id === action.id ? { ...t, done: !t.done } : t) };
    case "delete":
      return { ...state, todos: state.todos.filter((t) =&gt; t.id !== action.id) };
    case "clearCompleted":
      return { ...state, todos: state.todos.filter((t) =&gt; !t.done) };
    case "filter":
      return { ...state, filter: action.filter };
    case "startEdit":
      return { ...state, editingId: action.id };
    case "cancelEdit":
      return { ...state, editingId: null };
    case "saveEdit": {
      const title = action.title.trim();
      if (title === "") return { ...state, editingId: null };   <span class="c">// empty: keep the old title</span>
      return { ...state, editingId: null, todos: state.todos.map((t) =&gt;
        t.id === action.id ? { ...t, title } : t) };
    }
    default:
      return state;                                    <span class="c">// unknown action: change nothing</span>
  }
}</code></pre>
<p>
  This shape is called a <b>reducer</b>: it reduces a stream of actions to
  one state, as <code>reduce</code> folds an array to one value. Three
  properties make it worth the ceremony.
</p>
<p>
  <b>It is pure.</b> It reads only its arguments and touches no page,
  storage, clock or random number, so the same input always gives the
  same output. That is why the action carries its own <code>id</code>:
  generating one inside <code>update</code> would break that.
</p>
<p>
  <b>It never mutates.</b> Every branch builds a new state with spread, a
  new array with <code>map</code> or <code>filter</code>, and a new object
  only for the task that changed; untouched tasks stay the same objects.
  So "did anything change?" is one <code>===</code>, and the old state is
  still intact for undo.
</p>
<p>
  <b>"No change" returns the same object</b>, so the caller can skip
  saving and redrawing.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function update(state, action) {
  switch (action.type) {
    case "add": {
      const title = action.title.trim();
      if (title === "") return state;
      return { ...state, todos: [...state.todos, { id: action.id, title, done: false }] };
    }
    case "toggle":
      return { ...state, todos: state.todos.map((t) =&gt;
        t.id === action.id ? { ...t, done: !t.done } : t) };
    default:
      return state;
  }
}

const s0 = { todos: [], filter: "all" };
const s1 = update(s0, { type: "add", id: "t1", title: "  Buy milk " });
const s2 = update(s1, { type: "add", id: "t2", title: "   " });
const s3 = update(s2, { type: "toggle", id: "t1" });
console.log(s1 === s2, s2 === s3, s1.todos[0].done, s3.todos[0].done);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true false false true</code></li>
    <li data-choice="b"><code>true false true true</code></li>
    <li data-choice="c"><code>false false false true</code></li>
    <li data-choice="d"><code>true true true true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The blank title trims to an empty string, so the second add
      returns the same object: <code>s1 === s2</code> is
      <code>true</code>. The toggle builds a new state, so
      <code>s2 === s3</code> is <code>false</code>. It also builds a new
      task object rather than flipping the old one, so
      <code>s1.todos[0].done</code> is still <code>false</code> while
      <code>s3.todos[0].done</code> is <code>true</code>. Choice b is what
      you would see if toggle flipped the old task with
      <code>t.done = !t.done</code>: <code>s1</code> shares that task
      object, so an earlier state changes behind your back.
    </p>
  </div>
</div>

<p>
  Because <code>update</code> needs no browser, you can drive the whole
  app from a list of actions and print the state after each one. Run
  this, then add a <code>delete</code> or a <code>cancelEdit</code> to the
  list and predict the line it prints before you run it again.
</p>
<div class="try"><pre><code>function update(state, action) {
  switch (action.type) {
    case "add": {
      const title = action.title.trim();
      if (title === "") return state;
      return { ...state, todos: [...state.todos, { id: action.id, title, done: false }] };
    }
    case "toggle":
      return { ...state, todos: state.todos.map((t) =&gt; t.id === action.id ? { ...t, done: !t.done } : t) };
    case "delete":
      return { ...state, todos: state.todos.filter((t) =&gt; t.id !== action.id) };
    case "clearCompleted":
      return { ...state, todos: state.todos.filter((t) =&gt; !t.done) };
    case "startEdit":
      return { ...state, editingId: action.id };
    case "cancelEdit":
      return { ...state, editingId: null };
    case "saveEdit": {
      const title = action.title.trim();
      if (title === "") return { ...state, editingId: null };
      return { ...state, editingId: null, todos: state.todos.map((t) =&gt; t.id === action.id ? { ...t, title } : t) };
    }
    default:
      return state;
  }
}

function show(state) {
  const list = state.todos.map((t) =&gt; t.id + (t.done ? " [x] " : " [ ] ") + t.title).join(", ");
  return (list || "(empty)") + (state.editingId ? "  editing " + state.editingId : "");
}

let state = { todos: [], filter: "all", editingId: null };
const actions = [
  { type: "add", id: "t1", title: "Buy milk" },
  { type: "add", id: "t2", title: "Walk dog" },
  { type: "toggle", id: "t1" },
  { type: "startEdit", id: "t2" },
  { type: "saveEdit", id: "t2", title: "  Walk the dog " },
  { type: "clearCompleted" },
];
for (const action of actions) {
  state = update(state, action);
  console.log(action.type.padEnd(15) + show(state));
}</code></pre></div>

<h3>Derived values are computed, never stored</h3>
<p>
  The page needs more than the raw state: which rows to show under the
  current filter, how many tasks are left, and what to say when the list
  is empty. One more pure function works those out, so that
  <code>render</code> only has to copy answers onto the page:
</p>
<pre><code>function view(state) {
  const visible = state.todos.filter((t) =&gt; {
    if (state.filter === "active") return !t.done;
    if (state.filter === "completed") return t.done;
    return true;
  });
  const remaining = state.todos.filter((t) =&gt; !t.done).length;

  let emptyText = "";
  if (state.todos.length === 0) emptyText = "Nothing to do. Add a task above.";
  else if (visible.length === 0) emptyText = "No " + state.filter + " tasks.";

  const countText = remaining + (remaining === 1 ? " task" : " tasks") + " left";
  return { visible, remaining, countText, emptyText };
}</code></pre>
<p>
  <code>remaining</code> filters <code>state.todos</code>, not
  <code>visible</code>: "2 tasks left" is a fact about the list and does
  not change because you are on the Completed tab. And there are two
  empty messages, because "Nothing to do" while six tasks hide under a
  filter would be a lie.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function view(state) {
  const visible = state.todos.filter((t) =&gt;
    state.filter === "active" ? !t.done : state.filter === "completed" ? t.done : true);
  const remaining = state.todos.filter((t) =&gt; !t.done).length;
  return { visible, remaining };
}

const todos = [
  { id: "t1", title: "Buy milk", done: true },
  { id: "t2", title: "Walk dog", done: false },
  { id: "t3", title: "Pay rent", done: false },
];
const v = view({ todos, filter: "completed" });
console.log(v.visible.map((t) =&gt; t.title).join(", ") + " | " + v.remaining + " left");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Buy milk | 0 left</code></li>
    <li data-choice="b"><code>Buy milk | 2 left</code></li>
    <li data-choice="c"><code>Walk dog, Pay rent | 2 left</code></li>
    <li data-choice="d"><code>Buy milk | 1 left</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The filter decides <code>visible</code>: under "completed" only
      the done task, Buy milk. The count ignores the filter and counts
      undone tasks in the whole list, Walk dog and Pay rent, so 2.
      Choice a is the bug where the count is taken from the visible
      rows; choice c swaps what "completed" means.
    </p>
  </div>
</div>

<h3>The markup: a real form and real buttons</h3>
<p>
  The static HTML is short, and nearly every element is chosen for what
  the browser does with it for free:
</p>
<pre><code>&lt;form id="new"&gt;
  &lt;label for="title"&gt;New task&lt;/label&gt;
  &lt;input id="title" type="text" autocomplete="off"&gt;
  &lt;button type="submit"&gt;Add&lt;/button&gt;
&lt;/form&gt;

&lt;div id="filters" role="group" aria-label="Show tasks"&gt;
  &lt;button type="button" data-filter="all" aria-pressed="true"&gt;All&lt;/button&gt;
  &lt;button type="button" data-filter="active" aria-pressed="false"&gt;Active&lt;/button&gt;
  &lt;button type="button" data-filter="completed" aria-pressed="false"&gt;Completed&lt;/button&gt;
&lt;/div&gt;

&lt;ul id="list" aria-label="Tasks"&gt;&lt;/ul&gt;
&lt;p id="empty"&gt;&lt;/p&gt;
&lt;p id="count"&gt;&lt;/p&gt;
&lt;button type="button" id="clear"&gt;Clear completed&lt;/button&gt;

&lt;p id="live" role="status" class="visually-hidden"&gt;&lt;/p&gt;</code></pre>
<p>
  <b>A <code>&lt;form&gt;</code> with a submit button.</b>
  <kbd>Enter</kbd> in the field submits it with no key handler, so mouse,
  keyboard and a phone's "Go" key all arrive as one <code>submit</code>
  event.
</p>
<p>
  <b>A <code>&lt;label&gt;</code> tied to the input.</b> A screen reader
  announces something like "New task, edit text", and clicking the word focuses the
  field. A placeholder is no substitute: it vanishes as you type.
</p>
<p>
  <b>Buttons, not clickable <code>div</code>s.</b> A button is in the tab
  order, fires <code>click</code> on <kbd>Enter</kbd> and
  <kbd>Space</kbd>, and is announced as a button
  (<a href="/notes/dom-events#keyboard-pointer-and-accessibility">DOM and events</a>
  has the full list).
</p>
<p>
  <b><code>aria-pressed</code> on the filters.</b> The selected filter is
  shown by how it looks (the demo makes it bold and underlined, not just
  a different colour), which a screen reader cannot see, so each filter
  is a toggle button that says whether it is on.
</p>
<p>
  <b>An empty live region.</b> Its <code>role="status"</code> asks screen
  readers to read out text that later appears in it, politely, once they
  finish what they are saying. It must be in the page before the text
  arrives; a region added together with its message is often missed.
</p>

<h3>Render: one function from state to the page</h3>
<p>
  <code>render</code> is the only code that writes to the list. It asks
  <code>view</code> what to draw, builds fresh rows and swaps them in
  with one call:
</p>
<pre><code>function row(todo, editing) {
  const li = document.createElement("li");
  li.dataset.id = todo.id;
  if (editing) return editRow(li, todo);            <span class="c">// next section</span>

  const box = document.createElement("input");
  box.type = "checkbox";
  box.id = "todo-" + todo.id;
  box.checked = todo.done;
  box.dataset.action = "toggle";

  const label = document.createElement("label");
  label.htmlFor = box.id;
  label.textContent = todo.title;                   <span class="c">// text, never HTML</span>

  li.append(box, label,
    button("Edit", "startEdit", todo.title),
    button("Delete", "delete", todo.title));
  return li;
}

function button(text, action, title) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.dataset.action = action;
  b.setAttribute("aria-label", text + " " + title); <span class="c">// "Delete Buy milk"</span>
  return b;
}

function render() {
  const v = view(state);
  list.replaceChildren(...v.visible.map((t) =&gt; row(t, t.id === state.editingId)));
  emptyEl.textContent = v.emptyText;
  countEl.textContent = v.countText;
  for (const b of filters.querySelectorAll("button")) {
    b.setAttribute("aria-pressed", String(b.dataset.filter === state.filter));
  }
}</code></pre>
<p>
  <b>The title goes in with <code>textContent</code>.</b> A user typed it,
  and it comes back from storage anyone could have edited. With
  <code>textContent</code>, a title like
  <code>&lt;img src=x onerror=alert(1)&gt;</code> shows as those
  characters; an <code>innerHTML</code> template would run the script.
  That line is the app's whole cross-site scripting defence. Attribute
  values set with <code>setAttribute</code> or <code>dataset</code> are
  not parsed either.
</p>
<p>
  <b>Every control names its task.</b> Otherwise a screen reader user
  hears "Delete, button. Delete, button." The checkbox is named by its
  label; the buttons get <code>aria-label</code>s that start with their
  visible word, so a voice-control user who says "click Delete" still
  hits them.
</p>
<p>
  <b>Rebuilding every row is deliberate.</b> <code>render</code> never
  needs to know what the page looked like before, so there is one code
  path instead of an "add a row" path and a "remove a row" path to keep in
  step. The price is that it destroys the element that had keyboard
  focus, which we repair below.
</p>

<h3>Events: one listener on the list</h3>
<p>
  Rows are replaced on every render, so listeners on rows would need
  re-attaching every time. Instead one listener sits on the
  <code>&lt;ul&gt;</code>, which never changes, and events from any row
  bubble up to it. Each listener finds the task, builds an action and
  hands it to <code>dispatch</code>.
</p>
<pre><code>list.addEventListener("change", (e) =&gt; {
  const box = e.target.closest('[data-action="toggle"]');
  if (!box) return;
  const li = box.closest("li");
  dispatch({ type: "toggle", id: li.dataset.id }, { id: li.dataset.id, part: "toggle", index: indexOf(li) });
});

list.addEventListener("click", (e) =&gt; {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;                               <span class="c">// a click on the gap, or on a label</span>
  const li = btn.closest("li");
  const id = li.dataset.id;
  if (btn.dataset.action === "delete") dispatch({ type: "delete", id }, { part: "toggle", index: indexOf(li) });
  if (btn.dataset.action === "startEdit") dispatch({ type: "startEdit", id }, { id, part: "edit" });
});

form.addEventListener("submit", (e) =&gt; {
  e.preventDefault();                             <span class="c">// or the browser loads a new page</span>
  if (input.value.trim() === "") return;
  dispatch({ type: "add", id: nextId(), title: input.value });
  input.value = "";
});</code></pre>
<p>
  <b>Why <code>change</code> for the checkbox?</b> Clicking a task's text
  clicks its <code>&lt;label&gt;</code>, and the browser then sends a
  second, synthetic click to the checkbox. A click listener on the list
  that reacts to both hears two clicks and toggles twice; and whether the
  second click arrives at all depends on whether your render has already
  replaced the label. <code>change</code> fires once, only when the box
  really changed, from mouse, label or <kbd>Space</kbd> alike.
</p>
<p>
  <b>Why <code>closest</code>?</b> <code>e.target</code> is the innermost
  element under the pointer. The day someone puts an icon inside a
  button, the target becomes the icon and its <code>dataset.action</code>
  is <code>undefined</code>. <code>closest</code> walks up to the element
  you meant.
</p>
<p>
  Everything meets in <code>dispatch</code>, the one function that runs
  the loop:
</p>
<pre><code>let state = { todos: load(), filter: "all", editingId: null };

function dispatch(action, focusIntent) {
  const before = state;
  const next = update(state, action);
  if (next === state) return;                       <span class="c">// nothing changed: no save, no redraw</span>
  state = next;
  const saved = next.todos === before.todos || save(state.todos);  <span class="c">// filter and edit are not saved</span>
  render();
  restoreFocus(focusIntent);
  announce(describe(action, before, state) + (saved ? "" : " Not saved."));
}</code></pre>
<p>
  Every side effect is in those lines: one place for a
  <a href="/notes/errors-tools#pausing-the-program-breakpoints-and-debugger">breakpoint</a>.
</p>

<h4>Dry run: one tick of the checkbox, around the loop</h4>
<p>
  Start with two tasks, <code>t1</code> "Buy milk" (not done) and
  <code>t2</code> "Walk dog" (not done), filter "all". The user tabs to
  the Walk dog checkbox and presses <kbd>Space</kbd>.
</p>
<table>
  <tr><th>Step</th><th>Where</th><th>What happens</th><th><code>state.todos</code> after</th><th>Focus</th></tr>
  <tr><td>1</td><td>browser</td><td>Space toggles the box and fires <code>change</code> on <code>input#todo-t2</code></td><td>unchanged: both not done</td><td>t2 checkbox</td></tr>
  <tr><td>2</td><td>list listener</td><td>the event bubbles to the <code>ul</code>; <code>closest('[data-action="toggle"]')</code> is the box, <code>closest("li").dataset.id</code> is <code>"t2"</code></td><td>unchanged</td><td>t2 checkbox</td></tr>
  <tr><td>3</td><td><code>dispatch</code></td><td>receives <code>{ type: "toggle", id: "t2" }</code> and the intent "focus t2's toggle, else row 1"</td><td>unchanged</td><td>t2 checkbox</td></tr>
  <tr><td>4</td><td><code>update</code></td><td>new state, new array; t1 is the same object as before, t2 is a new object with <code>done: true</code></td><td>t1 not done, <b>t2 done</b></td><td>t2 checkbox</td></tr>
  <tr><td>5</td><td><code>save</code></td><td><code>setItem("todo:v1", '{"version":1,"todos":[...]}')</code> inside a <code>try</code></td><td>same</td><td>t2 checkbox</td></tr>
  <tr><td>6</td><td><code>render</code></td><td><code>view</code> gives 2 visible rows and "1 task left"; <code>replaceChildren</code> swaps in two new <code>li</code>s; the old focused checkbox leaves the page</td><td>same</td><td><b>body</b> (lost)</td></tr>
  <tr><td>7</td><td><code>restoreFocus</code></td><td>finds the new row whose id is t2 and focuses its checkbox</td><td>same</td><td>new t2 checkbox</td></tr>
  <tr><td>8</td><td><code>announce</code></td><td>the live region gets "Walk dog done. 1 task left."</td><td>same</td><td>new t2 checkbox</td></tr>
</table>
<p class="sub">
  The browser ticked the box in step 1, before your code ran; render
  redrew it ticked because the state agreed. Had <code>update</code>
  refused, render would have unticked it: the state wins. Step 6 is the
  cost of redrawing, a moment when nobody has focus.
</p>

<h3>Editing a task in place</h3>
<p>
  In a hand-built app the row must become a text field and turn back.
  Here that is just <code>editingId</code>: when a row's id matches,
  <code>row</code> draws a small form instead:
</p>
<pre><code>function editRow(li, todo) {
  const f = document.createElement("form");
  f.dataset.action = "saveEdit";

  const label = document.createElement("label");
  label.className = "visually-hidden";             <span class="c">// heard, not seen</span>
  label.htmlFor = "edit-" + todo.id;
  label.textContent = "Edit task";

  const field = document.createElement("input");
  field.id = "edit-" + todo.id;
  field.value = todo.title;                        <span class="c">// a property: no HTML parsing</span>
  field.dataset.role = "edit";

  const save = document.createElement("button");
  save.type = "submit";
  save.textContent = "Save";

  f.append(label, field, save, button("Cancel", "cancelEdit", "editing " + todo.title));
  li.append(f);
  return li;
}

list.addEventListener("submit", (e) =&gt; {            <span class="c">// submit bubbles, so delegation works</span>
  const f = e.target.closest('form[data-action="saveEdit"]');
  if (!f) return;
  e.preventDefault();
  const id = f.closest("li").dataset.id;
  const title = f.querySelector('[data-role="edit"]').value;
  dispatch({ type: "saveEdit", id, title }, { id, part: "startEdit" });
});

list.addEventListener("keydown", (e) =&gt; {
  if (e.key !== "Escape" || !e.target.closest('[data-role="edit"]')) return;
  const id = e.target.closest("li").dataset.id;
  dispatch({ type: "cancelEdit" }, { id, part: "startEdit" });
});</code></pre>
<p>
  The edit field is its own form, so <kbd>Enter</kbd> saves with no key
  handler; <kbd>Escape</kbd> cancels. Visible Save and Cancel buttons
  serve people who do not know the keys, and touch screens, which have no
  <kbd>Escape</kbd>. Starting an edit focuses the field, because the Edit
  button just pressed no longer exists; saving or cancelling returns focus
  to that row's Edit button.
</p>
<p>
  One limit: any other action while a field is open (ticking another
  task, say) redraws the field from state, losing the unsaved draft. The
  fix follows the rule: keep the draft in state too.
</p>
<p>
  One choice to make consciously: what does saving an empty title do?
  This app keeps the old title. The TodoMVC specification deletes the
  task instead. Either is defensible; what matters is that the choice
  lives in one line of <code>update</code>, where a test can pin it down.
</p>

<h3>Filters and clear completed</h3>
<p>
  The filter buttons are a second delegated listener, on the button
  group, and they dispatch the simplest action of all:
</p>
<pre><code>filters.addEventListener("click", (e) =&gt; {
  const b = e.target.closest("button[data-filter]");
  if (b) dispatch({ type: "filter", filter: b.dataset.filter });
});

clear.addEventListener("click", () =&gt; dispatch({ type: "clearCompleted" }));</code></pre>
<p>
  The filter never touches <code>todos</code>, so nothing is saved, and
  <code>render</code> sets every button's <code>aria-pressed</code> as
  "pressed if its filter is current", so it cannot drift.
</p>
<p>
  One subtle case: <b>a toggle can make its own row disappear</b>. Under
  "Active", ticking a task completes it and the next render leaves it out.
  The focus intent then falls back to the row now at the same position,
  then the one before, then the New task field, so the user's place in
  the list survives even when their row does not.
</p>

<h3>Keyboard and screen readers</h3>
<p>
  The markup did most of the work. What is left depends on what your code
  just changed.
</p>
<h4>Put focus somewhere sensible after every change</h4>
<p>
  When the focused element leaves the page, focus falls back to the
  document body. A mouse user never notices; a keyboard user's next
  <kbd>Tab</kbd> starts from the top of the page. Since every toggle,
  delete and edit rebuilds rows, each dispatch carries an intent that
  <code>restoreFocus</code> carries out after the render:
</p>
<pre><code>function restoreFocus(intent) {
  if (!intent) return;                                  <span class="c">// add, filter: their controls are not rebuilt</span>
  const sameRow = intent.id &amp;&amp; findRow(intent.id);
  if (sameRow &amp;&amp; focusPart(sameRow, intent.part)) return;
  const rows = list.children;
  if (typeof intent.index === "number" &amp;&amp; rows.length &gt; 0) {
    const at = Math.min(intent.index, rows.length - 1);  <span class="c">// the next row, or the last one</span>
    if (focusPart(rows[at], "toggle")) return;
  }
  input.focus();                                        <span class="c">// the list is empty: back to "New task"</span>
}

function findRow(id) {
  return [...list.children].find((li) =&gt; li.dataset.id === id) ?? null;
}
function indexOf(li) {
  return [...list.children].indexOf(li);
}
function focusPart(li, part) {                          <span class="c">// "toggle", "startEdit" or "edit"</span>
  const el = li.querySelector('[data-action="' + part + '"], [data-role="' + part + '"]');
  if (el) el.focus();
  return el !== null;
}</code></pre>
<p>
  The choices behind it, action by action:
</p>
<table>
  <tr><th>Action</th><th>Where focus goes</th><th>Why</th></tr>
  <tr><td>add</td><td>stays in the New task field</td><td>you usually add several in a row</td></tr>
  <tr><td>toggle</td><td>the same task's checkbox</td><td>you were there; under a filter, the row that took its place</td></tr>
  <tr><td>delete</td><td>the checkbox of the row that took its place, else the one before, else the New task field</td><td>the button you pressed is gone, and the top of the page is the worst place to land</td></tr>
  <tr><td>start edit</td><td>the edit field</td><td>the next thing you will do is type</td></tr>
  <tr><td>save or cancel</td><td>that row's Edit button</td><td>back where the edit began</td></tr>
  <tr><td>filter, clear</td><td>stays on the button</td><td>those buttons are never rebuilt</td></tr>
</table>
<h4>Say what happened</h4>
<p>
  A sighted user sees the row vanish and the count drop. A screen reader
  user hears nothing unless you say it. <code>describe</code> turns each
  action into one sentence, and <code>announce</code> writes it into the
  live region:
</p>
<pre><code>function describe(action, before, after) {
  const left = view(after).countText + ".";
  const title = (s) =&gt; s.todos.find((t) =&gt; t.id === action.id)?.title;
  switch (action.type) {
    case "add": return "Added " + title(after) + ". " + left;
    case "toggle": return title(after) + (after.todos.find((t) =&gt; t.id === action.id).done ? " done. " : " not done. ") + left;
    case "delete": return "Deleted " + title(before) + ". " + left;
    case "clearCompleted": return "Cleared completed tasks. " + left;
    case "filter": return "Showing " + action.filter + " tasks.";
    case "saveEdit": return title(before) === title(after) ? "Title not changed." : "Renamed to " + title(after) + ".";
    default: return "";                <span class="c">// startEdit, cancelEdit: focus says enough</span>
  }
}

function announce(message) {
  live.textContent = message;          <span class="c">// "Deleted Buy milk. 2 tasks left."</span>
}</code></pre>
<p>
  Keep announcements short, result first, and include failures: a save
  that did not happen ends the sentence with "Not saved." The visible
  count is not a live region, or every render would read it again. Typing
  announces nothing; only finished actions do. Starting an edit is not
  announced: focus landing in a field labelled "Edit task" says enough.
</p>
<p>
  To check your build, put the mouse away and use every feature, then
  repeat with your system's screen reader (VoiceOver on a Mac, Narrator
  on Windows). Everything you stumble on is a bug.
</p>

<h3>Saving to localStorage, and when it fails</h3>
<p>
  <code>localStorage</code> keeps strings per origin, survives restarts
  and is synchronous: ideal for a small app. The two functions that touch
  it are the only ones that can fail for reasons outside your code, so
  both expect failure:
</p>
<pre><code>const KEY = "todo:v1";

function storage() {
  try {
    return window.localStorage;           <span class="c">// even reading this property can throw</span>
  } catch {
    return null;
  }
}

function save(todos) {                    <span class="c">// true if it was written</span>
  try {
    storage().setItem(KEY, JSON.stringify({ version: 1, todos }));
    note.textContent = "";
    return true;
  } catch (err) {
    note.textContent = "Could not save (" + err.name + "). Your changes will be lost when you leave.";
    return false;
  }
}

function load() {
  try {
    return deserialize(storage().getItem(KEY));
  } catch {
    return [];
  }
}</code></pre>
<p>
  Three ways it fails, and what the app does about each:
</p>
<p>
  <b>Storage is blocked.</b> When a user blocks site data, some browsers
  throw a <code>SecurityError</code> as soon as you read
  <code>window.localStorage</code>; a sandboxed <code>iframe</code> does
  the same. So the property read itself sits in a <code>try</code>, and
  the app carries on in memory. A private window is different: saves
  work but are wiped when the window closes.
</p>
<p>
  <b>Storage is full.</b> Each origin gets limited Web Storage, roughly
  five million characters in current browsers (often quoted as 5&nbsp;MB),
  and <code>setItem</code> throws when a write would exceed it, with the
  name <code>QuotaExceededError</code>. Catch every
  error rather than testing that name: either way the save did not
  happen. The worst answer is a silent <code>catch {}</code>, which lets
  the user believe the list is safe; this app says plainly it is not. The
  demo's "Pretend localStorage is full" box throws a real
  <code>DOMException</code> with that name.
</p>
<p>
  <b>The saved data is wrong:</b> written by an older version, edited in
  the console, or cut off. So <code>load</code> treats it like input from
  a stranger:
</p>
<pre><code>function isTodo(t) {
  return t !== null &amp;&amp; typeof t === "object" &amp;&amp;
    typeof t.id === "string" &amp;&amp; typeof t.title === "string" &amp;&amp; typeof t.done === "boolean";
}

function deserialize(raw) {
  if (raw === null) return [];                              <span class="c">// nothing saved yet</span>
  let data;
  try { data = JSON.parse(raw); } catch { return []; }      <span class="c">// not JSON at all</span>
  if (Array.isArray(data)) data = { version: 1, todos: data };   <span class="c">// the old format</span>
  if (!data || data.version !== 1 || !Array.isArray(data.todos)) return [];
  return data.todos.filter(isTodo);                         <span class="c">// drop broken tasks, keep good ones</span>
}</code></pre>
<p>
  The <code>version</code> field lets the format change later. The first
  release saved a bare array; this one still reads it, so nobody's list
  vanishes on upgrade. A version higher than any you know means a newer
  copy of the app wrote it; the storage exercise reports that, so the app
  can refuse to overwrite data it does not understand.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function isTodo(t) {
  return t !== null &amp;&amp; typeof t === "object" &amp;&amp;
    typeof t.id === "string" &amp;&amp; typeof t.title === "string" &amp;&amp; typeof t.done === "boolean";
}
function deserialize(raw) {
  if (raw === null) return [];
  let data;
  try { data = JSON.parse(raw); } catch { return []; }
  if (Array.isArray(data)) data = { version: 1, todos: data };
  if (!data || data.version !== 1 || !Array.isArray(data.todos)) return [];
  return data.todos.filter(isTodo);
}

console.log([
  deserialize(null).length,
  deserialize("{oops").length,
  deserialize('{"version":1,"todos":[{"id":"t1","title":"A","done":false},{"id":2}]}').length,
  deserialize('[{"id":"t1","title":"A","done":true}]').length,
  deserialize('"hello"').length,
].join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>0 0 2 1 0</code></li>
    <li data-choice="b"><code>SyntaxError: Expected property name or '}' in JSON at position 1</code></li>
    <li data-choice="c"><code>0 0 1 1 0</code></li>
    <li data-choice="d"><code>0 0 1 0 0</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>null</code> means nothing was saved: 0. The broken JSON throws
      inside <code>deserialize</code>'s own <code>try</code>, so the
      error never escapes (choice b): 0. The third string has one good
      task and one with a numeric id and no title, which
      <code>isTodo</code> drops: 1. The bare array is the old format and
      is upgraded: 1 (choice d forgets that). A JSON string is valid JSON
      but has no <code>version</code>: 0.
    </p>
  </div>
</div>

<p>
  The storage is <b>shared by every page on the origin</b>, so a key like
  <code>"todos"</code> can collide with another app on the site; the demo
  uses <code>"groundwork:guided-todo:v1"</code>. And it is <b>per
  browser</b>: the same user's phone sees a different list.
</p>

<h3>Ids that survive a reload</h3>
<p>
  The reducer needs an id in every add action, and that id must not
  collide with any task already saved. Three common choices:
</p>
<ul>
  <li><b>The array index.</b> Wrong: indexes change on every delete, so the
  index on a row's delete button can name a different task by the time it
  is pressed.</li>
  <li><b><code>Date.now()</code>.</b> Usually unique, but two adds in the
  same millisecond (a script, a paste handler, a test) get the same id.</li>
  <li><b>A counter.</b> <code>"t1"</code>, <code>"t2"</code>, ... kept in a
  closure, as in <a href="/notes/closures#private-state-and-the-module-pattern">Closures</a>.
  Readable and short, but it must start past the highest id in the loaded
  list, or the first add after a reload creates a second
  <code>"t1"</code>.</li>
</ul>
<p>
  The demo uses the counter: on load it finds the largest saved number and
  <code>nextId()</code> counts on from there. Within a visit no id is
  reused, even after a delete; after a reload a deleted task's number can
  return, which is harmless because nothing still refers to it. You will
  write it, as <code>const nextId = makeIdMaker(state.todos)</code>, in
  the "Ids that survive a reload" exercise. The other good choice is <code>crypto.randomUUID()</code>: a
  random 36-character id with no bookkeeping, available only on secure
  pages (HTTPS or <code>localhost</code>).
</p>

<h3>What it costs</h3>
<p>
  With <i>n</i> tasks, every action does <i>O(n)</i> work in
  <code>update</code>: <code>map</code> and <code>filter</code> each visit
  every task once. <code>view</code> is two more <i>O(n)</i> passes.
  <code>render</code> creates about four elements per visible row and
  replaces them all, and <code>save</code> serialises the whole list. So
  one click costs <i>O(n)</i> time and creates <i>O(n)</i> short-lived
  objects.
</p>
<p>
  For a to-do list that is nothing: serialising a thousand tasks with
  short titles (about 58 KB of JSON) took well under a millisecond in
  Node on a laptop. The
  design starts to hurt in the thousands of visible rows, and the fixes
  are known: rebuild only rows whose task object changed (the
  <code>===</code> check tells you which), draw only rows on screen, and
  save a moment after the last change. That is what UI libraries do for
  you.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Reading state from the page.</b> <code>checkbox.checked</code> or a row's class used as data. The page is a picture; read <code>state</code>.</li>
  <li><b>Mutating inside <code>update</code>.</b> <code>t.done = !t.done</code> or <code>todos.push(x)</code> changes the old state too, so the "did it change?" check and any undo break.</li>
  <li><b>Storing derived values.</b> A <code>remaining</code> counter kept beside the array drifts the first time one code path forgets it.</li>
  <li><b>Using the index as the id.</b> Under a filter, or after a delete, the index points at a different task.</li>
  <li><b><code>innerHTML</code> with a title in it.</b> One stored title becomes a script.</li>
  <li><b>A <code>click</code> listener for checkboxes.</b> A click on the label can arrive twice, once from the label and once from the box.</li>
  <li><b><code>e.target.dataset</code> instead of <code>closest</code>.</b> Works until someone puts an icon in the button.</li>
  <li><b>Forgetting <code>preventDefault</code> on submit.</b> The browser loads a new page and the state is gone.</li>
  <li><b>Leaving focus on <code>body</code> after a re-render.</b> Keyboard users start again from the top of the page.</li>
  <li><b>An empty <code>catch {}</code> around <code>setItem</code>.</b> The user believes their list is saved.</li>
  <li><b>Trusting what <code>getItem</code> returns.</b> It can be <code>null</code>, broken JSON, or an older shape.</li>
</ul>

<h3>What to build next</h3>
<p>
  Each is a small change because of the loop, and each teaches something
  new:
</p>
<ol>
  <li><b>Undo delete.</b> Keep <code>before</code>, show "Deleted Buy milk. Undo" for a few seconds, and dispatch a <code>restore</code> action with the old <code>todos</code>. Move focus to the Undo button.</li>
  <li><b>Toggle all and reordering.</b> Two reducer actions, written in the "Two more reducer actions" exercise. Add move-up and move-down buttons before any drag and drop, which alone shuts keyboard users out.</li>
  <li><b>The filter in the URL.</b> Keep it in <code>location.hash</code> and listen for <code>hashchange</code> so back and bookmarks work. Now state lives in two places: decide which wins.</li>
  <li><b>Sync between tabs.</b> The <code>storage</code> event fires in the <em>other</em> tabs of the origin when one writes; reload the todos from it and render.</li>
  <li><b>A server instead of localStorage.</b> <code>load</code> and <code>save</code> become <code>async</code>, loading and failed states appear, and two saves can finish out of order; number each save and ignore stale responses. <a href="/notes/basic-async">Callbacks and promises</a> has the tools.</li>
</ol>
<p>
  React's <code>useReducer</code>, Redux, Vue and Svelte each answer the
  questions this app raised by hand.
</p>

<h3>Interview questions</h3>
<p>
  A to-do app is a favourite take-home exercise. These are the questions
  reviewers ask when you walk them through yours.
</p>

<h4>1. Why do you redraw from state instead of updating the DOM in each handler?</h4>
<p>
  <b>Model answer.</b> "So there is one source of truth. If each handler
  edited the DOM, every change would need its own code to keep the list,
  the count, the empty message and the filters in step, and the first
  handler that forgot one would leave the page lying. Here handlers only
  describe what was asked for, a pure <code>update</code> computes the
  next state, and one <code>render</code> draws it. I can test
  <code>update</code> without a browser and replay actions to reproduce a
  bug."
</p>
<p>
  <b>Follow-up: isn't rebuilding every row slow?</b> "Each action is
  linear in the number of tasks, far below a frame for hundreds of rows,
  so I chose the simpler code. At thousands I would reuse rows whose task
  object is unchanged, a single <code>===</code> check thanks to the
  immutable updates, and render only rows on screen; that is what a keyed
  list in a framework does. At this size the one real cost is lost focus,
  which I restore explicitly."
</p>

<h4>2. Your list has one click listener. How does it know which task was clicked, and what can go wrong?</h4>
<p>
  <b>Model answer.</b> "Events bubble, so a click on any row reaches the
  <code>ul</code>. <code>e.target.closest("button[data-action]")</code>
  finds the button and its action, and
  <code>closest("li").dataset.id</code> gives the task's id. The listener
  sits on an element that never re-renders, so new rows work with no
  wiring."
</p>
<p>
  <b>Follow-up: what goes wrong?</b> "Reading <code>e.target</code>
  directly breaks once a button contains an icon, hence
  <code>closest</code>. A click on a label is followed by a second click
  on its checkbox, so a click listener can toggle twice; I use
  <code>change</code>, which fires once. And an array index
  instead of an id points at the wrong task once the list is filtered or
  shortened; an id is stable for a task's whole life."
</p>

<h4>3. How did you make it accessible?</h4>
<p>
  <b>Model answer.</b> "Mostly by using the right elements: a form so
  Enter submits, a visible label on the input, real buttons and
  checkboxes with labels, and <code>aria-pressed</code> on the filter
  buttons. Every per-row control has a name that includes the task, like
  'Delete Buy milk'. Then the two things HTML cannot do for me: I move
  focus deliberately after every re-render, for example to the next row
  after a delete, and I announce results like 'Deleted Buy milk, 2 tasks
  left' in a polite live region that is in the page from the start."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Answering with a list of ARIA attributes. Reviewers hear "I added
  <code>role="button"</code> and <code>tabindex</code> to the divs" as a
  sign the candidate fought the platform instead of using it. Lead with
  native elements and focus management; ARIA only fills the gaps native
  HTML leaves, here <code>aria-pressed</code>, the live region and the
  more specific labels.
</div>
<p>
  <b>Follow-up: how did you test it?</b> "Keyboard only first: add, tick,
  rename, delete and filter, watching where focus lands each time. Then
  with my system's screen reader, listening for useful names and an
  announcement for every change. An automated checker such as axe
  catches missing labels, but not focus landing somewhere useless, so the
  manual pass matters more."
</p>

<h4>4. What happens if localStorage is full, disabled, or holds data from an older version?</h4>
<p>
  <b>Model answer.</b> "Every access is wrapped in
  <code>try</code>/<code>catch</code>, including reading the
  <code>localStorage</code> property, because some browsers throw a
  <code>SecurityError</code> there when storage is blocked. If a save
  fails, from a full quota or anything else, the app keeps working in
  memory and shows a visible message that changes won't survive; it does
  not swallow the error. On load I treat the stored string as untrusted:
  broken JSON gives an empty list, each item is shape-checked, and a
  <code>version</code> field lets me upgrade the old format instead of
  discarding it."
</p>
<p>
  <b>Follow-up: what about two open tabs?</b> "Each tab has its own copy
  of the state, so one tab's next save silently overwrites the other's
  changes. The <code>storage</code> event fires in the other tabs when
  one writes, so each tab can reload the todos and re-render. Two edits
  in the same instant can still conflict; settling that is a server's
  job."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>"Walk me through what happens when I tick this box": they want the state, render, events loop, in order.</li>
  <li>"What would you change if this had ten thousand items?": rendering cost and keyed updates.</li>
  <li>"Try it without a mouse" or "what does a screen reader hear?": focus management and names.</li>
  <li>"What if storage is blocked?" or "what if it is full?": the <code>try</code> around storage and honest failure. "What about a private window?": it saves, but only until the window closes.</li>
  <li>"Why is there a <code>version</code> in your saved data?": migrations, and not trusting stored input.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "State is one plain
  object and the only truth. Events build actions; a pure reducer makes
  the next state; one render draws it, then I put focus back and
  announce what changed. Storage is a copy that can fail, so I wrap it,
  version it and say when it didn't save."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Draw the state, render, events loop from memory and mark which boxes are pure.</li>
    <li>Say what goes in the state for this app, what is left out because it can be computed, and which part is saved.</li>
    <li>Write the <code>toggle</code> and <code>delete</code> branches of <code>update</code> without mutating anything, and say why "no change" returns the same object.</li>
    <li>Explain why the count of tasks left ignores the filter.</li>
    <li>Explain why the list uses <code>change</code> for checkboxes and <code>closest</code> for buttons.</li>
    <li>Trace one tick of a checkbox through the loop, including where focus is at each step.</li>
    <li>Say where focus should go after a delete, and why the top of the page is the worst answer.</li>
    <li>List three ways <code>localStorage</code> can let you down and what the app does for each.</li>
    <li>Say why an array index is not an id, and how a counter avoids reusing ids after a reload.</li>
  </ul>
</div>`,
};
