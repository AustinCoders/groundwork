import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsclass-what-survives",
      chapter: "ts-classes",
      level: "beginner",
      skill: "concept",
      section: "a-class-is-a-value-and-a-type",
      kind: "multi",
      prompt:
        "<p>A class is compiled by <code>tsc</code> with a modern target. Which of these leave something in the JavaScript output that can affect the running program? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "<code>private balance: number</code>, the word <code>private</code> itself",
          why: "Access modifiers are checks. The compiler rejects outside access, then deletes the word; balance becomes an ordinary property anyone can read.",
        },
        {
          id: "b",
          text: '<code>#pin = "1234"</code>',
          why: "A # name is JavaScript syntax. It is kept (or turned into WeakMap helper code for old targets), and the engine enforces the privacy at runtime.",
        },
        {
          id: "c",
          text: "<code>implements Audited</code>",
          why: "implements only asks the compiler to compare the class with the interface. It adds no members and is deleted, together with the interface.",
        },
        {
          id: "d",
          text: "<code>constructor(public currency: string)</code>",
          why: "A parameter property makes the compiler generate this.currency = currency in the constructor, which is why strip-only runtimes refuse it.",
        },
        {
          id: "e",
          text: "<code>static count = 0</code>",
          why: "Static fields are JavaScript. The class value gets a real count property that every caller can read and change.",
        },
      ],
      answers: ["b", "d", "e"],
    },
    {
      id: "tsclass-helper-assignment",
      chapter: "ts-classes",
      level: "beginner",
      skill: "diagnose",
      section: "typed-fields-and-strictpropertyinitialization",
      kind: "single",
      prompt:
        "<p>Under <code>strict</code>, a class declares <code>conn: Connection;</code> and its constructor calls <code>this.connect()</code>, a method whose first line is <code>this.conn = open()</code>. The compiler still reports TS2564, \"Property 'conn' has no initializer and is not definitely assigned in the constructor\". Why?</p>",
      choices: [
        {
          id: "a",
          text: "connect is declared after the constructor, and the checker reads class bodies top to bottom.",
          why: "Member order does not matter; methods are on the prototype before any constructor runs. The issue is what the checker is willing to analyse.",
        },
        {
          id: "b",
          text: "The checker only counts assignments written in the constructor itself; it does not follow method calls, because a subclass may override the method.",
          why: "Right. The analysis is per constructor body. A method could be replaced by a subclass, or read the field before writing it, so calls are treated as assigning nothing. Assign in the constructor or restructure.",
        },
        {
          id: "c",
          text: "Connection is an interface, and fields with interface types always need an initializer.",
          why: "Any type that excludes undefined needs the assignment; interface types are not special. A string field would fail the same way.",
        },
        {
          id: "d",
          text: "this.conn inside a method refers to a different object from this.conn in the constructor.",
          why: "When connect is called as this.connect(), its this is the same instance. The runtime would work; only the static check refuses to look inside the call.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsclass-bang-or-optional",
      chapter: "ts-classes",
      level: "beginner",
      skill: "tradeoff",
      section: "typed-fields-and-strictpropertyinitialization",
      kind: "single",
      prompt:
        '<p>A <code>Profile</code> class has an <code>avatarUrl</code> that many users never set. To silence TS2564, a teammate wrote <code>avatarUrl!: string;</code>. A week later a page crashes calling <code>profile.avatarUrl.startsWith("https")</code>. What is the best change?</p>',
      choices: [
        {
          id: "a",
          text: "Keep the ! and wrap the crashing call in try/catch.",
          why: "That hides one symptom. Every other reader still believes the field is always a string, so the next crash is already waiting.",
        },
        {
          id: "b",
          text: "Initialise it to an empty string where it is declared, so the type can stay string and every existing read keeps compiling.",
          why: 'This compiles and avoids the crash, but "" now means "no avatar" by convention only. Readers cannot tell from the type that the value can be missing, so they may build a URL from it.',
        },
        {
          id: "c",
          text: "Turn off strictPropertyInitialization for the project.",
          why: "That removes the check from every class to hide one dishonest field, and the field still reads as undefined at runtime.",
        },
        {
          id: "d",
          text: "Declare it avatarUrl?: string so its type says it can be missing, and handle undefined where it is read.",
          why: "The value genuinely can be absent, so the type should say so. Then the compiler points at every read that forgot the missing case, which is exactly where the crash came from.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsclass-construction-order",
      chapter: "ts-classes",
      level: "beginner",
      skill: "sequence",
      section: "parameter-properties",
      kind: "order",
      prompt:
        '<p><code>class Dog extends Animal</code>, where both classes have a field initializer and a parameter property. Put the steps of <code>new Dog("Rex", 3)</code> in the order they happen with a modern (ES2022 or later) target.</p>',
      items: [
        { id: "a", text: 'Dog\'s constructor runs up to super("Rex").' },
        {
          id: "b",
          text: "The object is created and Animal's fields are defined, including the slot for its parameter property.",
        },
        { id: "c", text: "Animal's constructor body runs: first the generated this.name = name, then its own code." },
        {
          id: "d",
          text: "Dog's fields are defined, so Dog's initializers overwrite any same-named values Animal set.",
        },
        { id: "e", text: "Dog's constructor body continues: first the generated this.age = age, then the rest." },
      ],
      why: "A subclass's fields only exist once super returns, so anything Animal's constructor does (including calling an overridden method) sees Animal's values. Parameter-property assignments are generated as the first statements of each constructor body, after super in a subclass.",
    },
    {
      id: "tsclass-protected-receiver",
      chapter: "ts-classes",
      level: "beginner",
      skill: "diagnose",
      section: "public-private-and-protected",
      kind: "single",
      prompt:
        "<p><code>class Admin extends User</code> has a method <code>sameTeam(other: User)</code> that reads <code>other.teamId</code>, where <code>teamId</code> is <code>protected</code> in <code>User</code>. Reading <code>this.teamId</code> in the same method compiles, but <code>other.teamId</code> gives TS2446. Why?</p>",
      choices: [
        {
          id: "a",
          text: "other could be an instance of some other subclass of User, and protected members are only shared with a class's own descendants.",
          why: "Right. Inside Admin, protected members may be read through Admin instances (this, or another Admin). Typing other as User would otherwise let any subclass read the protected state of its siblings.",
        },
        {
          id: "b",
          text: "protected members can only be read through this, never through a parameter.",
          why: "A parameter typed Admin would be allowed. The rule is about the class of the receiver, not about whether it is this.",
        },
        {
          id: "c",
          text: "Admin forgot to call super, so it does not inherit teamId yet.",
          why: "A missing super call is a different error in the constructor. Inheritance of the member is fine; the receiver's type is what is checked here.",
        },
        {
          id: "d",
          text: "protected is erased at runtime, so the compiler forbids every access it cannot prove safe.",
          why: "It is erased, but that is true of this.teamId too, which compiles. The check is a specific rule about which instances a subclass may reach into.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsclass-token-leak",
      chapter: "ts-classes",
      level: "beginner",
      skill: "tradeoff",
      section: "public-private-and-protected",
      kind: "single",
      prompt:
        "<p>A logging library writes <code>JSON.stringify(session)</code> for every request. The <code>Session</code> class marks its token <code>private token: string</code>, and tokens are showing up in the logs. Which change actually stops the leak?</p>",
      choices: [
        {
          id: "a",
          text: "Change it to private readonly token: string.",
          why: "readonly is erased just like private. The output is still an ordinary property, so JSON.stringify still includes it.",
        },
        {
          id: "b",
          text: "Change it to protected token: string so only subclasses can see it.",
          why: "protected is another compile-time check. The logger runs JavaScript that never sees the modifier and serialises every own property.",
        },
        {
          id: "c",
          text: "Change it to #token, a JavaScript private field.",
          why: "Right. A # field is not a property, so JSON.stringify, Object.keys and spreading never see it, and no code outside the class body can read it.",
        },
        {
          id: "d",
          text: "Add an interface without the token and declare that Session implements it.",
          why: "implements changes nothing at runtime, and the class still has the field. The interface would only hide the member from code typed as the interface.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsclass-override-rename",
      chapter: "ts-classes",
      level: "beginner",
      skill: "diagnose",
      section: "override-and-noimplicitoverride",
      kind: "single",
      prompt:
        "<p>A base class renamed its hook from <code>body()</code> to <code>content()</code>. Every subclass still defines <code>body()</code>, everything compiles, and every page now renders empty. Which setup would have turned this into a compile error?</p>",
      choices: [
        {
          id: "a",
          text: "Turning on strict, which checks that every method a subclass redefines still exists on the base class.",
          why: "strict does not include noImplicitOverride, and nothing marked these methods as overrides, so there was nothing to check.",
        },
        {
          id: "b",
          text: "Marking the base hook abstract so subclasses must implement it.",
          why: "That only works if the base never had a default, and it would catch the missing content(), but not that body() is now dead code. The override modifier is the direct check.",
        },
        {
          id: "c",
          text: "Adding implements to every subclass.",
          why: "implements checks the class against an interface, not against its base class's methods, and says nothing about which methods are overrides.",
        },
        {
          id: "d",
          text: "Writing override on each subclass's body(), enforced everywhere by noImplicitOverride.",
          why: "Right. After the rename, override body() fails with TS4113 because the base has no body. noImplicitOverride makes sure every overriding member carries the keyword in the first place.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsclass-fluent-this",
      chapter: "ts-classes",
      level: "beginner",
      skill: "diagnose",
      section: "this-types-and-fluent-apis",
      kind: "single",
      prompt:
        "<p><code>new PagedQuery().where(\"active\").page(2)</code> works when run as JavaScript, but <code>tsc</code> says \"Property 'page' does not exist on type 'Query'\". <code>where</code> is declared in the base class as <code>where(cond: string): Query { ...; return this; }</code>. What is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "Override where in PagedQuery with the same body and return type PagedQuery.",
          why: 'That works for this one subclass but must be repeated for every method and every subclass. The base can express "the receiver\'s type" once.',
        },
        {
          id: "b",
          text: "Change where's return type to this.",
          why: "Right. The this type means the type of whatever object the method was called on, so on a PagedQuery it returns PagedQuery and the chain keeps the subclass's methods.",
        },
        {
          id: "c",
          text: 'Cast the result: (q.where("active") as PagedQuery).page(2).',
          why: "It compiles, but every caller now has to write a cast the compiler cannot check, and a wrong cast would go unnoticed.",
        },
        {
          id: "d",
          text: "Have where return new PagedQuery() so the type is right.",
          why: "Creating a new object would drop the conditions already collected, and the base class cannot know about its subclasses anyway.",
        },
      ],
      answer: "b",
    },
  ],
};
