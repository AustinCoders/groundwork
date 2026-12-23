import { run, type RunnerOutputEntry } from "@/lib/runner";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, html?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html != null) node.innerHTML = html;
  return node;
}

function legacyCopy(text: string): boolean {
  const ta = el("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

function copyText(text: string): Promise<boolean> {
  if (!navigator.clipboard || !window.isSecureContext) {
    return Promise.resolve(legacyCopy(text));
  }

  const write = navigator.clipboard.writeText(text).then(
    () => true,
    () => false
  );
  const timeout = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 1000));

  return Promise.race([write, timeout]).then((copied) => copied || legacyCopy(text));
}

const ISLAND = "[data-island]";

export function enhanceCodeBlocks(container: HTMLElement) {
  Array.from(container.querySelectorAll("pre")).forEach((pre) => {
    if (pre.closest(ISLAND)) return;
    if (pre.parentElement?.classList.contains("codeblock")) return;
    const wrap = el("div", "codeblock");
    pre.parentNode?.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    const btn = el("button", "codeblock__copy", "copy");
    btn.type = "button";
    btn.setAttribute("aria-label", "Copy code to clipboard");

    btn.addEventListener("click", () => {
      copyText((pre as HTMLElement).innerText).then((ok) => {
        btn.textContent = ok ? "copied ✓" : "copy failed";
        btn.classList.toggle("is-done", ok);
        setTimeout(() => {
          btn.textContent = "copy";
          btn.classList.remove("is-done");
        }, 1600);
      });
    });

    wrap.appendChild(btn);
  });
}

export function enhanceTables(container: HTMLElement) {
  Array.from(container.querySelectorAll("table")).forEach((table) => {
    if (table.closest(ISLAND)) return;
    if (table.parentElement?.classList.contains("table-scroll")) return;
    const wrap = el("div", "table-scroll");
    table.parentNode?.insertBefore(wrap, table);
    wrap.appendChild(table);
  });
}

export function markNoSmooth(container: HTMLElement) {
  Array.from(container.querySelectorAll(".demo, .try, .chipset, canvas, input[type=range], [draggable=true]")).forEach(
    (node) => {
      if (!node.closest(ISLAND)) node.setAttribute("data-no-smooth", "");
    }
  );
}

export function activateScripts(container: HTMLElement) {
  Array.from(container.querySelectorAll("script")).forEach((old) => {
    if (old.closest(ISLAND)) return;
    const fresh = document.createElement("script");
    Array.prototype.forEach.call(old.attributes, (attr: Attr) => {
      fresh.setAttribute(attr.name, attr.value);
    });
    fresh.textContent = old.textContent;
    old.parentNode?.replaceChild(fresh, old);
  });
}

export function enhanceTryBlocks(container: HTMLElement) {
  Array.from(container.querySelectorAll<HTMLElement>(".try")).forEach((block) => {
    if (block.closest(ISLAND) || block.querySelector(".try__run")) return;
    const pre = block.querySelector("pre");
    if (!pre) return;
    const original = pre.innerHTML;
    const originalText = pre.innerText;

    const btn = el("button", "btn try__run", "▶ Run this");
    btn.type = "button";
    const tools = el("div", "try__tools");
    const edit = el("button", "try__tool", "Edit the code");
    edit.type = "button";
    edit.setAttribute("aria-pressed", "false");
    const reset = el("button", "try__tool", "Reset");
    reset.type = "button";
    reset.hidden = true;
    tools.appendChild(edit);
    tools.appendChild(reset);
    const out = el("div", "demo__term");
    out.hidden = true;
    block.appendChild(btn);
    block.appendChild(tools);
    block.appendChild(out);

    const editing = () => pre.getAttribute("contenteditable") === "plaintext-only";
    const showReset = () => {
      reset.hidden = pre.innerText === originalText;
    };

    edit.addEventListener("click", () => {
      if (editing()) {
        pre.removeAttribute("contenteditable");
        pre.removeAttribute("role");
        pre.removeAttribute("aria-label");
        edit.textContent = "Edit the code";
        edit.setAttribute("aria-pressed", "false");
        return;
      }
      pre.setAttribute("contenteditable", "plaintext-only");
      pre.setAttribute("spellcheck", "false");
      pre.setAttribute("role", "textbox");
      pre.setAttribute("aria-multiline", "true");
      pre.setAttribute("aria-label", "Code you can edit, then run");
      edit.textContent = "Stop editing";
      edit.setAttribute("aria-pressed", "true");
      pre.focus();
    });

    pre.addEventListener("input", showReset);

    reset.addEventListener("click", () => {
      pre.innerHTML = original;
      reset.hidden = true;
      out.hidden = true;
      out.innerHTML = "";
      block.querySelector<HTMLElement>(".try__preview")?.setAttribute("hidden", "");
      btn.textContent = "▶ Run this";
      edit.focus();
    });

    const terminal = consoleRunner(out, block.dataset.lang);
    const react = block.dataset.run === "react";
    const html = block.dataset.run === "html";
    const preview = el("div", "try__preview");
    preview.hidden = true;
    if (react || html) block.insertBefore(preview, out);

    btn.addEventListener("click", () => {
      btn.disabled = true;
      btn.textContent = "Running…";
      const done = () => {
        btn.disabled = false;
        btn.textContent = "Run again";
      };
      if (react) runReactPreview(pre.innerText, preview, out, done);
      else if (html) runHtmlPreview(pre.innerText, preview, out, done);
      else terminal.run(pre.innerText, done);
    });
  });
}

