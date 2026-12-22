export type TokenKind = "keyword" | "string" | "number" | "fn" | "comment";

export interface CodeToken {
  text: string;
  kind: TokenKind | null;
}

const KEYWORDS = new Set([
  "function",
  "return",
  "const",
  "let",
  "var",
  "if",
  "else",
  "for",
  "while",
  "of",
  "in",
  "new",
  "class",
  "constructor",
  "this",
  "null",
  "undefined",
  "true",
  "false",
  "break",
  "continue",
  "switch",
  "case",
  "throw",
  "typeof",
  "static",
  "do",
  "async",
  "await",
  "import",
  "export",
  "try",
  "catch",
  "finally",
  "interface",
  "extends",
  "implements",
  "def",
  "None",
  "True",
  "False",
  "elif",
]);

const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*)/g;
const TOKEN_HASH =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*)/g;

export function tokenize(code: string, hashComments = false): CodeToken[] {
  const out: CodeToken[] = [];
  let last = 0;
  for (const match of code.matchAll(hashComments ? TOKEN_HASH : TOKEN)) {
    const text = match[0];
    const at = match.index ?? 0;
    if (at > last) out.push({ text: code.slice(last, at), kind: null });
    const after = code[at + text.length];
    let kind: TokenKind | null = null;
    if (text.startsWith("//") || text.startsWith("/*") || text.startsWith("#")) kind = "comment";
    else if (/^["'`]/.test(text)) kind = "string";
    else if (/^\d/.test(text)) kind = "number";
    else if (KEYWORDS.has(text)) kind = "keyword";
    else if (after === "(") kind = "fn";
    out.push({ text, kind });
    last = at + text.length;
  }
  if (last < code.length) out.push({ text: code.slice(last), kind: null });
  return out;
}

export function usesHashComments(lang: string): boolean {
  return /^(py|python|sh|bash|shell|zsh|rb|ruby|yaml|yml|toml)$/i.test(lang);
}
