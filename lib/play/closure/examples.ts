import type { ClosureExample } from "./types";

export const closureExamples: ClosureExample[] = [
  {
    id: "closure-counter",
    title: "A counter that remembers",
    source: `function counter() {
  let n = 0;
  return () => ++n;
}

const next = counter();
next();
next();
`,
  },
  {
    id: "closure-two-counters",
    title: "Two counters, two memories",
    source: `function makeCounter() {
  let n = 0;
  return function inc() {
    n += 1;
    return n;
  };
}

const a = makeCounter();
const b = makeCounter();
a();
a();
b();
console.log(a(), b());
`,
  },
  {
    id: "closure-private-state",
    title: "Private state behind two methods",
    source: `function makeBank() {
  let balance = 100;
  return {
    deposit(x) {
      balance += x;
      return balance;
    },
    peek() {
      return balance;
    },
  };
}

const bank = makeBank();
bank.deposit(50);
console.log(bank.peek());
`,
  },
  {
    id: "closure-loop-var",
    title: "A loop with var shares one variable",
    source: `var fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns[0](), fns[1](), fns[2]());
`,
  },
  {
    id: "closure-loop-let",
    title: "A loop with let gives each pass its own copy",
    source: `const fns = [];
for (let i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns[0](), fns[1](), fns[2]());
`,
  },
  {
    id: "ctx-fresh-per-call",
    title: "A fresh context for every call",
    source: `function counter() {
  var n = 0;
  n = n + 1;
  return n;
}

var first = counter();
var second = counter();
console.log(first, second);
`,
  },
  {
    id: "ctx-outer-reference",
    title: "Each context links to where its function was written",
    source: `var level = "global";

function outer() {
  var tool = "hammer";
  function inner() {
    var own = "inner";
    return own + " " + tool + " " + level;
  }
  return inner();
}

console.log(outer());
`,
  },
  {
    id: "closure-loop-block-copy",
    title: "A var loop fixed by hand: a let copy in the body",
    source: `var fns = [];
for (var i = 0; i < 3; i++) {
  let copy = i;
  fns.push(() => copy);
}
console.log(fns[0](), fns[1](), fns[2]());
`,
  },
  {
    id: "closure-loop-let-body-write",
    title: "A let loop copies the counter before i++ runs",
    source: `const fns = [];
for (let i = 0; i < 6; i++) {
  fns.push(() => i);
  i++;
}
console.log(fns[0](), fns[1](), fns[2]());
`,
  },
  {
    id: "scope-written-not-called",
    title: "Called from inside, still sees where it was written",
    source: `const who = "global";

function report() {
  return who;
}

function caller() {
  const who = "caller";
  function inside() {
    return who;
  }
  console.log(report(), inside());
}

caller();
`,
  },
  {
    id: "fn-default-per-call",
    title: "A default is a fresh value on every call",
    source: `function addItem(item, list = []) {
  list.push(item);
  return list;
}

const first = addItem("a");
const second = addItem("b");
console.log(first.length, second.length, first === second);
`,
  },
  {
    id: "fn-recursion-stack",
    title: "Each recursive call gets its own frame",
    source: `function sumTo(n) {
  if (n === 0) {
    return 0;
  }
  return n + sumTo(n - 1);
}

console.log(sumTo(3));
`,
  },
  {
    id: "closure-stale-render",
    title: "Each render's handler keeps that render's value",
    source: `let count = 0;

function render() {
  const shown = count;
  return function onClick() {
    return shown + 1;
  };
}

const oldHandler = render();
count = 5;
const newHandler = render();
console.log(oldHandler(), newHandler());
`,
  },
  {
    id: "closure-once",
    title: "once: a flag and a result only the wrapper can see",
    source: `function once(fn) {
  let done = false;
  let result;
  return () => {
    if (!done) {
      done = true;
      result = fn();
    }
    return result;
  };
}

let runs = 0;
const init = once(() => {
  runs++;
  return "ready";
});
init();
init();
console.log(init(), runs);
`,
  },
];
