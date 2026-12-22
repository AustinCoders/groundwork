import { COMPANIES } from "@/content/system-design/company-questions/companies";
import { COMPANY_QUESTIONS } from "@/content/system-design/company-questions";
import { COMPANY_DSA } from "@/content/system-design/company-questions/dsa-index";
import { COMPANY_LLD } from "@/content/system-design/company-questions/lld-index";
import { chapterCatalog } from "@/lib/chapterCatalog";
import { exercises } from "@/lib/content";
import type { SearchEntry } from "@/lib/globalSearch";
import { bankQuestions } from "@/lib/interviewBook";
import { problemHref } from "@/lib/problemHref";

const LEVEL_NAME: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

function plain(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function globalIndex(): SearchEntry[] {
  const catalog = chapterCatalog();
  const chapterOf = new Map(catalog.map((c) => [c.id, c]));
  const companyName = new Map(COMPANIES.map((c) => [c.id as string, c.name]));
  const company = (id: string) => companyName.get(id) ?? id;

  const chapters: SearchEntry[] = catalog.map((c) => ({
    k: "chapter",
    t: plain(c.title),
    m: `${c.topicName} · ${c.num}`,
    h: c.href,
  }));

  const problems: SearchEntry[] = exercises().map((ex) => {
    const chapter = chapterOf.get(ex.chapter);
    const where = chapter ? `${chapter.topicName} · ${plain(chapter.title)}` : "Problem";
    return {
      k: "problem",
      t: plain(ex.title),
      m: `${LEVEL_NAME[ex.level] ?? ex.level} · ${where}`,
      h: problemHref(ex.id),
    };
  });

  const companies: SearchEntry[] = [
    ...COMPANY_QUESTIONS.map((q) => ({
      k: "company" as const,
      t: plain(q.title),
      m: `${company(q.company)} · system design`,
      h: `/company-questions/design/${q.id}`,
    })),
    ...COMPANY_LLD.map((q) => ({
      k: "company" as const,
      t: plain(q.title),
      m: `${company(q.company)} · low-level design`,
      h: `/company-questions/lld/${q.id}`,
    })),
    ...COMPANY_DSA.map((q) => ({
      k: "company" as const,
      t: plain(q.title),
      m: `${company(q.company)} · coding · ${q.pattern}`,
      h: `/company-questions/coding/${q.id}`,
    })),
  ];

  const questions: SearchEntry[] = bankQuestions().map((q) => ({
    k: "question",
    t: clip(plain(q.q), 150),
    m: `Interview book · ${q.roundCode} ${plain(q.roundTitle)}`,
    h: `/interview/${q.roundId}#${q.id}`,
  }));

  return [...chapters, ...problems, ...companies, ...questions];
}
