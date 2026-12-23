import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlembed-srcdoc-origin",
      chapter: "html-embedded-content",
      level: "intermediate",
      skill: "concept",
      section: "srcdoc-a-whole-document-in-one-attribute",
      kind: "single",
      prompt:
        '<p>A notes app at <code>https://notes.example</code> shows each user\'s note with <code>&lt;iframe title="Note" srcdoc="..."&gt;</code> and no <code>sandbox</code>. One note contains <code>&lt;script&gt;fetch("/api/me")&lt;/script&gt;</code>. What happens when another user opens it?</p>',
      choices: [
        {
          id: "a",
          text: "The script is blocked, because a srcdoc document only runs scripts when allow-scripts is set.",
          why: "allow-scripts is a sandbox token. Without a sandbox attribute nothing is taken away, so scripts in a srcdoc frame run like any other.",
        },
        {
          id: "b",
          text: "It runs with an opaque origin, so /api/me is a cross-origin call and its response is unreadable.",
          why: "Only a sandbox without allow-same-origin gives the frame an opaque origin. An unsandboxed srcdoc frame inherits the page's origin.",
        },
        {
          id: "c",
          text: "It runs as https://notes.example: it calls /api/me with the reader's cookies and can reach parent.document.",
          why: "An unsandboxed srcdoc document inherits the origin of the page that wrote it, so the note's script acts as the site itself.",
        },
        {
          id: "d",
          text: "It runs on the separate origin about:srcdoc, so it can reach neither the parent page nor any cookies at all.",
          why: "about:srcdoc is the document's URL, not a separate origin. The origin comes from the parent unless a sandbox replaces it.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlembed-pair-trap",
      chapter: "html-embedded-content",
      level: "intermediate",
      skill: "diagnose",
      section: "sandbox-start-with-nothing-add-back-what-you-need",
      kind: "single",
      prompt:
        '<p>A site shows user-written widgets in <code>&lt;iframe sandbox="allow-scripts allow-same-origin" srcdoc="..."&gt;</code>, so that widgets can use <code>localStorage</code>. A security review shows a widget that read the site\'s session data from the parent page. How did it get out?</p>',
      choices: [
        {
          id: "a",
          text: "Having the real origin and scripts, it found its iframe in parent.document, removed sandbox and reloaded.",
          why: "On same-origin content this token pair undoes the sandbox: the frame can edit its container and load again without restrictions. Browsers warn about it.",
        },
        {
          id: "b",
          text: "localStorage is shared by every frame on a page, so any sandboxed frame can read the parent's stored session values.",
          why: "Storage is keyed by origin, not by page. An opaque-origin frame has no storage at all; this frame shared the parent's storage only because it had the parent's origin.",
        },
        {
          id: "c",
          text: "The srcdoc attribute was missing its &amp;quot; escaping, so part of the widget leaked out into the parent page's own markup.",
          why: "Bad escaping can cut the attribute short, but the review found script access to session data, which needs the parent's origin, not broken markup.",
        },
        {
          id: "d",
          text: "allow-scripts also permits navigating the top page, so the widget opened the session page and read its contents directly.",
          why: "Top navigation needs its own tokens, and navigating away would not let the widget read anything. The leak came from having the parent's origin.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlembed-opaque-results",
      chapter: "html-embedded-content",
      level: "intermediate",
      skill: "concept",
      section: "sandbox-start-with-nothing-add-back-what-you-need",
      kind: "single",
      prompt:
        '<p>Inside <code>&lt;iframe sandbox="allow-scripts" srcdoc="..."&gt;</code> on an ordinary page, a script runs <code>console.log(origin)</code>, then <code>localStorage.getItem("x")</code>, then <code>alert("hi")</code>. What are the three results?</p>',
      choices: [
        {
          id: "a",
          text: "The parent page's origin; <code>null</code> from getItem because nothing was stored yet; the alert is shown as usual.",
          why: "That is what an unsandboxed srcdoc frame would do. Without allow-same-origin the origin is opaque, and without allow-modals the alert is suppressed.",
        },
        {
          id: "b",
          text: "<code>null</code>; a <code>SecurityError</code> from localStorage; the alert is silently ignored.",
          why: "No allow-same-origin means a fresh opaque origin, serialised as null, with no storage to use; no allow-modals means alert does nothing and the script carries on.",
        },
        {
          id: "c",
          text: "<code>about:srcdoc</code>; <code>null</code> from getItem in a fresh empty store; a <code>SecurityError</code> thrown by alert.",
          why: "about:srcdoc is the URL, not the origin. An opaque origin has no store at all, and a blocked alert is ignored rather than throwing.",
        },
        {
          id: "d",
          text: "<code>null</code>; the parent's stored value, since storage is shared per page; the alert is silently ignored.",
          why: "Storage belongs to an origin, and an opaque origin has none, so reading it throws a SecurityError instead of returning the parent's data.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlembed-message-checks",
      chapter: "html-embedded-content",
      level: "intermediate",
      skill: "concept",
      section: "postmessage-talking-across-the-wall",
      kind: "multi",
      prompt:
        '<p>Your page embeds <code>&lt;iframe id="w" src="https://widgets.example/cart"&gt;</code> and listens for its messages. Which checks belong in the <code>message</code> listener before it acts? Choose all that apply.</p>',
      choices: [
        {
          id: "a",
          text: '<code>event.origin === "https://widgets.example"</code>',
          why: "An exact comparison of the whole origin string is the core check: any page holding a reference to your window can post to it.",
        },
        {
          id: "b",
          text: "<code>event.source === w.contentWindow</code>",
          why: "This confirms the message came from that particular frame, not another window on the same origin, such as a popup.",
        },
        {
          id: "c",
          text: '<code>event.origin.endsWith("widgets.example")</code>',
          why: "A suffix test also accepts origins such as https://evilwidgets.example. Origins must be compared whole.",
        },
        {
          id: "d",
          text: "<code>event.data</code> is a non-null object and <code>Object.hasOwn(HANDLERS, event.data.type)</code>",
          why: "The data can be anything. Checking the shape, with an own-property test so inherited names such as toString do not pass, belongs before acting.",
        },
        {
          id: "e",
          text: "<code>event.isTrusted === true</code>, proving a user action caused the message",
          why: "Message events dispatched by the browser are trusted whoever posted them, so isTrusted says nothing about the sender.",
        },
      ],
      answers: ["a", "b", "d"],
    },
    {
      id: "htmlembed-facade-choice",
      chapter: "html-embedded-content",
      level: "intermediate",
      skill: "tradeoff",
      section: "embedding-third-party-content",
      kind: "single",
      prompt:
        "<p>A landing page has three YouTube embeds, one near the top and two further down. Most visitors never press play, and the performance trace shows the player scripts dominating load. Which change removes the most work for those visitors, and what does it cost?</p>",
      choices: [
        {
          id: "a",
          text: 'loading="lazy" on all three frames; it costs nothing, because the browser loads each one exactly when needed.',
          why: "Lazy loading defers the two lower frames, but the top one still loads in full, and the others load as soon as anyone scrolls past, played or not.",
        },
        {
          id: "b",
          text: "A sandbox on each frame; scripts that cannot reach the page run faster, at the cost of some player features.",
          why: "A sandbox limits what the frame may do, not how much it downloads or runs. The player's weight is unchanged.",
        },
        {
          id: "c",
          text: "Facades; nothing loads until a press, at the cost of a short delay and maybe a second tap on mobile.",
          why: "A thumbnail and a button cost almost nothing, and the player loads only for people who want it. The price is a delayed start and autoplay that some mobile browsers refuse.",
        },
        {
          id: "d",
          text: "The youtube-nocookie.com host; it skips the tracking scripts, so the player is much lighter to load.",
          why: "Privacy-enhanced mode is about cookies and visitor data before play. The player app itself still loads with the page.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlembed-icon-colour",
      chapter: "html-embedded-content",
      level: "intermediate",
      skill: "diagnose",
      section: "svg-an-image-file-or-part-of-the-page",
      kind: "single",
      prompt:
        '<p>Icons are added with <code>&lt;img src="/icons/bell.svg" alt=""&gt;</code>, and the SVG files use <code>fill="currentColor"</code>. In dark mode the text turns white, but the icons stay black. What is wrong, and what fixes it?</p>',
      choices: [
        {
          id: "a",
          text: 'The files lack xmlns, so the fill is ignored; adding xmlns="http://www.w3.org/2000/svg" lets them pick up the colour.',
          why: "A file without xmlns would show nothing at all. These icons render, black, so the namespace is present.",
        },
        {
          id: "b",
          text: "An SVG in an img is a sealed document where color is never set; draw the icons inline, from a sprite.",
          why: "currentColor resolves inside the image's own document, where it is the default black. Inline SVG, including use from a sprite, inherits the page's color.",
        },
        {
          id: "c",
          text: "The img needs a CSS rule such as img { fill: currentColor; } so the colour passes into the file's shapes.",
          why: "Page CSS cannot reach any shape inside an SVG loaded as an image. fill on the img element itself has no effect.",
        },
        {
          id: "d",
          text: 'currentColor only works in inline styles; changing the files to fill="inherit" makes the shapes follow the text.',
          why: "inherit fails for the same reason: inside the image document there is nothing from the page to inherit.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlembed-allow-parent",
      chapter: "html-embedded-content",
      level: "intermediate",
      skill: "concept",
      section: "allow-which-browser-features-a-frame-may-use",
      kind: "single",
      prompt:
        '<p>A page is served with the header <code>Permissions-Policy: camera=()</code>. It embeds <code>&lt;iframe src="https://meet.example/room" title="Call" allow="camera; microphone"&gt;</code>. Can the call frame use the camera?</p>',
      choices: [
        {
          id: "a",
          text: "Yes: allow=\"camera\" grants it to the frame's src origin, and the frame's own setting overrides the page header.",
          why: "The allow attribute can only pass on what the page itself has. The header took the camera away from the page, so there is nothing to pass on.",
        },
        {
          id: "b",
          text: "Yes, but only once the user accepts the camera prompt, which is the only check that decides it in the end.",
          why: "The prompt is the last step, but the policy comes first and decides whether the frame may even ask. Here it may not.",
        },
        {
          id: "c",
          text: "No: cross-origin frames can never use the camera, whatever the page's header or the allow attribute say.",
          why: 'They can, when the page has the feature and allow names it. That is what allow="camera" is for in a normal setup.',
        },
        {
          id: "d",
          text: "No: camera=() removes the camera from the page, and a frame cannot get more than its parent has.",
          why: "Permissions Policy flows down: the page's header caps what any frame can be given, whatever its allow attribute says.",
        },
      ],
      answer: "d",
    },
    {
      id: "htmlembed-facade-order",
      chapter: "html-embedded-content",
      level: "intermediate",
      skill: "sequence",
      section: "embedding-third-party-content",
      kind: "order",
      prompt:
        "<p>Put the steps of an accessible video facade in the order they happen, from page load to the player taking focus.</p>",
      items: [
        { id: "thumb", text: "The page loads only a thumbnail and a real button naming the video." },
        { id: "press", text: "The user presses the button with a click, a tap or the keyboard." },
        {
          id: "build",
          text: "A script creates an iframe with a title, an allow list and the embed URL with autoplay=1.",
        },
        { id: "swap", text: "The script replaces the button with the new iframe." },
        { id: "focus", text: "The script moves focus to the iframe, since the button that had focus is gone." },
      ],
      why: "Nothing from the vendor loads before the press, which is the whole point. The frame must exist in the page before it can be focused, and focus has to move because the element that held it was removed.",
    },
  ],
};
