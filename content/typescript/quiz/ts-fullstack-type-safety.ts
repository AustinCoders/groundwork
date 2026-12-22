import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsfull-check-or-promise",
      chapter: "ts-fullstack-type-safety",
      level: "advanced",
      skill: "concept",
      section: "where-the-types-stop",
      kind: "multi",
      prompt:
        "<p>A full-stack app uses a shared Zod schema, Kysely table types generated from the database, a tRPC client and a shared type package. Which of these would reject a wrong value <b>while the code runs</b>, rather than only shaping what the compiler believes? Pick every one that applies.</p>",
      choices: [
        {
          id: "a",
          text: "The server calling Signup.safeParse on the body of each request.",
          why: "A parse runs on the actual value and returns an error for a bad one. This is a check, and the one that matters most, because any program can send the server a request.",
        },
        {
          id: "b",
          text: "The Database interface that a codegen tool wrote from the live schema.",
          why: "Generated table types are a promise: they are right while the schema has not changed since generation, but no row is inspected at run time.",
        },
        {
          id: "c",
          text: "The client calling the API through createTRPCClient&lt;AppRouter&gt;.",
          why: "The inferred client is typed from the server's source, which makes it a compile-time promise. The server-side input parser is the check; the client's types inspect nothing.",
        },
        {
          id: "d",
          text: "The client running z.decode(UserDto, await res.json()) on each response.",
          why: "decode validates the text it receives and converts it, so a malformed response fails right here instead of three components later. That is a check.",
        },
        {
          id: "e",
          text: "Annotating const user: User = await res.json() with the shared User type.",
          why: "res.json() returns any, and any is assignable to every type, so the annotation compiles whatever arrives. It is the weakest kind of promise.",
        },
      ],
      answers: ["a", "d"],
    },
    {
      id: "tsfull-date-on-wire",
      chapter: "ts-fullstack-type-safety",
      level: "advanced",
      skill: "diagnose",
      section: "date-bigint-and-the-values-json-changes",
      kind: "single",
      prompt:
        "<p>A shared type says <code>createdAt: Date</code>. The server builds the object with <code>new Date()</code> and returns it with <code>res.json(user)</code>. On the client, <code>const user: User = await response.json()</code> compiles, but <code>user.createdAt.toLocaleDateString()</code> throws <code>toLocaleDateString is not a function</code>. What happened?</p>",
      choices: [
        {
          id: "a",
          text: "The server's clock sent an invalid date, which became undefined on the way.",
          why: "An invalid Date serializes as null, not undefined, and the error says the method is missing, not that the value is empty. The value is a perfectly good string.",
        },
        {
          id: "b",
          text: "JSON.stringify called Date's toJSON and sent an ISO string; the annotation on an any value checked nothing.",
          why: "Right. JSON has no date type, so the date travelled as a string and JSON.parse returned a string. response.json() is any, so the User annotation compiled without checking. Decode at the boundary with a codec.",
        },
        {
          id: "c",
          text: "The client's tsconfig lib setting lacks the newer Date methods, so those methods are missing from the object at run time.",
          why: "lib changes only what the checker believes exists. It never removes methods from real objects, and every Date has toLocaleDateString.",
        },
        {
          id: "d",
          text: "The shared package was compiled to a different Date class than the client's.",
          why: "Packages share the one global Date constructor, so there is no second Date class to mismatch. The value is not a Date of any kind: it is a string.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsfull-bigint-id",
      chapter: "ts-fullstack-type-safety",
      level: "advanced",
      skill: "diagnose",
      section: "date-bigint-and-the-values-json-changes",
      kind: "single",
      prompt:
        "<p>Orders use a 64-bit integer id. To avoid a crash, the server converts each id with <code>Number(row.id)</code> before sending JSON. Support reports that order <code>9007199254740993</code> opens order <code>9007199254740992</code> in the web app. What is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "Parse the response with a reviver that converts the id back to a bigint.",
          why: "A reviver receives the number after parsing, by which time the digits are already gone; and here the server rounded the value before it was even sent.",
        },
        {
          id: "b",
          text: "Annotate the id field as bigint in the shared type.",
          why: "Annotations change nothing at run time. The value is still a rounded float, now with a type that lies about it.",
        },
        {
          id: "c",
          text: "Send the id as a decimal string and decode it with BigInt, or keep it a string end to end.",
          why: "Right. Above 2^53 − 1 a JavaScript number cannot hold every integer, so the id must travel as text. Ids are rarely used for arithmetic, so keeping them as strings is often simplest.",
        },
        {
          id: "d",
          text: "Pass the bigint to JSON.stringify directly, which writes it as a plain number with every one of its digits kept.",
          why: "JSON.stringify throws a TypeError on a bigint rather than choose a format. That throw is what the Number() call was added to avoid.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsfull-import-type",
      chapter: "ts-fullstack-type-safety",
      level: "advanced",
      skill: "concept",
      section: "code-first-the-client-infers-from-the-server",
      kind: "single",
      prompt:
        '<p>In a tRPC app, <code>web/api.ts</code> has <code>import type { AppRouter } from "../server/router"</code>, and <code>router.ts</code> imports the database client and reads secrets from the environment. Why does none of that server code end up in the browser bundle?</p>',
      choices: [
        {
          id: "a",
          text: "A type-only import is erased before bundling, so the bundler never follows it to the server files.",
          why: "Right. import type exists only for the checker. The emitted JavaScript has no import at all, so the client gets the router's shape and none of its code.",
        },
        {
          id: "b",
          text: "tRPC replaces the import with a network call when the client starts.",
          why: "tRPC does nothing to imports. The client makes requests through its links; the import is gone because the compiler erased it, not because a library rewrote it.",
        },
        {
          id: "c",
          text: "The bundler tree-shakes the whole router away because the client code never calls any of its functions directly.",
          why: "Tree shaking is unreliable for modules with side effects, such as one that opens a database pool. The guarantee comes from erasure: there is no import left to shake.",
        },
        {
          id: "d",
          text: "AppRouter is generated as a separate JSON file that contains only the procedure names.",
          why: "Nothing is generated. AppRouter is typeof appRouter, a type the compiler computes from the server's source on every build.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsfull-code-vs-contract",
      chapter: "ts-fullstack-type-safety",
      level: "advanced",
      skill: "tradeoff",
      section: "choosing-between-them",
      kind: "single",
      prompt:
        "<p>A team has a TypeScript web app and a Node backend in one repository. Next quarter they ship an iOS app written in Swift, and two partners will call the same endpoints from Python. How should they type the API?</p>",
      choices: [
        {
          id: "a",
          text: "Keep tRPC for every endpoint; the Swift and Python clients can import AppRouter from a published package and infer the same types.",
          why: "AppRouter is a TypeScript type computed from TypeScript source. Swift and Python cannot read it, so those clients would get no types and no contract to review.",
        },
        {
          id: "b",
          text: "Share a TypeScript type package with the partners and ask them to follow it.",
          why: "A TypeScript package is still unreadable to Swift and Python tools, and it describes memory, not the wire. Partners need a language-neutral document.",
        },
        {
          id: "c",
          text: "Skip types for external clients and rely on server-side validation errors.",
          why: "Server-side parsing is required anyway, but without a contract every client discovers the API by trial and error, and a breaking change reaches them unannounced.",
        },
        {
          id: "d",
          text: "Publish an OpenAPI contract for the shared endpoints, tied to the server's schemas, and keep tRPC where only the web app calls.",
          why: "Right. A contract any language can generate clients from fits several clients in several languages. Generating it from (or into) the server keeps it honest, and code-first can stay where only the web app calls.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsfull-server-function-input",
      chapter: "ts-fullstack-type-safety",
      level: "advanced",
      skill: "tradeoff",
      section: "code-first-the-client-infers-from-the-server",
      kind: "single",
      prompt:
        "<p>A server function <code>deletePost(postId: string)</code> is called only from a button in the team's own React app. A reviewer asks for a schema parse and an ownership check inside it. A teammate replies that TypeScript already guarantees <code>postId</code> is a string from our own button. Who is right?</p>",
      choices: [
        {
          id: "a",
          text: "The teammate: the framework only lets the imported function be called from the team's own pages, so the typed parameter is enough.",
          why: "The framework turns the call into an HTTP request to an endpoint. Anyone who can send a request can call it, with any arguments, without your button.",
        },
        {
          id: "b",
          text: "The reviewer: the endpoint is public whatever the parameter type says, so parse the input and check ownership.",
          why: "Right. Types flow through the import for developer comfort; they are not enforced on requests. The function is a request handler and needs the same parse and authorization as any route.",
        },
        {
          id: "c",
          text: "The teammate, as long as the project has strict mode on.",
          why: "strict changes what the compiler checks in your source. It adds no run-time code, so a request from outside is not checked at all.",
        },
        {
          id: "d",
          text: "Neither: the database will reject a bad postId, so no check is needed.",
          why: "The database may accept a well-formed id that belongs to someone else. Validation and authorization are separate jobs, and the database does neither for you.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsfull-strict-client",
      chapter: "ts-fullstack-type-safety",
      level: "advanced",
      skill: "diagnose",
      section: "when-client-and-server-deploy-separately",
      kind: "single",
      prompt:
        '<p>The server adds an <code>avatarUrl</code> field to the user response and deploys. Within minutes, users with the web app already open see "Something went wrong" on their profile; a reload fixes it. The client parses responses with <code>z.strictObject({ id: z.string(), email: z.string() })</code>. What is the lesson?</p>',
      choices: [
        {
          id: "a",
          text: "Client response schemas should ignore unknown keys, so adding a field stays safe for old bundles.",
          why: "Right. The old bundle's strict schema rejected a key it did not know. A stripping object schema reads the fields it needs and ignores the rest, which is what makes adding a field a safe change.",
        },
        {
          id: "b",
          text: "The server should have moved the API to /v2 for any new field.",
          why: "Versioning every additive change multiplies endpoints for no reason. Adding a field is safe when readers are tolerant; versions are for changes that cannot be additive.",
        },
        {
          id: "c",
          text: "The shared type package was out of date on the server, and regenerating it and redeploying fixes the bundles users already have.",
          why: "Regenerating types changes the next build. The browsers that failed are running an already-shipped bundle that no compile step can reach.",
        },
        {
          id: "d",
          text: "The client should stop validating responses, since the server is trusted.",
          why: "Dropping validation trades a loud failure for silent ones later. The fix is a tolerant parse, not no parse.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsfull-rename-order",
      chapter: "ts-fullstack-type-safety",
      level: "advanced",
      skill: "sequence",
      section: "when-client-and-server-deploy-separately",
      kind: "order",
      prompt:
        "<p>A JSON API used by a web app and a mobile app must rename <code>userName</code> to <code>displayName</code> without breaking any client already installed. Put the steps in order.</p>",
      items: [
        { id: "expand", text: "Deploy a server that accepts and returns both userName and displayName" },
        { id: "clients", text: "Ship web and mobile releases that read and send only displayName" },
        { id: "wait", text: "Watch client version headers until requests from old versions stop" },
        { id: "contract", text: "Deploy a server that drops userName" },
      ],
      why: "The server must understand both names before any client moves, or new clients would call a server that does not know the new name. Old clients keep running after new ones ship, so the old name can go only once their traffic has stopped, which you measure rather than guess.",
    },
  ],
};
