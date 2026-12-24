import { useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import { pinchCamera, pinchStart, type Camera, type Pinch } from "@/lib/whiteboard/camera";
import {
  bindTargetAt,
  finishGesture,
  startGesture,
  stepGesture,
  textAt,
  toleranceAt,
  type Bind,
  type Gesture,
} from "@/lib/whiteboard/gestures";
import {
  elementAt,
  expandGroups,
  holdsText,
  snap,
  type Box,
  type El,
  type Handle,
  type Point,
  type Tool,
} from "@/lib/whiteboard/model";
import { keepsSelection } from "@/lib/whiteboard/tools";
import type { BoardStateRef } from "./boardState";

export interface PointerDeps {
  stateRef: BoardStateRef;
  svgRef: RefObject<SVGSVGElement | null>;
  rootRef: RefObject<HTMLDivElement | null>;
  draftRef: RefObject<El[] | null>;
  markFresh: (id: string) => void;
  toWorld: (clientX: number, clientY: number) => Point;
  setCam: Dispatch<SetStateAction<Camera>>;
  setLive: (next: El[] | null) => void;
  apply: (next: El[]) => void;
  setSel: (ids: Set<string>) => void;
  setTool: (tool: Tool) => void;
  setStyleOpen: (open: boolean) => void;
  setCtx: (at: { x: number; y: number } | null) => void;
  startEditing: (id: string) => void;
  addLaser: (p: Point) => void;
  spaceHeld: boolean;
  endpointEl: El | null;
  selBox: Box | null;
}

type SvgPointer = React.PointerEvent<SVGSVGElement>;
type SvgMouse = React.MouseEvent<SVGSVGElement>;

export function usePointerTools(d: PointerDeps) {
  const { stateRef, svgRef, toWorld, setLive, setSel, apply } = d;
  const [marquee, setMarquee] = useState<Box | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const pending = useRef<{ x: number; y: number; shift: boolean } | null>(null);
  const frame = useRef(0);
  const pointers = useRef(new Map<number, Point>());
  const pinch = useRef<Pinch | null>(null);

  const bind: Bind = (p, exclude, self) =>
    bindTargetAt(stateRef.current.els, p, toleranceAt(stateRef.current.cam.zoom), exclude, self);

  function snapPoint(p: Point): Point {
    const { grid: on, snapStep: s } = stateRef.current;
    return [snap(p[0], s, on), snap(p[1], s, on)];
  }

  function onPointerDown(e: SvgPointer) {
    const s = stateRef.current;
    if (s.editing) return;
    if (e.button === 2) return;
    d.setCtx(null);
    svgRef.current?.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = null;
      setLive(null);
      setMarquee(null);
      pinch.current = pinchStart(a, b, s.cam);
      return;
    }
    const p = toWorld(e.clientX, e.clientY);
    const target = e.target as Element;
    const started = startGesture({
      tool: s.tool,
      world: p,
      snapped: snapPoint(p),
      client: [e.clientX, e.clientY],
      shift: e.shiftKey,
      pan: s.tool === "hand" || d.spaceHeld || e.button === 1 || s.walking,
      endHandle: (target.closest("[data-end]")?.getAttribute("data-end") as "start" | "end" | null) ?? null,
      resizeHandle: (target.closest("[data-handle]")?.getAttribute("data-handle") as Handle | null) ?? null,
      els: s.els,
      sel: s.sel,
      cam: s.cam,
      style: s.style,
      tolerance: toleranceAt(s.cam.zoom),
      endpointEl: d.endpointEl,
      selBox: d.selBox,
      bind,
    });
    if (started.gesture) gesture.current = started.gesture;
    if (started.select) setSel(started.select);
    if (started.closeStyle) d.setStyleOpen(false);
    if (started.live) setLive(started.live);
    if (started.laser) d.addLaser(started.laser);
    if (started.write) {
      e.preventDefault();
      apply([...s.els, started.write]);
      d.markFresh(started.write.id);
      d.startEditing(started.write.id);
    }
  }

  function advance(x: number, y: number, shift: boolean) {
    const g = gesture.current;
    if (!g) return;
    const s = stateRef.current;
    const step = stepGesture(g, {
      client: [x, y],
      world: toWorld(x, y),
      shift,
      snapOn: s.grid,
      snapStep: s.snapStep,
      zoom: s.cam.zoom,
      els: s.els,
    });
    gesture.current = step.gesture;
    if (step.cam) d.setCam(step.cam);
    if (step.live) setLive(step.live);
    if (step.marquee) setMarquee(step.marquee);
    if (step.select) setSel(step.select);
    if (step.laser) d.addLaser(step.laser);
  }

  function onPointerMove(e: SvgPointer) {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      d.setCam(pinchCamera(pinch.current, a, b, svgRef.current!.getBoundingClientRect()));
      return;
    }
    if (!gesture.current) return;
    pending.current = { x: e.clientX, y: e.clientY, shift: e.shiftKey };
    if (!frame.current)
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        const next = pending.current;
        if (next) advance(next.x, next.y, next.shift);
      });
  }

  function finish() {
    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      if (pending.current) advance(pending.current.x, pending.current.y, pending.current.shift);
    }
    const g = gesture.current;
    gesture.current = null;
    pending.current = null;
    const current = d.draftRef.current ?? stateRef.current.hist.present;
    setMarquee(null);
    const done = finishGesture(g, current, stateRef.current.cam.zoom, bind);
    if (!done.next) {
      setLive(null);
      return;
    }
    if (done.select) setSel(done.select);
    if (done.selectTool) d.setTool("select");
    setLive(null);
    apply(done.next);
  }

  function onPointerUp(e: SvgPointer) {
    pointers.current.delete(e.pointerId);
    if (pinch.current) {
      if (pointers.current.size < 2) pinch.current = null;
      return;
    }
    finish();
  }

  function onDoubleClick(e: SvgMouse) {
    const s = stateRef.current;
    if (s.walking) return;
    if (!keepsSelection(s.tool)) return;
    const p = toWorld(e.clientX, e.clientY);
    const hit = elementAt(s.els, p, toleranceAt(s.cam.zoom));
    if (hit) {
      if (holdsText(hit) && !hit.locked) d.startEditing(hit.id);
      return;
    }
    const el = textAt(p, s.style);
    apply([...s.els, el]);
    d.markFresh(el.id);
    d.startEditing(el.id);
  }

  function onContextMenu(e: SvgMouse) {
    e.preventDefault();
    const s = stateRef.current;
    if (gesture.current || s.editing || s.walking) return;
    const hit = elementAt(s.els, toWorld(e.clientX, e.clientY), toleranceAt(s.cam.zoom));
    if (hit && !s.sel.has(hit.id)) setSel(expandGroups(s.els, new Set([hit.id])));
    if (!hit) setSel(new Set());
    const r = d.rootRef.current!.getBoundingClientRect();
    d.setCtx({ x: e.clientX - r.left, y: e.clientY - r.top });
  }

  return {
    marquee,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onDoubleClick,
      onContextMenu,
    },
  };
}
