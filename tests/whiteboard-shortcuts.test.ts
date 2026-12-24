import { describe, expect, it } from "vitest";
import { boardShortcut, type KeyPress } from "@/lib/whiteboard/shortcuts";
import { walkKey } from "@/lib/whiteboard/walk";

const press = (key: string, extra: Partial<KeyPress> = {}): KeyPress => ({
  key,
  code: extra.code ?? "",
  mod: false,
  shift: false,
  alt: false,
  repeat: false,
  ...extra,
});

const none = { selected: 0, hasClipboard: false };
const one = { selected: 1, hasClipboard: true };

describe("the whiteboard's keyboard shortcuts", () => {
  it("maps the history keys, and only Ctrl/⌘ Z clears the selection", () => {
    expect(boardShortcut(press("z", { mod: true }), none)).toEqual({
      command: { type: "history", step: "undo", clearSelection: true },
      prevent: true,
    });
    expect(boardShortcut(press("Z", { mod: true, shift: true }), none)?.command).toEqual({
      type: "history",
      step: "redo",
      clearSelection: true,
    });
    expect(boardShortcut(press("y", { mod: true }), none)?.command).toEqual({
      type: "history",
      step: "redo",
      clearSelection: false,
    });
  });

  it("lets copy, cut and paste reach the browser, and pastes only with something copied", () => {
    expect(boardShortcut(press("c", { mod: true }), none)).toEqual({ command: { type: "copy" }, prevent: false });
    expect(boardShortcut(press("x", { mod: true }), none)?.prevent).toBe(false);
    expect(boardShortcut(press("v", { mod: true }), none)).toBeNull();
    expect(boardShortcut(press("v", { mod: true }), one)?.command).toEqual({ type: "paste" });
    expect(boardShortcut(press("C", { mod: true, shift: true }), none)?.command).toEqual({ type: "copyPng" });
  });

  it("groups, ungroups, locks and zooms with a modifier, and ignores other modified keys", () => {
    expect(boardShortcut(press("g", { mod: true }), none)?.command).toEqual({ type: "group", on: true });
    expect(boardShortcut(press("G", { mod: true, shift: true }), none)?.command).toEqual({ type: "group", on: false });
    expect(boardShortcut(press("L", { mod: true, shift: true }), none)?.command).toEqual({ type: "lock" });
    expect(boardShortcut(press("=", { mod: true }), none)?.command).toEqual({ type: "zoom", factor: 1.2 });
    expect(boardShortcut(press("-", { mod: true }), none)?.command).toEqual({ type: "zoom", factor: 1 / 1.2 });
    expect(boardShortcut(press("0", { mod: true }), none)?.command).toEqual({ type: "resetZoom" });
    expect(boardShortcut(press("l", { mod: true }), none)).toBeNull();
    expect(boardShortcut(press("r", { alt: true }), none)).toBeNull();
  });

  it("holds space to pan, but not on key repeat", () => {
    expect(boardShortcut(press(" "), none)).toEqual({ command: { type: "holdSpace" }, prevent: true });
    expect(boardShortcut(press(" ", { repeat: true }), none)).toBeNull();
  });

  it("deletes, nudges and edits only with a selection", () => {
    expect(boardShortcut(press("Delete"), none)).toBeNull();
    expect(boardShortcut(press("Backspace"), one)).toEqual({ command: { type: "delete" }, prevent: true });
    expect(boardShortcut(press("ArrowLeft"), none)).toBeNull();
    expect(boardShortcut(press("ArrowLeft"), one)?.command).toEqual({ type: "nudge", dx: -1, dy: 0 });
    expect(boardShortcut(press("ArrowDown", { shift: true }), one)?.command).toEqual({ type: "nudge", dx: 0, dy: 10 });
    expect(boardShortcut(press("Enter"), one)?.command).toEqual({ type: "edit" });
    expect(boardShortcut(press("Enter"), { selected: 2, hasClipboard: false })).toBeNull();
  });

  it("reorders with brackets and fits with Shift and a digit", () => {
    expect(boardShortcut(press("]", { code: "BracketRight" }), one)?.command).toEqual({ type: "layer", to: "forward" });
    expect(boardShortcut(press("}", { code: "BracketRight", shift: true }), one)?.command).toEqual({
      type: "layer",
      to: "front",
    });
    expect(boardShortcut(press("{", { code: "BracketLeft", shift: true }), one)?.command).toEqual({
      type: "layer",
      to: "back",
    });
    expect(boardShortcut(press("!", { code: "Digit1", shift: true }), none)?.command).toEqual({ type: "fitContent" });
    expect(boardShortcut(press("@", { code: "Digit2", shift: true }), none)?.command).toEqual({ type: "fitSelection" });
    expect(boardShortcut(press("?", { shift: true }), none)?.command).toEqual({ type: "help" });
  });

  it("picks tools by letter and leaves shifted letters alone", () => {
    expect(boardShortcut(press("r"), none)?.command).toEqual({ type: "tool", tool: "rect" });
    expect(boardShortcut(press("N"), none)?.command).toEqual({ type: "tool", tool: "sticky" });
    expect(boardShortcut(press("R", { shift: true }), none)).toBeNull();
    expect(boardShortcut(press("s"), none)?.command).toEqual({ type: "extraShape" });
    expect(boardShortcut(press("g"), none)?.command).toEqual({ type: "snap" });
    expect(boardShortcut(press("f"), none)?.command).toEqual({ type: "fullscreen" });
    expect(boardShortcut(press("i"), none)?.command).toEqual({ type: "image" });
    expect(boardShortcut(press("Escape"), none)).toEqual({ command: { type: "escape" }, prevent: false });
    expect(boardShortcut(press("q"), none)).toBeNull();
  });

  it("steps a walkthrough with the arrows and leaves it with Escape", () => {
    expect(walkKey("ArrowRight")).toBe(1);
    expect(walkKey("ArrowDown")).toBe(1);
    expect(walkKey("ArrowUp")).toBe(-1);
    expect(walkKey("Escape")).toBe("exit");
    expect(walkKey("r")).toBeNull();
  });
});
