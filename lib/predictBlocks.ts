const OPEN = '<div class="predict"';

export function predictBlockProblems(html: string): string[] {
  const problems: string[] = [];
  const parts = html.split(OPEN).slice(1);
  parts.forEach((part, index) => {
    const label = `predict block ${index + 1}`;
    const answer = /^\s+data-answer="([a-z])"/.exec(part)?.[1];
    if (!answer) {
      problems.push(`${label}: no data-answer letter`);
      return;
    }
    const list = /<ul class="predict__choices">([\s\S]*?)<\/ul>/.exec(part)?.[1];
    if (!list) {
      problems.push(`${label}: no predict__choices list`);
      return;
    }
    const choices = [...list.matchAll(/<li data-choice="([a-z])">/g)].map((match) => match[1]);
    if (choices.length < 3 || choices.length > 5) problems.push(`${label}: needs 3 to 5 choices`);
    if (new Set(choices).size !== choices.length) problems.push(`${label}: choice letters repeat`);
    if (!choices.includes(answer)) problems.push(`${label}: the answer "${answer}" is not a choice`);
    if (!part.includes('<p class="predict__ask">')) problems.push(`${label}: no predict__ask line`);
    if (!/<pre><code>[\s\S]+?<\/code><\/pre>/.test(part)) problems.push(`${label}: no code to predict`);
    if (!/<div class="predict__why">\s*<p>[\s\S]+?<\/p>/.test(part)) problems.push(`${label}: no explanation`);
  });
  return problems;
}
