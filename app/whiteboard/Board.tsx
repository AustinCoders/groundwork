"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ElementView } from "./ElementView";
import { WalkBar } from "./WalkBar";
import { BoardMenu } from "./BoardMenu";
import { ContextMenu } from "./ContextMenu";
import { contextItems } from "./contextItems";
import { EmptyState } from "./EmptyState";
import { typingInField, ownsKey } from "./keyTargets";
import { SelectionOverlay } from "./SelectionOverlay";
import { StyleDock } from "./StyleDock";
import { TextEditor } from "./TextEditor";
import { Toolbar } from "./Toolbar";
import { useSmallScreen } from "./useSmallScreen";
import { ViewControls } from "./ViewControls";
import { ConfirmDialog, NameDialog } from "@/components/Modal";
import { Shortcuts } from "./Shortcuts";
import { PaperPattern, paperOf, paperVisible, tintOf, tintVars } from "./Paper";
import { textBox } from "@/lib/whiteboard/geometry";
import {
  boardShareUrl,
  compressImage,
  downloadJson,
  downloadPng,
  downloadSvg,
  hasBoardShare,
  parseBoardJson,
  pngBlob,
  readBoardShare,
} from "@/lib/whiteboard/exporter";
import {
  alignEls,
  bounds,
  commit,
  DEFAULT_STYLE,
  distributeEls,
  duplicate,
  elementAt,
  expandGroups,
  groupEls,
  hitTest,
  historyOf,
  holdsText,
  inside,
  isBoxKind,
  isLinear,
  movableIds,
  moveEls,
  newId,
  sanitizeEls,
  normalize,
  redo,
  removeEls,
  reorder,
  resizeBox,
  resizeEl,
  restyle,
  routeArrows,
  sameEls,
  setLocked,
  setRoute,
  simplify,
  snap,
  STICKY_FILL,
  undo,
  ungroupEls,
  unionBounds,
  type Box,
  type El,
  type ExtraShape,
  type Handle,
  type History,
  type Point,
  type Style,
  type Tool,
} from "@/lib/whiteboard/model";
import { clearOf } from "@/lib/whiteboard/library";
import { buildDrillBoard, drillBoard } from "@/lib/whiteboard/drillBoards";
import { boardPath, isWalk, parseSource, visibleAt, type Walk } from "@/lib/whiteboard/walk";
import { placeTemplate, type Template } from "@/lib/whiteboard/templates";
import { highlighterStyle, styleControls, toolCursor, toolForKey } from "@/lib/whiteboard/tools";
import { culledEls } from "@/lib/whiteboard/view";
import {
  deleteBoard,
  hasBoard,
  lastBoard,
  listBoards,
  loadBoard,
  loadPrefs,
  rememberLast,
  renameBoard,
  saveBoard,
  savePrefs,
  type BoardMeta,
  type BoardPrefs,
} from "@/lib/whiteboard/storage";
import styles from "./whiteboard.module.css";

interface Camera {
  x: number;
  y: number;
  zoom: number;
}

type Gesture =
  | { kind: "pan"; sx: number; sy: number; cam: Camera }
  | { kind: "move"; start: Point; base: El[]; ids: Set<string>; moved: boolean }
  | { kind: "resize"; handle: Handle; box: Box; base: El[]; ids: Set<string> }
  | { kind: "endpoint"; id: string; which: "start" | "end"; base: El[]; el: El }
  | { kind: "create"; id: string; el: El; origin: Point; base: El[]; startBind: string | null }
  | { kind: "pen"; id: string; el: El; base: El[]; points: Point[] }
  | { kind: "laser" }
  | { kind: "marquee"; start: Point; additive: boolean; before: Set<string> }
  | { kind: "erase"; base: El[]; removed: Set<string> };

interface LaserPoint {
  x: number;
  y: number;
  t: number;
}

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 5;
const LASER_MS = 700;

