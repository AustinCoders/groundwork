import type { Camera } from "@/lib/whiteboard/camera";
import { panFrom } from "@/lib/whiteboard/camera";
import {
  bounds,
  elementAt,
  expandGroups,
  hitTest,
  inside,
  isBoxKind,
  isLinear,
  movableIds,
  moveEls,
  newId,
  normalize,
  removeEls,
  resizeBox,
  resizeEl,
  routeArrows,
  simplify,
  snap,
  STICKY_FILL,
  type Box,
  type El,
  type Handle,
  type Point,
  type Style,
  type Tool,
} from "@/lib/whiteboard/model";
import { highlighterStyle } from "@/lib/whiteboard/tools";

export type Gesture =
  | { kind: "pan"; sx: number; sy: number; cam: Camera }
  | { kind: "move"; start: Point; base: El[]; ids: Set<string>; moved: boolean }
  | { kind: "resize"; handle: Handle; box: Box; base: El[]; ids: Set<string> }
  | { kind: "endpoint"; id: string; which: "start" | "end"; base: El[]; el: El }
  | { kind: "create"; id: string; el: El; origin: Point; base: El[]; startBind: string | null }
  | { kind: "pen"; id: string; el: El; base: El[]; points: Point[] }
  | { kind: "laser" }
  | { kind: "marquee"; start: Point; additive: boolean; before: Set<string> }
  | { kind: "erase"; base: El[]; removed: Set<string> };

export type Bind = (p: Point, exclude?: string | null, self?: string) => string | null;

export function toleranceAt(zoom: number): number {
  return 6 / zoom;
}

export function bindTargetAt(els: readonly El[], p: Point, tolerance: number, exclude?: string | null, self?: string) {
  const hit = elementAt(
    els.filter((e) => !isLinear(e) && e.id !== exclude && e.id !== self),
    p,
    tolerance * 2
  );
  return hit?.id ?? null;
}

export function placeEl(kind: El["kind"], p: Point, s: Style, extra: Partial<El> = {}): El {
  return {
    id: newId(),
    kind,
    x: p[0],
    y: p[1],
    w: 0,
    h: 0,
    style: kind === "sticky" ? { ...s, fill: s.fill === "none" ? STICKY_FILL : s.fill, fontSize: 18 } : { ...s },
    ...extra,
  };
}

export function textAt(p: Point, s: Style): El {
  return placeEl("text", p, s, { w: 40, h: s.fontSize * 1.25 + 8, text: "" });
}

export function stickyAt(p: Point, s: Style): El {
  return placeEl("sticky", p, s, { w: 200, h: 160, text: "" });
}

export function clickSelection(all: El[], current: ReadonlySet<string>, hitId: string, shift: boolean): Set<string> {
  const group = expandGroups(all, new Set([hitId]));
  if (shift) {
    const ids = new Set(current);
    const has = ids.has(hitId);
    for (const id of group) {
      if (has) ids.delete(id);
      else ids.add(id);
    }
    return ids;
  }
  return current.has(hitId) ? (current as Set<string>) : group;
}

export interface PointerStart {
  tool: Tool;
  world: Point;
  snapped: Point;
  client: Point;
  shift: boolean;
  pan: boolean;
  endHandle: "start" | "end" | null;
  resizeHandle: Handle | null;
  els: El[];
  sel: ReadonlySet<string>;
  cam: Camera;
  style: Style;
  tolerance: number;
  endpointEl: El | null;
  selBox: Box | null;
  bind: Bind;
}

export interface StartResult {
  gesture?: Gesture;
  live?: El[];
  select?: Set<string>;
  closeStyle?: boolean;
  laser?: Point;
  write?: El;
}

function startSelect(s: PointerStart): StartResult {
  const { els: all, sel: current, world: p } = s;
  if (s.endHandle && s.endpointEl)
    return { gesture: { kind: "endpoint", id: s.endpointEl.id, which: s.endHandle, base: all, el: s.endpointEl } };
  if (s.resizeHandle && s.selBox)
    return { gesture: { kind: "resize", handle: s.resizeHandle, box: s.selBox, base: all, ids: new Set(current) } };
  const hit = elementAt(all, p, s.tolerance);
  if (hit) {
    const ids = clickSelection(all, current, hit.id, s.shift);
    return { select: ids, gesture: { kind: "move", start: p, base: all, ids: movableIds(all, ids), moved: false } };
  }
  const gesture: Gesture = {
    kind: "marquee",
    start: p,
    additive: s.shift,
    before: s.shift ? new Set(current) : new Set(),
  };
  return s.shift ? { gesture } : { gesture, select: new Set(), closeStyle: true };
}

