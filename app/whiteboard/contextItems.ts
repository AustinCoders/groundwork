import { holdsText, type El } from "@/lib/whiteboard/model";
import type { Layer } from "@/lib/whiteboard/shortcuts";
import type { MenuItem } from "./ContextMenu";

export interface ContextState {
  selected: number;
  single: El | null;
  grouped: boolean;
  anyLocked: boolean;
  canPaste: boolean;
  hasEls: boolean;
  grid: boolean;
}

export interface ContextActions {
  copy: (cut: boolean) => void;
  paste: () => void;
  duplicate: () => void;
  layer: (to: Layer) => void;
  group: (on: boolean) => void;
  lock: () => void;
  edit: (id: string) => void;
  copyPng: () => void;
  zoomToSelection: () => void;
  remove: () => void;
  selectAll: () => void;
  fitContent: () => void;
  resetZoom: () => void;
  setSnap: (on: boolean) => void;
  help: () => void;
}

function selectionItems(s: ContextState, run: ContextActions): (MenuItem | "sep")[] {
  const { single } = s;
  return [
    { label: "Cut", keys: "⌘X", run: () => run.copy(true) },
    { label: "Copy", keys: "⌘C", run: () => run.copy(false) },
    { label: "Paste", keys: "⌘V", disabled: !s.canPaste, run: run.paste },
    { label: "Duplicate", keys: "⌘D", run: run.duplicate },
    "sep",
    { label: "Bring to front", keys: "⇧]", run: () => run.layer("front") },
    { label: "Send to back", keys: "⇧[", run: () => run.layer("back") },
    "sep",
    ...(s.selected > 1 ? [{ label: "Group", keys: "⌘G", run: () => run.group(true) }] : []),
    ...(s.grouped ? [{ label: "Ungroup", keys: "⌘⇧G", run: () => run.group(false) }] : []),
    { label: s.anyLocked ? "Unlock" : "Lock", keys: "⌘⇧L", run: run.lock },
    ...(single && holdsText(single) && !single.locked
      ? [
          {
            label: single.kind === "arrow" ? "Edit label" : "Edit text",
            keys: "Enter",
            run: () => run.edit(single.id),
          },
        ]
      : []),
    { label: "Copy as PNG", keys: "⌘⇧C", run: run.copyPng },
    { label: "Zoom to selection", keys: "⇧2", run: run.zoomToSelection },
    "sep",
    { label: "Delete", keys: "Del", danger: true, run: run.remove },
  ];
}

export function contextItems(s: ContextState, run: ContextActions): (MenuItem | "sep")[] {
  if (s.selected) return selectionItems(s, run);
  return [
    { label: "Paste", keys: "⌘V", disabled: !s.canPaste, run: run.paste },
    { label: "Select all", keys: "⌘A", disabled: !s.hasEls, run: run.selectAll },
    "sep",
    { label: "Zoom to fit", keys: "⇧1", run: run.fitContent },
    { label: "Reset zoom", keys: "⌘0", run: run.resetZoom },
    { label: s.grid ? "Turn snapping off" : "Turn snapping on", keys: "G", run: () => run.setSnap(!s.grid) },
    { label: "Copy board as PNG", keys: "⌘⇧C", disabled: !s.hasEls, run: run.copyPng },
    "sep",
    { label: "Keyboard shortcuts", keys: "?", run: run.help },
  ];
}
