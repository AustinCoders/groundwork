interface Round {
  company: string;
  name: string;
  at: string;
}

interface ClassRow {
  title: string;
  group: string;
  at: string;
}

export interface Digest {
  id: string;
  email: string;
  name: string;
  token: string;
  week: string;
  daysActive: number;
  chapters: number;
  due: number;
  rounds: Round[];
  classes: ClassRow[];
  interviewIn: number | null;
}

export const SITE = "https://groundwork.austincoders.com";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function when(at: string): string {
  const d = new Date(at.length === 16 ? `${at}:00+05:30` : at);
  if (Number.isNaN(d.getTime())) return at;
  return d.toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export function render(d: Digest, unsubUrl: string): { subject: string; html: string; text: string } {
  const first = d.name.trim().split(/\s+/)[0] || "there";
  const lines: { label: string; body: string; href: string }[] = [];

  if (d.due > 0)
    lines.push({ label: "Flashcards", body: `${plural(d.due, "card")} due for review.`, href: `${SITE}/flashcards` });
  for (const r of d.rounds)
    lines.push({ label: "Interview", body: `${r.company}: ${r.name}, ${when(r.at)}.`, href: `${SITE}/tracker` });
  for (const c of d.classes)
    lines.push({ label: "Live class", body: `${c.title} in ${c.group}, ${when(c.at)}.`, href: `${SITE}/groups` });
  if (d.interviewIn !== null)
    lines.push({
      label: "Your date",
      body:
        d.interviewIn === 0
          ? "Your interview is today. Good luck."
          : `${plural(d.interviewIn, "day")} to your interview.`,
      href: `${SITE}/progress`,
    });

  const summary =
    d.daysActive > 0
      ? `You studied on ${plural(d.daysActive, "day")} last week${d.chapters ? ` and read ${plural(d.chapters, "chapter")}` : ""}.`
      : "Last week was quiet. Ten minutes today is enough to get going again.";

  const subject =
    d.rounds.length > 0
      ? `Your week: ${d.rounds[0].company} ${d.rounds[0].name.toLowerCase()} coming up`
      : d.due > 0
        ? `Your week: ${plural(d.due, "card")} to review`
        : "Your week on Groundwork";

  const rows = lines
    .map(
      (l) => `<tr><td style="padding:10px 0;border-top:1px solid #e6e1d6">
<div style="font:600 11px/1.4 -apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7a7466">${esc(l.label)}</div>
<a href="${esc(l.href)}" style="font:15px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:#1f2a44;text-decoration:none">${esc(l.body)}</a>
</td></tr>`
    )
    .join("");

  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f5f2ea">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2ea"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffdf7;border:1px solid #e6e1d6;border-radius:14px">
<tr><td style="padding:26px 26px 8px">
<div style="font:700 18px/1.3 Georgia,serif;color:#1f2a44">Groundwork</div>
<h1 style="margin:18px 0 6px;font:700 22px/1.3 Georgia,serif;color:#1f2a44">Hi ${esc(first)}, here is your week.</h1>
<p style="margin:0 0 14px;font:15px/1.55 -apple-system,Segoe UI,Roboto,sans-serif;color:#4a5068">${esc(summary)}</p>
</td></tr>
${rows ? `<tr><td style="padding:0 26px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>` : ""}
<tr><td style="padding:18px 26px 26px">
<a href="${SITE}/review" style="display:inline-block;padding:11px 18px;background:#2a4fb5;color:#ffffff;border-radius:10px;font:700 14px/1 -apple-system,Segoe UI,Roboto,sans-serif;text-decoration:none">Start today's review</a>
</td></tr>
</table>
<p style="max-width:520px;margin:14px auto 0;font:12px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:#7a7466">
You get this because weekly review emails are on in your Groundwork account.
<a href="${esc(unsubUrl)}" style="color:#7a7466">Stop these emails</a> or change them in <a href="${SITE}/account" style="color:#7a7466">account settings</a>.
</p>
</td></tr></table></body></html>`;

  const text = [
    `Hi ${first}, here is your week.`,
    "",
    summary,
    "",
    ...lines.map((l) => `${l.label}: ${l.body} ${l.href}`),
    "",
    `Start today's review: ${SITE}/review`,
    "",
    `Stop these emails: ${unsubUrl}`,
  ].join("\n");

  return { subject, html, text };
}
