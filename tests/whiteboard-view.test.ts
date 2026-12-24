import { describe, expect, it } from "vitest";
import {
  clipboardJson,
  keptSelection,
  lockToggle,
  looksLikeBoard,
  opacityKey,
  pasteCopies,
  styledSelection,
  textCommit,
} from "@/lib/whiteboard/edits";
import { DEFAULT_STYLE, type El } from "@/lib/whiteboard/model";
import { highlighterStyle, keepsSelection, styleControls, toolCursor, toolForKey } from "@/lib/whiteboard/tools";
import {
  culledEls,
  endpointTarget,
  handleCursor,
  handlePoint,
  laserPathOf,
  overlaps,
  stagedEls,
} from "@/lib/whiteboard/view";
import { clampStep, walkFraming, type Walk } from "@/lib/whiteboard/walk";

const box = (id: string, x: number, extra: Partial<El> = {}): El => ({
  id,
  kind: "rect",
  x,
  y: 0,
  w: 100,
  h: 50,
  style: DEFAULT_STYLE,
  ...extra,
});

describe("what the board draws", () => {
  it("places the eight handles and their cursors", () => {
    const b = { x: 0, y: 0, w: 100, h: 50 };
    expect(handlePoint(b, "nw")).toEqual([0, 0]);
    expect(handlePoint(b, "e")).toEqual([100, 25]);
    expect(handlePoint(b, "s")).toEqual([50, 50]);
    expect(["n", "e", "nw", "ne"].map((h) => handleCursor(h as "n"))).toEqual([
      "ns-resize",
      "ew-resize",
      "nwse-resize",
      "nesw-resize",
    ]);
  });

  it("offers end handles only for an unlocked two-point line or an elbow arrow", () => {
    const line: El = {
      ...box("l", 0),
      kind: "line",
      points: [
        [0, 0],
        [1, 1],
      ],
    };
    expect(endpointTarget(line)).toBe(line);
    expect(endpointTarget({ ...line, locked: true })).toBeNull();
    expect(
      endpointTarget({
        ...line,
        points: [
          [0, 0],
          [1, 1],
          [2, 2],
        ],
      })
    ).toBeNull();
    expect(endpointTarget(box("r", 0))).toBeNull();
    expect(endpointTarget(null)).toBeNull();
  });

  it("culls only big boards, and never what is selected or being edited", () => {
    const view = { x: 0, y: 0, w: 500, h: 500 };
    const few = [box("far", 5000)];
    expect(culledEls(few, view, new Set(), null)).toBe(few);
    const many = Array.from({ length: 151 }, (_, i) => box(`e${i}`, i < 2 ? 5000 : 0));
    const shown = culledEls(many, view, new Set(["e0"]), null);
    expect(shown).toHaveLength(150);
    expect(shown[0].id).toBe("e0");
    expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 10, w: 5, h: 5 })).toBe(true);
  });

  it("stages a walkthrough step and outlines its focus", () => {
    const walk: Walk = {
      captions: ["one", "two"],
      spans: { late: [2, 2] },
      focus: [["a"], []],
      views: [
        { x: 0, y: 0, w: 10, h: 10 },
        { x: 0, y: 0, w: 10, h: 10 },
      ],
    };
    const els = [box("a", 0), box("late", 0)];
    const first = stagedEls(els, { data: walk, step: 1 });
    expect(first.map((e) => e.id)).toEqual(["a"]);
    expect(first[0].style).toMatchObject({ stroke: "blue", width: DEFAULT_STYLE.width + 1.5 });
    expect(stagedEls(els, null)).toBe(els);
    expect(clampStep(walk, 5)).toBe(2);
    expect(clampStep(walk, 0)).toBe(1);
  });

  it("frames a walkthrough step whole, or zooms to its focus when the whole would be unreadable", () => {
    const view = { x: 0, y: 100, w: 400, h: 200 };
    expect(walkFraming(view, null, null)).toEqual({ box: { x: 0, y: 10, w: 400, h: 520 }, tight: false });
    expect(walkFraming(view, { x: 0, y: 0, w: 10, h: 10 }, { width: 1400, height: 900 }).box.h).toBe(520);
    const wide = { x: 0, y: 0, w: 4000, h: 3000 };
    const near = { x: 100, y: 100, w: 50, h: 50 };
    expect(walkFraming(wide, near, { width: 400, height: 800 })).toEqual({
      box: { x: 100, y: 10, w: 50, h: 370 },
      tight: true,
    });
    expect(walkFraming(wide, near, { width: 1400, height: 900 })).toEqual({
      box: { x: -160, y: -150, w: 570, h: 760 },
      tight: false,
    });
  });

  it("draws the laser trail as one path", () => {
    expect(laserPathOf([])).toBe("");
    expect(
      laserPathOf([
        { x: 1, y: 2 },
        { x: 3, y: 4 },
      ])
    ).toBe("M1 2 L3 4");
  });
});

