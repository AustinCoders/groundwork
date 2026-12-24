import { bounds, type Box, type El, type Handle, type Point } from "@/lib/whiteboard/model";
import { visibleAt, type Walk } from "@/lib/whiteboard/walk";

export const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

export const CULL_ABOVE = 150;

export function handlePoint(b: Box, h: Handle): Point {
  const x = h.includes("w") ? b.x : h.includes("e") ? b.x + b.w : b.x + b.w / 2;
  const y = h.includes("n") ? b.y : h.includes("s") ? b.y + b.h : b.y + b.h / 2;
  return [x, y];
}

export function handleCursor(h: Handle): string {
  if (h === "n" || h === "s") return "ns-resize";
  if (h === "e" || h === "w") return "ew-resize";
  if (h === "nw" || h === "se") return "nwse-resize";
  return "nesw-resize";
}

export function overlaps(a: Box, b: Box): boolean {
  return a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;
}

export function endpointTarget(single: El | null): El | null {
  return single &&
    (single.kind === "line" || single.kind === "arrow") &&
    (single.points?.length === 2 || single.style.route === "elbow") &&
    !single.locked
    ? single
    : null;
}

export function stagedEls(els: El[], walk: { data: Walk; step: number } | null): El[] {
  if (!walk) return els;
  const focus = new Set(walk.data.focus[walk.step - 1]);
  return els
    .filter((el) => visibleAt(walk.data, walk.step, el.id))
    .map((el) =>
      focus.has(el.id) ? { ...el, style: { ...el.style, stroke: "blue", width: el.style.width + 1.5 } } : el
    );
}

export function culledEls(staged: El[], view: Box, sel: ReadonlySet<string>, editing: string | null): El[] {
  if (staged.length <= CULL_ABOVE) return staged;
  return staged.filter((el) => sel.has(el.id) || el.id === editing || overlaps(view, bounds(el)));
}

export function laserPathOf(points: readonly { x: number; y: number }[]): string {
  return points.length ? points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ") : "";
}