export function Board() {
  const [boardId, setBoardId] = useState<string>(() => {
    const last = lastBoard();
    const known = listBoards();
    if (last && known.some((b) => b.id === last)) return last;
    if (known[0]) return known[0].id;
    const id = newId();
    saveBoard(id, [], "My first board");
    return id;
  });
  const [boards, setBoards] = useState<BoardMeta[]>(() => listBoards());
  const [hist, setHist] = useState<History>(() => historyOf(loadBoard(boardId)));
  const [initial] = useState(() => hist.present);
  const [draft, setDraft] = useState<El[] | null>(null);
  const draftRef = useRef<El[] | null>(null);
  const setLive = useCallback((next: El[] | null) => {
    draftRef.current = next;
    setDraft(next);
  }, []);
  const els = draft ?? hist.present;
  const [sel, setSel] = useState<Set<string>>(() => new Set());
  const [tool, setToolState] = useState<Tool>("select");
  const setTool = useCallback((next: Tool) => {
    setToolState(next);
    if (next !== "select" && next !== "hand") setSel(new Set());
  }, []);
  const [extraShape, setExtraShape] = useState<ExtraShape>("triangle");
  const [shapesOpen, setShapesOpen] = useState(false);
  const [style, setStyle] = useState<Style>(DEFAULT_STYLE);
  const [cam, setCam] = useState<Camera>({ x: 0, y: 0, zoom: 1 });
  const [prefs, setPrefs] = useState(loadPrefs);
  const grid = prefs.snap;
  const paper = paperOf(prefs.paper);
  const tint = tintOf(prefs.tint);
  const snapStep = paper.step;
  const updatePrefs = useCallback((patch: Partial<BoardPrefs>) => {
    setPrefs((p) => {
      const next = { ...p, ...patch };
      savePrefs(next);
      return next;
    });
  }, []);
  const [editing, setEditing] = useState<string | null>(null);
  const [marquee, setMarquee] = useState<Box | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [size, setSize] = useState({ w: 1000, h: 700 });
  const [styleOpen, setStyleOpen] = useState(false);
  const [laser, setLaser] = useState<LaserPoint[]>([]);
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [walk, setWalk] = useState<{ title: string; data: Walk; step: number } | null>(null);
  const [dialog, setDialog] = useState<
    { kind: "new" } | { kind: "delete"; id: string; name: string; count: number } | { kind: "clear" } | null
  >(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const shapesRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const pending = useRef<{ x: number; y: number; shift: boolean } | null>(null);
  const frame = useRef(0);
  const pointers = useRef(new Map<number, Point>());
  const pinch = useRef<{ dist: number; mid: Point; cam: Camera } | null>(null);
  const clipboard = useRef<El[]>([]);
  const pasteCount = useRef(0);
  const pastePending = useRef(false);
  const laserRef = useRef<LaserPoint[]>([]);
  const laserFrame = useRef(0);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const walking = walk !== null;
  const stateRef = useRef({ els, sel, cam, tool, style, hist, grid, editing, snapStep, extraShape, walking });
  useEffect(() => {
    stateRef.current = { els, sel, cam, tool, style, hist, grid, editing, snapStep, extraShape, walking };
  });

  const say = useCallback((text: string) => {
    setNotice(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 2600);
  }, []);

  const apply = useCallback(
    (next: El[]) => setHist((h) => (next === h.present || sameEls(next, h.present) ? h : commit(h, next))),
    []
  );
  const lastTouch = useRef<{ key: string; t: number } | null>(null);
  const applyCoalesced = useCallback((key: string, next: El[]) => {
    const now = Date.now();
    const prev = lastTouch.current;
    lastTouch.current = { key, t: now };
    if (prev && prev.key === key && now - prev.t < 900) setHist((h) => ({ ...h, present: next, future: [] }));
    else setHist((h) => commit(h, next));
  }, []);
  const replacePresent = useCallback((next: El[]) => setHist((h) => ({ ...h, present: next })), []);
  const dropLast = useCallback(
    () =>
      setHist((h) =>
        h.past.length ? { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [] } : h
      ),
    []
  );
  const fresh = useRef<string | null>(null);
  const loaded = useRef<El[] | null>(initial);
  const small = useSmallScreen();

  useEffect(() => {
    if (loaded.current === hist.present) return;
    const t = setTimeout(() => {
      if (!saveBoard(boardId, hist.present))
        say("This browser is out of room — export the board or remove some images.");
      setBoards(listBoards());
    }, 400);
    return () => clearTimeout(t);
  }, [hist.present, boardId, say]);

  useEffect(() => rememberLast(boardId), [boardId]);

  useEffect(() => {
    const flush = () => saveBoard(boardId, stateRef.current.hist.present);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [boardId]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!shapesOpen) return;
    function onDown(e: PointerEvent) {
      if (!shapesRef.current?.contains(e.target as Node)) setShapesOpen(false);
    }
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [shapesOpen]);

  useEffect(() => () => cancelAnimationFrame(laserFrame.current), []);

  const boardRef = useRef(boardId);
  useEffect(() => {
    boardRef.current = boardId;
  }, [boardId]);

  useEffect(() => {
    const release = () => setSpaceHeld(false);
    window.addEventListener("blur", release);
    return () => window.removeEventListener("blur", release);
  }, []);

  const openBoard = useCallback((id: string) => {
    const prev = boardRef.current;
    if (prev !== id && hasBoard(prev) && loaded.current !== stateRef.current.hist.present)
      saveBoard(prev, stateRef.current.hist.present);
    setBoards(listBoards());
    const els0 = loadBoard(id);
    loaded.current = els0;
    boardRef.current = id;
    setBoardId(id);
    setHist(historyOf(els0));
    setSel(new Set());
    setEditing(null);
    setWalk(null);
    setCam({ x: 0, y: 0, zoom: 1 });
  }, []);

  useEffect(() => {
    async function fromLink() {
      if (!hasBoardShare(location.hash)) return;
      const shared = await readBoardShare(location.hash);
      history.replaceState(null, "", location.pathname + location.search);
      if (!shared) return say("That board link could not be read.");
      const id = newId();
      saveBoard(id, routeArrows(shared.els), `${shared.name} (shared)`);
      setBoards(listBoards());
      openBoard(id);
      say(`Opened “${shared.name}” as a new board — yours are untouched.`);
    }
    void fromLink();
  }, [openBoard, say]);

  const toWorld = useCallback((clientX: number, clientY: number): Point => {
    const r = svgRef.current!.getBoundingClientRect();
    const { cam: c } = stateRef.current;
    return [(clientX - r.left) / c.zoom - c.x, (clientY - r.top) / c.zoom - c.y];
  }, []);

  const viewCentre = useCallback((): Point => {
    const r = svgRef.current?.getBoundingClientRect();
    const c = stateRef.current.cam;
    return [(r?.width ?? 0) / 2 / c.zoom - c.x, (r?.height ?? 0) / 2 / c.zoom - c.y];
  }, []);

  const zoomAt = useCallback((factor: number, clientX?: number, clientY?: number) => {
    setCam((c) => {
      const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, c.zoom * factor));
      const r = svgRef.current?.getBoundingClientRect();
      const sx = clientX !== undefined && r ? clientX - r.left : (r?.width ?? 0) / 2;
      const sy = clientY !== undefined && r ? clientY - r.top : (r?.height ?? 0) / 2;
      const wx = sx / c.zoom - c.x;
      const wy = sy / c.zoom - c.y;
      return { zoom, x: sx / zoom - wx, y: sy / zoom - wy };
    });
  }, []);

  const fitTo = useCallback((b: Box | null, tight = false) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!b || !r) return setCam({ x: 0, y: 0, zoom: 1 });
    const [mx, my] = tight ? [48, 60] : [160, 200];
    const zoom = Math.min(
      MAX_ZOOM,
      Math.max(MIN_ZOOM, Math.min(r.width / (b.w + mx), r.height / (b.h + my), tight ? 1.2 : 2))
    );
    setCam({ zoom, x: r.width / zoom / 2 - (b.x + b.w / 2), y: r.height / zoom / 2 - (b.y + b.h / 2) });
  }, []);

  const fitToContent = useCallback(() => fitTo(unionBounds(stateRef.current.els)), [fitTo]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has("template")) return;
    const frame = requestAnimationFrame(() => {
      history.replaceState(null, "", location.pathname + location.hash);
      const starter = drillBoard(params.get("template") ?? "");
      if (!starter) return;
      const els0 = buildDrillBoard(starter);
      const id = newId();
      saveBoard(id, els0, starter.title);
      setBoards(listBoards());
      openBoard(id);
      const bounds = unionBounds(els0);
      fitTo(bounds && { ...bounds, y: bounds.y - 90, h: bounds.h + 90 });
      say(`\u201c${starter.title}\u201d is open as a new board \u2014 yours are untouched.`);
    });
    return () => cancelAnimationFrame(frame);
  }, [openBoard, fitTo, say]);

  useEffect(() => {
    const source = parseSource(new URLSearchParams(location.search).get("from"));
    if (!source) return;
    const controller = new AbortController();
    async function open(from: NonNullable<typeof source>) {
      try {
        const res = await fetch(boardPath(from.source, from.id), { signal: controller.signal });
        if (!res.ok) throw new Error("missing");
        const data = (await res.json()) as { title?: unknown; els?: unknown; walk?: unknown };
        const opened = sanitizeEls(data.els, 2000);
        if (!opened.length) throw new Error("empty");
        const title = typeof data.title === "string" && data.title.trim() ? data.title.trim().slice(0, 60) : "Answer";
        history.replaceState(null, "", location.pathname + location.hash);
        const id = newId();
        saveBoard(id, opened, title);
        setBoards(listBoards());
        openBoard(id);
        if (isWalk(data.walk)) setWalk({ title, data: data.walk, step: 1 });
        else {
          fitTo(unionBounds(opened));
          say(`\u201c${title}\u201d is open as a new board \u2014 yours are untouched.`);
        }
      } catch {
        if (controller.signal.aborted) return;
        history.replaceState(null, "", location.pathname + location.hash);
        say("That answer could not be put on the board.");
      }
    }
    void open(source);
    return () => controller.abort();
  }, [openBoard, fitTo, say]);

  const walkStep = walk?.step;
  const walkViews = walk?.data.views;
  const walkFocus = walk?.data.focus;
  useEffect(() => {
    if (!walkStep || !walkViews || !walkFocus) return;
    const frame = requestAnimationFrame(() => {
      const view = walkViews[walkStep - 1];
      const r = svgRef.current?.getBoundingClientRect();
      const whole = { ...view, y: view.y - 90, h: view.h + 320 };
      if (!r) return fitTo(whole);
      const readable = Math.min(r.width / (whole.w + 160), r.height / (whole.h + 200)) >= 0.55;
      const ids = new Set(walkFocus[walkStep - 1]);
      const near = unionBounds(stateRef.current.els.filter((e) => ids.has(e.id)));
      if (readable || !near) return fitTo(whole);
      if (r.width < 720) return fitTo({ x: near.x, y: near.y - 90, w: near.w, h: near.h + 320 }, true);
      fitTo({ x: near.x - 260, y: near.y - 250, w: near.w + 520, h: near.h + 710 });
    });
    return () => cancelAnimationFrame(frame);
  }, [walkStep, walkViews, walkFocus, fitTo]);

  const selected = useMemo(() => els.filter((e) => sel.has(e.id)), [els, sel]);
  const selBox = useMemo(() => unionBounds(selected), [selected]);
  const anyLocked = selected.some((e) => e.locked);
  const single = selected.length === 1 ? selected[0] : null;
  const endpointEl =
    single &&
    (single.kind === "line" || single.kind === "arrow") &&
    (single.points?.length === 2 || single.style.route === "elbow") &&
    !single.locked
      ? single
      : null;

  function tolerance() {
    return 6 / stateRef.current.cam.zoom;
  }

  function snapPoint(p: Point): Point {
    const { grid: on, snapStep: s } = stateRef.current;
    return [snap(p[0], s, on), snap(p[1], s, on)];
  }

  function bindTarget(p: Point, exclude?: string | null, self?: string): string | null {
    const hit = elementAt(
      stateRef.current.els.filter((e) => !isLinear(e) && e.id !== exclude && e.id !== self),
      p,
      tolerance() * 2
    );
    return hit?.id ?? null;
  }

  function startEditing(id: string) {
    setTool("select");
    setSel(new Set([id]));
    setEditing(id);
  }

  function place(kind: El["kind"], p: Point, extra: Partial<El> = {}): El {
    const s = stateRef.current.style;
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

  function pumpLaser() {
    if (laserFrame.current) return;
    const tick = () => {
      const now = performance.now();
      laserRef.current = laserRef.current.filter((p) => now - p.t < LASER_MS);
      setLaser(laserRef.current.slice());
      laserFrame.current = laserRef.current.length ? requestAnimationFrame(tick) : 0;
    };
    laserFrame.current = requestAnimationFrame(tick);
  }

  function onPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (stateRef.current.editing) return;
    if (e.button === 2) return;
    setCtx(null);
    svgRef.current?.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = null;
      setLive(null);
      setMarquee(null);
      pinch.current = {
        dist: Math.hypot(a[0] - b[0], a[1] - b[1]),
        mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        cam: stateRef.current.cam,
      };
      return;
    }
    const { tool: t, els: all, sel: current, walking: touring } = stateRef.current;
    const p = toWorld(e.clientX, e.clientY);
    const sp = snapPoint(p);

    if (t === "hand" || spaceHeld || e.button === 1 || touring) {
      gesture.current = { kind: "pan", sx: e.clientX, sy: e.clientY, cam: stateRef.current.cam };
      return;
    }
    if (t === "laser") {
      gesture.current = { kind: "laser" };
      laserRef.current.push({ x: p[0], y: p[1], t: performance.now() });
      pumpLaser();
      return;
    }
    if (t === "select") {
      const endEl = (e.target as Element).closest("[data-end]");
      if (endEl && endpointEl) {
        gesture.current = {
          kind: "endpoint",
          id: endpointEl.id,
          which: endEl.getAttribute("data-end") as "start" | "end",
          base: all,
          el: endpointEl,
        };
        return;
      }
      const handleEl = (e.target as Element).closest("[data-handle]");
      if (handleEl && selBox) {
        gesture.current = {
          kind: "resize",
          handle: handleEl.getAttribute("data-handle") as Handle,
          box: selBox,
          base: all,
          ids: new Set(current),
        };
        return;
      }
      const hit = elementAt(all, p, tolerance());
      if (hit) {
        const group = expandGroups(all, new Set([hit.id]));
        let ids = current;
        if (e.shiftKey) {
          ids = new Set(current);
          const has = ids.has(hit.id);
          for (const id of group) {
            if (has) ids.delete(id);
            else ids.add(id);
          }
        } else if (!current.has(hit.id)) ids = group;
        setSel(ids);
        gesture.current = { kind: "move", start: p, base: all, ids: movableIds(all, ids), moved: false };
      } else {
        gesture.current = {
          kind: "marquee",
          start: p,
          additive: e.shiftKey,
          before: e.shiftKey ? new Set(current) : new Set(),
        };
        if (!e.shiftKey) {
          setSel(new Set());
          setStyleOpen(false);
        }
      }
      return;
    }
    if (t === "eraser") {
      const hit = elementAt(
        all.filter((el) => !el.locked),
        p,
        tolerance()
      );
      const removed = new Set(hit ? [hit.id] : []);
      gesture.current = { kind: "erase", base: all, removed };
      setLive(removeEls(all, removed));
      return;
    }
    if (t === "pen" || t === "highlighter") {
      const el = place("pen", p, { points: [[0, 0]] });
      if (t === "highlighter") el.style = highlighterStyle(el.style);
      gesture.current = { kind: "pen", id: el.id, el, base: all, points: [[0, 0]] };
      setLive([...all, el]);
      return;
    }
    if (t === "text" || t === "sticky") {
      e.preventDefault();
      const el =
        t === "text"
          ? place("text", sp, { w: 40, h: stateRef.current.style.fontSize * 1.25 + 8, text: "" })
          : place("sticky", sp, { w: 200, h: 160, text: "" });
      apply([...all, el]);
      fresh.current = el.id;
      startEditing(el.id);
      return;
    }
    const kind = isBoxKind(t) ? t : t === "arrow" ? "arrow" : "line";
    const linear = kind === "line" || kind === "arrow";
    const startBind = kind === "arrow" ? bindTarget(p) : null;
    const el = place(
      kind,
      sp,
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
    gesture.current = { kind: "create", id: el.id, el, origin: sp, base: all, startBind };
    setLive([...all, el]);
  }

  function step(x: number, y: number, shift: boolean) {
    const g = gesture.current;
    if (!g) return;
    const { grid: snapOn, snapStep: s } = stateRef.current;
    if (g.kind === "pan") {
      const z = g.cam.zoom;
      setCam({ ...g.cam, x: g.cam.x + (x - g.sx) / z, y: g.cam.y + (y - g.sy) / z });
      return;
    }
    const p = toWorld(x, y);
    if (g.kind === "laser") {
      laserRef.current.push({ x: p[0], y: p[1], t: performance.now() });
      pumpLaser();
      return;
    }
    if (g.kind === "move") {
      if (!g.ids.size) return;
      let dx = p[0] - g.start[0];
      let dy = p[1] - g.start[1];
      if (snapOn) {
        const first = g.base.find((el) => g.ids.has(el.id));
        if (first) {
          const b = bounds(first);
          dx = snap(b.x + dx, s, true) - b.x;
          dy = snap(b.y + dy, s, true) - b.y;
        }
      }
      if (Math.abs(dx) + Math.abs(dy) > 0.5) g.moved = true;
      setLive(moveEls(g.base, g.ids, dx, dy));
      return;
    }
    if (g.kind === "resize") {
      const target = resizeBox(g.box, g.handle, snapPoint(p), shift);
      const next = g.base.map((el) => (g.ids.has(el.id) ? resizeEl(el, g.box, target) : el));
      setLive(routeArrows(next, g.ids));
      return;
    }
    if (g.kind === "endpoint") {
      const el = g.el;
      const pts = el.points!;
      const tail = pts[pts.length - 1];
      const absStart: Point = [el.x + pts[0][0], el.y + pts[0][1]];
      const absEnd: Point = [el.x + tail[0], el.y + tail[1]];
      const q = snapPoint(p);
      const a = g.which === "start" ? q : absStart;
      const b = g.which === "end" ? q : absEnd;
      const moved: El = {
        ...el,
        x: a[0],
        y: a[1],
        points: [
          [0, 0],
          [b[0] - a[0], b[1] - a[1]],
        ],
        ...(g.which === "start" ? { start: null } : { end: null }),
      };
      setLive(routeArrows(g.base.map((e) => (e.id === el.id ? moved : e))));
      return;
    }
    if (g.kind === "marquee") {
      const box = { x: g.start[0], y: g.start[1], w: p[0] - g.start[0], h: p[1] - g.start[1] };
      setMarquee(normalize(box));
      const ids = new Set(g.before);
      const all = stateRef.current.els;
      for (const el of all) if (inside(box, el)) ids.add(el.id);
      setSel(expandGroups(all, ids));
      return;
    }
    if (g.kind === "erase") {
      const hit = elementAt(
        g.base.filter((el) => !g.removed.has(el.id) && !el.locked),
        p,
        tolerance()
      );
      if (hit) {
        g.removed.add(hit.id);
        setLive(removeEls(g.base, g.removed));
      }
      return;
    }
    if (g.kind === "pen") {
      const el = g.el;
      const rel: Point = [p[0] - el.x, p[1] - el.y];
      const last = g.points[g.points.length - 1];
      if (Math.hypot(rel[0] - last[0], rel[1] - last[1]) < 1.5 / stateRef.current.cam.zoom) return;
      g.points.push(rel);
      setLive([...g.base, { ...el, points: g.points.slice() }]);
      return;
    }
    if (g.kind === "create") {
      const sp = snapPoint(p);
      let dx = sp[0] - g.origin[0];
      let dy = sp[1] - g.origin[1];
      const el = g.el;
      if (isLinear(el)) {
        if (shift) {
          const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
          const len = Math.hypot(dx, dy);
          dx = Math.cos(angle) * len;
          dy = Math.sin(angle) * len;
        }
        const live = [
          ...g.base,
          {
            ...el,
            points: [
              [0, 0],
              [dx, dy],
            ] as Point[],
          },
        ];
        setLive(el.style.route === "elbow" ? routeArrows(live, new Set([el.id])) : live);
      } else {
        if (shift) {
          const side = Math.max(Math.abs(dx), Math.abs(dy));
          dx = Math.sign(dx || 1) * side;
          dy = Math.sign(dy || 1) * side;
        }
        setLive([...g.base, { ...el, w: dx, h: dy }]);
      }
    }
  }

  function onPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const start = pinch.current;
      const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, (start.cam.zoom * dist) / Math.max(1, start.dist)));
      const r = svgRef.current!.getBoundingClientRect();
      const wx = (start.mid[0] - r.left) / start.cam.zoom - start.cam.x;
      const wy = (start.mid[1] - r.top) / start.cam.zoom - start.cam.y;
      setCam({ zoom, x: (mid[0] - r.left) / zoom - wx, y: (mid[1] - r.top) / zoom - wy });
      return;
    }
    if (!gesture.current) return;
    pending.current = { x: e.clientX, y: e.clientY, shift: e.shiftKey };
    if (!frame.current)
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        const next = pending.current;
        if (next) step(next.x, next.y, next.shift);
      });
  }

  function finish() {
    const g = gesture.current;
    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      if (pending.current) step(pending.current.x, pending.current.y, pending.current.shift);
    }
    gesture.current = null;
    pending.current = null;
    const current = draftRef.current ?? stateRef.current.hist.present;
    setMarquee(null);
    if (!g || g.kind === "pan" || g.kind === "marquee" || g.kind === "laser") {
      setLive(null);
      return;
    }
    if (g.kind === "move" && !g.moved) {
      setLive(null);
      return;
    }
    let next = current;
    if (g.kind === "pen") {
      next = current.map((el) =>
        el.id === g.id ? { ...el, points: simplify(el.points ?? [], 0.6 / stateRef.current.cam.zoom) } : el
      );
    }
    if (g.kind === "endpoint") {
      const made = current.find((e) => e.id === g.id);
      if (made && made.kind === "arrow" && made.points) {
        const pts = made.points;
        const tail = pts[pts.length - 1];
        const at: Point = g.which === "start" ? [made.x, made.y] : [made.x + tail[0], made.y + tail[1]];
        const other = g.which === "start" ? made.end : made.start;
        const target = bindTarget(at, other, made.id);
        next = routeArrows(
          current.map((e) => (e.id === made.id ? { ...e, [g.which]: target } : e)),
          new Set([made.id])
        );
      }
    }
    if (g.kind === "create") {
      const el = current.find((e) => e.id === g.id);
      if (!el) {
        setLive(null);
        return;
      }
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
        const end = tipInsideStart ? null : bindTarget(tip, g.startBind, made.id);
        next = routeArrows(
          next.map((e) => (e.id === el.id ? { ...e, start: tipInsideStart ? null : e.start, end } : e)),
          new Set([el.id])
        );
      }
      setSel(new Set([el.id]));
      setTool("select");
    }
    setLive(null);
    apply(next);
  }

  function onPointerUp(e: React.PointerEvent<SVGSVGElement>) {
    pointers.current.delete(e.pointerId);
    if (pinch.current) {
      if (pointers.current.size < 2) pinch.current = null;
      return;
    }
    finish();
  }

  function onDoubleClick(e: React.MouseEvent<SVGSVGElement>) {
    if (stateRef.current.walking) return;
    const t = stateRef.current.tool;
    if (t !== "select" && t !== "hand") return;
    const p = toWorld(e.clientX, e.clientY);
    const hit = elementAt(stateRef.current.els, p, tolerance());
    if (hit) {
      if (holdsText(hit) && !hit.locked) startEditing(hit.id);
      return;
    }
    const el = place("text", p, { w: 40, h: stateRef.current.style.fontSize * 1.25 + 8, text: "" });
    apply([...stateRef.current.els, el]);
    fresh.current = el.id;
    startEditing(el.id);
  }

  function onContextMenu(e: React.MouseEvent<SVGSVGElement>) {
    e.preventDefault();
    if (gesture.current || stateRef.current.editing || stateRef.current.walking) return;
    const { els: all, sel: current } = stateRef.current;
    const hit = elementAt(all, toWorld(e.clientX, e.clientY), tolerance());
    if (hit && !current.has(hit.id)) setSel(expandGroups(all, new Set([hit.id])));
    if (!hit) setSel(new Set());
    const r = rootRef.current!.getBoundingClientRect();
    setCtx({ x: e.clientX - r.left, y: e.clientY - r.top });
  }

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
      else setCam((c) => ({ ...c, x: c.x - e.deltaX / c.zoom, y: c.y - e.deltaY / c.zoom }));
    }
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const addImage = useCallback(
    async (file: File, at?: Point) => {
      try {
        const { src, w, h } = await compressImage(file);
        const k = Math.min(1, 480 / Math.max(w, h));
        const centre = at ?? viewCentre();
        const el: El = {
          id: newId(),
          kind: "image",
          x: centre[0] - (w * k) / 2,
          y: centre[1] - (h * k) / 2,
          w: w * k,
          h: h * k,
          src,
          style: { ...DEFAULT_STYLE },
        };
        apply([...stateRef.current.els, el]);
        setSel(new Set([el.id]));
        setTool("select");
      } catch {
        say("That image could not be read.");
      }
    },
    [apply, say, setTool, viewCentre]
  );

  function pasteEls(source: El[]) {
    if (!source.length) return;
    const all = stateRef.current.els;
    const ids = new Set(source.map((e) => e.id));
    pasteCount.current += 1;
    const { els: withCopies, created } = duplicate(
      [...all, ...source.filter((s) => !all.some((a) => a.id === s.id))],
      ids,
      24 * pasteCount.current
    );
    const cleaned = withCopies.filter((e) => !(ids.has(e.id) && !all.some((a) => a.id === e.id)));
    apply(routeArrows(cleaned, new Set(created)));
    setSel(new Set(created));
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      if (typingInField(e)) return;
      pastePending.current = false;
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (file) {
        e.preventDefault();
        void addImage(file);
        return;
      }
      const text = e.clipboardData?.getData("text/plain");
      if (text?.includes('"groundwork-board"')) {
        const parsed = parseBoardJson(text);
        if (parsed) {
          e.preventDefault();
          pasteEls(parsed.els);
        }
      } else if (!text && clipboard.current.length) pasteEls(clipboard.current);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  const palette = useCallback(() => {
    const cs = getComputedStyle(wrapRef.current!);
    return {
      ink: cs.getPropertyValue("--wb-ink").trim() || "#1e1e1e",
      paper: cs.getPropertyValue("--wb-paper").trim() || "#ffffff",
      token: (name: string) => cs.getPropertyValue(`--c-${name}`).trim() || "#888888",
    };
  }, []);

  function copySelection(cut: boolean) {
    const { sel: current, els: all } = stateRef.current;
    clipboard.current = all.filter((el) => current.has(el.id));
    pasteCount.current = 0;
    if (!clipboard.current.length) return;
    void navigator.clipboard
      ?.writeText(JSON.stringify({ type: "groundwork-board", version: 1, elements: clipboard.current }))
      .catch(() => {});
    if (cut) deleteSelection();
  }

  function duplicateSelection() {
    const { sel: current, els: all } = stateRef.current;
    if (!current.size) return;
    const { els: next, created } = duplicate(all, current);
    apply(next);
    setSel(new Set(created));
  }

  function deleteSelection() {
    const { sel: current, els: all } = stateRef.current;
    if (!current.size) return;
    const next = removeEls(all, current);
    if (next.length === all.length) return say("Locked items stay put — unlock them first.");
    apply(next);
    setSel(new Set([...current].filter((id) => next.some((e) => e.id === id))));
  }

  function groupSelection(on: boolean) {
    const { sel: current, els: all } = stateRef.current;
    if (on && current.size < 2) return;
    apply(on ? groupEls(all, current) : ungroupEls(all, current));
  }

  function toggleLock() {
    const { sel: current, els: all } = stateRef.current;
    if (!current.size) return;
    const lock = !all.filter((e) => current.has(e.id)).every((e) => e.locked);
    apply(setLocked(all, current, lock));
    say(lock ? "Locked — it can't be moved or deleted until you unlock it." : "Unlocked.");
  }

  async function copyPng() {
    const { sel: current, els: all } = stateRef.current;
    const target = current.size ? all.filter((e) => current.has(e.id)) : all;
    if (!target.length) return say("The board is empty — draw something first.");
    try {
      const p = palette();
      const blob = await pngBlob(target, p, p.paper);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      say(current.size ? "Selection copied as an image." : "Board copied as an image.");
    } catch {
      say("This browser would not copy the image — use Export → PNG instead.");
    }
  }

  function toggleFullscreen() {
    const root = rootRef.current;
    if (!root) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (root.requestFullscreen)
      void root.requestFullscreen().catch(() => say("Full screen is not available here."));
    else say("Full screen is not available here.");
  }

  function insertTemplate(t: Pick<Template, "build">) {
    const made = clearOf(stateRef.current.els, placeTemplate(t, viewCentre()));
    apply([...stateRef.current.els, ...made]);
    setSel(new Set(made.map((e) => e.id)));
    setTool("select");
    const b = unionBounds(made);
    const r = svgRef.current?.getBoundingClientRect();
    const z = stateRef.current.cam.zoom;
    if (b && r && (b.w * z > r.width - 80 || b.h * z > r.height - 160)) fitTo(b);
  }

  function pickExtraShape(s: ExtraShape) {
    setExtraShape(s);
    setTool(s);
    setShapesOpen(false);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (typeof e.key !== "string") return;
      if (typingInField(e) || ownsKey(e) || stateRef.current.editing) return;
      if ((e.target as HTMLElement | null)?.closest?.("dialog, [data-overlay]")) return;
      if (stateRef.current.walking) {
        const move = (by: number) =>
          setWalk((w) => w && { ...w, step: Math.min(w.data.captions.length, Math.max(1, w.step + by)) });
        if (e.key === "ArrowRight" || e.key === "ArrowDown") move(1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(-1);
        else if (e.key === "Escape") setWalk(null);
        else return;
        e.preventDefault();
        return;
      }
      const mod = e.metaKey || e.ctrlKey;
      const { sel: current, els: all, hist: h } = stateRef.current;
      const k = e.key.toLowerCase();
      if (e.key === " " && !e.repeat) {
        setSpaceHeld(true);
        e.preventDefault();
        return;
      }
      if (mod && k === "z") {
        e.preventDefault();
        setSel(new Set());
        setHist(e.shiftKey ? redo(h) : undo(h));
        return;
      }
      if (mod && k === "y") {
        e.preventDefault();
        setHist(redo(h));
        return;
      }
      if (mod && k === "a") {
        e.preventDefault();
        setSel(new Set(all.map((el) => el.id)));
        return;
      }
      if (mod && k === "d") {
        e.preventDefault();
        duplicateSelection();
        return;
      }
      if (mod && e.shiftKey && k === "c") {
        e.preventDefault();
        void copyPng();
        return;
      }
      if (mod && k === "c") {
        copySelection(false);
        return;
      }
      if (mod && k === "x") {
        copySelection(true);
        return;
      }
      if (mod && k === "v" && clipboard.current.length) {
        pastePending.current = true;
        setTimeout(() => {
          if (!pastePending.current) return;
          pastePending.current = false;
          pasteEls(clipboard.current);
        }, 60);
        return;
      }
      if (mod && k === "g") {
        e.preventDefault();
        groupSelection(!e.shiftKey);
        return;
      }
      if (mod && e.shiftKey && k === "l") {
        e.preventDefault();
        toggleLock();
        return;
      }
      if (mod && (k === "=" || k === "+")) {
        e.preventDefault();
        zoomAt(1.2);
        return;
      }
      if (mod && k === "-") {
        e.preventDefault();
        zoomAt(1 / 1.2);
        return;
      }
      if (mod && k === "0") {
        e.preventDefault();
        zoomAt(1 / stateRef.current.cam.zoom);
        return;
      }
      if (mod || e.altKey) return;
      if (e.shiftKey && e.code === "Digit1") {
        fitToContent();
        return;
      }
      if (e.shiftKey && e.code === "Digit2") {
        fitTo(unionBounds(all.filter((el) => current.has(el.id))));
        return;
      }
      if (e.key === "?") {
        setHelpOpen(true);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && current.size) {
        e.preventDefault();
        deleteSelection();
        return;
      }
      if (e.key === "Escape") {
        setSel(new Set());
        setTool("select");
        setShapesOpen(false);
        return;
      }
      if (e.key === "Enter" && current.size === 1) {
        const only = all.find((el) => current.has(el.id));
        if (only && holdsText(only) && !only.locked) {
          e.preventDefault();
          startEditing(only.id);
        }
        return;
      }
      if (e.key.startsWith("Arrow") && current.size) {
        e.preventDefault();
        const d = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -d : e.key === "ArrowRight" ? d : 0;
        const dy = e.key === "ArrowUp" ? -d : e.key === "ArrowDown" ? d : 0;
        apply(moveEls(all, movableIds(all, current), dx, dy));
        return;
      }
      if (e.code === "BracketRight" || e.code === "BracketLeft") {
        apply(
          reorder(
            all,
            current,
            e.code === "BracketRight" ? (e.shiftKey ? "front" : "forward") : e.shiftKey ? "back" : "backward"
          )
        );
        return;
      }
      if (e.shiftKey) return;
      if (k === "g") {
        updatePrefs({ snap: !stateRef.current.grid });
        say(stateRef.current.grid ? "Snapping off." : "Snapping on.");
        return;
      }
      if (k === "f") {
        toggleFullscreen();
        return;
      }
      if (k === "i") {
        fileRef.current?.click();
        return;
      }
      if (k === "s") {
        setTool(stateRef.current.extraShape);
        return;
      }
      const match = toolForKey(k);
      if (match) setTool(match);
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.key === " ") setSpaceHeld(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  });

  function commitText(id: string, text: string) {
    setEditing(null);
    const isFresh = fresh.current === id;
    fresh.current = null;
    const all = stateRef.current.hist.present;
    const el = all.find((e) => e.id === id);
    if (!el) return;
    if (el.kind === "text" && !text.trim()) {
      if (isFresh) dropLast();
      else apply(removeEls(all, new Set([id])));
      setSel(new Set());
      return;
    }
    if ((el.text ?? "") === text) return;
    const size = el.kind === "text" ? textBox(text, el.style.fontSize) : null;
    const next = all.map((e) => (e.id === id ? { ...e, text, ...(size ? { w: size.w, h: size.h } : {}) } : e));
    if (isFresh) replacePresent(next);
    else apply(next);
  }

  function setStyleFor(patch: Partial<Style>) {
    setStyle((s) => ({ ...s, ...patch }));
    if (!sel.size) return;
    const next = patch.route ? setRoute(hist.present, sel, patch.route) : restyle(hist.present, sel, patch);
    if (patch.opacity !== undefined) return applyCoalesced(`opacity:${[...sel].join()}`, next);
    apply(
      patch.fontSize
        ? next.map((e) =>
            sel.has(e.id) && e.kind === "text" && e.text ? { ...e, ...textBox(e.text, e.style.fontSize) } : e
          )
        : next
    );
  }

  async function exportAs(kind: "png" | "svg" | "json") {
    const all = hist.present;
    const target = sel.size ? all.filter((e) => sel.has(e.id)) : all;
    if (!target.length) return say("The board is empty — draw something first.");
    const name = boards.find((b) => b.id === boardId)?.name ?? "board";
    const p = palette();
    if (kind === "png") await downloadPng(target, p, p.paper, name);
    else if (kind === "svg") downloadSvg(target, p, p.paper, name);
    else downloadJson(all, name);
  }

  async function share() {
    const name = boards.find((b) => b.id === boardId)?.name ?? "Board";
    const { url, droppedImages } = await boardShareUrl(hist.present, name);
    if (url.length > 60_000) return say("This board is too big for a link — export it as JSON instead.");
    try {
      await navigator.clipboard.writeText(url);
      say(droppedImages ? `Link copied — images are left out of links (${droppedImages}).` : "Link copied.");
    } catch {
      say("Could not copy the link.");
    }
  }

  function importJson(text: string) {
    const parsed = parseBoardJson(text);
    if (!parsed) return say("That file is not a board.");
    const id = newId();
    saveBoard(id, routeArrows(parsed.els), parsed.name);
    setBoards(listBoards());
    openBoard(id);
  }

  const visible = { x: -cam.x, y: -cam.y, w: size.w / cam.zoom, h: size.h / cam.zoom };
  const pad = 200 / cam.zoom;
  const view = { x: visible.x - pad, y: visible.y - pad, w: visible.w + pad * 2, h: visible.h + pad * 2 };
  const focusIds = walk ? new Set(walk.data.focus[walk.step - 1]) : null;
  const staged = walk
    ? els
        .filter((el) => visibleAt(walk.data, walk.step, el.id))
        .map((el) =>
          focusIds?.has(el.id) ? { ...el, style: { ...el.style, stroke: "blue", width: el.style.width + 1.5 } } : el
        )
    : els;
  const shown = culledEls(staged, view, sel, editing);
  const editingEl = editing ? els.find((e) => e.id === editing) : null;
  const cursor = toolCursor(tool, spaceHeld);
  const current = boards.find((b) => b.id === boardId);
  const { chip: showChip, panel: showPanel } = styleControls(sel.size, tool, small, styleOpen);
  const selectedGrouped = selected.some((e) => e.group);

  const ctxItems = contextItems(
    {
      selected: sel.size,
      single,
      grouped: selectedGrouped,
      anyLocked,
      canPaste: clipboard.current.length > 0,
      hasEls: els.length > 0,
      grid,
    },
    {
      copy: copySelection,
      paste: () => pasteEls(clipboard.current),
      duplicate: duplicateSelection,
      layer: (to) => apply(reorder(hist.present, sel, to)),
      group: groupSelection,
      lock: toggleLock,
      edit: startEditing,
      copyPng: () => void copyPng(),
      zoomToSelection: () => fitTo(selBox),
      remove: deleteSelection,
      selectAll: () => setSel(new Set(els.map((e) => e.id))),
      fitContent: fitToContent,
      resetZoom: () => zoomAt(1 / cam.zoom),
      setSnap: (on) => updatePrefs({ snap: on }),
      help: () => setHelpOpen(true),
    }
  );

  const laserPath = laser.length ? laser.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ") : "";

  return (
    <div
      className={styles.app}
      id="board"
      ref={rootRef}
      style={tintVars(tint)}
      data-fullscreen={fullscreen || undefined}
      data-tint={tint.id}
    >
      <div
        ref={wrapRef}
        className={styles.stage}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = [...e.dataTransfer.files].find((x) => x.type.startsWith("image/"));
          if (f) void addImage(f, toWorld(e.clientX, e.clientY));
          else {
            const json = [...e.dataTransfer.files].find((x) => x.name.endsWith(".json"));
            if (json) void json.text().then(importJson);
          }
        }}
      >
        <svg
          ref={svgRef}
          className={styles.svg}
          style={{ cursor }}
          role="application"
          aria-label={`Whiteboard canvas with ${els.length} ${els.length === 1 ? "element" : "elements"}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={onDoubleClick}
          onContextMenu={onContextMenu}
        >
          <defs>
            <PaperPattern id="wb-paper" paper={paper} zoom={cam.zoom} />
          </defs>
          <g transform={`scale(${cam.zoom}) translate(${cam.x} ${cam.y})`}>
            {paperVisible(paper, cam.zoom) && (
              <rect x={visible.x} y={visible.y} width={visible.w} height={visible.h} fill="url(#wb-paper)" />
            )}
            {paper.margin !== undefined && (
              <path
                d={`M${paper.margin} ${visible.y}V${visible.y + visible.h}`}
                className={styles.paperMargin}
                strokeWidth={1.5 / cam.zoom}
              />
            )}
            <g key={boardId} className={styles.boardFade}>
              {shown.map((el) => (
                <ElementView
                  key={el.id}
                  el={el.id === editing && el.kind === "arrow" ? { ...el, text: "" } : el}
                  hidden={el.id === editing && el.kind === "text"}
                />
              ))}
            </g>
            {selBox && !editing && (
              <SelectionOverlay
                box={selBox}
                zoom={cam.zoom}
                showHandles={tool === "select" && !draft && !anyLocked}
                anyLocked={anyLocked}
                endpointEl={endpointEl}
              />
            )}
            {marquee && (
              <rect
                className={styles.marquee}
                x={marquee.x}
                y={marquee.y}
                width={marquee.w}
                height={marquee.h}
                strokeWidth={1 / cam.zoom}
              />
            )}
            {laserPath && (
              <>
                <path d={laserPath} className={styles.laserGlow} strokeWidth={10 / cam.zoom} />
                <path d={laserPath} className={styles.laser} strokeWidth={3 / cam.zoom} />
              </>
            )}
          </g>
        </svg>

        {editingEl && (
          <TextEditor key={editingEl.id} el={editingEl} cam={cam} onDone={(text) => commitText(editingEl.id, text)} />
        )}

        {!els.length && !draft && <EmptyState onPick={insertTemplate} />}
      </div>

      <div className={`${styles.island} ${styles.islandTL}`}>
        <BoardMenu
          boards={boards}
          current={current}
          onOpen={openBoard}
          onNew={() => setDialog({ kind: "new" })}
          onRename={(name) => {
            renameBoard(boardId, name);
            setBoards(listBoards());
          }}
          onDelete={(id) => {
            const b = boards.find((x) => x.id === id);
            if (b)
              setDialog({ kind: "delete", id, name: b.name, count: b.id === boardId ? hist.present.length : b.count });
          }}
          onExport={exportAs}
          onCopyPng={() => void copyPng()}
          onImport={importJson}
          onShare={share}
          onClear={() => {
            if (hist.present.length) setDialog({ kind: "clear" });
            else say("This board is already empty.");
          }}
        />
      </div>

      {!walk && (
        <Toolbar
          tool={tool}
          setTool={setTool}
          extraShape={extraShape}
          shapesOpen={shapesOpen}
          toggleShapes={() => {
            if (tool !== extraShape) setTool(extraShape);
            setShapesOpen((v) => !v);
          }}
          pickExtraShape={pickExtraShape}
          shapesRef={shapesRef}
          fileRef={fileRef}
          onImage={(f) => void addImage(f)}
          selection={selected}
          onLibrary={(build) => insertTemplate({ build })}
          onTemplate={insertTemplate}
          fullscreen={fullscreen}
          toggleFullscreen={toggleFullscreen}
          openHelp={() => setHelpOpen(true)}
        />
      )}

      {walk && (
        <WalkBar
          title={walk.title}
          step={walk.step}
          total={walk.data.captions.length}
          caption={walk.data.captions[walk.step - 1]}
          onStep={(next) => setWalk((w) => w && { ...w, step: Math.min(w.data.captions.length, Math.max(1, next)) })}
          onExit={() => {
            setWalk(null);
            const all = unionBounds(stateRef.current.els);
            fitTo(all && { ...all, y: all.y - 120, h: all.h + 120 });
          }}
        />
      )}

      <ViewControls
        canUndo={hist.past.length > 0}
        canRedo={hist.future.length > 0}
        onUndo={() => {
          setSel(new Set());
          setHist(undo);
        }}
        onRedo={() => setHist(redo)}
        zoom={cam.zoom}
        zoomAt={zoomAt}
        fitToContent={fitToContent}
        paper={paper}
        tint={tint}
        grid={grid}
        updatePrefs={updatePrefs}
      />

      <StyleDock
        chip={showChip}
        panel={showPanel}
        style={style}
        selected={selected}
        tool={tool}
        count={sel.size}
        locked={anyLocked}
        grouped={selectedGrouped}
        onOpen={() => setStyleOpen(true)}
        onClose={sel.size && !small ? () => setSel(new Set()) : () => setStyleOpen(false)}
        onStyle={setStyleFor}
        onLayer={(to) => apply(reorder(hist.present, sel, to))}
        onAlign={(how) => apply(alignEls(hist.present, sel, how))}
        onDistribute={(axis) => apply(distributeEls(hist.present, sel, axis))}
        onGroup={groupSelection}
        onLock={toggleLock}
        onDuplicate={duplicateSelection}
        onDelete={deleteSelection}
      />

      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}

      {ctx && <ContextMenu x={ctx.x} y={ctx.y} items={ctxItems} onClose={() => setCtx(null)} />}
      {helpOpen && <Shortcuts onClose={() => setHelpOpen(false)} />}
      {dialog?.kind === "new" && (
        <NameDialog
          title="New board"
          label="Name"
          initial={`Board ${boards.length + 1}`}
          confirmLabel="Create board"
          onSubmit={(name) => {
            const id = newId();
            saveBoard(id, [], name);
            setBoards(listBoards());
            openBoard(id);
            say(`“${name}” is ready.`);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete" && (
        <ConfirmDialog
          title={`Delete “${dialog.name}”?`}
          body={
            <p>
              {dialog.count
                ? `Its ${dialog.count} ${dialog.count === 1 ? "item goes" : "items go"} with it. This can't be undone — export it first if you might want it back.`
                : "It's empty, so nothing else is lost."}
            </p>
          }
          confirmLabel="Delete board"
          danger
          onConfirm={() => {
            const id = dialog.id;
            deleteBoard(id);
            const rest = listBoards();
            if (id === boardId) {
              if (rest[0]) openBoard(rest[0].id);
              else {
                const next = newId();
                saveBoard(next, [], "My board");
                openBoard(next);
              }
            }
            setBoards(listBoards());
            say(`Deleted “${dialog.name}”.`);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "clear" && (
        <ConfirmDialog
          title="Clear this board?"
          body={<p>Everything on it is removed. Undo (⌘/Ctrl Z) brings it back.</p>}
          confirmLabel="Clear board"
          danger
          onConfirm={() => {
            apply([]);
            setSel(new Set());
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
