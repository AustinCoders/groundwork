import { describe, expect, it } from "vitest";
import { historyReducer, mergesWith } from "@/lib/whiteboard/history";
import { DEFAULT_STYLE, historyOf, type El } from "@/lib/whiteboard/model";

const el = (id: string, x = 0): El => ({ id, kind: "rect", x, y: 0, w: 10, h: 10, style: DEFAULT_STYLE });

describe("the board's history reducer", () => {
  it("commits a change, ignores one that changes nothing, and undoes and redoes", () => {
    const start = historyOf([el("a")]);
    const same = historyReducer(start, { type: "apply", next: [...start.present] });
    expect(same).toBe(start);
    const moved = historyReducer(start, { type: "apply", next: [el("a", 5)] });
    expect(moved.past).toEqual([start.present]);
    const undone = historyReducer(moved, { type: "undo" });
    expect(undone.present).toBe(start.present);
    expect(historyReducer(undone, { type: "redo" }).present).toBe(moved.present);
    expect(historyReducer(start, { type: "undo" })).toBe(start);
  });

  it("folds a run of the same change into one step", () => {
    const start = historyOf([el("a")]);
    const first = historyReducer(start, { type: "coalesce", next: [el("a", 1)], merge: false });
    const second = historyReducer(first, { type: "coalesce", next: [el("a", 2)], merge: true });
    expect(second.past).toHaveLength(1);
    expect(second.present[0].x).toBe(2);
    expect(second.future).toEqual([]);
  });

  it("merges only the same key inside the window", () => {
    expect(mergesWith(null, "k", 0)).toBe(false);
    expect(mergesWith({ key: "k", t: 0 }, "k", 899)).toBe(true);
    expect(mergesWith({ key: "k", t: 0 }, "k", 900)).toBe(false);
    expect(mergesWith({ key: "j", t: 0 }, "k", 10)).toBe(false);
  });

  it("replaces the present without a step, drops the last step, and resets", () => {
    const start = historyOf([el("a")]);
    const added = historyReducer(start, { type: "apply", next: [el("a"), el("b")] });
    const replaced = historyReducer(added, { type: "replace", next: [el("a"), el("c")] });
    expect(replaced.past).toBe(added.past);
    const dropped = historyReducer(replaced, { type: "dropLast" });
    expect(dropped).toEqual({ past: [], present: start.present, future: [] });
    expect(historyReducer(start, { type: "dropLast" })).toBe(start);
    expect(historyReducer(added, { type: "reset", present: [] })).toEqual(historyOf([]));
  });
});
