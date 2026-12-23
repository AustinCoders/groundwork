import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "htmlrimg-art-direction-tool",
      chapter: "html-responsive-images",
      level: "advanced",
      skill: "concept",
      section: "two-problems-that-look-like-one",
      kind: "single",
      prompt:
        "<p>The design shows a wide photo of six people on desktop, and on phones a tight crop of just two faces. Which markup fits, and who decides which crop is shown?</p>",
      choices: [
        {
          id: "a",
          text: "One img whose srcset lists both crops with w descriptors, so the browser picks the crop from the slot width and the DPR.",
          why: "Candidates in one srcset are treated as the same picture at different sizes. The browser may take either one on any screen, so a phone could get the wide crop.",
        },
        {
          id: "b",
          text: "A picture with a source whose media matches phones; the author's condition decides and the browser must follow it.",
          why: "Art direction needs a binding choice. A matching media condition makes that source's files the only candidates.",
        },
        {
          id: "c",
          text: "An img with a smaller sizes value for narrow viewports, which makes the browser download the cropped file on phones.",
          why: "sizes only changes the slot width. It never chooses between different pictures, only between sizes of the same one.",
        },
        {
          id: "d",
          text: "x descriptors, one per crop, because phones usually have a higher DPR than monitors and will take the denser, cropped file.",
          why: "Density says nothing about layout. A 2x laptop would get the phone crop, and a 1x phone the desktop one.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlrimg-pick-by-hand",
      chapter: "html-responsive-images",
      level: "advanced",
      skill: "estimate",
      section: "how-the-browser-picks-a-candidate",
      kind: "single",
      prompt:
        '<p>A phone with a 412-pixel viewport and a devicePixelRatio of 2.625 loads <code>&lt;img srcset="p-480.jpg 480w, p-960.jpg 960w, p-1440.jpg 1440w, p-1920.jpg 1920w" sizes="(min-width: 900px) 30vw, 100vw"&gt;</code>. Using the chapter\'s model, which file does it download?</p>',
      choices: [
        {
          id: "a",
          text: "p-480.jpg, because 480 is the first width larger than the 412-pixel viewport",
          why: "That ignores the DPR. A 412-pixel slot at 2.625 needs about 1082 image pixels, more than twice 480.",
        },
        {
          id: "b",
          text: "p-960.jpg, whose density of 2.33 is close enough to a DPR of 2.625",
          why: "The model takes the smallest density that is at least the DPR. 2.33 falls short, so 960 is not dense enough.",
        },
        {
          id: "c",
          text: "p-1440.jpg, at a density of about 3.5 in a 412-pixel slot",
          why: "412 is under 900, so the slot is 100vw = 412. The densities are 1.17, 2.33 and 3.50, and 3.50 is the first at least 2.625.",
        },
        {
          id: "d",
          text: "p-1920.jpg, because the 30vw entry is skipped and a high-density phone always gets the largest candidate",
          why: "The 30vw entry is skipped, but the default then gives a real slot. The largest file is only the fallback when nothing is dense enough.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlrimg-stale-sizes",
      chapter: "html-responsive-images",
      level: "advanced",
      skill: "diagnose",
      section: "the-sizes-attribute-how-wide-the-image-will-be-drawn",
      kind: "single",
      prompt:
        '<p>A redesign moves product cards from one column to three columns on wide screens. The CSS changed; every card img still has <code>sizes="100vw"</code>. Now a performance audit says the card images on desktop are far larger than they need to be. What is going on?</p>',
      choices: [
        {
          id: "a",
          text: "The browser chooses before layout and was told each card fills the viewport, so it fetches files about three times too wide.",
          why: "Right. sizes is the only width the browser has when it chooses. CSS then scales the big file down into a third of the width.",
        },
        {
          id: "b",
          text: "The browser measured the new three-column layout correctly, but the srcset does not contain any file narrow enough for a single card.",
          why: "The browser does not measure layout before choosing, except for lazy images with sizes=auto. The audit points at the wrong promise, not a missing file.",
        },
        {
          id: "c",
          text: "vw units in sizes are relative to the card's container, so 100vw now means the full grid width instead of one card's width.",
          why: "vw in sizes is always the viewport width. Percentages of a container are not allowed in sizes at all.",
        },
        {
          id: "d",
          text: 'The cards need loading="lazy", because only lazy images are allowed to pick a smaller candidate from their srcset.',
          why: "Every img with a srcset can pick a small candidate. Laziness changes when it loads, not which sizes value it trusts.",
        },
      ],
      answer: "a",
    },
    {
      id: "htmlrimg-media-for-resolution",
      chapter: "html-responsive-images",
      level: "advanced",
      skill: "tradeoff",
      section: "picture-and-source-art-direction-with-media",
      kind: "single",
      prompt:
        '<p>A teammate serves one photo with <code>picture</code>: a source with <code>media="(max-width: 599px)"</code> for small.jpg, one with <code>media="(max-width: 1199px)"</code> for medium.jpg, and the img with large.jpg. All three are the same crop. What should the review say?</p>',
      choices: [
        {
          id: "a",
          text: "Keep it: media conditions are evaluated before sizes is read, so this version starts the hero download sooner than srcset could.",
          why: "Both are evaluated from the HTML before layout. Neither starts earlier; the difference is how much freedom the browser keeps.",
        },
        {
          id: "b",
          text: "Use one img with w descriptors and sizes: media is binding and ignores DPR and cache, so this choice is worse and longer.",
          why: "For the same crop, srcset lets the browser weigh density, cache and data saving. A matching media forces one file per viewport width.",
        },
        {
          id: "c",
          text: "Keep the media sources but add a type attribute to each one, which lets the browser fall back between the three widths.",
          why: "type chooses between formats, not widths. Adding it changes nothing about the fixed width-per-viewport rule.",
        },
        {
          id: "d",
          text: "Replace the sources with x descriptors on one img, because the three files really differ in density, not in width.",
          why: "The drawn width of this photo changes with the layout, so x descriptors would pick by DPR alone and phones would get desktop files.",
        },
      ],
      answer: "b",
    },
    {
      id: "htmlrimg-double-download",
      chapter: "html-responsive-images",
      level: "advanced",
      skill: "diagnose",
      section: "preloading-a-responsive-image",
      kind: "single",
      prompt:
        '<p>The head has <code>&lt;link rel="preload" as="image" href="hero-1200.jpg"&gt;</code>, and the hero img has a srcset of 400w to 2400w with sizes. On a desktop monitor the network panel shows hero-1200.jpg and then hero-400.jpg. Why, and what is the fix?</p>',
      choices: [
        {
          id: "a",
          text: 'The preload is too early and expires before the img is parsed, so the fix is fetchpriority="high" on the link instead.',
          why: "A preload does not expire that quickly, and the second file has a different name, so this is two choices, not one file fetched twice.",
        },
        {
          id: "b",
          text: "The browser ignores preloads for images that have a srcset, so the fix is to delete the srcset and keep only src.",
          why: "Browsers honour image preloads. Deleting srcset would send the 1200-pixel file to every screen, the problem the chapter set out to solve.",
        },
        {
          id: "c",
          text: "The link names one fixed file while the img picks per screen; give the link the same imagesrcset and imagesizes, and no href.",
          why: "With the same candidates and slot, the link and the img make the same choice, and a browser without imagesrcset fetches nothing extra.",
        },
        {
          id: "d",
          text: "The img's sizes is wrong for the monitor, so the fix is to change its sizes until the img also chooses the 1200-pixel file.",
          why: "Bending sizes to match a fixed preload makes the monitor download three times the width it needs. Fix the preload instead.",
        },
      ],
      answer: "c",
    },
    {
      id: "htmlrimg-attributes-on-img",
      chapter: "html-responsive-images",
      level: "advanced",
      skill: "concept",
      section: "the-img-is-the-one-that-renders",
      kind: "multi",
      prompt:
        "<p>In a <code>picture</code> with two art-directed sources and an img, which of these attributes belong on the img and not on the sources? Pick every one.</p>",
      choices: [
        {
          id: "a",
          text: "<code>alt</code>",
          why: "Right. There is one text alternative for whichever file wins, and an alt on a source is ignored.",
        },
        {
          id: "b",
          text: '<code>loading="lazy"</code>',
          why: "Right. Loading describes the one image request the img makes, whichever source supplied the URL.",
        },
        {
          id: "c",
          text: "<code>media</code>",
          why: "media decides whether a source is used at all. The img is the fallback, so it has no condition.",
        },
        {
          id: "d",
          text: '<code>fetchpriority="high"</code>',
          why: "Right. Like loading and decoding, it belongs to the img's single request.",
        },
        {
          id: "e",
          text: "<code>type</code>",
          why: "type lets a source be skipped when its format is unsupported. The img's own file is the last resort and needs no type.",
        },
      ],
      answers: ["a", "b", "d"],
    },
    {
      id: "htmlrimg-selection-order",
      chapter: "html-responsive-images",
      level: "advanced",
      skill: "sequence",
      section: "how-the-browser-picks-a-candidate",
      kind: "order",
      prompt:
        "<p>Put the browser's steps for choosing a file for an img inside a picture in order, from first to last.</p>",
      items: [
        {
          id: "source",
          text: "Take the first source whose media matches and whose type is supported, or the img itself",
        },
        { id: "sizes", text: "Evaluate that element's sizes to get the slot in CSS pixels" },
        { id: "density", text: "Divide each candidate's w by the slot to get its density" },
        { id: "dedupe", text: "Drop candidates that repeat a density, keeping the first" },
        { id: "choose", text: "Take the smallest density at least the DPR, or the largest if none is" },
        { id: "draw", text: "Fetch the file and draw it at its pixel width divided by its density" },
      ],
      why: "The source decides which srcset and sizes apply, so it comes first. sizes gives the slot, the slot turns widths into densities, duplicates are removed before comparing, and only then can the DPR choose. Drawing at width over density is what keeps the layout the same whichever file won.",
    },
  ],
};