const htmlListeners = new WeakMap<HTMLElement, (event: MessageEvent) => void>();

function runHtmlPreview(markup: string, preview: HTMLElement, out: HTMLElement, done: () => void) {
  const previous = htmlListeners.get(preview);
  if (previous) window.removeEventListener("message", previous);
  preview.hidden = false;
  out.hidden = true;
  out.innerHTML = "";
  preview.innerHTML = "";
  const frame = document.createElement("iframe");
  frame.title = "Preview of the HTML above";
  frame.setAttribute("sandbox", "allow-scripts allow-forms");
  frame.className = "preview-frame";
  const listener = (event: MessageEvent) => {
    if (event.source !== frame.contentWindow || event.data?.type !== "console") return;
    const entry = event.data.payload as RunnerOutputEntry;
    if (entry.kind === "table") return;
    out.hidden = false;
    const line = el(
      "div",
      entry.kind === "error" ? "err" : entry.kind === "warn" || entry.kind === "system" ? "dim" : "ok"
    );
    line.textContent = entry.text;
    out.appendChild(line);
  };
  htmlListeners.set(preview, listener);
  window.addEventListener("message", listener);
  import("@/lib/htmlPreview").then(({ htmlPreviewDocument }) => {
    frame.srcdoc = htmlPreviewDocument(markup);
    preview.appendChild(frame);
    done();
  }, done);
}

let reactRun: { stop: () => void } | null = null;
let afterRun: ((event: MessageEvent) => void) | null = null;

function runReactPreview(code: string, preview: HTMLElement, out: HTMLElement, done: () => void) {
  if (reactRun) reactRun.stop();
  if (afterRun) window.removeEventListener("message", afterRun);
  afterRun = null;
  preview.hidden = false;
  out.hidden = true;
  out.innerHTML = "";
  const print = (entry: RunnerOutputEntry) => {
    if (entry.kind === "table") return;
    out.hidden = false;
    const line = el(
      "div",
      entry.kind === "error" ? "err" : entry.kind === "warn" || entry.kind === "system" ? "dim" : "ok"
    );
    line.textContent = entry.text;
    out.appendChild(line);
  };
  import("@/lib/reactRunner").then(({ runReact }) => {
    reactRun = runReact({
      code,
      tests: [],
      mountApp: true,
      container: preview,
      onConsole: print,
      onDone: () => {
        reactRun = null;
        const frame = preview.querySelector("iframe");
        if (frame) {
          afterRun = (event: MessageEvent) => {
            if (event.source === frame.contentWindow && event.data?.type === "console") print(event.data.payload);
          };
          window.addEventListener("message", afterRun);
        }
        done();
      },
    });
  }, done);
}

