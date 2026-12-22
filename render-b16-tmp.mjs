import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const src = readFileSync("/tmp/rework/errors-tools/chapter.ts", "utf8");
const svgs = [...src.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0]);
const css = `body{margin:0;background:#fbf8f1} svg{width:900px;height:auto;display:block}
.dg text{font-family:"DejaVu Sans",sans-serif;fill:#1f3a73}.dg .lbl{font-size:16px}.dg .sm{font-size:13px;fill:#5b616e}
.dg .rd{fill:#c0392b}.dg .gr{fill:#2e7d32}
.box{fill:#fff;stroke:#1f3a73;stroke-width:2.2}.boxg{fill:#e6f4e6;stroke:#2e7d32;stroke-width:2.2}
.boxr{fill:#fbe4e1;stroke:#c0392b;stroke-width:2.2}.boxy{fill:#fff6cc;stroke:#b8960c;stroke-width:2.2}
.ln{stroke:#1f3a73;stroke-width:2.2;fill:none}.lng{stroke:#2e7d32;stroke-width:2.2;fill:none}.lnr{stroke:#c0392b;stroke-width:2.2;fill:none}.dash{stroke-dasharray:6 5}`;
const defs = `<svg width="0" height="0" style="position:absolute"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1f3a73"/></marker></defs></svg>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 920, height: 600 }, deviceScaleFactor: 1 });
for (let i = 0; i < svgs.length; i++) {
  await page.setContent(`<html><head><style>${css}</style></head><body>${defs}${svgs[i]}</body></html>`);
  const el = await page.$("svg.dg");
  await el.screenshot({ path: `/tmp/b16-fig${i + 1}.png` });
}
await browser.close();
