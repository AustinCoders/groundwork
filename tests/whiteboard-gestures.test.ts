import { describe, expect, it } from "vitest";
import { homeCamera } from "@/lib/whiteboard/camera";
import {
  bindTargetAt,
  clickSelection,
  dragCreate,
  finishGesture,
  startGesture,
  stepGesture,
  stickyAt,
  textAt,
  type Bind,
  type Gesture,
  type PointerStart,
  type PointerStep,
} from "@/lib/whiteboard/gestures";
import { DEFAULT_STYLE, STICKY_FILL, type El, type Point } from "@/lib/whiteboard/model";

const box = (id: string, x: number, y: number, extra: Partial<El> = {}): El => ({
  id,
  kind: "rect",
  x,
  y,
  w: 100,
  h: 50,
  style: DEFAULT_STYLE,
  ...extra,
});

const bindOn =
  (els: El[]): Bind =>
  (p, exclude, self) =>
    bindTargetAt(els, p, 6, exclude, self);

const start = (over: Partial<PointerStart>): PointerStart => ({
  tool: "select",
  world: [0, 0],
  snapped: [0, 0],
  client: [0, 0],
  shift: false,
  pan: false,
  endHandle: null,
  resizeHandle: null,
  els: [],
  sel: new Set(),
  cam: homeCamera(),
  style: DEFAULT_STYLE,
  tolerance: 6,
  endpointEl: null,
  selBox: null,
  bind: () => null,
  ...over,
});

const step = (world: Point, over: Partial<PointerStep> = {}): PointerStep => ({
  client: world,
  world,
  shift: false,
  snapOn: false,
  snapStep: 20,
  zoom: 1,
  els: [],
  ...over,
});

describe("starting a pointer gesture", () => {
  it("pans whenever panning is asked for, whatever the tool", () => {
    const r = startGesture(start({ tool: "rect", pan: true, client: [5, 6] }));
    expect(r.gesture).toEqual({ kind: "pan", sx: 5, sy: 6, cam: homeCamera() });
    expect(r.live).toBeUndefined();
  });

  it("selects what is clicked, toggles with Shift, and starts a marquee on empty board", () => {
    const els = [box("a", 0, 0), box("b", 200, 0)];
    const hit = startGesture(start({ els, world: [10, 10] }));
    expect([...hit.select!]).toEqual(["a"]);
    expect(hit.gesture?.kind).toBe("move");
    const toggled = startGesture(start({ els, world: [10, 10], shift: true, sel: new Set(["a", "b"]) }));
    expect([...toggled.select!]).toEqual(["b"]);
    const empty = startGesture(start({ els, world: [150, 300], sel: new Set(["a"]) }));
    expect(empty.gesture?.kind).toBe("marquee");
    expect(empty.select?.size).toBe(0);
    expect(empty.closeStyle).toBe(true);
    const additive = startGesture(start({ els, world: [150, 300], shift: true, sel: new Set(["a"]) }));
    expect(additive.select).toBeUndefined();
  });

  it("keeps the same selection object when the click lands inside it", () => {
    const els = [box("a", 0, 0)];
    const sel = new Set(["a"]);
    expect(clickSelection(els, sel, "a", false)).toBe(sel);
  });

  it("grabs a resize handle or an arrow end before anything under it", () => {
    const els = [box("a", 0, 0)];
    const resize = startGesture(
      start({ els, sel: new Set(["a"]), resizeHandle: "se", selBox: { x: 0, y: 0, w: 100, h: 50 } })
    );
    expect(resize.gesture).toMatchObject({ kind: "resize", handle: "se" });
    const line: El = {
      ...box("l", 0, 0),
      kind: "line",
      points: [
        [0, 0],
        [50, 0],
      ],
    };
    const end = startGesture(start({ els: [line], endHandle: "end", endpointEl: line }));
    expect(end.gesture).toMatchObject({ kind: "endpoint", which: "end", id: "l" });
  });

  it("writes text and stickies at the snapped point, with sticky colours", () => {
    const text = startGesture(start({ tool: "text", snapped: [20, 40] }));
    expect(text.gesture).toBeUndefined();
    expect(text.write).toMatchObject({ kind: "text", x: 20, y: 40, w: 40, text: "" });
    const sticky = stickyAt([0, 0], DEFAULT_STYLE);
    expect(sticky.style.fill).toBe(STICKY_FILL);
    expect(sticky.style.fontSize).toBe(18);
    expect(textAt([0, 0], { ...DEFAULT_STYLE, fontSize: 20 }).h).toBe(33);
  });

  it("starts pen, highlighter, eraser and laser strokes", () => {
    const pen = startGesture(start({ tool: "highlighter", world: [3, 4] }));
    expect(pen.live?.[0]).toMatchObject({ kind: "pen", x: 3, y: 4, points: [[0, 0]] });
    expect(pen.live?.[0].style.opacity).toBe(0.35);
    const els = [box("a", 0, 0), box("locked", 0, 0, { locked: true })];
    const erase = startGesture(start({ tool: "eraser", els, world: [10, 10] }));
    expect(erase.live?.map((e) => e.id)).toEqual(["locked"]);
    expect(startGesture(start({ tool: "laser", world: [1, 2] })).laser).toEqual([1, 2]);
  });

  it("binds a new arrow to the shape it starts on", () => {
    const els = [box("a", 0, 0)];
    const r = startGesture(start({ tool: "arrow", els, world: [10, 10], snapped: [0, 0], bind: bindOn(els) }));
    expect(r.gesture).toMatchObject({ kind: "create", startBind: "a" });
    expect(r.live?.[1]).toMatchObject({ kind: "arrow", start: "a", end: null });
  });
});

