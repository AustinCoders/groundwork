import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { homeCamera, paddedBox, visibleBox } from "@/lib/whiteboard/camera";
import { DEFAULT_STYLE, unionBounds, type ExtraShape, type Style, type Tool } from "@/lib/whiteboard/model";
import { keepsSelection, styleControls } from "@/lib/whiteboard/tools";
import { culledEls, endpointTarget, stagedEls } from "@/lib/whiteboard/view";
import type { BoardDialog } from "./BoardDialogs";
import type { BoardState } from "./boardState";
import { useBoardDocument } from "./useBoardDocument";
import { useBoardFiles } from "./useBoardFiles";
import { useBoardLinks, type WalkState } from "./useBoardLinks";
import { useBoardPrefs } from "./useBoardPrefs";
import { useBoardShortcuts } from "./useBoardShortcuts";
import { useClipboard } from "./useClipboard";
import { useFullscreen } from "./useFullscreen";
import { useLaser } from "./useLaser";
import { useNotice } from "./useNotice";
import { usePointerTools } from "./usePointerTools";
import { useSelectionActions } from "./useSelectionActions";
import { useShapesMenu } from "./useShapesMenu";
import { useSmallScreen } from "./useSmallScreen";
import { useSpaceHeld } from "./useSpaceHeld";
import { useViewport } from "./useViewport";
import { useWalkCamera } from "./useWalkCamera";

export function useBoard() {
  const { notice, say } = useNotice();
  const doc = useBoardDocument(say);
  const { boardId, boards, hist, els, apply, dispatch, switchTo, storeBoard } = doc;
  const [sel, setSel] = useState<Set<string>>(() => new Set());
  const [tool, setToolState] = useState<Tool>("select");
  const setTool = useCallback((next: Tool) => {
    setToolState(next);
    if (!keepsSelection(next)) setSel(new Set());
  }, []);
  const [extraShape, setExtraShape] = useState<ExtraShape>("triangle");
  const shapes = useShapesMenu();
  const [style, setStyle] = useState<Style>(DEFAULT_STYLE);
  const view = useViewport();
  const { cam, setCam, svgRef, wrapRef, zoomAt, fitTo } = view;
  const prefs = useBoardPrefs();
  const { grid, snapStep, updatePrefs } = prefs;
  const [editing, setEditing] = useState<string | null>(null);
  const [spaceHeld, setSpaceHeld] = useSpaceHeld();
  const [styleOpen, setStyleOpen] = useState(false);
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [walk, setWalk] = useState<WalkState | null>(null);
  const [dialog, setDialog] = useState<BoardDialog>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const screen = useFullscreen(rootRef, say);
  const small = useSmallScreen();
  const { laserPath, addLaser } = useLaser();

  const snapshot: BoardState = {
    els,
    sel,
    cam,
    tool,
    style,
    hist,
    grid,
    editing,
    snapStep,
    extraShape,
    walking: !!walk,
  };
  const stateRef = useRef(snapshot);
  useEffect(() => {
    stateRef.current = snapshot;
  });

  const openBoard = useCallback(
    (id: string) => {
      switchTo(id);
      setSel(new Set());
      setEditing(null);
      setWalk(null);
      setCam(homeCamera());
    },
    [switchTo, setCam]
  );
  const fitToContent = useCallback(() => fitTo(unionBounds(stateRef.current.els)), [fitTo]);
  useBoardLinks({ openBoard, storeBoard, fitTo, say, setWalk });
  useWalkCamera(walk, fitTo, svgRef, stateRef);

  const selected = useMemo(() => els.filter((e) => sel.has(e.id)), [els, sel]);
  const selBox = useMemo(() => unionBounds(selected), [selected]);
  const anyLocked = selected.some((e) => e.locked);
  const single = selected.length === 1 ? selected[0] : null;
  const endpointEl = endpointTarget(single);
  const current = boards.find((b) => b.id === boardId);

  const shared = { stateRef, apply, setSel, setTool, say, fitTo };
  const acts = useSelectionActions({
    ...shared,
    svgRef,
    sel,
    present: hist.present,
    applyCoalesced: doc.applyCoalesced,
    dispatch,
    setEditing,
    setStyle,
    viewCentre: view.viewCentre,
  });
  const clip = useClipboard({ ...shared, addImage: acts.addImage, deleteSelection: acts.deleteSelection });
  const files = useBoardFiles({
    ...shared,
    wrapRef,
    present: hist.present,
    sel,
    boardName: current?.name,
    storeBoard,
    openBoard,
  });
  const pointer = usePointerTools({
    ...shared,
    svgRef,
    rootRef,
    draftRef: doc.draftRef,
    markFresh: acts.markFresh,
    toWorld: view.toWorld,
    setCam,
    setLive: doc.setLive,
    setStyleOpen,
    setCtx,
    startEditing: acts.startEditing,
    addLaser,
    spaceHeld,
    endpointEl,
    selBox,
  });
  const toggleSnap = () => {
    updatePrefs({ snap: !stateRef.current.grid });
    say(stateRef.current.grid ? "Snapping off." : "Snapping on.");
  };
  useBoardShortcuts({
    ...shared,
    ...acts,
    ...clip,
    copyPng: files.copyPng,
    fileRef,
    dispatch,
    setWalk,
    setSpaceHeld,
    setHelpOpen,
    setShapesOpen: shapes.setShapesOpen,
    zoomAt,
    fitToContent,
    toggleSnap,
    toggleFullscreen: screen.toggleFullscreen,
  });

  const exitWalk = () => {
    setWalk(null);
    const all = unionBounds(stateRef.current.els);
    fitTo(all && { ...all, y: all.y - 120, h: all.h + 120 });
  };

  const board = {
    boardId,
    boards,
    hist,
    els,
    draft: doc.draft,
    apply,
    dispatch,
    storeBoard,
    refreshBoards: doc.refreshBoards,
    rename: doc.rename,
  };
  const camera = { cam, size: view.size, toWorld: view.toWorld, zoomAt, fitTo };
  const visible = visibleBox(cam, view.size);
  return {
    rootRef,
    fileRef,
    svgRef,
    wrapRef,
    shapesRef: shapes.shapesRef,
    m: {
      doc: board,
      view: camera,
      prefs,
      shapes: { shapesOpen: shapes.shapesOpen, setShapesOpen: shapes.setShapesOpen },
      screen,
      acts,
      clip: { hasClipboard: clip.hasClipboard, copySelection: clip.copySelection, pasteClipboard: clip.pasteClipboard },
      files,
      pointer,
      notice,
      say,
      sel,
      setSel,
      tool,
      setTool,
      extraShape,
      setExtraShape,
      style,
      editing,
      spaceHeld,
      setStyleOpen,
      ctx,
      setCtx,
      helpOpen,
      setHelpOpen,
      walk,
      setWalk,
      exitWalk,
      dialog,
      setDialog,
      small,
      laserPath,
      openBoard,
      fitToContent,
      selected,
      selBox,
      anyLocked,
      single,
      endpointEl,
      current,
      visible,
      shown: culledEls(stagedEls(els, walk), paddedBox(visible, cam.zoom), sel, editing),
      styleUi: styleControls(sel.size, tool, small, styleOpen),
      selectedGrouped: selected.some((e) => e.group),
    },
  };
}

export type BoardModel = ReturnType<typeof useBoard>["m"];
