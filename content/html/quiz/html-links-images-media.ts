import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlmedia-resolve-folder",
      chapter: "html-links-images-media",
      level: "beginner",
      skill: "concept",
      section: "how-the-browser-resolves-a-relative-url",
      kind: "single",
      prompt:
        '<p>The page <code>https://news.example/sport/cricket/report.html</code> contains <code>&lt;img src="../img/bat.png" alt="..."&gt;</code>. Which URL does the browser fetch?</p>',
      choices: [
        {
          id: "a",
          text: "<code>https://news.example/sport/img/bat.png</code>",
          why: "The file name report.html is dropped first, leaving the folder /sport/cricket/. Then .. removes cricket, and img/bat.png is appended.",
        },
        {
          id: "b",
          text: "<code>https://news.example/sport/cricket/img/bat.png</code>",
          why: "That treats .. as if it did nothing. It removes one folder, cricket, from the page's folder.",
        },
        {
          id: "c",
          text: "<code>https://news.example/img/bat.png</code>",
          why: "That counts report.html as a folder for .. to remove. The file name is dropped before any dot segment is read, so one .. only removes cricket.",
        },
        {
          id: "d",
          text: "<code>https://news.example/../img/bat.png</code>",
          why: "Dot segments are always cleaned up during resolution; they never survive into the URL the browser fetches.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlmedia-missing-alt",
      chapter: "html-links-images-media",
      level: "beginner",
      skill: "diagnose",
      section: "images-src-and-alt",
      kind: "single",
      prompt:
        '<p>To make a screen reader skip a decorative divider, a developer deleted its <code>alt</code> attribute. Testing with a screen reader, they now hear "divider underscore final dot png, image". What went wrong, and what is the fix?</p>',
      choices: [
        {
          id: "a",
          text: 'The image needs <code>role="img"</code> so the reader knows to skip it.',
          why: 'role="img" tells assistive technology the element is an image to be announced, the opposite of skipping it.',
        },
        {
          id: "b",
          text: "The reader is reading the title attribute; remove that too and it goes quiet.",
          why: "The file name comes from the src, read as a guess because no alt exists. Removing a title changes nothing here.",
        },
        {
          id: "c",
          text: 'With no alt, nobody said what it is, so the reader guesses; write <code>alt=""</code>.',
          why: "A missing alt means undecided, and readers often fall back to the file name. An empty alt is the explicit signal that the image is decoration.",
        },
        {
          id: "d",
          text: 'Decorative images must still be described in words; write <code>alt="Decorative divider"</code>.',
          why: "That makes every reader hear about a squiggle that carries no information. Decoration gets an empty alt so it is skipped.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlmedia-logo-link",
      chapter: "html-links-images-media",
      level: "beginner",
      skill: "concept",
      section: "writing-alt-text-that-does-a-job",
      kind: "single",
      prompt:
        '<p>A site header contains <code>&lt;a href="/"&gt;&lt;img src="/logo.svg" alt="???"&gt;&lt;/a&gt;</code>, and the logo is the only thing inside the link. Which alt text is best?</p>',
      choices: [
        {
          id: "a",
          text: '<code>alt=""</code>, because a logo is branding, which counts as decoration.',
          why: "The image is the link's only content, so its alt is the link's name. An empty alt leaves a link with no name at all.",
        },
        {
          id: "b",
          text: '<code>alt="Kettle &amp; Co home"</code>: the destination of the link.',
          why: "A functional image is named for what activating it does. Here that is going to the home page of the site.",
        },
        {
          id: "c",
          text: '<code>alt="Orange kettle logo with a steam curl"</code>, describing it.',
          why: "That describes pixels, not the link's purpose. Someone listening to a list of links needs to know it leads home.",
        },
        {
          id: "d",
          text: '<code>alt="Link to the home page logo image"</code>, to be complete.',
          why: 'Screen readers already announce "link" and "image", so those words are repeated noise. The site name and "home" are enough.',
        },
      ],
      answer: "b",
    },
    {
      id: "htmlmedia-noopener-today",
      chapter: "html-links-images-media",
      level: "beginner",
      skill: "tradeoff",
      section: "opening-a-new-tab-target-and-rel",
      kind: "single",
      prompt:
        '<p>In code review someone insists every <code>target="_blank"</code> link must carry <code>rel="noopener"</code> or the app is open to reverse tabnabbing. The app targets current browsers only. Which reply is accurate?</p>',
      choices: [
        {
          id: "a",
          text: "Right: without it, every new tab can still reach our page through window.opener.",
          why: 'That was true before the HTML standard changed the default. Current browsers treat target="_blank" as noopener unless rel says opener.',
        },
        {
          id: "b",
          text: "Wrong: noopener only tells search engines not to follow the link, like nofollow.",
          why: "nofollow, ugc and sponsored are the search hints. noopener is about the opener handle and has nothing to do with search.",
        },
        {
          id: "c",
          text: "Browsers already imply it for _blank; writing it is harmless and explicit.",
          why: 'target="_blank" now implies noopener, so the attribute is belt and braces. Many teams keep it for clarity, old browsers and linters.',
        },
        {
          id: "d",
          text: "Use noreferrer instead, since noopener has been removed from HTML entirely.",
          why: "noopener is still a valid keyword. noreferrer implies it and also hides the Referer header, which is a separate choice.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlmedia-lazy-hero",
      chapter: "html-links-images-media",
      level: "beginner",
      skill: "diagnose",
      section: "lazy-loading-and-image-formats",
      kind: "single",
      prompt:
        '<p>A team added <code>loading="lazy"</code> to every image on the home page, including the large hero photo at the top. The page now takes longer to look finished. Why?</p>',
      choices: [
        {
          id: "a",
          text: "Lazy images are fetched only after the whole page has finished loading everything else.",
          why: "Lazy images load when they near the visible area, not after the page's load event. Images further down can arrive long before that.",
        },
        {
          id: "b",
          text: "A lazy image is fetched once layout shows it is near the screen, so the hero starts late.",
          why: "The browser must lay out the page before it knows a lazy image is close, which delays the one image everyone sees first.",
        },
        {
          id: "c",
          text: "Lazy loading swaps the hero to a lower-quality format until the reader starts scrolling.",
          why: 'loading="lazy" never changes the file or its quality. It only changes when the browser starts fetching it.',
        },
        {
          id: "d",
          text: "Lazy images ignore their width and height, so the page shifts around while the hero image loads.",
          why: "width and height work the same for lazy images, and they are what keeps a lazy image from shifting content.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlmedia-autoplay-muted",
      chapter: "html-links-images-media",
      level: "beginner",
      skill: "diagnose",
      section: "captions-tracks-and-autoplay",
      kind: "single",
      prompt:
        '<p>A background video is written <code>&lt;video autoplay loop poster="hero.jpg"&gt;</code> with two sources. On a fresh visit it stays on its poster and never starts. What is the most likely fix?</p>',
      choices: [
        {
          id: "a",
          text: "Add <code>muted</code> (and <code>playsinline</code> for iPhones) to the tag.",
          why: "Browsers block autoplay with sound until the reader interacts, but allow muted autoplay. muted must be in the HTML for the browser to see it at once.",
        },
        {
          id: "b",
          text: 'Add <code>preload="auto"</code> so the browser fetches the whole file before playing.',
          why: "preload is only a hint about how much to fetch. It does not lift the block on playing sound without the reader's permission.",
        },
        {
          id: "c",
          text: "Remove the poster, because a poster stops the video from ever playing.",
          why: "A poster is only shown until playback starts. It is also what the reader sees when autoplay is refused, so keep it.",
        },
        {
          id: "d",
          text: "Move both sources into a single <code>src</code>, which autoplay needs.",
          why: "autoplay works the same with source elements or a src. The block comes from the unmuted sound, not from the markup shape.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlmedia-resolve-steps",
      chapter: "html-links-images-media",
      level: "beginner",
      skill: "sequence",
      section: "how-the-browser-resolves-a-relative-url",
      kind: "order",
      prompt:
        "<p>Put the steps the browser takes to resolve the path-relative reference <code>../img/a.png</code> against a page's address in order.</p>",
      items: [
        { id: "path", text: "Take the path of the base URL, leaving out its query and fragment." },
        { id: "drop", text: "Drop everything after the last <code>/</code> of that path, the file name." },
        { id: "append", text: "Append the reference <code>../img/a.png</code> to the folder that is left." },
        { id: "dots", text: "Remove dot segments: each <code>..</code> removes itself and the folder before it." },
        { id: "origin", text: "Put the base's scheme, host and port in front to get the absolute URL." },
      ],
      why: "The file name must be dropped before the reference is appended, or .. would remove the wrong segment. Dot segments are cleaned up on the joined path, and the origin is kept from the base unchanged.",
    },
  ],
};
