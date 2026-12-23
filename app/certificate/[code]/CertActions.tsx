"use client";

import { useState } from "react";
import styles from "./certificate.module.css";

export function CertActions({ link, linkedIn }: { link: string; linkedIn: string | null }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={styles.actions}>
      {linkedIn && (
        <a className={styles.primary} href={linkedIn} target="_blank" rel="noopener noreferrer">
          Add to LinkedIn
        </a>
      )}
      <button
        type="button"
        className={styles.ghost}
        onClick={() => {
          void navigator.clipboard?.writeText(link).then(
            () => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            },
            () => setCopied(false)
          );
        }}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
      <button type="button" className={styles.ghost} onClick={() => window.print()}>
        Print or save as PDF
      </button>
      <span className="visually-hidden" role="status">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
