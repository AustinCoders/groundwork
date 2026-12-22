import type { Chapter } from "../types";

export const tsClasses: Chapter = {
  id: "ts-classes",
  num: "B7",
  title: "Classes in TypeScript",
  short: "Classes",
  levels: ["beginner"],
  prerequisites: [
    "prototypes-oop",
    "ts-setup-compiler",
    "ts-basic-types",
    "ts-functions",
    "ts-interfaces-aliases",
    "ts-union-intersection",
  ],
  practice: [
    "ex-tsclass-unassigned-fields",
    "ex-tsclass-access-check",
    "ex-tsclass-private-wallet",
    "ex-tsclass-abstract-runtime",
    "ex-tsclass-fluent-query",
  ],
  ready: true,
  subtitle:
    "Types, modifiers and checks on top of JavaScript classes, and which of them still exist when the code runs.",
  body: `<h3>A class is a value and a type</h3>
<p>
  This chapter assumes you know how JavaScript classes work: methods
  live on the prototype, fields are created on each instance,
  <code>extends</code> links two prototypes, <code>super</code> calls
  the parent, <code>static</code> members sit on the class itself, and
  <code>#name</code> fields are private. If any of that is shaky,
  <a href="/notes/prototypes-oop">Prototypes &amp; OOP</a> derives it
  from scratch. Nothing here re-teaches it. This chapter is about what
  TypeScript adds on top.
</p>
<p>
  Start with the smallest class that does anything:
</p>
<pre><code>class Point {
  x = 0;
  y = 0;
}

const p: Point = new Point();   <span class="c">// Point used as a type</span>
const Maker = Point;            <span class="c">// Point used as a value</span></code></pre>
<p>
  One declaration made two things. The <b>value</b> <code>Point</code>
  is the constructor function that exists at runtime: you can call it
  with <code>new</code>, pass it around, read its statics. The
  <b>type</b> <code>Point</code> describes what <code>new Point()</code>
  produces: an object with a numeric <code>x</code> and
  <code>y</code>. An interface makes only the second thing; a function
  makes only the first; a class makes both at once, under one name. (The
  type of the value itself, constructor and statics included, is written
  <code>typeof Point</code>, as
  <a href="/typescript/ts-interfaces-aliases">Interfaces &amp; type aliases</a>
  showed.)
</p>
<p>
  Everything TypeScript adds to classes falls into one of two groups,
  and knowing which group a feature is in answers most questions about
  it. The large group is <b>checks</b>: annotations, access modifiers,
  <code>readonly</code>, <code>implements</code>, <code>abstract</code>,
  <code>override</code>. The compiler uses them to reject code, then
  deletes them. The small group <b>changes the JavaScript</b> that runs.
  Keep the picture below in mind; every section returns to it.
</p>

<figure>
  <svg viewBox="0 0 680 440" class="dg" role="img" aria-label="A TypeScript class compiled by tsc: on the left, the parts that are erased; on the right, the parts that are kept or generated in the JavaScript output">
    <g class="rough">
      <rect class="box" x="190" y="14" width="300" height="46" rx="8" />
      <rect class="boxr" x="20" y="104" width="310" height="320" rx="8" />
      <rect class="boxg" x="350" y="104" width="310" height="320" rx="8" />
    </g>
    <text class="lbl" x="340" y="43" text-anchor="middle">your class, written in TypeScript</text>
    <line class="lnr" x1="290" y1="60" x2="190" y2="100" marker-end="url(#arrow)" />
    <line class="lng" x1="390" y1="60" x2="490" y2="100" marker-end="url(#arrow)" />
    <text class="sm rd" x="200" y="80" text-anchor="end">checked, then deleted</text>
    <text class="sm gr" x="480" y="80">left in the .js file</text>
    <text class="lbl" x="175" y="134" text-anchor="middle">Erased: never runs</text>
    <text class="lbl" x="505" y="134" text-anchor="middle">Kept or generated: runs</text>
    <text class="sm" x="36" y="170">type annotations  (: string, : number)</text>
    <text class="sm" x="36" y="198">public, private, protected</text>
    <text class="sm" x="36" y="226">readonly</text>
    <text class="sm" x="36" y="254">implements Audited</text>
    <text class="sm" x="36" y="282">abstract, on the class and its members</text>
    <text class="sm" x="36" y="310">override</text>
    <text class="sm" x="36" y="338">the ! in  token!: string</text>
    <text class="sm" x="36" y="366">declare fields</text>
    <text class="sm" x="36" y="394">every interface and type alias</text>
    <text class="sm" x="366" y="170">the class, even an abstract one</text>
    <text class="sm" x="366" y="198">methods, getters and setters</text>
    <text class="sm" x="366" y="226">extends Base: a real prototype link</text>
    <text class="sm" x="366" y="254">field initializers  (balance = 0)</text>
    <text class="sm" x="366" y="282">#pin and other # private names</text>
    <text class="sm" x="366" y="310">static members</text>
    <text class="sm" x="366" y="338">parameter properties: tsc writes</text>
    <text class="sm" x="366" y="356">this.currency = currency for you</text>
    <text class="sm" x="366" y="394">bare fields  (owner;)  on ES2022+ targets</text>
  </svg>
  <figcaption>Most of what TypeScript adds to a class is a check that disappears in the output. Only the right-hand column can affect a running program, so only it can protect you from code the compiler never saw.</figcaption>
</figure>

<h3>Typed fields and strictPropertyInitialization</h3>
<p>
  A field in TypeScript can carry a type, an initializer, or both. With
  an initializer the type is inferred, exactly as for a
  <code>let</code>:
</p>
<pre><code>class Session {
  user: string;                 <span class="c">// declared, typed, no value yet</span>
  hits = 0;                     <span class="c">// inferred: number</span>
  startedAt = new Date();       <span class="c">// inferred: Date</span>
  tags: string[] = [];          <span class="c">// annotated, because [] alone says nothing useful</span>

  constructor(user: string) {
    this.user = user;
  }
}</code></pre>
<p>
  The first field is the interesting one. It promises every
  <code>Session</code> has a string <code>user</code>, but it gives no
  value. Something has to make that promise true before anyone reads
  the field, and under <code>strict</code> the compiler checks that the
  constructor does. That check is the
  <code>strictPropertyInitialization</code> flag, part of the strict
  family from <a href="/typescript/ts-setup-compiler">Setup &amp; the compiler</a>.
  Here is a class that fails it twice:
</p>
<pre><code>class Account {
  name: string;
  email: string;
  role: string;

  constructor(name: string, email: string, admin: boolean) {
    this.name = name;
    if (admin) this.email = email;   <span class="c">// only on one path</span>
    this.setRole();                  <span class="c">// assigns role, but inside a method</span>
  }

  setRole() {
    this.role = "user";
  }
}

<span class="c">error TS2564: Property 'email' has no initializer and is not definitely
assigned in the constructor.
error TS2564: Property 'role' has no initializer and is not definitely
assigned in the constructor.</span></code></pre>
<p>
  The checker walks the constructor body with the same control-flow
  analysis it uses for narrowing, and asks one question per field:
  "is it assigned on <em>every</em> path to the end?" <code>name</code>
  is. <code>email</code> is assigned only when <code>admin</code> is
  true, so the other path reaches the end with the field missing.
</p>
<p>
  <code>role</code> shows the analysis's limit, and it is a deliberate
  one. The checker does not follow the call into
  <code>setRole</code>. It could, in this tiny file, but in general it
  cannot trust what a method does: a subclass can override
  <code>setRole</code> with a version that assigns nothing, and the
  method might read the field before it writes it. So assignments made
  inside called methods do not count. Only assignments written directly
  in the constructor do.
</p>

<h4>Four honest ways to satisfy the check</h4>
<table>
  <tr><th>Fix</th><th>Written as</th><th>What readers of the field get</th></tr>
  <tr><td>Give it an initializer</td><td><code>role = "user";</code></td><td>always a string</td></tr>
  <tr><td>Assign on every constructor path</td><td><code>this.email = admin ? email : "";</code></td><td>always a string</td></tr>
  <tr><td>Admit it can be missing</td><td><code>email?: string;</code> or <code>email: string | undefined;</code></td><td><code>string | undefined</code>, so every read must handle the gap</td></tr>
  <tr><td>Promise it is assigned elsewhere</td><td><code>role!: string;</code></td><td>a string, on your word alone</td></tr>
</table>
<p>
  The first three keep the type truthful. The third moves the work to
  every reader, which is right when the value really can be absent. The
  check also stays quiet for fields typed <code>any</code> or
  <code>unknown</code>, since those types already allow
  <code>undefined</code>. A field typed <code>string | null</code> still
  fails: <code>null</code> is not the value an unassigned field holds.
</p>
<p>
  The last row is the <b>definite assignment assertion</b>, the
  <code>!</code> after the field name. It tells the checker "trust me,
  this is set before anyone reads it", and the checker stops asking.
  Nothing at runtime enforces the promise:
</p>
<div class="try" data-lang="ts">
  <pre><code>class Summary {
  title!: string;               <span class="c">// "trust me"</span>

  load(t: string) {
    this.title = t;
  }

  heading(): string {
    return this.title.toUpperCase();
  }
}

const r = new Summary();
try {
  console.log(r.heading());     <span class="c">// forgot to call load first</span>
} catch (err) {
  console.log("run time:", (err as Error).message);
}
r.load("q3 numbers");
console.log(r.heading());</code></pre>
</div>
<p class="sub">
  The compiler accepted <code>this.title.toUpperCase()</code> because
  the field's type says <code>string</code>. At runtime it was
  <code>undefined</code>, and the crash happened far from the real
  mistake.
</p>
<p>
  So when is <code>!</code> fair? When something outside the
  constructor really does guarantee the assignment and the checker
  cannot see it: a framework that fills fields after construction (an
  ORM building an entity from a database row, a UI framework setting
  inputs on a component), or a class whose public API makes an
  <code>init()</code> call unavoidable before any read. Before reaching
  for it, ask whether the value could be a constructor parameter
  instead. Usually it can, and then no promise is needed.
</p>

<h3>Parameter properties</h3>
<p>
  Look at how many times a plain class names each field:
</p>
<pre><code>class User {
  private readonly id: string;    <span class="c">// 1. declare</span>
  name: string;

  constructor(id: string, name: string) {   <span class="c">// 2. accept</span>
    this.id = id;                 <span class="c">// 3. assign</span>
    this.name = name;
  }
}</code></pre>
<p>
  Three mentions of every field, and a typo in any one of them is a
  bug. TypeScript has a shorthand: put a modifier
  (<code>public</code>, <code>private</code>, <code>protected</code> or
  <code>readonly</code>, or a combination) in front of a constructor
  parameter, and that parameter also becomes a field, assigned from the
  argument.
</p>
<pre><code>class User {
  constructor(private readonly id: string, public name: string) {}
}

<span class="c">// tsc output (target ES2022):</span>
class User {
    id;
    name;
    constructor(id, name) {
        this.id = id;
        this.name = name;
    }
}</code></pre>
<p>
  This is a <b>parameter property</b>, and notice what the output shows:
  assignments that you never wrote. That puts parameter properties in
  the right-hand column of the figure. Deleting type syntax is not
  enough to compile them; the compiler has to generate code. That is
  why runtimes that only strip types refuse them, and why the
  <code>erasableSyntaxOnly</code> option reports them as errors, as
  <a href="/typescript/ts-setup-compiler">Setup &amp; the compiler</a>
  described. A team that runs <code>.ts</code> files directly in Node
  writes its fields out longhand. Everyone else gets to choose:
  parameter properties are shorter, longhand fields are easier to scan
  because every field is listed at the top of the class.
</p>
<p>
  A parameter without a modifier stays an ordinary parameter. The
  shorthand only fires on a modifier, which is why
  <code>constructor(name: string)</code> creates no field at all.
</p>

<h4>When the generated assignments run</h4>
<p>
  The generated <code>this.id = id</code> lines go at the very start of
  the constructor body, right after <code>super(...)</code> in a
  subclass. Field initializers have their own moment too. The order
  matters as soon as a base class calls a method, so trace one
  construction by hand.
</p>
<div class="try" data-lang="ts">
  <pre><code>class Animal {
  sound = "...";
  constructor(public name: string) {
    console.log("Animal body: " + this.describe());
  }
  describe() {
    return this.name + " says " + this.sound;
  }
}

class Dog extends Animal {
  sound = "woof";
  constructor(name: string, public age: number) {
    super(name);
    console.log("Dog body: " + this.describe());
  }
}

console.log(JSON.stringify(new Dog("Rex", 3)));</code></pre>
</div>

<h4>Dry run: new Dog("Rex", 3)</h4>
<p>
  Modern targets (ES2022 and later) use JavaScript's own class fields,
  so this trace follows the steps the engine takes. The object column
  shows the instance after each step.
</p>
<table>
  <tr><th>Step</th><th>What runs</th><th>The object afterwards</th></tr>
  <tr><td>1</td><td><code>new Dog("Rex", 3)</code> enters Dog's constructor. Before <code>super</code>, <code>this</code> cannot be used.</td><td>no object yet</td></tr>
  <tr><td>2</td><td><code>super("Rex")</code>: the object is created; Animal's fields are defined in order, the <code>name</code> slot from the parameter property, then <code>sound = "..."</code></td><td><code>{ name: undefined, sound: "..." }</code></td></tr>
  <tr><td>3</td><td>Animal's body starts with the generated <code>this.name = name</code></td><td><code>{ name: "Rex", sound: "..." }</code></td></tr>
  <tr><td>4</td><td>Animal's body logs <code>describe()</code></td><td>prints <code>Animal body: Rex says ...</code></td></tr>
  <tr><td>5</td><td>Back in Dog after <code>super</code>: Dog's fields are defined, the <code>age</code> slot, then <code>sound = "woof"</code> overwrites the old value</td><td><code>{ name: "Rex", sound: "woof", age: undefined }</code></td></tr>
  <tr><td>6</td><td>Dog's body starts with the generated <code>this.age = age</code></td><td><code>{ name: "Rex", sound: "woof", age: 3 }</code></td></tr>
  <tr><td>7</td><td>Dog's body logs <code>describe()</code></td><td>prints <code>Dog body: Rex says woof</code></td></tr>
</table>
<p class="sub">
  Step 4 is the lesson. While the base constructor runs, the subclass's
  fields do not exist yet, so a method called from a base constructor
  sees the base's values. Older targets move the field assignments into
  the constructor instead, but they keep the same visible order, which
  is why the code box above (compiled for an older target) prints the
  same three lines.
</p>
<p>
  The order produces one trap. A field initializer that reads a
  parameter property <em>of the same class</em> runs before the
  generated assignment:
</p>
<pre><code>class Tag {
  upper = this.label.toUpperCase();   <span class="c">// runs at step 2 or 5: label is still undefined</span>
  constructor(public label: string) {}
}

<span class="c">error TS2729: Property 'label' is used before its initialization.</span></code></pre>
<p>
  With an ES2022 or later target the compiler reports this, and the
  output, if you run it anyway, throws <code>TypeError: Cannot read
  properties of undefined</code>. With an older target there is no
  error and the code works, because the old output happens to put the
  parameter assignments first. So code like this can break the day a
  project raises its <code>target</code>. The fix is to compute
  <code>upper</code> inside the constructor body, or to write
  <code>label</code> as an ordinary field assigned before it.
</p>
<p>
  A second, related trap: re-declaring a field in a subclass, just to
  give it a narrower type. Under modern targets that declaration becomes
  a real field definition that runs after <code>super()</code> and
  resets the value the base constructor set to <code>undefined</code>.
  The compiler catches it (TS2612, "Property 'data' will overwrite the
  base property") and suggests <code>declare data: Row;</code>, a
  type-only re-declaration that is erased and emits nothing.
</p>

<h3>public, private and protected</h3>
<p>
  Every member is <code>public</code> unless you say otherwise, and
  writing <code>public</code> is only documentation. The other two
  modifiers restrict where the member's <em>name</em> may be written:
</p>
<ul>
  <li><b><code>private</code></b>: only code inside this class's body.</li>
  <li><b><code>protected</code></b>: code inside this class and inside any subclass.</li>
</ul>
<pre><code>class Base {
  private secret = 1;
  protected tag = 2;
}

class Kid extends Base {
  peek() {
    return this.tag;       <span class="c">// fine: protected is visible in subclasses</span>
  }
  steal() {
    return this.secret;
  }
}

new Kid().tag;

<span class="c">error TS2341: Property 'secret' is private and only accessible within class 'Base'.
error TS2445: Property 'tag' is protected and only accessible within class 'Base'
and its subclasses.</span></code></pre>
<p>
  Privacy is per class, not per object. A method of
  <code>Money</code> may read the private field of <em>another</em>
  <code>Money</code>, which is exactly what comparison methods need:
</p>
<pre><code>class Money {
  constructor(private cents: number) {}
  equals(other: Money) {
    return this.cents === other.cents;   <span class="c">// allowed: we are inside Money</span>
  }
}</code></pre>

<h4>The protected receiver rule</h4>
<p>
  <code>protected</code> has one rule that surprises people. Inside a
  subclass you may read a protected member through <code>this</code>,
  or through another instance of your own class, but not through a
  plain base-class instance:
</p>
<pre><code>class Kid extends Base {
  compare(other: Base, sibling: Kid) {
    return sibling.tag + other.tag;
  }
}

<span class="c">error TS2446: Property 'tag' is protected and only accessible through an
instance of class 'Kid'. This is an instance of class 'Base'.</span></code></pre>
<p>
  Why forbid it? <code>other</code> might be an instance of a
  completely different subclass, say a <code>Stranger</code> that also
  extends <code>Base</code>. Protected means "shared with my
  descendants", and <code>Kid</code> is not a descendant of
  <code>Stranger</code>. Without this rule, any class could read any
  sibling's protected state just by typing the parameter as the base.
</p>

<h4>What is left at runtime</h4>
<p>
  Now place the modifiers on the figure. They are in the left column.
  The compiler checks every access it can see, then deletes the word.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>class Account {
  private balance = 100;
  #pin = "1234";
  constructor(public owner: string) {}
}

const a = new Account("ana");
console.log(Object.keys(a).join(","));
console.log(JSON.stringify(a));
console.log((a as any)["balance"], (a as any)["#pin"]);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>owner / {"owner":"ana"} / undefined undefined</code></li>
    <li data-choice="b"><code>owner,balance / {"owner":"ana","balance":100} / 100 undefined</code></li>
    <li data-choice="c"><code>owner,balance,#pin / {"owner":"ana","balance":100,"#pin":"1234"} / 100 1234</code></li>
    <li data-choice="d"><code>owner,balance / {"owner":"ana","balance":100} / 100 1234</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>private balance</code> compiles to an ordinary field, so it
      is listed by <code>Object.keys</code>, serialised by
      <code>JSON.stringify</code> and readable by anyone. <code>#pin</code>
      is a JavaScript private name: it is not a property at all, so no
      key lists it, and the string <code>"#pin"</code> is just an unused
      property name that reads as <code>undefined</code>.
    </p>
  </div>
</div>
<p>
  That last line did not even need <code>as any</code> for
  <code>balance</code>. TypeScript deliberately allows bracket access
  to a private member, <code>a["balance"]</code>, without an error. It
  is a documented escape hatch, mostly used by tests. So
  <code>private</code> keeps honest teammates out; it does not keep
  anything secret. Anything that logs, serialises, clones or spreads
  the object sees the field.
</p>

<h4>TypeScript private or JavaScript #private?</h4>
<p>
  JavaScript's own <code>#</code> names, covered in
  <a href="/notes/prototypes-oop">Prototypes &amp; OOP</a>, are enforced
  by the engine: outside the class body, <code>obj.#pin</code> is a
  syntax error and no reflection can reach the value. TypeScript
  understands them and reports the misuse itself
  (<code>TS18013: Property '#pin' is not accessible outside class
  'Account' because it has a private identifier</code>). Both are
  per-class, as <code>Money</code> showed. The differences:
</p>
<table>
  <tr><th></th><th><code>private x</code></th><th><code>#x</code></th></tr>
  <tr><td>Who enforces it</td><td>the compiler, then it is gone</td><td>the JavaScript engine, at runtime</td></tr>
  <tr><td>Shows in <code>Object.keys</code>, JSON, spread, console</td><td>yes</td><td>no</td></tr>
  <tr><td>Reachable with <code>obj["x"]</code> or <code>as any</code></td><td>yes</td><td>no</td></tr>
  <tr><td>Has a protected version</td><td>yes, <code>protected</code></td><td>no: subclasses cannot see it either</td></tr>
  <tr><td>Brand check</td><td>none</td><td><code>#x in obj</code> is true only for real instances</td></tr>
  <tr><td>Compiled for old targets</td><td>a plain property</td><td>helper code backed by a <code>WeakMap</code></td></tr>
</table>
<p>
  A reasonable default: use <code>#</code> when the privacy has to hold
  against code you do not control, as in a library, or when the field
  must never leak into logs or JSON. Use <code>private</code> or
  <code>protected</code> when you want subclasses to share the member,
  or when the point is only to keep the public API small inside your
  own codebase. Do not mix the two on one class without a reason; a
  reader then has to ask which kind each field is.
</p>

<h3>readonly members</h3>
<p>
  <code>readonly</code> on a class member works as it does on an object
  type (see <a href="/typescript/ts-interfaces-aliases">Interfaces &amp;
  type aliases</a>), with one class-specific rule: the field may be
  assigned in its declaration or in the constructor, and nowhere else,
  not even in the class's own methods.
</p>
<pre><code>class Order {
  readonly id: string;
  readonly items: string[] = [];

  constructor(id: string) {
    this.id = id;              <span class="c">// fine: inside the constructor</span>
  }

  rename(id: string) {
    this.id = id;
  }
  add(item: string) {
    this.items.push(item);     <span class="c">// fine: the array itself is not readonly</span>
  }
}

<span class="c">error TS2540: Cannot assign to 'id' because it is a read-only property.</span></code></pre>
<p>
  Two details. First, <code>readonly</code> is shallow. It freezes the
  binding <code>this.items</code>, not the array it points to, so
  <code>push</code> compiles. If the contents should be fixed too, type
  the field <code>readonly string[]</code>, which removes the mutating
  methods from the type. Second, a getter with no setter is also
  read-only to the checker (assigning to it is TS2540 too), which is
  the natural way to expose a value that is computed or kept in a
  private field:
</p>
<pre><code>class Temperature {
  #celsius = 0;
  get fahrenheit() {
    return this.#celsius * 9 / 5 + 32;
  }
}</code></pre>
<p>
  Like the access modifiers, <code>readonly</code> is erased. JavaScript
  code, or TypeScript code that casts, can still assign the field.
  If you need the guarantee at runtime, <code>Object.freeze(this)</code>
  at the end of the constructor gives it, with a cost worth knowing:
  freezing in a base class makes every subclass fail, because the
  subclass's fields are defined after <code>super()</code> returns, on
  an object that no longer accepts new properties
  (<code>TypeError: Cannot define property extra, object is not
  extensible</code>).
</p>

<h3>extends and implements do different jobs</h3>
<p>
  Both keywords appear after the class name, and both make the compiler
  compare your class with something else. They are otherwise opposites.
</p>
<p>
  <b><code>extends</code></b> names one base class. It is JavaScript,
  so it changes what runs: the subclass's prototype is linked to the
  base's, the subclass inherits methods and fields, and its constructor
  must call <code>super</code>. TypeScript adds a check on top: every
  member you override must stay compatible with the base's version, so
  code holding a base-typed reference can still use it safely.
</p>
<pre><code>class Greeter {
  greet(): string { return "hi"; }
}
class Loud extends Greeter {
  greet(): number { return 1; }
}

<span class="c">error TS2416: Property 'greet' in type 'Loud' is not assignable to the same
property in base type 'Greeter'.
  Type '() =&gt; number' is not assignable to type '() =&gt; string'.</span></code></pre>
<p>
  <b><code>implements</code></b> names any number of interfaces (or
  object types). It changes nothing that runs and adds nothing to the
  class. It is a promise, checked at the class: "instances of this class
  fit these shapes". As
  <a href="/typescript/ts-interfaces-aliases">Interfaces &amp; type aliases</a>
  showed, it does not even give the methods their parameter types.
  A class can do both at once, extending one class and implementing
  several interfaces: <code>class Circle extends Shape implements
  Serializable, Comparable</code>.
</p>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="A Circle instance links to Circle.prototype, which links to Shape.prototype through extends. Shape implements the interface Audited, shown with a dashed line because it is only a compile-time check.">
    <g class="rough">
      <rect class="boxy" x="20" y="40" width="230" height="62" rx="8" />
      <rect class="box" x="410" y="40" width="250" height="62" rx="8" />
      <rect class="box" x="410" y="200" width="250" height="62" rx="8" />
      <rect class="boxg" x="20" y="200" width="230" height="62" rx="8" />
    </g>
    <text class="lbl" x="135" y="66" text-anchor="middle">interface Audited</text>
    <text class="sm" x="135" y="88" text-anchor="middle">audit(): string</text>
    <text class="lbl" x="535" y="66" text-anchor="middle">Shape.prototype</text>
    <text class="sm" x="535" y="88" text-anchor="middle">describe(), audit()</text>
    <text class="lbl" x="535" y="226" text-anchor="middle">Circle.prototype</text>
    <text class="sm" x="535" y="248" text-anchor="middle">area()</text>
    <text class="lbl" x="135" y="226" text-anchor="middle">a Circle instance</text>
    <text class="sm" x="135" y="248" text-anchor="middle">r: 2</text>
    <line class="ln" x1="250" y1="231" x2="404" y2="231" marker-end="url(#arrow)" />
    <text class="sm" x="327" y="222" text-anchor="middle">[[Prototype]]</text>
    <line class="lng" x1="535" y1="200" x2="535" y2="108" marker-end="url(#arrow)" />
    <text class="sm gr" x="548" y="150">extends Shape:</text>
    <text class="sm gr" x="548" y="168">a link that exists at runtime</text>
    <line class="lnr dash" x1="410" y1="71" x2="256" y2="71" marker-end="url(#arrow)" />
    <text class="sm rd" x="333" y="126" text-anchor="middle">implements Audited:</text>
    <text class="sm rd" x="333" y="144" text-anchor="middle">checked by tsc, then deleted</text>
  </svg>
  <figcaption>Property lookup follows the solid arrows at runtime. The dashed arrow exists only while tsc is checking; the interface box has no runtime counterpart at all.</figcaption>
</figure>

<p>
  Why implement an interface you could skip? Because the error lands in
  the right place. Without <code>implements</code>, a class that drifts
  out of shape is only reported where an instance is passed to
  something expecting the interface, maybe in another file. With it,
  the class itself goes red the moment it drifts. It also documents the
  contract, so other code can depend on <code>Audited</code> and accept
  any class, or a test fake, that fits.
</p>

<h3>Abstract classes and members</h3>
<p>
  Sometimes a base class has real code to share but cannot be complete
  on its own. A <code>Shape</code> can describe itself in one standard
  sentence, but only a circle knows how to compute a circle's area.
  Making <code>area</code> return <code>0</code> in the base would be a
  lie that compiles. TypeScript's answer is <code>abstract</code>:
</p>
<pre><code>abstract class Shape {
  abstract readonly name: string;           <span class="c">// subclasses must provide</span>
  abstract area(): number;                  <span class="c">// no body allowed</span>

  describe(): string {                      <span class="c">// shared code may call them</span>
    return this.name + " with area " + this.area().toFixed(2);
  }
}

class Circle extends Shape {
  readonly name = "circle";
  constructor(private r: number) { super(); }
  area() { return Math.PI * this.r ** 2; }
}

class Square extends Shape {
  readonly name = "square";               <span class="c">// area is missing</span>
}
new Shape();

<span class="c">error TS2515: Non-abstract class 'Square' does not implement inherited
abstract member area from class 'Shape'.
error TS2511: Cannot create an instance of an abstract class.</span></code></pre>
<p>
  An abstract class is a class with holes. It cannot be instantiated,
  and any concrete subclass must fill every hole, or be declared
  abstract itself. <code>describe</code> is written once against the
  holes and works for every shape: the base fixes the steps, the
  subclasses supply the variable parts. That is the "template method"
  pattern, and it is the main reason to reach for an abstract class
  instead of an interface. An interface can only state a shape. An
  abstract class can state a shape <em>and</em> carry shared methods,
  fields and constructor logic. The price is JavaScript's single
  inheritance: a class can extend one abstract class but implement many
  interfaces.
</p>
<p>
  <code>abstract</code> sits in the left column of the figure. The class
  stays (it holds <code>describe</code>), but the word, the abstract
  members and the ban on <code>new</code> are all erased:
</p>
<div class="try" data-lang="ts">
  <pre><code>abstract class Shape {
  abstract area(): number;
  describe() {
    return "area " + this.area();
  }
}

class Config {
  readonly retries = 3;
}

<span class="c">// JavaScript callers, or a cast, can do what tsc forbids</span>
const AnyShape = Shape as any;
const s = new AnyShape();
console.log(typeof s);
try {
  console.log(s.describe());
} catch (err) {
  console.log((err as Error).name);
}

const c = new Config();
(c as any).retries = 5;
console.log(c.retries);</code></pre>
</div>
<p class="sub">
  The abstract class was built without complaint, and its hole only
  showed up when <code>describe</code> tried to call the missing
  <code>area</code>. The readonly field was overwritten silently. If a
  library must defend against such callers, it checks at runtime, for
  example with <code>new.target</code> in the constructor; the
  "Abstract at runtime" exercise builds that.
</p>
<p>
  One place where abstractness does reach your types: a parameter typed
  as a constructor, <code>Ctor: new () =&gt; Shape</code>, refuses an
  abstract class, with <code>TS2345: Cannot assign an abstract
  constructor type to a non-abstract constructor type</code>. That is
  the compiler protecting the <code>new Ctor()</code> inside the
  function.
</p>

<h3>override and noImplicitOverride</h3>
<p>
  Overriding has a quiet failure. Suppose a base class calls a hook that
  subclasses replace:
</p>
<pre><code>class Widget {
  render() { return "&lt;div&gt;" + this.body() + "&lt;/div&gt;"; }
  body() { return ""; }
}

class Banner extends Widget {
  body() { return "Sale today"; }
}</code></pre>
<p>
  Months later someone renames the base hook from <code>body</code> to
  <code>content</code>. <code>Banner</code> still compiles: its
  <code>body</code> is now simply a new method that nothing calls, and
  every banner renders empty. Nothing in the subclass said "I am
  replacing something", so the compiler had nothing to check.
</p>
<p>
  The <code>override</code> modifier says it. A method marked
  <code>override</code> must exist in the base class, so after the
  rename the subclass fails loudly:
</p>
<pre><code>class Banner extends Widget {
  override body() { return "Sale today"; }
}

<span class="c">error TS4113: This member cannot have an 'override' modifier because it is
not declared in the base class 'Widget'.</span></code></pre>
<p>
  The keyword only helps if it is used everywhere, so pair it with the
  compiler option <code>noImplicitOverride</code>. With it on, a member
  that replaces a base member <em>without</em> saying
  <code>override</code> is also an error:
</p>
<pre><code><span class="c">error TS4114: This member must have an 'override' modifier because it
overrides a member in the base class 'Widget'.</span></code></pre>
<p>
  Together the two errors make every override visible in both
  directions: nothing is overridden by accident, and nothing marked as
  an override can silently stop being one. <code>noImplicitOverride</code>
  is not part of <code>strict</code>, so it has to be turned on by name.
  It costs one word per overriding member, it works on fields and
  accessors as well as methods, and like every other modifier it is
  erased from the output.
</p>

<h3>Static members</h3>
<p>
  Static members are typed like any others and live on the class value,
  not on instances. TypeScript catches the usual slip of reading one
  through an instance:
</p>
<pre><code>class Ticket {
  static count = 0;
  static next() { return ++Ticket.count; }
}

new Ticket().count;

<span class="c">error TS2576: Property 'count' does not exist on type 'Ticket'. Did you mean
to access the static member 'Ticket.count' instead?</span></code></pre>
<p>
  Inside a static method, <code>this</code> is the class the method was
  called on, which is not always the class that declared it. Static
  members are inherited through a prototype link between the two class
  values, so a subclass can read a parent's static, and writing through
  <code>this</code> creates a new one on the subclass:
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>class Model {
  static created = 0;
  static make() {
    this.created++;
    return this.created;
  }
}
class User extends Model {}

Model.make();
User.make();
User.make();
console.log(Model.created, User.created);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3 3</code></li>
    <li data-choice="b"><code>1 2</code></li>
    <li data-choice="c"><code>1 3</code></li>
    <li data-choice="d"><code>3 0</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Model.make()</code> raises <code>Model.created</code> to 1.
      In <code>User.make()</code>, <code>this</code> is
      <code>User</code>. <code>this.created++</code> reads 1 through the
      link to <code>Model</code>, then writes 2 as a new own property of
      <code>User</code>. The second call reads and bumps
      <code>User</code>'s own copy to 3. <code>Model</code> stays at 1.
      Write <code>Model.created</code> instead of
      <code>this.created</code> if one shared counter is what you meant.
    </p>
  </div>
</div>

<h4>Private constructors and static factories</h4>
<p>
  Modifiers combine with <code>static</code> (<code>private static</code>,
  <code>static readonly</code>), and they also apply to the constructor.
  A <code>private constructor</code> means only the class's own code can
  call <code>new</code>, and that enables a common design: the only way
  to get an instance is a static method that can validate, cache, or
  refuse.
</p>
<pre><code>class Email {
  private constructor(readonly address: string) {}

  static parse(text: string): Email | null {
    const trimmed = text.trim().toLowerCase();
    return trimmed.includes("@") ? new Email(trimmed) : null;
  }
}

Email.parse(" Ana@Example.com ");   <span class="c">// Email, address "ana@example.com"</span>
new Email("x");

<span class="c">error TS2673: Constructor of class 'Email' is private and only accessible
within the class declaration.</span></code></pre>
<p>
  A constructor cannot return <code>null</code> or a cached instance
  cleanly; a static factory can. Now every <code>Email</code> in the
  program was validated, which is a promise the type alone could never
  make. Like <code>private</code> everywhere, this is enforced by the
  compiler only, so treat it as a rule for TypeScript callers.
</p>

<h3>this types and fluent APIs</h3>
<p>
  A <b>fluent API</b> lets calls chain: each method changes the object
  and returns it, so the next call can follow on the same line. A query
  builder is the classic example. The obvious way to type it has a
  flaw that only appears once someone extends the class:
</p>
<pre><code>class Query {
  protected parts: string[] = [];
  where(cond: string): Query {
    this.parts.push(cond);
    return this;
  }
}

class PagedQuery extends Query {
  page(n: number) {
    this.parts.push("page " + n);
    return this;
  }
}

new PagedQuery().where("active").page(2);

<span class="c">error TS2339: Property 'page' does not exist on type 'Query'.</span></code></pre>
<p>
  At runtime this chain works, because <code>where</code> returns the
  very same <code>PagedQuery</code> object. The type is what went
  wrong: <code>where</code> promised to return a <code>Query</code>, so
  after one call the compiler forgot it ever had a
  <code>PagedQuery</code>. The fix is the <b>polymorphic this type</b>:
  write <code>this</code> as the return type.
</p>
<pre><code>class Query {
  protected parts: string[] = [];
  where(cond: string): this {      <span class="c">// "the type of whatever object I was called on"</span>
    this.parts.push(cond);
    return this;
  }
}

new PagedQuery().where("active").page(2);   <span class="c">// fine: where returns PagedQuery here</span></code></pre>
<p>
  In a type position, <code>this</code> means "the type of the receiver
  at this call". Called on a <code>Query</code>, <code>where</code>
  returns <code>Query</code>; called on a <code>PagedQuery</code>, it
  returns <code>PagedQuery</code>. The base class did not need to know
  its subclasses. The type is strict about one thing: the method must
  really return the receiver. Returning <code>new Query()</code> from a
  method typed <code>: this</code> fails with TS2322, "'Query' is
  assignable to the constraint of type 'this', but 'this' could be
  instantiated with a different subtype", because a fresh
  <code>Query</code> is not a <code>PagedQuery</code>.
</p>
<p>
  Returning <code>this</code> means the builder mutates itself, and that
  has a runtime consequence the types do not show:
</p>
<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>class Query {
  private parts: string[] = [];
  where(cond: string): this {
    this.parts.push(cond);
    return this;
  }
  toString() {
    return this.parts.join(" AND ") || "(all)";
  }
}

const base = new Query().where("active");
const adults = base.where("age &gt;= 18");
const indians = base.where("country = 'IN'");
console.log(String(adults));
console.log(adults === indians);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>active AND age &gt;= 18 AND country = 'IN' / true</code></li>
    <li data-choice="b"><code>active AND age &gt;= 18 / false</code></li>
    <li data-choice="c"><code>active AND age &gt;= 18 / true</code></li>
    <li data-choice="d"><code>active / false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      There is only one <code>Query</code> object here. Both
      <code>where</code> calls push onto the same array and return the
      same object, so <code>adults</code> and <code>indians</code> are
      the same builder, holding all three conditions. Code that treats a
      half-built query as a reusable starting point needs a builder that
      returns a copy instead, or a <code>clone()</code> method that
      callers use before branching.
    </p>
  </div>
</div>
<p>
  Fluent methods are still methods, so the lost-<code>this</code> bug
  from <a href="/typescript/ts-functions">Functions</a> applies: pulling
  <code>where</code> off the object and calling it bare compiles and
  then fails. Chains avoid that naturally, because every call has its
  receiver to the left of the dot.
</p>

<h3>Classes, interfaces or factory functions</h3>
<p>
  TypeScript compares types by shape, and a class's instance type is a
  shape like any other. So a plain object can stand in for a class:
</p>
<pre><code>class Point { x = 0; y = 0; }

const pt: Point = { x: 1, y: 2 };    <span class="c">// compiles: it has the right shape</span>
pt instanceof Point;                 <span class="c">// false at runtime</span></code></pre>
<p>
  Usually that is a feature: tests can pass simple fakes, and JSON with
  the right fields fits the type. But it means a class type does not
  prove an object came from the class, and <code>instanceof</code> may
  disagree with the compiler. There is one exception. If the class has
  a <code>private</code>, <code>protected</code> or <code>#</code>
  member, only objects created by that class (or its subclasses) fit,
  because no outside object can declare that member:
</p>
<pre><code>class Money {
  private cents = 0;
  equals(o: Money) { return true; }
}
const fake: Money = { cents: 5, equals: () =&gt; true };

<span class="c">error TS2322: Type '{ cents: number; equals: () =&gt; true; }' is not assignable
to type 'Money'.
  Property 'cents' is private in type 'Money' but not in type
  '{ cents: number; equals: () =&gt; true; }'.</span></code></pre>
<p>
  Even a second class with an identical private field is rejected
  ("Types have separate declarations of a private property 'cents'").
  A private member makes the class type behave by name rather than by
  shape, which is sometimes exactly what you want for values like money
  or IDs that must not be confused.
</p>
<p>
  The third option is not to write a class. A <b>factory function</b>
  returns an object literal whose methods close over local variables,
  and an interface names its shape:
</p>
<div class="try">
  <pre><code>function makeCounter(start = 0) {
  let count = start;                    <span class="c">// truly private: only the closures see it</span>
  return {
    increment() { count += 1; return count; },
    get value() { return count; },
  };
}

const counter = makeCounter(5);
counter.increment();
const { increment } = counter;          <span class="c">// pulled off the object</span>
console.log(increment());               <span class="c">// still works: no this involved</span>
console.log(counter.value, Object.keys(counter));
console.log(JSON.stringify(counter));</code></pre>
</div>
<p class="sub">
  In TypeScript you would write
  <code>interface Counter { increment(): number; readonly value: number }</code>
  and give <code>makeCounter</code> the return type <code>Counter</code>.
  The private state never appears in any type, because it is a local
  variable, not a member.
</p>
<p>
  The factory buys real privacy with no <code>#</code>, methods that
  never lose <code>this</code> because they never use it, and no
  <code>new</code> to forget. It pays in memory: each object carries
  its own copy of every method, where class instances share one copy on
  the prototype. For a handful of services that difference is nothing;
  for a hundred thousand objects it is real. It also gives up
  <code>instanceof</code> and <code>extends</code>, so variation is
  built by composing functions rather than by subclassing.
</p>
<table>
  <tr><th>You need</th><th>Reach for</th></tr>
  <tr><td>Plain data: an API response, a config, a form value</td><td>an interface or alias, and object literals</td></tr>
  <tr><td>Many instances sharing behaviour, <code>instanceof</code>, a base class with shared code, or a framework that expects classes</td><td>a class</td></tr>
  <tr><td>A few objects with private state whose methods get passed around as callbacks</td><td>a factory function returning an interface</td></tr>
  <tr><td>A value that must not be confused with a look-alike</td><td>a class with a private or <code>#</code> member</td></tr>
</table>

<h3>Interview questions</h3>
<p>
  TypeScript class questions test whether you know which features are
  checks and which ones run. These four come up often.
</p>

<h4>1. What is the difference between private and #private?</h4>
<p>
  <b>Model answer.</b> "<code>private</code> is a TypeScript check: the
  compiler rejects access from outside the class, then erases the word,
  so the field is an ordinary property at runtime, visible to
  <code>Object.keys</code>, JSON and bracket access. <code>#x</code> is
  JavaScript's own private name, enforced by the engine; it is not a
  property, so nothing outside the class body can reach it. TypeScript
  has <code>protected</code>; <code>#</code> has no protected
  version."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates say private members are visible only to "this
  object". Both kinds are per class: a method can read
  <code>other.cents</code> or <code>other.#cents</code> on another
  instance of the same class. That is what makes
  <code>equals(other)</code> possible.
</div>
<p>
  <b>Follow-up: which would you use in a library?</b> "<code>#</code>
  for state that users must not depend on, because
  <code>private</code> is a request that any JavaScript caller, or a
  cast, can ignore. If they start depending on a private field I cannot
  change it without breaking them. Inside an application I may use
  <code>private</code> or <code>protected</code> when subclasses need
  the member or tests need to reach it."
</p>

<h4>2. What does the ! in name!: string do, and when is it acceptable?</h4>
<p>
  <b>Model answer.</b> "It is a definite assignment assertion. It turns
  off <code>strictPropertyInitialization</code> for that one field: I am
  promising the field is set before it is read, even though the
  constructor does not set it. Nothing checks the promise, so if I am
  wrong the field is <code>undefined</code> while typed as
  <code>string</code>. It is acceptable when a framework or a required
  init step assigns it outside the constructor."
</p>
<p>
  <b>Follow-up: what would you try first?</b> "Make it a constructor
  parameter, give it an initializer, or type it
  <code>string | undefined</code> if it really can be missing. Each of
  those keeps the type honest. The checker also does not follow method
  calls from the constructor, so moving an assignment from a helper
  into the constructor body is often all it takes."
</p>

<h4>3. Abstract class or interface?</h4>
<p>
  <b>Model answer.</b> "An interface only describes a shape and is
  erased completely. An abstract class is a real class with some members
  left for subclasses: it can share method code, fields and constructor
  logic, and it cannot be instantiated. I use an interface for a
  contract many unrelated classes or plain objects can meet, and an
  abstract class when the implementations genuinely share code, like a
  template method that calls abstract steps."
</p>
<p>
  <b>Follow-up: is an abstract class enforced at runtime?</b> "No. The
  class itself is emitted, but <code>abstract</code> is erased, so
  JavaScript code can call <code>new</code> on it and get an object
  with missing methods. If that matters, I check
  <code>new.target</code> in the constructor and throw. A class can
  also extend only one abstract class but implement many interfaces,
  which often decides the question."
</p>

<h4>4. Why does a fluent method return this instead of the class name?</h4>
<p>
  <b>Model answer.</b> "The return type <code>this</code> means the type
  of whatever object the method was called on. If <code>where</code>
  returns <code>Query</code>, then calling it on a
  <code>PagedQuery</code> loses the subclass type, and the next call to a
  subclass method fails to compile even though it works at runtime.
  Returning <code>this</code> keeps the subclass type through the
  chain."
</p>
<p>
  <b>Follow-up: what is the cost of a mutating fluent builder?</b>
  "Every call changes the same object, so two chains started from one
  shared builder interfere with each other. If builders get reused, I
  either return a copy from each method, which then needs the subclass
  to be copied correctly, or give the builder a <code>clone()</code>
  and document that callers branch from a clone."
</p>

<p><b>How to recognise a class question in the wild:</b></p>
<ul>
  <li>"Has no initializer and is not definitely assigned" (TS2564), or a field that is <code>undefined</code> although its type says otherwise: look for a <code>!</code>.</li>
  <li>A "private" value showing up in logs, JSON or an API response: it was TypeScript <code>private</code>, not <code>#</code>.</li>
  <li>A subclass method that silently stopped being called after a refactor of the base class: no <code>override</code>.</li>
  <li>"Property ... does not exist on type" in the middle of a method chain: a fluent method returns the class name instead of <code>this</code>.</li>
  <li>Code that broke when <code>target</code> was raised: a field initializer reading a parameter property, or a re-declared base field.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A TypeScript class is
  a JavaScript class plus checks. Annotations, access modifiers,
  <code>readonly</code>, <code>implements</code>, <code>abstract</code>
  and <code>override</code> are checked and then erased. What runs is
  the class, its methods and fields, <code>#</code> names, statics, and
  the assignments generated for parameter properties. When privacy or
  immutability must hold at runtime, I use a JavaScript feature for it,
  not a TypeScript keyword."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Sort these into erased and kept: <code>private</code>, <code>#x</code>, <code>readonly</code>, <code>static</code>, <code>abstract</code>, a parameter property, <code>implements</code>.</li>
    <li>Explain why an assignment made in a method called from the constructor does not satisfy <code>strictPropertyInitialization</code>.</li>
    <li>Give the four ways to fix TS2564 and say which one makes a promise nothing checks.</li>
    <li>Trace the construction of a subclass with parameter properties and field initializers, and say what a base constructor sees.</li>
    <li>State the protected receiver rule and the reason for it.</li>
    <li>Say what <code>implements</code> adds to a running program (nothing) and why it is still worth writing.</li>
    <li>Explain how <code>override</code> and <code>noImplicitOverride</code> together catch a renamed base method.</li>
    <li>Type a fluent method so subclass chains keep working, and describe the shared-state cost of a mutating builder.</li>
    <li>Choose between a class, an interface with object literals, and a factory function for a given job, and say why a private member makes a class type behave by name.</li>
  </ul>
</div>`,
};
