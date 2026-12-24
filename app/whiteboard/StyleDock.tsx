import type { Align, El, Style, Tool } from "@/lib/whiteboard/model";
import type { Layer } from "@/lib/whiteboard/shortcuts";
import { StylePanel } from "./StylePanel";
import styles from "./whiteboard.module.css";

export interface StyleDockProps {
  chip: boolean;
  panel: boolean;
  style: Style;
  selected: El[];
  tool: Tool;
  count: number;
  locked: boolean;
  grouped: boolean;
  onOpen: () => void;
  onClose: () => void;
  onStyle: (patch: Partial<Style>) => void;
  onLayer: (to: Layer) => void;
  onAlign: (how: Align) => void;
  onDistribute: (axis: "x" | "y") => void;
  onGroup: (on: boolean) => void;
  onLock: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function StyleDock({ chip, panel, style, selected, tool, onOpen, ...rest }: StyleDockProps) {
  return (
    <>
      {chip && (
        <button type="button" className={styles.styleChip} onClick={onOpen} aria-expanded={false}>
          <span
            className={styles.styleDot}
            style={{ background: style.stroke === "ink" ? "var(--wb-ink)" : style.stroke }}
          />
          Style
        </button>
      )}
      {panel && (
        <StylePanel
          style={selected[0]?.style ?? style}
          kinds={selected.length ? selected.map((e) => e.kind) : [tool]}
          {...rest}
        />
      )}
    </>
  );
}