function startShape(s: PointerStart): StartResult {
  const { tool: t, els: all, snapped: sp } = s;
  const kind = isBoxKind(t) ? t : t === "arrow" ? "arrow" : "line";
  const linear = kind === "line" || kind === "arrow";
  const startBind = kind === "arrow" ? s.bind(s.world) : null;
  const el = placeEl(
    kind,
    sp,
    s.style,
    linear
      ? {
          points: [
            [0, 0],
            [0, 0],
          ],
          start: startBind,
          end: null,
        }
      : {}
  );
  return { gesture: { kind: "create", id: el.id, el, origin: sp, base: all, startBind }, live: [...all, el] };
}

export function startGesture(s: PointerStart): StartResult {
  const { tool: t, els: all, world: p } = s;
  if (s.pan) return { gesture: { kind: "pan", sx: s.client[0], sy: s.client[1], cam: s.cam } };
  if (t === "laser") return { gesture: { kind: "laser" }, laser: p };
  if (t === "select") return startSelect(s);
  if (t === "eraser") {
    const hit = elementAt(
      all.filter((el) => !el.locked),
      p,
      s.tolerance
    );
    const removed = new Set(hit ? [hit.id] : []);
    return { gesture: { kind: "erase", base: all, removed }, live: removeEls(all, removed) };
  }
  if (t === "pen" || t === "highlighter") {
    const el = placeEl("pen", p, s.style, { points: [[0, 0]] });
    if (t === "highlighter") el.style = highlighterStyle(el.style);
    return { gesture: { kind: "pen", id: el.id, el, base: all, points: [[0, 0]] }, live: [...all, el] };
  }
  if (t === "text" || t === "sticky") {
    const el = t === "text" ? textAt(s.snapped, s.style) : stickyAt(s.snapped, s.style);
    return { write: el };
  }
  return startShape(s);
}

export interface PointerStep {
  client: Point;
  world: Point;
  shift: boolean;
  snapOn: boolean;
  snapStep: number;
  zoom: number;
  els: El[];
}

export interface StepResult {
  gesture: Gesture;
  cam?: Camera;
  live?: El[];
  marquee?: Box;
  select?: Set<string>;
  laser?: Point;
}

export function moveDelta(g: Extract<Gesture, { kind: "move" }>, p: Point, snapOn: boolean, step: number): Point {
  let dx = p[0] - g.start[0];
  let dy = p[1] - g.start[1];
  if (snapOn) {
    const first = g.base.find((el) => g.ids.has(el.id));
    if (first) {
      const b = bounds(first);
      dx = snap(b.x + dx, step, true) - b.x;
      dy = snap(b.y + dy, step, true) - b.y;
    }
  }
  return [dx, dy];
}

export function dragEndpoint(base: El[], el: El, which: "start" | "end", q: Point): El[] {
  const pts = el.points!;
  const tail = pts[pts.length - 1];
  const absStart: Point = [el.x + pts[0][0], el.y + pts[0][1]];
  const absEnd: Point = [el.x + tail[0], el.y + tail[1]];
  const a = which === "start" ? q : absStart;
  const b = which === "end" ? q : absEnd;
  const moved: El = {
    ...el,
    x: a[0],
    y: a[1],
    points: [
      [0, 0],
      [b[0] - a[0], b[1] - a[1]],
    ],
    ...(which === "start" ? { start: null } : { end: null }),
  };
  return routeArrows(base.map((e) => (e.id === el.id ? moved : e)));
}

export function dragCreate(base: El[], el: El, origin: Point, sp: Point, shift: boolean): El[] {
  let dx = sp[0] - origin[0];
  let dy = sp[1] - origin[1];
  if (isLinear(el)) {
    if (shift) {
      const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
      const len = Math.hypot(dx, dy);
      dx = Math.cos(angle) * len;
      dy = Math.sin(angle) * len;
    }
    const live = [
      ...base,
      {
        ...el,
        points: [
          [0, 0],
          [dx, dy],
        ] as Point[],
      },
    ];
    return el.style.route === "elbow" ? routeArrows(live, new Set([el.id])) : live;
  }
  if (shift) {
    const side = Math.max(Math.abs(dx), Math.abs(dy));
    dx = Math.sign(dx || 1) * side;
    dy = Math.sign(dy || 1) * side;
  }
  return [...base, { ...el, w: dx, h: dy }];
}

export function marqueeOf(
  g: Extract<Gesture, { kind: "marquee" }>,
  p: Point,
  all: El[]
): { box: Box; ids: Set<string> } {
  const box = { x: g.start[0], y: g.start[1], w: p[0] - g.start[0], h: p[1] - g.start[1] };
  const ids = new Set(g.before);
  for (const el of all) if (inside(box, el)) ids.add(el.id);
  return { box: normalize(box), ids: expandGroups(all, ids) };
}

