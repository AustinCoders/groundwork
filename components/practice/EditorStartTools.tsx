import { CopyButton } from "@/components/practice/CopyButton";
import { TopIcon } from "@/components/practice/TopIcon";

export function EditorStartTools({ onReset, onCopy }: { onReset: () => void; onCopy: () => string }) {
  return (
    <>
      <button
        className="btn btn--icon"
        type="button"
        data-tip="Start again"
        aria-label="Reset to the starting code"
        onClick={onReset}
      >
        <TopIcon name="reset" size={16} />
      </button>
      <CopyButton onCopy={onCopy} />
    </>
  );
}
