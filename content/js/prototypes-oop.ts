import type { Chapter } from "../types";

export const prototypesOop: Chapter = {
  id: "prototypes-oop",
  num: "I3",
  title: "Prototypes & OOP",
  short: "Prototypes & OOP",
  levels: ["intermediate"],
  prerequisites: ["this-keyword", "closures", "scope-functions", "objects-deep"],
  practice: ["ex-my-new", "ex-my-instanceof", "ex-class-extends", "ex-brand-check", "ex-mixin-events"],
  ready: true,
  subtitle: "One lookup rule, one link per object, and a class keyword that writes the wiring for you.",
  body: `<h3>Property lookup is a loop</h3>
<p>
  Everything in this chapter rests on one operation: reading a
  property. For <code>obj.key</code> the engine runs a small loop.
</p>
<ol>
  <li>Does <code>obj</code> have an <em>own</em> property called <code>key</code>? If yes, use it and stop.</li>
  <li>If not, read <code>obj</code>'s hidden link to another object, called its <b>prototype</b> (the spec writes it <code>[[Prototype]]</code>).</li>
  <li>If that link is <code>null</code>, the answer is <code>undefined</code>. Otherwise set <code>obj</code> to the linked object and go back to step 1.</li>
</ol>
<p>
  That is the whole prototype chain: not a copy, just "ask the next
  object". Every object has one such link, and every chain ends at
  <code>null</code>. You can
  build one by hand with <code>Object.create(proto)</code>, which makes
  an empty object whose link points at <code>proto</code>:
</p>
<pre><code>const animal = { eats: true, describe() { return this.name + " eats: " + this.eats; } };
const rabbit = Object.create(animal);    <span class="c">// rabbit's [[Prototype]] is animal</span>
rabbit.name = "Bun";

rabbit.name;          <span class="c">// "Bun": own property, found at step 1</span>
rabbit.eats;          <span class="c">// true: not own, found one link up</span>
rabbit.describe();    <span class="c">// "Bun eats: true"</span>
rabbit.flies;         <span class="c">// undefined: animal, Object.prototype, then null</span>
rabbit.toString;      <span class="c">// a function: found on Object.prototype, two links up</span></code></pre>
<p>
  The method found on <code>animal</code> still reads
  <code>rabbit</code>'s name, because <code>this</code> is the object you
  called <em>through</em>, not the object where the method was found.
  That is the receiver rule from
  <a href="/notes/this-keyword">the this chapter</a>, and it is what
  lets one shared function serve every object below it on the chain.
</p>
<p>
  A missing property is the longest walk, since every link is checked
  before the answer is <code>undefined</code>. In practice the inline
  caches from <a href="/notes/objects-deep">Objects, deeply</a> remember
  where a read found its property, so a chain that never changes is cheap.
</p>

<h4>Writes do not walk the chain</h4>
<p>
  Reading walks the chain. Writing, as a rule, does not: an assignment
  creates or changes an <em>own</em> property on the object you wrote
  to, which then <b>shadows</b> the inherited one. Deleting only ever
  removes own properties, so deleting the shadow uncovers the original.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const proto = { color: "red" };
const car = Object.create(proto);

car.color = "blue";
console.log(car.color + " " + proto.color);
delete car.color;
console.log(car.color);
delete car.color;
console.log(car.color);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>blue blue, red, undefined</code></li>
    <li data-choice="b"><code>blue red, red, red</code></li>
    <li data-choice="c"><code>blue red, undefined, undefined</code></li>
    <li data-choice="d"><code>blue red, red, undefined</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The assignment makes an own <code>color</code> on <code>car</code>
      and leaves <code>proto</code> alone: <code>blue red</code>. The
      first <code>delete</code> removes that own property, so the read
      falls through to <code>proto</code>. The second finds no own
      <code>color</code> and does nothing, because delete never reaches
      up the chain: still <code>red</code>.
    </p>
  </div>
</div>

<p>
  Two exceptions, both from the descriptors you met in
  <a href="/notes/objects-deep">Objects, deeply</a>. If the inherited
  property is a <b>setter</b>, the assignment calls the setter instead of
  creating an own property. If the inherited property is
  <b>non-writable</b> (or a getter with no setter), the assignment fails,
  which in strict code is a <code>TypeError</code>. So freezing a
  prototype stops every object below it from giving itself a property of
  the same name by plain assignment.
  <code>Object.defineProperty</code> still works, because it never
  consults the chain.
</p>
<p>
  <code>key in obj</code> and <code>for...in</code> walk the chain;
  <code>Object.hasOwn</code> checks own properties only, and
  <code>Object.keys</code>, spread and <code>JSON.stringify</code> see
  only own enumerable ones. Prefer
  <code>Object.hasOwn(obj, key)</code> to
  <code>obj.hasOwnProperty(key)</code>, which is itself inherited and so
  missing on objects with no prototype.
</p>

<h3>Three names for one link</h3>
<p>
  Most confusion here is about names. There is one hidden link per
  object, and three things in the language that sound like it.
</p>
<table>
  <tr><th>Name</th><th>What it is</th><th>Use it?</th></tr>
  <tr><td><code>[[Prototype]]</code></td><td>The hidden link itself. Every object has one; its value is an object or <code>null</code>.</td><td>You cannot write this name in code.</td></tr>
  <tr><td><code>Object.getPrototypeOf(o)</code>, <code>Object.setPrototypeOf(o, p)</code></td><td>The standard way to read and change the link.</td><td>Yes. Read freely; change rarely.</td></tr>
  <tr><td><code>o.__proto__</code></td><td>A getter and setter pair that lives on <code>Object.prototype</code> and reads or changes the link.</td><td>Legacy. It is missing on objects whose chain does not reach <code>Object.prototype</code>.</td></tr>
  <tr><td><code>F.prototype</code></td><td>An ordinary property on a <em>function</em>. It is not <code>F</code>'s own link. It is the object that <code>new F()</code> will install as the link of every object it builds.</td><td>Yes, that is what it is for.</td></tr>
</table>
<p>
  The last row is the one to get right: read <code>Dog.prototype</code>
  as "prototype for Dog's instances". Dog's own link points at
  <code>Function.prototype</code>, where <code>call</code> and
  <code>bind</code> come from.
</p>

<figure>
  <svg viewBox="0 0 680 430" class="dg" role="img" aria-label="The function Dog has a prototype property pointing at the object Dog.prototype, which points back with constructor. The instance rex links to Dog.prototype, which links to Object.prototype, which links to null.">
    <g class="rough">
      <rect class="box" x="30" y="150" width="200" height="70" rx="8" />
      <rect class="boxg" x="400" y="20" width="250" height="64" rx="8" />
      <rect class="boxy" x="400" y="140" width="250" height="80" rx="8" />
      <rect class="box" x="400" y="276" width="250" height="64" rx="8" />
      <rect class="box dash" x="475" y="380" width="100" height="36" rx="8" />
    </g>
    <line class="ln" x1="525" y1="84" x2="525" y2="136" marker-end="url(#arrow)" />
    <line class="ln" x1="525" y1="220" x2="525" y2="272" marker-end="url(#arrow)" />
    <line class="ln" x1="525" y1="340" x2="525" y2="376" marker-end="url(#arrow)" />
    <line class="ln" x1="230" y1="172" x2="396" y2="172" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="400" y1="204" x2="234" y2="204" marker-end="url(#arrow)" />
    <path class="lng dash" d="M130 146 L130 52 L396 52" fill="none" marker-end="url(#arrow)" />
    <text class="lbl" x="130" y="180" text-anchor="middle">function Dog</text>
    <text class="sm" x="130" y="204" text-anchor="middle">own property: prototype</text>
    <text class="lbl" x="525" y="46" text-anchor="middle">rex</text>
    <text class="sm" x="525" y="70" text-anchor="middle">own: name = "Rex"</text>
    <text class="lbl" x="525" y="170" text-anchor="middle">Dog.prototype</text>
    <text class="sm" x="525" y="196" text-anchor="middle">constructor, speak</text>
    <text class="lbl" x="525" y="302" text-anchor="middle">Object.prototype</text>
    <text class="sm" x="525" y="326" text-anchor="middle">toString, hasOwnProperty, ...</text>
    <text class="lbl" x="525" y="404" text-anchor="middle">null</text>
    <text class="sm" x="535" y="114">[[Prototype]]</text>
    <text class="sm" x="535" y="250">[[Prototype]]</text>
    <text class="sm" x="535" y="362">[[Prototype]]</text>
    <text class="sm" x="313" y="164" text-anchor="middle">.prototype</text>
    <text class="sm rd" x="317" y="222" text-anchor="middle">.constructor</text>
    <text class="sm gr" x="262" y="42" text-anchor="middle">new Dog("Rex") builds rex</text>
  </svg>
  <figcaption>The vertical arrows are [[Prototype]] links, the chain that lookup walks. The arrows between Dog and Dog.prototype are ordinary properties: <code>Dog.prototype</code> points right, <code>Dog.prototype.constructor</code> points back. The green arrow is <code>new</code> building rex, not a link. Dog's own [[Prototype]] (not drawn) is Function.prototype.</figcaption>
</figure>

<pre><code>function Dog(name) { this.name = name; }
Dog.prototype.speak = function () { return this.name + " barks"; };
const rex = new Dog("Rex");

Object.getPrototypeOf(rex) === Dog.prototype;        <span class="c">// true: the link new installed</span>
Object.getPrototypeOf(Dog) === Function.prototype;   <span class="c">// true: Dog's own link</span>
Dog.prototype.constructor === Dog;                    <span class="c">// true: the back-reference</span>
rex.constructor === Dog;                              <span class="c">// true, but inherited, not own</span>
Object.getPrototypeOf(Object.prototype);              <span class="c">// null: the end of every ordinary chain</span></code></pre>
<p>
  Every plain <code>function</code> (not async, not a generator) gets a
  fresh <code>prototype</code> object holding only
  <code>constructor</code>. Arrow functions, async functions and
  methods get no <code>prototype</code> and, more to the point, no
  internal <code>[[Construct]]</code> behaviour, so <code>new</code>
  throws "is not a constructor" on them.
  <code>constructor</code> is only a convenience: replace
  <code>Dog.prototype</code> with an object literal and instances find
  <code>Object</code> there instead.
</p>
<p>
  An object literal can set its link at birth:
  <code>{ __proto__: base, name: "x" }</code>. That is syntax, not the
  accessor, and only that exact form counts: a computed key (<code>["__proto__"]: v</code>) or
  the shorthand <code>{ __proto__ }</code> makes an ordinary own
  property instead.
</p>

<h3>Object.create: linking without a constructor</h3>
<p>
  <code>Object.create(proto, descriptors)</code> makes an object linked
  to <code>proto</code>, optionally with own properties from
  descriptors, whose missing flags default to <code>false</code>. It is
  the primitive under the rest of the chapter: <code>new</code>
  performs the same step.
</p>
<p>
  Passing <code>null</code> gives an object with no chain at all: no
  <code>toString</code>, no <code>__proto__</code> accessor, nothing
  for a data key to collide with:
</p>
<div class="try">
  <pre><code>const plain = {};
const bare = Object.create(null);

for (const word of ["toString", "constructor", "apple"]) {
  console.log(word + ": " + (word in plain) + " / " + (word in bare));
}

plain["__proto__"] = "oops";   <span class="c">// runs the inherited setter, which ignores non-objects</span>
bare["__proto__"] = "fine";    <span class="c">// just an own property called __proto__</span>
console.log(typeof plain["__proto__"] + " / " + bare["__proto__"]);</code></pre>
</div>
<p class="sub">
  The plain object claims to contain <code>toString</code> before you
  stored anything, and silently refuses to store
  <code>"__proto__"</code>. That key is also the root of
  prototype-pollution bugs, where a careless deep merge reads
  <code>target["__proto__"]</code>, gets <code>Object.prototype</code>,
  and merges user data into it. (<a href="/notes/objects-deep">Objects, deeply</a>
  compares this with a <code>Map</code>.)
</p>
<p>
  <code>Object.setPrototypeOf</code> relinks an existing object. Treat
  it as a last resort: engines optimise for chains that do not change,
  and MDN warns that relinking is slow and can slow down later code
  that touches the object. If you know the prototype up front, pass it
  to <code>Object.create</code>.
</p>

<h3>What new does, step by step</h3>
<p>
  Any ordinary <code>function</code> becomes a constructor when called
  with <code>new</code>. For <code>new F(...args)</code>,
  <code>new</code> does four things around the call:
</p>
<ol>
  <li><b>Create</b> a fresh object whose link is <code>F.prototype</code>. If <code>F.prototype</code> is not an object (someone set it to <code>5</code>), the link falls back to <code>Object.prototype</code>.</li>
  <li><b>Call</b> <code>F</code> with <code>this</code> set to that object and <code>new.target</code> set to <code>F</code>.</li>
  <li><b>Check the return value.</b> If <code>F</code> returned an object or a function, that is the result, and the fresh object is thrown away.</li>
  <li>Otherwise (no <code>return</code>, or a primitive) the result is the fresh object.</li>
</ol>

<h4>Dry run: new Dog("Rex")</h4>
<pre><code>function Dog(name) {
  this.name = name;
  this.tricks = [];
}
Dog.prototype.learn = function (t) { this.tricks.push(t); return this; };

const rex = new Dog("Rex");</code></pre>
<table>
  <tr><th>Step</th><th>What happens</th><th>State afterwards</th></tr>
  <tr><td>1. Create</td><td>An empty object is made and linked to <code>Dog.prototype</code></td><td><code>obj = {}</code>, link <code>Dog.prototype</code></td></tr>
  <tr><td>2. Call</td><td><code>Dog</code> runs with <code>this = obj</code>, <code>name = "Rex"</code></td><td>-</td></tr>
  <tr><td>2a</td><td><code>this.name = name</code> writes an own property</td><td><code>obj = { name: "Rex" }</code></td></tr>
  <tr><td>2b</td><td><code>this.tricks = []</code> writes a second own property: a new array for this dog only</td><td><code>obj = { name: "Rex", tricks: [] }</code></td></tr>
  <tr><td>3. Check</td><td><code>Dog</code> returned <code>undefined</code>, which is not an object</td><td>-</td></tr>
  <tr><td>4. Result</td><td><code>rex</code> is <code>obj</code></td><td><code>rex.learn("sit")</code> finds <code>learn</code> one link up</td></tr>
</table>
<p class="sub">
  Data that differs per dog (<code>name</code>, <code>tricks</code>) is
  written in the constructor and ends up own; shared behaviour
  (<code>learn</code>) sits once on the prototype. Putting the array on
  the prototype instead,
  <code>Dog.prototype.tricks = []</code>, is a classic bug: every dog
  would push into the same shared array, because <code>push</code>
  mutates what the lookup found rather than assigning to the dog.
</p>
<p>
  Step 3 is how a constructor can return a cached instance or a proxy;
  a returned primitive is silently ignored. The steps fit in five
  lines:
</p>
<div class="try">
  <pre><code>function myNew(F, ...args) {
  const proto = Object(F.prototype) === F.prototype ? F.prototype : Object.prototype;
  const obj = Object.create(proto);                   <span class="c">// step 1</span>
  const result = F.apply(obj, args);                 <span class="c">// step 2</span>
  const isObj = result !== null &amp;&amp; (typeof result === "object" || typeof result === "function");
  return isObj ? result : obj;                       <span class="c">// steps 3 and 4</span>
}

function Dog(name) { this.name = name; }
Dog.prototype.speak = function () { return this.name + " barks"; };

const rex = myNew(Dog, "Rex");
console.log(rex.speak() + " / " + (rex instanceof Dog));

function Cached() { return { cached: true }; }
console.log(myNew(Cached).cached + " / " + (myNew(Cached) instanceof Cached));</code></pre>
</div>
<p class="sub">
  It prints <code>Rex barks / true</code>, then
  <code>true / false</code>: the returned object replaced the fresh one
  and was never linked to <code>Cached.prototype</code>.
  <code>myNew</code> cannot set <code>new.target</code>, and it fails on
  classes, whose constructors throw without <code>new</code> even
  through <code>apply</code>. <code>Reflect.construct(F, args)</code>
  does all of it.
</p>

<h4>new.target</h4>
<p>
  <code>new.target</code> is <code>undefined</code> in a plain call and
  the constructor <code>new</code> was applied to otherwise. With
  <code>class</code> and <code>super()</code>, during
  <code>new Circle()</code> it is <code>Circle</code> even while the
  parent constructor runs, so a base class can refuse to be built
  directly (<code>if (new.target === Shape) throw ...</code>). The old
  <code>Shape.call(this)</code> is a plain call, so there it is
  <code>undefined</code>.
</p>

<h3>Inheritance before class</h3>
<p>
  Before ES2015, inheritance was three lines of wiring. See it once:
  <code>class</code> does the same, and older libraries read like this.
</p>
<pre><code>function Animal(name) { this.name = name; }
Animal.prototype.speak = function () { return this.name + " makes a sound"; };

function Dog(name, breed) {
  Animal.call(this, name);             <span class="c">// 1. run the parent constructor on this object</span>
  this.breed = breed;
}
Dog.prototype = Object.create(Animal.prototype);   <span class="c">// 2. link the prototypes</span>
Dog.prototype.constructor = Dog;                    <span class="c">// 3. repair the back-reference</span>
Dog.prototype.speak = function () {
  return Animal.prototype.speak.call(this) + " (woof)";   <span class="c">// a manual "super" call</span>
};

const d = new Dog("Rex", "lab");
d.speak();                 <span class="c">// "Rex makes a sound (woof)"</span>
d instanceof Animal;       <span class="c">// true: Animal.prototype is two links up</span></code></pre>
<p>
  The usual mistakes: <code>Dog.prototype = new Animal()</code> (one
  animal's fields on the shared prototype), forgetting step 3, and
  statics, which need <code>Object.setPrototypeOf(Dog, Animal)</code>.
</p>

<h3>class is that pattern, with rules</h3>
<p>
  A class declaration creates a constructor function and fills in its
  <code>prototype</code> object, as the hand-written version does:
</p>
<pre><code>class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " makes a sound"; }
}

typeof Animal;                                         <span class="c">// "function"</span>
Object.getOwnPropertyNames(Animal.prototype);          <span class="c">// ["constructor", "speak"]</span>
Object.getPrototypeOf(new Animal("a")) === Animal.prototype;   <span class="c">// true</span></code></pre>
<p>
  So "classes are just sugar" is mostly true: same object model. But a
  class adds rules, and each one removes a known bug.
</p>
<table>
  <tr><th>Rule</th><th>Constructor function</th><th>class</th></tr>
  <tr><td>Use before the declaration</td><td>Works: function declarations are hoisted with their value</td><td><code>ReferenceError</code>: the name is in the temporal dead zone, like <code>let</code></td></tr>
  <tr><td>Strict mode</td><td>Only if the file or function opts in</td><td>The whole body is always strict</td></tr>
  <tr><td>Called without <code>new</code></td><td>Runs as a plain call with the wrong <code>this</code></td><td><code>TypeError</code>: a class constructor cannot be invoked without new</td></tr>
  <tr><td>Methods in <code>for...in</code></td><td>Enumerable, so they show up</td><td>Non-enumerable, so they do not</td></tr>
  <tr><td><code>new obj.method()</code></td><td>Works: every function is a constructor</td><td><code>TypeError</code>: methods are not constructors</td></tr>
  <tr><td>Replacing <code>F.prototype</code></td><td>Allowed</td><td>Fails: <code>C.prototype</code> is non-writable</td></tr>
  <tr><td>Reassigning the name inside</td><td>Allowed</td><td><code>TypeError</code>: inside the body the class name is a constant</td></tr>
  <tr><td>Subclassing built-ins</td><td>Needs <code>Reflect.construct</code></td><td>Works with <code>extends</code></td></tr>
</table>
<p>
  The temporal dead zone bites in circular imports: extend a class from
  a module that has not finished evaluating and you get "Cannot access
  'Base' before initialization". Break the cycle.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function Old() {}
Old.prototype.hi = function () { return "hi"; };
class New { hi() { return "hi"; } }

const keysOld = [];
for (const k in new Old()) keysOld.push(k);
const keysNew = [];
for (const k in new New()) keysNew.push(k);
console.log(keysOld.length + " " + keysNew.length);

try { New(); console.log("called"); } catch (err) { console.log(err.name); }
try { Old(); console.log("called"); } catch (err) { console.log(err.name); }</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>0 0, TypeError, TypeError</code></li>
    <li data-choice="b"><code>1 1, TypeError, called</code></li>
    <li data-choice="c"><code>1 0, TypeError, called</code></li>
    <li data-choice="d"><code>1 0, called, called</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>for...in</code> walks the chain and lists enumerable keys.
      <code>hi</code> was assigned onto <code>Old.prototype</code>, so it
      is enumerable; class methods are defined non-enumerable.
      <code>New()</code> without <code>new</code> throws a
      <code>TypeError</code>. <code>Old()</code> runs as a plain call
      and returns, so <code>called</code> prints: the silent bug class
      constructors were designed to stop.
    </p>
  </div>
</div>

<h4>Fields are per instance, methods are per class</h4>
<p>
  A <b>class field</b> (<code>count = 0;</code>) is not on the
  prototype: its initializer runs per instance and defines an own
  property (the cost of arrow fields is in
  <a href="/notes/this-keyword">the this chapter</a>). Methods and
  accessors go on the prototype once. Fields are <em>defined</em>, not
  assigned, so they skip inherited setters; the accessors section shows
  where that bites.
</p>

<h3>extends and super</h3>
<p>
  <code>class Dog extends Animal</code> sets up two chains:
  <code>Dog.prototype</code> links to <code>Animal.prototype</code> for
  instances, and <code>Dog</code> itself links to <code>Animal</code>,
  so statics are found by the same loop.
</p>

<figure>
  <svg viewBox="0 0 680 420" class="dg" role="img" aria-label="Two chains. Instances: rex to Dog.prototype to Animal.prototype to Object.prototype to null. Constructors: Dog to Animal to Function.prototype, which links to Object.prototype. Each constructor's prototype property points across to its prototype object.">
    <g class="rough">
      <rect class="boxg" x="400" y="20" width="240" height="44" rx="8" />
      <rect class="boxy" x="400" y="100" width="240" height="50" rx="8" />
      <rect class="boxy" x="400" y="190" width="240" height="50" rx="8" />
      <rect class="box" x="400" y="280" width="240" height="44" rx="8" />
      <rect class="box dash" x="470" y="360" width="100" height="34" rx="8" />
      <rect class="box" x="40" y="100" width="220" height="50" rx="8" />
      <rect class="box" x="40" y="190" width="220" height="50" rx="8" />
      <rect class="box" x="40" y="280" width="220" height="44" rx="8" />
    </g>
    <line class="ln" x1="520" y1="64" x2="520" y2="96" marker-end="url(#arrow)" />
    <line class="ln" x1="520" y1="150" x2="520" y2="186" marker-end="url(#arrow)" />
    <line class="ln" x1="520" y1="240" x2="520" y2="276" marker-end="url(#arrow)" />
    <line class="ln" x1="520" y1="324" x2="520" y2="356" marker-end="url(#arrow)" />
    <line class="ln" x1="150" y1="150" x2="150" y2="186" marker-end="url(#arrow)" />
    <line class="ln" x1="150" y1="240" x2="150" y2="276" marker-end="url(#arrow)" />
    <line class="ln" x1="260" y1="302" x2="396" y2="302" marker-end="url(#arrow)" />
    <line class="ln dash" x1="260" y1="125" x2="396" y2="125" marker-end="url(#arrow)" />
    <line class="ln dash" x1="260" y1="215" x2="396" y2="215" marker-end="url(#arrow)" />
    <text class="lbl" x="520" y="47" text-anchor="middle">rex</text>
    <text class="lbl" x="520" y="122" text-anchor="middle">Dog.prototype</text>
    <text class="sm" x="520" y="141" text-anchor="middle">speak (override)</text>
    <text class="lbl" x="520" y="212" text-anchor="middle">Animal.prototype</text>
    <text class="sm" x="520" y="231" text-anchor="middle">speak</text>
    <text class="lbl" x="520" y="307" text-anchor="middle">Object.prototype</text>
    <text class="lbl" x="520" y="382" text-anchor="middle">null</text>
    <text class="lbl" x="150" y="122" text-anchor="middle">Dog</text>
    <text class="sm" x="150" y="141" text-anchor="middle">static create (inherited)</text>
    <text class="lbl" x="150" y="212" text-anchor="middle">Animal</text>
    <text class="sm" x="150" y="231" text-anchor="middle">static create</text>
    <text class="lbl" x="150" y="307" text-anchor="middle">Function.prototype</text>
    <text class="sm" x="328" y="117" text-anchor="middle">.prototype</text>
    <text class="sm" x="328" y="207" text-anchor="middle">.prototype</text>
    <text class="sm" x="150" y="80" text-anchor="middle">constructor chain: statics</text>
    <text class="sm" x="530" y="86">instance chain</text>
  </svg>
  <figcaption>Solid arrows are [[Prototype]] links; dashed arrows are the <code>prototype</code> property. <code>rex.speak</code> walks the right-hand chain, <code>Dog.create</code> walks the left-hand one, and both chains meet at Object.prototype.</figcaption>
</figure>

<h4>The constructor rules</h4>
<p>
  The steps of <code>new</code> change for a derived class. A derived
  constructor does <b>not</b> create
  the object. <code>this</code> starts uninitialized;
  <code>super(...)</code> passes the request up, the base class creates
  the object (linked to <code>new.target.prototype</code>, so it is a
  <code>Dog</code>) and runs its constructor, and only then does
  <code>this</code> exist. Three rules follow:
</p>
<ul>
  <li>Touching <code>this</code> before <code>super()</code> is a <code>ReferenceError</code>, because there is no object yet.</li>
  <li>A derived constructor must call <code>super()</code> or return an object. Returning a primitive other than <code>undefined</code> is a <code>TypeError</code> (a base constructor would simply ignore it).</li>
  <li>If you write no constructor, you get <code>constructor(...args) { super(...args); }</code>, which forwards every argument.</li>
</ul>
<p>
  It also fixes when fields appear: base fields just before the base
  constructor body, derived fields right after <code>super()</code>
  returns.
</p>
<table>
  <tr><th>Order</th><th>During <code>new Child()</code></th><th><code>this.label</code> now</th></tr>
  <tr><td>1</td><td>Child's constructor starts; <code>this</code> is uninitialized</td><td>(no object)</td></tr>
  <tr><td>2</td><td><code>super()</code> reaches Base, which creates the object linked to <code>Child.prototype</code></td><td><code>undefined</code></td></tr>
  <tr><td>3</td><td>Base's fields are defined</td><td><code>"base"</code></td></tr>
  <tr><td>4</td><td>Base's constructor body runs. A method call here already finds Child's override</td><td><code>"base"</code></td></tr>
  <tr><td>5</td><td><code>super()</code> returns; Child's fields are defined</td><td><code>"child"</code></td></tr>
  <tr><td>6</td><td>The rest of Child's constructor runs</td><td><code>"child"</code></td></tr>
</table>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>class Base {
  label = "base";
  constructor() {
    console.log(this.describe());
  }
  describe() { return "Base sees " + this.label; }
}

class Child extends Base {
  label = "child";
  size = 3;
  describe() { return "Child sees " + this.label + " " + this.size; }
}

const c = new Child();
console.log(c.label);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Child sees base undefined, child</code></li>
    <li data-choice="b"><code>Base sees base, child</code></li>
    <li data-choice="c"><code>Child sees child 3, child</code></li>
    <li data-choice="d"><code>Base sees child, child</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The object is already linked to <code>Child.prototype</code> when
      Base's constructor runs, so <code>this.describe()</code> finds
      Child's override (step 4). But Child's fields do not exist yet:
      <code>label</code> is still Base's and <code>size</code> is
      <code>undefined</code>. A constructor that calls overridable
      methods hands them a half-built object.
    </p>
  </div>
</div>

<h4>super.method() and the home object</h4>
<p>
  <code>super.speak()</code> runs the parent's method with the current
  <code>this</code> (see <a href="/notes/this-keyword">the this
  chapter</a>). It does not find "the parent" through
  <code>this</code>, which would loop forever in a grandchild. Each
  method remembers the object it was defined on, its <b>home
  object</b>, and <code>super.x</code> looks up <code>x</code> from the
  home object's prototype. That is fixed at creation: copy the method
  elsewhere and it still calls the original parent. In a static method,
  <code>super.create()</code> walks the constructor chain instead.
</p>

<h3>Extending built-ins: Array and Error</h3>
<p>
  Some built-ins are <b>exotic</b>: an array's <code>length</code>
  tracks its indexes. That comes from how the object is
  <em>created</em>, not from its prototype, so the old pattern failed:
  <code>Array.call(this)</code> makes and discards a separate array.
  <code>super()</code> lets the built-in create the object itself,
  linked to your prototype.
</p>
<pre><code>class Stack extends Array {
  top() { return this[this.length - 1]; }
}
const s = Stack.from([1, 2, 3]);
s.top();                              <span class="c">// 3</span>
Array.isArray(s);                     <span class="c">// true: a real exotic array</span>
s.map((n) =&gt; n * 2) instanceof Stack;  <span class="c">// true</span></code></pre>
<p>
  That last line is surprising: <code>map</code>, <code>filter</code>
  and <code>slice</code> build their result with <code>new</code> on
  <code>this.constructor[Symbol.species]</code>, which is the subclass
  unless you change it. Give <code>Stack</code> a
  <code>constructor(name)</code> and <code>map</code> calls it with a
  number. Keep the array signature, or opt out with
  <code>static get [Symbol.species]() { return Array; }</code>. The
  newer copying methods (<code>toSorted</code>,
  <code>toReversed</code>, <code>with</code>) ignore species and return
  a plain <code>Array</code>. <code>Promise</code> works the same way:
  <code>then</code> builds the subclass through species, so a
  <code>Promise</code> subclass's constructor must still accept an
  executor. Often a class that <em>holds</em> an array or promise is
  simpler.
</p>
<p>
  Errors are the built-in you will extend most often, and they have
  their own catch: <code>name</code> is inherited from
  <code>Error.prototype</code>, so it stays <code>"Error"</code> unless
  you set it.
</p>
<pre><code>class AppError extends Error {
  constructor(message, options) {
    super(message, options);          <span class="c">// options can carry { cause }</span>
    this.name = new.target.name;      <span class="c">// "AppError", or the subclass's name</span>
  }
}
class NotFound extends AppError {}

const e = new NotFound("no user 7", { cause: "db miss" });
String(e);              <span class="c">// "NotFound: no user 7"</span>
e instanceof AppError;  <span class="c">// true</span>
e.cause;                <span class="c">// "db miss"</span></code></pre>
<p>
  The <code>cause</code> option (ES2022) keeps a wrapped error
  attached. <code>stack</code> is not yet in the language standard, but
  every major engine provides it.
</p>

<h3>Static members and static blocks</h3>
<p>
  <code>static</code> puts a member on the constructor, as for
  factories like <code>User.fromJSON(data)</code>. Inside one,
  <code>this</code> is the class it was called on, so
  <code>new this()</code> in an inherited factory builds the subclass.
  A static <em>field</em> is an own property of the declaring class
  only. A subclass reads it through the constructor chain, and the first
  write through the subclass creates a shadow, like the car's colour.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>class Counter {
  static count = 0;
  static inc() { this.count++; return this.count; }
}
class Sub extends Counter {}

Counter.inc();
Counter.inc();
console.log(Sub.inc());
console.log(Counter.count + " " + Sub.count);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3, 3 3</code></li>
    <li data-choice="b"><code>1, 2 1</code></li>
    <li data-choice="c"><code>3, 2 3</code></li>
    <li data-choice="d"><code>3, 3 0</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The first two calls bump <code>Counter.count</code> to 2. In
      <code>Sub.inc()</code>, <code>this</code> is <code>Sub</code>.
      <code>this.count++</code> reads <code>count</code> through Sub's
      link to <code>Counter</code> (2), then <em>writes</em> 3 as a new
      own property on <code>Sub</code>, which now shadows Counter's 2.
      For one shared count write <code>Counter.count++</code>; for one
      per class, declare the field in each class.
    </p>
  </div>
</div>

<h4>Static blocks</h4>
<p>
  A <code>static { ... }</code> block runs once, when the class is
  evaluated, in order with the static fields, with <code>this</code> as
  the class. It is for setup that needs statements, or for giving
  outside code a way in to private state:
</p>
<pre><code>let readSecret;

class Vault {
  #secret;
  constructor(secret) { this.#secret = secret; }
  static {
    <span class="c">// code in the block may use private names; hand out one narrow reader</span>
    readSecret = (vault) =&gt; vault.#secret;
  }
}

readSecret(new Vault("abc"));   <span class="c">// "abc": a "friend" function, like C++'s friend</span></code></pre>

<h3>Private fields and methods</h3>
<p>
  A <code>#name</code> is private to the class body that declares it,
  and it is not a property at all:
</p>
<ul>
  <li><b>Not on the object's key list.</b> <code>Object.keys</code>, <code>Reflect.ownKeys</code>, <code>JSON.stringify</code>, spread and <code>for...in</code> do not see them.</li>
  <li><b>Not inherited through the prototype.</b> They are installed on each instance during construction. <code>Object.create(Stack.prototype)</code> has the methods but none of the private fields.</li>
  <li><b>Checked before the code runs.</b> <code>obj.#x</code> written outside the class body is a <code>SyntaxError</code> when the file is parsed, not an error at run time.</li>
  <li><b>Per class, not per object.</b> Code in the class can read <code>other.#x</code> on any instance of the class, which is what makes <code>equals(other)</code> possible.</li>
  <li><b>Not visible to subclasses.</b> A subclass's code cannot write <code>this.#x</code> for a parent's <code>#x</code>; the parent must expose a method or accessor.</li>
  <li><b>Strict about the object.</b> Reading <code>obj.#x</code> on an object without that field throws a <code>TypeError</code>, it does not give <code>undefined</code>.</li>
</ul>
<p>
  Private <b>methods</b> and accessors follow the same rules, so they
  are not on the prototype either. Each instance is stamped with them
  during construction, but all instances share one function object, so
  they cost no more than a public method. A private <b>static</b> lives
  only on the class that declares it: <code>this.#count</code> in a
  static method throws a <code>TypeError</code> when called through a
  subclass, as in <code>Sub.inc()</code>. Write
  <code>Counter.#count</code> instead.
</p>

<h4>Brand checks with #x in obj</h4>
<p>
  The last rule gives a unique check:
  <code>#items in obj</code> is <code>true</code> only for objects this
  class has installed its private fields on: in practice, its instances
  and its subclasses' instances. It cannot be faked by copying
  properties, by setting a prototype, or by a <code>Proxy</code> wrapped
  around a real instance, since the proxy has no private fields.
  <code>instanceof</code>, by contrast, passes for any object with the
  right chain. The check throws on primitives, so guard those first.
  Private names belong to one <em>evaluation</em> of the class body, so
  a class loaded twice (another realm, two copies of a library) has two
  unrelated brands.
</p>
<pre><code>class Money {
  #cents;
  constructor(cents) { this.#cents = cents; }
  static isMoney(x) { return typeof x === "object" &amp;&amp; x !== null &amp;&amp; #cents in x; }
  plus(other) {
    if (!Money.isMoney(other)) throw new TypeError("not Money");
    return new Money(this.#cents + other.#cents);   <span class="c">// another instance's private field</span>
  }
}

Money.isMoney(new Money(5));                         <span class="c">// true</span>
Money.isMoney(Object.create(Money.prototype));       <span class="c">// false: right chain, no fields</span>
Money.isMoney(new Proxy(new Money(5), {}));          <span class="c">// false</span></code></pre>
<p>
  That is also the main cost: when a tool wraps instances in proxies
  (some state and mocking libraries do), methods get the proxy as
  <code>this</code> and <code>this.#x</code> throws.
</p>

<h4>Three ways to hide state</h4>
<div class="try">
  <pre><code>const tag = Symbol("balance");

class WithPrivate { #balance = 10; read() { return this.#balance; } }
class WithSymbol { constructor() { this[tag] = 10; } read() { return this[tag]; } }
function withClosure() { let balance = 10; return { read: () =&gt; balance }; }

const all = [["private", new WithPrivate()], ["symbol", new WithSymbol()], ["closure", withClosure()]];
for (const [name, obj] of all) {
  const keys = Reflect.ownKeys(obj).map(String).join(",") || "(none)";
  console.log(name + ": keys " + keys + ", JSON " + JSON.stringify(obj) + ", read " + obj.read());
}

const sym = Object.getOwnPropertySymbols(all[1][1])[0];
console.log("symbol is reachable: " + all[1][1][sym]);</code></pre>
</div>
<p class="sub">
  The symbol hides from JSON and <code>Object.keys</code>, but
  <code>Reflect.ownKeys</code> finds it: hard to touch by accident, not
  private.
</p>
<table>
  <tr><th></th><th><code>#private</code></th><th>Closure variable</th><th>Symbol key</th><th><code>_underscore</code></th></tr>
  <tr><td>Really unreachable from outside</td><td>Yes</td><td>Yes</td><td>No</td><td>No</td></tr>
  <tr><td>Methods shared on the prototype</td><td>Yes</td><td>No: one function per object</td><td>Yes</td><td>Yes</td></tr>
  <tr><td>Can read another instance's state</td><td>Yes</td><td>No</td><td>Yes</td><td>Yes</td></tr>
  <tr><td>Subclasses can use it directly</td><td>No</td><td>No</td><td>Yes, if they have the symbol</td><td>Yes</td></tr>
  <tr><td>Works through a Proxy</td><td>No</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
  <tr><td>Brand check</td><td><code>#x in obj</code></td><td>None</td><td>None</td><td>None</td></tr>
</table>
<p>
  Use <code>#private</code> for state only the class should touch, and a
  symbol for a semi-hidden hook that other code of yours needs.
</p>

<h3>Accessors in classes</h3>
<p>
  <code>get</code> and <code>set</code> work as in object literals,
  but in a class they go on the prototype, non-enumerable. Paired with a
  private field they give validated properties that look like data:
</p>
<pre><code>class Temperature {
  #celsius = 0;
  get celsius() { return this.#celsius; }
  set celsius(v) {
    if (typeof v !== "number" || Number.isNaN(v)) throw new TypeError("number expected");
    this.#celsius = v;
  }
  get fahrenheit() { return this.#celsius * 9 / 5 + 32; }   <span class="c">// derived, no setter: read-only</span>
}

const t = new Temperature();
t.celsius = 100;
t.fahrenheit;              <span class="c">// 212</span>
t.fahrenheit = 0;          <span class="c">// TypeError in strict code: no setter</span>
Object.keys(t);            <span class="c">// []: accessors live on the prototype</span></code></pre>
<p>
  The trap promised earlier: a subclass <em>field</em> named like a
  parent's accessor replaces it, because fields are defined on the
  object:
</p>
<pre><code>class Parent { set x(v) { console.log("setter ran"); } }
class FieldChild extends Parent { x = 1; }                       <span class="c">// defines own x: setter skipped</span>
class AssignChild extends Parent { constructor() { super(); this.x = 1; } }   <span class="c">// assignment: setter runs</span>

new FieldChild();    <span class="c">// prints nothing; x is now an own data property</span>
new AssignChild();   <span class="c">// "setter ran"</span></code></pre>
<p>
  TypeScript users meet this through
  <code>useDefineForClassFields</code>. If the parent's setter must run,
  assign in the constructor.
</p>

<h3>instanceof and Symbol.hasInstance</h3>
<p>
  <code>x instanceof C</code> is the lookup loop again, aimed at one
  target. Unless <code>C</code> customises it, it walks
  <code>x</code>'s chain and answers <code>true</code> if any link is
  the very object <code>C.prototype</code>.
</p>
<ol>
  <li>If <code>C</code> is not an object, throw a <code>TypeError</code>.</li>
  <li>If <code>C[Symbol.hasInstance]</code> exists, call it and convert the result to a boolean.</li>
  <li>Otherwise, if <code>C</code> is not callable, throw a <code>TypeError</code>.</li>
  <li>If <code>C</code> is a bound function, start again with its target function.</li>
  <li>If <code>x</code> is a primitive, answer <code>false</code>.</li>
  <li>If <code>C.prototype</code> is not an object, throw a <code>TypeError</code> (an arrow function on the right does this).</li>
  <li>Walk <code>x</code>'s chain; <code>true</code> on reaching <code>C.prototype</code>, <code>false</code> on reaching <code>null</code>.</li>
</ol>
<p>
  Every function inherits a default <code>Symbol.hasInstance</code>
  from <code>Function.prototype</code> that does steps 4 to 7, so step
  2 changes the answer only when a class defines its own (say, an
  <code>Even</code> class that accepts even numbers). The default is
  non-writable, so <code>C[Symbol.hasInstance] = fn</code> fails like
  any write over a read-only inherited property; a
  <code>static [Symbol.hasInstance](x)</code> method works because
  class members are defined, not assigned. A custom check makes a type
  test lie, so use it rarely. Because the answer depends on the chain
  <em>now</em>, three things surprise people:
</p>
<ul>
  <li><b>Reassigning <code>F.prototype</code></b> after creating objects makes old objects fail <code>instanceof F</code>: their links still point at the old prototype object.</li>
  <li><b>Another realm.</b> An array from an iframe or a Node <code>vm</code> context links to that realm's <code>Array.prototype</code>, so <code>arr instanceof Array</code> is <code>false</code>. <code>Array.isArray</code> checks the kind of object instead.</li>
  <li><b>Primitives.</b> <code>1 instanceof Number</code> is <code>false</code>; only the wrapper object <code>Object(1)</code> passes.</li>
</ul>
<p>
  For your own classes, prefer the brand check; for "can it do what I
  need", check the behaviour, as promises do with
  <code>typeof x.then === "function"</code>.
</p>

<h3>Mixins</h3>
<p>
  A mixin reuses behaviour across classes with different parents. The
  <b>subclass factory</b> style takes a base class and returns a class
  extending it, so applying several builds an ordinary chain where
  <code>super</code> and <code>instanceof</code> keep working:
</p>
<div class="try">
  <pre><code>const Timestamped = (Base) =&gt; class extends Base {
  created = "2026-01-01";
  describe() { return super.describe() + " @" + this.created; }
};
const Tagged = (Base) =&gt; class extends Base {
  tags = [];
  tag(t) { this.tags.push(t); return this; }
  describe() { return super.describe() + " #" + this.tags.join("#"); }
};

class Note {
  constructor(text) { this.text = text; }
  describe() { return this.text; }
}
class RichNote extends Tagged(Timestamped(Note)) {}

const n = new RichNote("buy milk").tag("home");
console.log(n.describe());
console.log((n instanceof Note) + " " + Object.hasOwn(n, "describe"));

let p = Object.getPrototypeOf(n);
const chain = [];
while (p !== Object.prototype) { chain.push(p.constructor.name || "(anonymous)"); p = Object.getPrototypeOf(p); }
console.log(chain.join(" -&gt; "));</code></pre>
</div>
<p class="sub">
  It prints <code>buy milk @2026-01-01 #home</code>,
  <code>true false</code>, then the chain, with the two mixins as
  <code>(anonymous)</code> links between <code>RichNote</code> and
  <code>Note</code>; naming them (<code>class Tagged extends Base</code>)
  helps debuggers. Application order is <code>super</code> order.
  Each call of a factory evaluates a new class, with new private names.
</p>
<p>
  The older <b>copy</b> style, <code>Object.assign(Note.prototype, mixin)</code>,
  has three costs: copied methods are enumerable, getters are
  <em>called</em> and their value copied as data, and <code>super</code>
  in a copied method still uses its original home object. Both styles
  share the multiple-inheritance problem: two mixins with the same
  method name silently override each other by order, unless each one
  calls <code>super</code> as above. Keep mixins small
  and make them add capabilities (<code>emit</code>,
  <code>serialize</code>) rather than change behaviour.
</p>

<h3>Composition or inheritance: a real trade-off</h3>
<p>
  "Prefer composition over inheritance" is a trade-off, not a rule.
  Here is one class written both ways: a set that counts calls to
  <code>add</code>.
</p>
<div class="try">
  <pre><code>class CountingSet extends Set {
  added = 0;
  add(value) {
    this.added++;
    return super.add(value);
  }
}

class CountingSet2 {
  #set = new Set();
  #added = 0;
  constructor(items = []) { for (const v of items) this.add(v); }
  add(value) { this.#added++; this.#set.add(value); return this; }
  has(value) { return this.#set.has(value); }
  get size() { return this.#set.size; }
  get added() { return this.#added; }
}

const a = new CountingSet([1, 2, 3]);
const b = new CountingSet2([1, 2, 3]);
console.log("inherited: size " + a.size + ", added " + a.added);
console.log("composed:  size " + b.size + ", added " + b.added);
console.log((a instanceof Set) + " / " + (b instanceof Set));</code></pre>
</div>
<p class="sub">
  The inherited version reports <code>added 0</code> after three items.
  The <code>Set</code> constructor fills itself by calling
  <code>this.add</code>, which finds the override, so
  <code>added++</code> runs three times before the field exists; then
  <code>super()</code> returns and <code>added = 0</code> wipes the
  count. Nothing in <code>CountingSet</code> looks wrong.
</p>
<p>
  That is the <b>fragile base class</b> problem: a subclass is coupled
  to how its parent works, not just to what it promises. The composed
  version is immune, but <code>b</code> is not a <code>Set</code>, and
  every method you want must be forwarded by hand.
</p>
<table>
  <tr><th></th><th>Inheritance (<code>extends</code>)</th><th>Composition (hold a part)</th></tr>
  <tr><td>Reuse</td><td>All of the parent, for free</td><td>Only what you forward or expose</td></tr>
  <tr><td>Substitutable for the parent</td><td>Yes: passes <code>instanceof</code>, works where the parent is expected</td><td>No, unless you implement the same interface</td></tr>
  <tr><td>Coupling</td><td>To the parent's internals, including call order</td><td>To the part's public methods only</td></tr>
  <tr><td>Changing the part at run time</td><td>Not in practice: the parent is fixed when the class is created</td><td>Easy: swap the object you hold (a fake in tests, another store)</td></tr>
  <tr><td>Combining several behaviours</td><td>One parent; mixins with clash risks</td><td>Hold as many parts as you need</td></tr>
  <tr><td>Boilerplate</td><td>None</td><td>One forwarding method per operation</td></tr>
</table>
<p>
  Inherit when the child really is a substitutable kind of a parent
  designed for extension, as <code>Error</code> is. Compose when you
  want only some behaviour, the part may change, or you do not control
  the parent.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Mutable values on a prototype</b> (or in a mixin object) are shared by every instance.</li>
  <li><b>Overridable methods called from a constructor</b> run before the subclass's fields (public or private) exist.</li>
  <li><b><code>this.count++</code> in a static method</b> shadows the field on the subclass that called it.</li>
  <li><b>A subclass field skips the parent's setter</b>; assignment in the constructor does not.</li>
  <li><b><code>this.#x</code> in a static method</b> throws when a subclass calls it; private statics are not inherited.</li>
  <li><b>A <code>constructor(name)</code> on an <code>Array</code> subclass</b> gets a number from <code>map</code> and <code>filter</code> through species.</li>
  <li><b>Replacing <code>F.prototype</code></b> breaks <code>instanceof</code> for existing objects.</li>
  <li><b>Error subclasses</b> keep <code>name === "Error"</code> until you set it.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Prototype questions come in four shapes.
</p>

<h4>1. Implement new</h4>
<p>
  <b>Model answer.</b> "<code>new F(...args)</code> creates an object
  linked to <code>F.prototype</code>, falling back to
  <code>Object.prototype</code> if that is not an object, calls
  <code>F</code> with <code>this</code> as that object, and returns
  what <code>F</code> returned if it was an object or function, else the
  new object." Then write <code>myNew</code> from above, and say why
  <code>null</code> needs its own test: <code>typeof null</code> is
  <code>"object"</code>.
</p>
<p>
  <b>Follow-up: what does your version get wrong?</b> "Three things.
  It cannot construct a class, because class constructors throw when
  called without <code>new</code>, even via <code>apply</code>. It does
  not set <code>new.target</code>. And it accepts things
  <code>new</code> rejects: <code>myNew(() =&gt; {})</code> quietly
  returns an object, where <code>new</code> throws because arrows have
  no <code>[[Construct]]</code>. User code cannot test for that without
  <code>Reflect.construct(F, args)</code>, which does all of it and is
  what I would use in real code."
</p>

<h4>2. Implement instanceof</h4>
<p>
  <b>Model answer.</b> "Honour a custom <code>Symbol.hasInstance</code>,
  reject a non-callable right side with a <code>TypeError</code>, return
  <code>false</code> for primitives, reject a non-object
  <code>prototype</code>, then walk <code>Object.getPrototypeOf</code>
  from the value until I reach <code>C.prototype</code>, which is
  <code>true</code>, or <code>null</code>, which is <code>false</code>."
  The core loop is the <code>myInstanceOf</code> exercise below; this
  version adds the edge cases:
</p>
<div class="try">
  <pre><code>const isObj = (v) =&gt; v !== null &amp;&amp; (typeof v === "object" || typeof v === "function");

function myInstanceOf(x, C) {
  if (!isObj(C)) throw new TypeError("right-hand side is not an object");
  const custom = C[Symbol.hasInstance];
  if (custom !== undefined &amp;&amp; custom !== Function.prototype[Symbol.hasInstance]) {
    return Boolean(custom.call(C, x));            <span class="c">// step 2: a class that customised it</span>
  }
  if (typeof C !== "function") throw new TypeError("right-hand side is not callable");
  if (!isObj(x)) return false;                     <span class="c">// primitives are never instances</span>
  const target = C.prototype;
  if (!isObj(target)) throw new TypeError("prototype is not an object");
  for (let p = Object.getPrototypeOf(x); p !== null; p = Object.getPrototypeOf(p)) {
    if (p === target) return true;
  }
  return false;
}

class Even { static [Symbol.hasInstance](n) { return n % 2 === 0; } }
console.log(myInstanceOf([], Array), myInstanceOf(1, Number), myInstanceOf(4, Even));
for (const C of [{}, () =&gt; {}]) {
  try { myInstanceOf({}, C); } catch (err) { console.log(err.message); }
}</code></pre>
</div>
<p class="sub">
  It prints <code>true false true</code> and then both errors, as the
  real operator would. One case is out of reach: a bound function has
  no <code>prototype</code>, and user code cannot read its target, so
  this version throws where <code>instanceof</code> unwraps it.
</p>
<p>
  <b>Follow-up: why does <code>instanceof Array</code> fail for an
  array from an iframe?</b> "Each realm has its own set of built-ins.
  The iframe's array is linked to the iframe's
  <code>Array.prototype</code>, which is a different object from mine,
  so the walk never meets my <code>Array.prototype</code>.
  <code>Array.isArray</code> checks what kind of object it is rather
  than its chain, so it works across realms. A private brand check does
  not help there: each realm evaluates the class separately, so the
  brands differ too. For my own types across realms I check behaviour,
  or a tag keyed by <code>Symbol.for</code>, whose registry all realms
  share."
</p>

<h4>3. Trace this chain</h4>
<pre><code>function F() {}
const a = new F();
F.prototype = { kind: "new" };
const b = new F();

console.log(a.kind, b.kind);
console.log(a instanceof F, b instanceof F);
console.log(a.constructor === F, b.constructor === F);</code></pre>
<p>
  <b>Model answer.</b> "<code>a</code> was linked to the original
  prototype object, and replacing the property does not change existing
  links. So <code>a.kind</code> is <code>undefined</code> and
  <code>b.kind</code> is <code>"new"</code>. <code>instanceof</code>
  compares against the <em>current</em> <code>F.prototype</code>:
  <code>false</code> for <code>a</code>, <code>true</code> for
  <code>b</code>. <code>a</code> inherits <code>constructor</code> from
  the original prototype, so <code>true</code>; the new literal has none,
  so <code>b</code> finds <code>Object</code> on
  <code>Object.prototype</code>: <code>false</code>."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The common wrong answer is that <code>a.constructor === F</code> is
  <code>false</code> "because the prototype was replaced". It is
  <code>true</code>: the old prototype object still exists, <code>a</code>
  still links to it, and it still has its <code>constructor</code>.
  Links point at objects, not at the property
  <code>F.prototype</code>.
</div>
<p>
  <b>Follow-up: how would you make <code>a</code> pass
  <code>instanceof F</code> again?</b> "Relink it with
  <code>Object.setPrototypeOf(a, F.prototype)</code>, which works but
  is the slow path engines warn about.
  Better is not to replace <code>F.prototype</code> at all: add
  methods to the existing object, or use a class, which makes its
  <code>prototype</code> property non-writable so the mistake is
  impossible."
</p>

<h4>4. Inheritance or composition?</h4>
<p>
  <b>Model answer.</b> "Inherit when the child really is a
  substitutable kind of the parent and the parent was designed for
  extension, like <code>Error</code>. Otherwise hold the part, because
  subclassing couples me to how the parent calls its own methods: a
  <code>Set</code> subclass that counts adds reports zero, since the
  <code>Set</code> constructor calls my <code>add</code> before my field
  exists. Holding the set costs forwarding and
  <code>instanceof Set</code>." (Factory or class is in
  <a href="/notes/closures">the closures chapter</a>.)
</p>
<p>
  <b>Follow-up: would a <code>#added</code> private field fix the
  Set subclass?</b> "No, it makes it worse. Private fields are also
  installed only after <code>super()</code> returns, so
  <code>this.#added++</code> inside <code>add</code>, called by the
  <code>Set</code> constructor, throws a <code>TypeError</code>. To
  stay a <code>Set</code>, I would declare no field and initialise
  lazily (<code>this.added = (this.added ?? 0) + 1</code>), or call
  <code>super()</code> with no items and add them myself afterwards."
</p>

<p><b>How to recognise a prototype question in the wild:</b></p>
<ul>
  <li>A property that "is there" when read but missing from <code>Object.keys</code> or JSON: it is inherited, or an accessor.</li>
  <li>State that leaks between instances: a mutable value on a prototype or in a mixin object.</li>
  <li><code>undefined</code> or <code>NaN</code> in a field read during construction: an override called before the subclass's fields exist.</li>
  <li><code>instanceof</code> that is false for something that clearly is one: another realm, a replaced <code>prototype</code>, or two copies of a library loaded at once.</li>
  <li>"Cannot read private member from an object whose class did not declare it": a proxy, a look-alike object, a private static read through a subclass, or a method run during <code>super()</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Every object has one
  link, and a property read walks those links until it finds the key or
  hits <code>null</code>. <code>new</code> creates an object linked to
  the constructor's <code>prototype</code> and runs the constructor on
  it. <code>class</code> writes that wiring and adds rules: strict,
  non-enumerable methods, must use <code>new</code>, and in a subclass
  the parent creates the object inside <code>super()</code>. Private
  <code>#</code> names are not prototypes at all: they live on each
  instance and give me a brand check."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>State the lookup loop in three steps and use it to explain shadowing, and why <code>delete</code> can uncover an inherited value.</li>
    <li>Say what <code>Dog.prototype</code> and <code>Object.getPrototypeOf(rex)</code> refer to, and draw the chain from <code>rex</code> to <code>null</code>.</li>
    <li>Write <code>myNew</code> from memory and name two things it cannot do that <code>new</code> can.</li>
    <li>List four ways a class differs from the constructor function it resembles.</li>
    <li>Explain the order of field definition in a subclass, and predict what a parent constructor sees when it calls an overridden method.</li>
    <li>Extend <code>Error</code> so that <code>name</code> is right for every subclass, and say why extending <code>Array</code> needs <code>super()</code>, not <code>Array.call(this)</code>.</li>
    <li>Choose between <code>#private</code>, a closure and a symbol for a given piece of state, and write a brand check.</li>
    <li>Give a case where inheritance breaks and composition does not, and what composition costs.</li>
  </ul>
</div>`,
};