describe("dragging and finishing a gesture", () => {
  it("moves the selection, snapping its first element to the grid", () => {
    const els = [box("a", 3, 3)];
    const g: Gesture = { kind: "move", start: [0, 0], base: els, ids: new Set(["a"]), moved: false };
    const r = stepGesture(g, step([25, 0], { snapOn: true }));
    expect(r.live?.[0].x).toBe(20);
    expect(r.gesture).toMatchObject({ moved: true });
    expect(finishGesture(g, els, 1, () => null).next).toBeNull();
    expect(finishGesture(r.gesture, r.live!, 1, () => null).next).toBe(r.live);
  });

  it("draws boxes from corner to corner, square with Shift, and gives a click a default size", () => {
    const el = box("n", 0, 0, { w: 0, h: 0 });
    expect(dragCreate([], el, [0, 0], [40, -10], true).at(-1)).toMatchObject({ w: 40, h: -40 });
    const g: Gesture = { kind: "create", id: "n", el, origin: [0, 0], base: [], startBind: null };
    const dragged = stepGesture(g, step([-30, -20]));
    const done = finishGesture(g, dragged.live!, 1, () => null);
    expect(done.next?.[0]).toMatchObject({ x: -30, y: -20, w: 30, h: 20 });
    expect(done.selectTool).toBe(true);
    expect([...done.select!]).toEqual(["n"]);
    expect(finishGesture(g, [el], 1, () => null).next?.[0]).toMatchObject({ w: 120, h: 80 });
    expect(finishGesture(g, [], 1, () => null).next).toBeNull();
  });

  it("snaps a line to 45 degrees with Shift", () => {
    const el: El = {
      ...box("l", 0, 0),
      kind: "line",
      points: [
        [0, 0],
        [0, 0],
      ],
    };
    const live = dragCreate([], el, [0, 0], [100, 90], true);
    const [, tip] = live[0].points!;
    expect(tip[0]).toBeCloseTo(tip[1]);
  });

  it("binds an arrow's tip to the shape it ends on, but not to the one it starts in", () => {
    const shapes = [box("a", 0, 0), box("b", 300, 0)];
    const arrow: El = {
      ...box("x", 50, 25),
      kind: "arrow",
      points: [
        [0, 0],
        [0, 0],
      ],
      start: "a",
      end: null,
    };
    const g: Gesture = { kind: "create", id: "x", el: arrow, origin: [50, 25], base: shapes, startBind: "a" };
    const across = stepGesture(g, step([320, 25])).live!;
    const done = finishGesture(g, across, 1, bindOn(shapes)).next!;
    expect(done.find((e) => e.id === "x")).toMatchObject({ start: "a", end: "b" });
    const short = stepGesture(g, step([60, 30])).live!;
    const inside = finishGesture(g, short, 1, bindOn(shapes)).next!;
    expect(inside.find((e) => e.id === "x")).toMatchObject({ start: null, end: null });
  });

  it("selects what a marquee wholly covers, plus what was held with Shift", () => {
    const els = [box("a", 0, 0), box("b", 200, 0), box("c", 400, 0)];
    const g: Gesture = { kind: "marquee", start: [-10, -10], additive: true, before: new Set(["c"]) };
    const r = stepGesture(g, step([150, 100], { els }));
    expect(r.marquee).toEqual({ x: -10, y: -10, w: 160, h: 110 });
    expect([...r.select!].sort()).toEqual(["a", "c"]);
    expect(finishGesture(g, els, 1, () => null).next).toBeNull();
  });

  it("erases what the pointer crosses and keeps locked things", () => {
    const els = [box("a", 0, 0), box("b", 200, 0), box("l", 400, 0, { locked: true })];
    const g: Gesture = { kind: "erase", base: els, removed: new Set(["a"]) };
    const r = stepGesture(g, step([210, 10]));
    expect(r.live?.map((e) => e.id)).toEqual(["l"]);
    expect(stepGesture(r.gesture, step([410, 10])).live).toBeUndefined();
  });

  it("adds pen points only after the pointer has moved, and smooths them at the end", () => {
    const el: El = { ...box("p", 0, 0), kind: "pen", points: [[0, 0]] };
    const g: Gesture = { kind: "pen", id: "p", el, base: [], points: [[0, 0]] };
    expect(stepGesture(g, step([1, 0])).live).toBeUndefined();
    let r = stepGesture(g, step([10, 0]));
    r = stepGesture(r.gesture, step([20, 0.1]));
    r = stepGesture(r.gesture, step([30, 0]));
    expect(r.live?.[0].points).toHaveLength(4);
    expect(finishGesture(r.gesture, r.live!, 1, () => null).next?.[0].points).toEqual([
      [0, 0],
      [30, 0],
    ]);
  });

  it("pans by the pointer's travel, and resizes with routing", () => {
    const pan: Gesture = { kind: "pan", sx: 0, sy: 0, cam: { x: 0, y: 0, zoom: 2 } };
    expect(stepGesture(pan, step([0, 0], { client: [40, 20] })).cam).toEqual({ x: 20, y: 10, zoom: 2 });
    const els = [box("a", 0, 0)];
    const resize: Gesture = {
      kind: "resize",
      handle: "se",
      box: { x: 0, y: 0, w: 100, h: 50 },
      base: els,
      ids: new Set(["a"]),
    };
    expect(stepGesture(resize, step([200, 100])).live?.[0]).toMatchObject({ w: 200, h: 100 });
  });
});
