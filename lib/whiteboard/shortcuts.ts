import type { Tool } from "@/lib/whiteboard/model";
import { toolForKey } from "@/lib/whiteboard/tools";
import { ZOOM_STEP } from "@/lib/whiteboard/camera";

export interface KeyPress {
  key: string;
  code: string;
  mod: boolean;
  shift: boolean;
  alt: boolean;
  repeat: boolean;
}

export interface KeyContext {
  selected: number;
  hasClipboard: boolean;
}

export type Layer = "front" | "back" | "forward" | "backward";

export type BoardCommand =
  | { type: "holdSpace" }
  | { type: "history"; step: "undo" | "redo"; clearSelection: boolean }
  | { type: "selectAll" }
  | { type: "duplicate" }
  | { type: "copyPng" }
  | { type: "copy" }
  | { type: "cut" }
  | { type: "paste" }
  | { type: "group"; on: boolean }
  | { type: "lock" }
  | { type: "zoom"; factor: number }
  | { type: "resetZoom" }
  | { type: "fitContent" }
  | { type: "fitSelection" }
  | { type: "help" }
  | { type: "delete" }
  | { type: "escape" }
  | { type: "edit" }
  | { type: "nudge"; dx: number; dy: number }
  | { type: "layer"; to: Layer }
  | { type: "snap" }
  | { type: "fullscreen" }
  | { type: "image" }
  | { type: "extraShape" }
  | { type: "tool"; tool: Tool };

export interface Shortcut {
  command: BoardCommand;
  prevent: boolean;
}

const run = (command: BoardCommand, prevent = false): Shortcut => ({ command, prevent });

function withModifier(e: KeyPress, k: string, ctx: KeyContext): Shortcut | null {
  if (k === "z") return run({ type: "history", step: e.shift ? "redo" : "undo", clearSelection: true }, true);
  if (k === "y") return run({ type: "history", step: "redo", clearSelection: false }, true);
  if (k === "a") return run({ type: "selectAll" }, true);
  if (k === "d") return run({ type: "duplicate" }, true);
  if (e.shift && k === "c") return run({ type: "copyPng" }, true);
  if (k === "c") return run({ type: "copy" });
  if (k === "x") return run({ type: "cut" });
  if (k === "v" && ctx.hasClipboard) return run({ type: "paste" });
  if (k === "g") return run({ type: "group", on: !e.shift }, true);
  if (e.shift && k === "l") return run({ type: "lock" }, true);
  if (k === "=" || k === "+") return run({ type: "zoom", factor: ZOOM_STEP }, true);
  if (k === "-") return run({ type: "zoom", factor: 1 / ZOOM_STEP }, true);
  if (k === "0") return run({ type: "resetZoom" }, true);
  return null;
}

function arrowNudge(e: KeyPress): { dx: number; dy: number } {
  const d = e.shift ? 10 : 1;
  const dx = e.key === "ArrowLeft" ? -d : e.key === "ArrowRight" ? d : 0;
  const dy = e.key === "ArrowUp" ? -d : e.key === "ArrowDown" ? d : 0;
  return { dx, dy };
}

function layerFor(e: KeyPress): Layer {
  if (e.code === "BracketRight") return e.shift ? "front" : "forward";
  return e.shift ? "back" : "backward";
}

function plainKey(k: string): Shortcut | null {
  if (k === "g") return run({ type: "snap" });
  if (k === "f") return run({ type: "fullscreen" });
  if (k === "i") return run({ type: "image" });
  if (k === "s") return run({ type: "extraShape" });
  const tool = toolForKey(k);
  return tool ? run({ type: "tool", tool }) : null;
}

export function boardShortcut(e: KeyPress, ctx: KeyContext): Shortcut | null {
  const k = e.key.toLowerCase();
  if (e.key === " " && !e.repeat) return run({ type: "holdSpace" }, true);
  if (e.mod) return withModifier(e, k, ctx);
  if (e.alt) return null;
  if (e.shift && e.code === "Digit1") return run({ type: "fitContent" });
  if (e.shift && e.code === "Digit2") return run({ type: "fitSelection" });
  if (e.key === "?") return run({ type: "help" });
  if ((e.key === "Delete" || e.key === "Backspace") && ctx.selected) return run({ type: "delete" }, true);
  if (e.key === "Escape") return run({ type: "escape" });
  if (e.key === "Enter") return ctx.selected === 1 ? run({ type: "edit" }) : null;
  if (e.key.startsWith("Arrow") && ctx.selected) return run({ type: "nudge", ...arrowNudge(e) }, true);
  if (e.code === "BracketRight" || e.code === "BracketLeft") return run({ type: "layer", to: layerFor(e) });
  if (e.shift) return null;
  return plainKey(k);
}