function consoleRunner(out: HTMLElement, lang?: string) {
  let running: { stop: () => void } | null = null;
  return {
    run(source: string, done: () => void) {
      if (running) running.stop();
      out.hidden = false;
      out.innerHTML = "";
      if (lang === "ts") {
        import("@/lib/runner")
          .then(({ transpileTS }) => transpileTS(source))
          .then(
            (code) => this.start(code, done),
            (err: unknown) => {
              out.appendChild(el("div", "err", `Compile error: ${err instanceof Error ? err.message : String(err)}`));
              done();
            }
          );
        return;
      }
      this.start(source, done);
    },
    start(code: string, done: () => void) {
      if (running) running.stop();
      running = run({
        code,
        timeout: 3000,
        onConsole: (entry) => {
          if (entry.kind === "table") return;
          const line = el(
            "div",
            entry.kind === "error" ? "err" : entry.kind === "warn" || entry.kind === "system" ? "dim" : "ok"
          );
          line.textContent = entry.text;
          out.appendChild(line);
        },
        onDone: () => {
          running = null;
          if (!out.children.length) out.appendChild(el("div", "dim", "(no output)"));
          done();
        },
      });
    },
  };
}

export function enhancePredictBlocks(container: HTMLElement) {
  Array.from(container.querySelectorAll<HTMLElement>(".predict")).forEach((block, blockIndex) => {
    if (block.closest(ISLAND) || block.hasAttribute("data-ready")) return;
    const answer = block.dataset.answer;
    const list = block.querySelector<HTMLElement>(".predict__choices");
    const why = block.querySelector<HTMLElement>(".predict__why");
    if (!answer || !list || !why) return;
    const items = Array.from(list.querySelectorAll<HTMLLIElement>(":scope > li[data-choice]"));
    if (!items.some((item) => item.dataset.choice === answer)) return;

    block.setAttribute("data-ready", "");
    block.setAttribute("data-speech-exclude", "");
    list.setAttribute("role", "list");
    why.hidden = true;
    const status = el("p", "predict__status");
    status.id = `predict-status-${blockIndex}`;
    status.setAttribute("aria-live", "polite");
    why.parentNode?.insertBefore(status, why);

    const pre = block.querySelector("pre");
    const tools = el("div", "predict__tools");
    const again = el("button", "try__tool", "Try again");
    again.type = "button";
    const html = block.dataset.run === "html";
    const runIt = el("button", "try__tool", html ? "Show it to check" : "Run it to check");
    runIt.type = "button";
    tools.appendChild(again);
    if (pre) tools.appendChild(runIt);
    tools.hidden = true;
    const out = el("div", "demo__term");
    out.hidden = true;
    const preview = el("div", "try__preview");
    preview.hidden = true;
    why.after(tools);
    tools.after(out);
    if (html) out.before(preview);
    const terminal = consoleRunner(out, block.dataset.lang);

    const buttons = items.map((item, index) => {
      const button = el("button", "predict__choice");
      button.type = "button";
      button.setAttribute("aria-describedby", status.id);
      const letter = el("span", "predict__letter", String.fromCharCode(65 + index));
      letter.setAttribute("aria-hidden", "true");
      button.appendChild(letter);
      const text = el("span", "predict__text");
      while (item.firstChild) text.appendChild(item.firstChild);
      button.appendChild(text);
      item.appendChild(button);
      return button;
    });

    const rightIndex = items.findIndex((item) => item.dataset.choice === answer);

    const choose = (picked: number) => {
      const right = picked === rightIndex;
      items.forEach((item, index) => {
        item.classList.toggle("is-right", index === rightIndex);
        item.classList.toggle("is-wrong", index === picked && !right);
        buttons[index].disabled = true;
        buttons[index].setAttribute("aria-pressed", String(index === picked));
      });
      status.textContent = right ? "Right." : `Not quite. The answer is ${String.fromCharCode(65 + rightIndex)}.`;
      status.classList.toggle("is-right", right);
      why.hidden = false;
      tools.hidden = false;
      again.focus();
    };

    buttons.forEach((button, index) => button.addEventListener("click", () => choose(index)));

    again.addEventListener("click", () => {
      items.forEach((item, index) => {
        item.classList.remove("is-right", "is-wrong");
        buttons[index].disabled = false;
        buttons[index].removeAttribute("aria-pressed");
      });
      status.textContent = "";
      status.classList.remove("is-right");
      why.hidden = true;
      tools.hidden = true;
      out.hidden = true;
      out.innerHTML = "";
      preview.hidden = true;
      buttons[0].focus();
    });

    runIt.addEventListener("click", () => {
      if (!pre) return;
      runIt.disabled = true;
      const enable = () => {
        runIt.disabled = false;
      };
      if (html) runHtmlPreview(pre.innerText, preview, out, enable);
      else terminal.run(pre.innerText, enable);
    });
  });
}
