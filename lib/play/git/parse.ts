export class GitError extends Error {
  readonly lines: string[];

  constructor(lines: string[]) {
    super(lines[0]);
    this.lines = lines;
  }
}

export type Tokens = { ok: true; tokens: string[] } | { ok: false; error: string };

export function tokenize(line: string): Tokens {
  const tokens: string[] = [];
  let current = "";
  let started = false;
  let quote: string | null = null;
  for (const char of line) {
    if (quote) {
      if (char === quote) quote = null;
      else current += char;
      continue;
    }
    if (/\s/.test(char)) {
      if (started) tokens.push(current);
      current = "";
      started = false;
      continue;
    }
    if (char === '"' || (char === "'" && !started)) {
      quote = char;
      started = true;
      continue;
    }
    current += char;
    started = true;
  }
  if (quote) return { ok: false, error: `bash: unexpected EOF while looking for matching \`${quote}'` };
  if (started) tokens.push(current);
  return { ok: true, tokens };
}

export type OptionSpec = {
  flags?: Record<string, string>;
  values?: Record<string, string>;
};

export type Options = {
  flags: Set<string>;
  values: Map<string, string[]>;
  positionals: string[];
};

function unknown(option: string): GitError {
  return option.startsWith("--")
    ? new GitError([`error: unknown option \`${option.slice(2)}'`])
    : new GitError([`error: unknown switch \`${option.slice(1)}'`]);
}

function needsValue(option: string): GitError {
  return option.startsWith("--")
    ? new GitError([`error: option \`${option.slice(2)}' requires a value`])
    : new GitError([`error: switch \`${option.slice(1)}' requires a value`]);
}

export function parseOptions(args: string[], spec: OptionSpec): Options {
  const flags = spec.flags ?? {};
  const values = spec.values ?? {};
  const options: Options = { flags: new Set(), values: new Map(), positionals: [] };
  const setValue = (name: string, value: string) =>
    options.values.set(name, [...(options.values.get(name) ?? []), value]);

  for (let at = 0; at < args.length; at++) {
    const arg = args[at];
    if (arg === "--") {
      options.positionals.push(...args.slice(at + 1));
      break;
    }
    if (!arg.startsWith("-") || arg === "-") {
      options.positionals.push(arg);
      continue;
    }
    if (arg.startsWith("--")) {
      const [name, inline] = arg.includes("=")
        ? [arg.slice(0, arg.indexOf("=")), arg.slice(arg.indexOf("=") + 1)]
        : [arg];
      if (Object.hasOwn(flags, name) && inline === undefined) {
        options.flags.add(flags[name]);
        continue;
      }
      if (!Object.hasOwn(values, name)) throw unknown(name);
      const value = inline ?? args[++at];
      if (value === undefined) throw needsValue(name);
      setValue(values[name], value);
      continue;
    }
    if (Object.hasOwn(flags, arg)) {
      options.flags.add(flags[arg]);
      continue;
    }
    const letters = arg.slice(1);
    for (let index = 0; index < letters.length; index++) {
      const option = `-${letters[index]}`;
      if (Object.hasOwn(flags, option)) {
        options.flags.add(flags[option]);
        continue;
      }
      if (!Object.hasOwn(values, option)) throw unknown(option);
      const rest = letters.slice(index + 1);
      const value = rest || args[++at];
      if (value === undefined) throw needsValue(option);
      setValue(values[option], value);
      break;
    }
  }
  return options;
}

export function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}