export function stepGesture(g: Gesture, s: PointerStep): StepResult {
  const p = s.world;
  const snapTo = (q: Point): Point => [snap(q[0], s.snapStep, s.snapOn), snap(q[1], s.snapStep, s.snapOn)];
  switch (g.kind) {
    case "pan":
      return { gesture: g, cam: panFrom(g.cam, s.client[0] - g.sx, s.client[1] - g.sy) };
    case "laser":
      return { gesture: g, laser: p };
    case "move": {
      if (!g.ids.size) return { gesture: g };
      const [dx, dy] = moveDelta(g, p, s.snapOn, s.snapStep);
      const moved = g.moved || Math.abs(dx) + Math.abs(dy) > 0.5;
      return { gesture: moved === g.moved ? g : { ...g, moved }, live: moveEls(g.base, g.ids, dx, dy) };
    }
    case "resize": {
      const target = resizeBox(g.box, g.handle, snapTo(p), s.shift);
      const next = g.base.map((el) => (g.ids.has(el.id) ? resizeEl(el, g.box, target) : el));
      return { gesture: g, live: routeArrows(next, g.ids) };
    }
    case "endpoint":
      return { gesture: g, live: dragEndpoint(g.base, g.el, g.which, snapTo(p)) };
    case "marquee": {
      const { box, ids } = marqueeOf(g, p, s.els);
      return { gesture: g, marquee: box, select: ids };
    }
    case "erase": {
      const hit = elementAt(
        g.base.filter((el) => !g.removed.has(el.id) && !el.locked),
        p,
        toleranceAt(s.zoom)
      );
      if (!hit) return { gesture: g };
      const removed = new Set(g.removed).add(hit.id);
      return { gesture: { ...g, removed }, live: removeEls(g.base, removed) };
    }
    case "pen": {
      const rel: Point = [p[0] - g.el.x, p[1] - g.el.y];
      const last = g.points[g.points.length - 1];
      if (Math.hypot(rel[0] - last[0], rel[1] - last[1]) < 1.5 / s.zoom) return { gesture: g };
      const points = [...g.points, rel];
      return { gesture: { ...g, points }, live: [...g.base, { ...g.el, points }] };
    }
    case "create":
      return { gesture: g, live: dragCreate(g.base, g.el, g.origin, snapTo(p), s.shift) };
  }
}

export interface FinishResult {
  next: El[] | null;
  select?: Set<string>;
  selectTool?: boolean;
}

function finishEndpoint(g: Extract<Gesture, { kind: "endpoint" }>, current: El[], bind: Bind): El[] {
  const made = current.find((e) => e.id === g.id);
  if (!made || made.kind !== "arrow" || !made.points) return current;
  const pts = made.points;
  const tail = pts[pts.length - 1];
  const at: Point = g.which === "start" ? [made.x, made.y] : [made.x + tail[0], made.y + tail[1]];
  const other = g.which === "start" ? made.end : made.start;
  const target = bind(at, other, made.id);
  return routeArrows(
    current.map((e) => (e.id === made.id ? { ...e, [g.which]: target } : e)),
    new Set([made.id])
  );
}

function finishCreate(g: Extract<Gesture, { kind: "create" }>, current: El[], bind: Bind): FinishResult {
  const el = current.find((e) => e.id === g.id);
  if (!el) return { next: null };
  let next = current;
  const b = bounds(el);
  if (b.w < 3 && b.h < 3) {
    const d =
      el.kind === "arrow" || el.kind === "line"
        ? {
            points: [
              [0, 0],
              [120, 0],
            ] as Point[],
          }
        : { w: 120, h: 80 };
    next = current.map((e) => (e.id === el.id ? { ...e, ...d } : e));
  } else if (!isLinear(el)) {
    next = current.map((e) => (e.id === el.id ? { ...e, ...normalize({ x: e.x, y: e.y, w: e.w, h: e.h }) } : e));
  }
  if (el.kind === "arrow") {
    const made = next.find((e) => e.id === el.id)!;
    const pts = made.points!;
    const tip: Point = [made.x + pts[pts.length - 1][0], made.y + pts[pts.length - 1][1]];
    const startEl = g.startBind ? next.find((e) => e.id === g.startBind) : undefined;
    const tipInsideStart = Boolean(startEl && hitTest(startEl, tip, 0));
    const end = tipInsideStart ? null : bind(tip, g.startBind, made.id);
    next = routeArrows(
      next.map((e) => (e.id === el.id ? { ...e, start: tipInsideStart ? null : e.start, end } : e)),
      new Set([el.id])
    );
  }
  return { next, select: new Set([el.id]), selectTool: true };
}

export function finishGesture(g: Gesture | null, current: El[], zoom: number, bind: Bind): FinishResult {
  if (!g || g.kind === "pan" || g.kind === "marquee" || g.kind === "laser") return { next: null };
  if (g.kind === "move" && !g.moved) return { next: null };
  if (g.kind === "pen")
    return {
      next: current.map((el) => (el.id === g.id ? { ...el, points: simplify(el.points ?? [], 0.6 / zoom) } : el)),
    };
  if (g.kind === "endpoint") return { next: finishEndpoint(g, current, bind) };
  if (g.kind === "create") return finishCreate(g, current, bind);
  return { next: current };
}
