import type { NotesFile } from "./types";
import { htmlEmbeddedContent } from "./html/html-embedded-content";
import { htmlAccessibilityFundamentals } from "./html/html-accessibility-fundamentals";
import { htmlFormsDepth } from "./html/html-forms-depth";
import { htmlLandmarks } from "./html/html-landmarks";
import { htmlMetaHead } from "./html/html-meta-head";
import { htmlAttributes } from "./html/html-attributes";
import { htmlTables } from "./html/html-tables";
import { htmlFormsBasics } from "./html/html-forms-basics";
import { htmlLinksImagesMedia } from "./html/html-links-images-media";
import { htmlSemanticElements } from "./html/html-semantic-elements";
import { htmlDocumentStructure } from "./html/html-document-structure";

export const htmlNotes: NotesFile = {
  meta: {
    title: "HTML — the whole map",
    subtitle: "22 sections across three levels. The shelf is up — the notes aren't written yet.",
    lead: "Pick a level and you'll get these sections in the order that makes sense. Each one opens here the moment it's written; until then it just says so.",
    author: "Akshat",
    updated: "August 2026",
  },

  hero: { figure: "" },

  chapters: [
    htmlDocumentStructure,
    htmlSemanticElements,
    htmlLinksImagesMedia,
    htmlFormsBasics,
    htmlTables,
    htmlAttributes,
    htmlMetaHead,

    htmlLandmarks,
    htmlFormsDepth,
    htmlAccessibilityFundamentals,
    htmlEmbeddedContent,
    {
      id: "html-web-components-intro",
      num: "I5",
      title: "Web components (intro)",
      short: "Web components intro",
      levels: ["intermediate"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-structured-data",
      num: "I6",
      title: "Microdata & structured data",
      short: "Structured data",
      levels: ["intermediate"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-progressive-enhancement",
      num: "I7",
      title: "Progressive enhancement",
      short: "Progressive enhancement",
      levels: ["intermediate"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-constraint-validation",
      num: "I8",
      title: "The Constraint Validation API",
      short: "Constraint validation",
      levels: ["intermediate"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },

    {
      id: "html-accessibility-depth",
      num: "A1",
      title: "Accessibility in depth",
      short: "Accessibility in depth",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-performance",
      num: "A2",
      title: "Performance",
      short: "Performance",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-responsive-images",
      num: "A3",
      title: "Responsive images",
      short: "Responsive images",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-web-components-depth",
      num: "A4",
      title: "Web components in depth",
      short: "Web components in depth",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-security",
      num: "A5",
      title: "Security",
      short: "Security",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-parsing-algorithm",
      num: "A6",
      title: "The HTML parsing algorithm",
      short: "Parsing algorithm",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "html-seo-sharing-scale",
      num: "A7",
      title: "HTML for SEO & sharing at scale",
      short: "SEO & sharing at scale",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
  ],
};
