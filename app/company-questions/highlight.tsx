import type { ReactNode } from "react";
import { tokenize, type TokenKind } from "@/lib/codeTokens";
import styles from "./coding.module.css";

const CLASS: Record<TokenKind, string | undefined> = {
  keyword: styles.tokKeyword,
  string: styles.tokString,
  number: styles.tokNumber,
  fn: styles.tokFn,
  comment: styles.tokComment,
};

export function highlight(code: string): ReactNode[] {
  return tokenize(code).map((token, key) =>
    token.kind ? (
      <span key={key} className={CLASS[token.kind]}>
        {token.text}
      </span>
    ) : (
      token.text
    )
  );
}
