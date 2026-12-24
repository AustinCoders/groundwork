import { useState } from "react";
import { TopIcon } from "@/components/practice/TopIcon";
import { copyText } from "@/lib/practice/clipboard";

export function CopyButton({ onCopy, label = "Copy the code" }: { onCopy: () => string; label?: string }) {
  const [flash, setFlash] = useState<"ok" | "fail" | null>(null);

  return (
    <button
      className="btn btn--icon"
      type="button"
      data-tip={label}
      aria-label={label}
      onClick={() => {
        copyText(onCopy()).then((ok) => {
          setFlash(ok ? "ok" : "fail");
          setTimeout(() => setFlash(null), 1200);
        });
      }}
    >
      <TopIcon name={flash === "ok" ? "check" : flash === "fail" ? "cross" : "copy"} size={16} />
    </button>
  );
}