describe("tools and the style controls", () => {
  it("finds tools by key and picks a cursor for each", () => {
    expect(toolForKey("e")).toBe("eraser");
    expect(toolForKey("x")).toBeNull();
    expect(toolCursor("rect", true)).toBe("grab");
    expect(["select", "eraser", "laser", "pen"].map((t) => toolCursor(t as "pen", false))).toEqual([
      "default",
      "cell",
      "none",
      "crosshair",
    ]);
    expect(keepsSelection("hand")).toBe(true);
    expect(keepsSelection("pen")).toBe(false);
  });

  it("shows the style chip or panel by selection, tool and screen size", () => {
    expect(styleControls(0, "pen", false, false)).toEqual({ chip: true, panel: false });
    expect(styleControls(0, "select", false, false)).toEqual({ chip: false, panel: false });
    expect(styleControls(1, "select", false, false)).toEqual({ chip: false, panel: true });
    expect(styleControls(1, "select", true, false)).toEqual({ chip: true, panel: false });
    expect(styleControls(1, "select", true, true)).toEqual({ chip: false, panel: true });
    expect(styleControls(0, "eraser", true, true)).toEqual({ chip: false, panel: false });
  });

  it("turns a style into a highlighter", () => {
    expect(highlighterStyle(DEFAULT_STYLE)).toMatchObject({ stroke: "yellow", opacity: 0.35, dash: "solid" });
    expect(highlighterStyle({ ...DEFAULT_STYLE, stroke: "red", width: 4 })).toMatchObject({ stroke: "red", width: 20 });
  });
});

describe("editing the selection", () => {
  it("pastes copies further along each time and drops strays", () => {
    const all = [box("a", 0)];
    const once = pasteCopies(all, [box("a", 0)], 1);
    expect(once.created).toHaveLength(1);
    expect(once.els.at(-1)).toMatchObject({ x: 24, y: 24 });
    const foreign = pasteCopies(all, [box("z", 0)], 2);
    expect(foreign.els.map((e) => e.id)).not.toContain("z");
    expect(foreign.els.at(-1)).toMatchObject({ x: 48 });
  });

  it("writes and recognises the board clipboard format", () => {
    const text = clipboardJson([box("a", 0)]);
    expect(JSON.parse(text)).toMatchObject({ type: "groundwork-board", version: 1 });
    expect(looksLikeBoard(text)).toBe(true);
    expect(looksLikeBoard("hello")).toBe(false);
    expect(looksLikeBoard(undefined)).toBe(false);
  });

  it("keeps the selection that survived a delete, and toggles locks together", () => {
    expect([...keptSelection(new Set(["a", "b"]), [box("b", 0)])]).toEqual(["b"]);
    const { next, lock } = lockToggle([box("a", 0), box("b", 0, { locked: true })], new Set(["a", "b"]));
    expect(lock).toBe(true);
    expect(next.every((e) => e.locked)).toBe(true);
    expect(lockToggle(next, new Set(["a", "b"])).lock).toBe(false);
  });

  it("commits text: drops an empty new note, removes an emptied one, and sizes text to fit", () => {
    const text: El = { ...box("t", 0), kind: "text", text: "old" };
    expect(textCommit([text], "t", "  ", true)).toEqual({ kind: "drop" });
    expect(textCommit([text], "t", "", false)).toEqual({ kind: "remove", next: [] });
    expect(textCommit([text], "t", "old", false)).toEqual({ kind: "none" });
    expect(textCommit([text], "gone", "x", false)).toEqual({ kind: "none" });
    const done = textCommit([text], "t", "new words", false);
    expect(done.kind === "update" && done.next[0]).toMatchObject({ text: "new words", w: 113 });
    const sticky: El = { ...box("s", 0), kind: "sticky" };
    expect(textCommit([sticky], "s", "", true)).toEqual({ kind: "none" });
    const note = textCommit([sticky], "s", "a long note", true);
    expect(note.kind === "update" && note.next[0]).toMatchObject({ text: "a long note", w: 100 });
  });

  it("restyles the selection and refits text after a size change", () => {
    const text: El = { ...box("t", 0), kind: "text", text: "abc" };
    const sel = new Set(["t"]);
    expect(styledSelection([text], sel, { stroke: "red" })[0]).toMatchObject({ w: 100, style: { stroke: "red" } });
    expect(styledSelection([text], sel, { fontSize: 32 })[0]).toMatchObject({ w: 64, h: 48 });
    expect(styledSelection([box("a", 0)], new Set(["a"]), { opacity: 0.5 })[0].style.opacity).toBe(0.5);
    expect(opacityKey(new Set(["a", "b"]))).toBe("opacity:a,b");
  });
});
