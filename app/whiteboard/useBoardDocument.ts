import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { historyReducer, mergesWith, type HistoryAction, type Touch } from "@/lib/whiteboard/history";
import { historyOf, newId, type El } from "@/lib/whiteboard/model";
import {
  hasBoard,
  lastBoard,
  listBoards,
  loadBoard,
  rememberLast,
  renameBoard,
  saveBoard,
  type BoardMeta,
} from "@/lib/whiteboard/storage";
import type { Say } from "./boardState";

function firstBoard(): string {
  const last = lastBoard();
  const known = listBoards();
  if (last && known.some((b) => b.id === last)) return last;
  if (known[0]) return known[0].id;
  const id = newId();
  saveBoard(id, [], "My first board");
  return id;
}

export type Dispatch = (action: HistoryAction) => void;

export function useBoardDocument(say: Say) {
  const [boardId, setBoardId] = useState<string>(firstBoard);
  const [boards, setBoards] = useState<BoardMeta[]>(() => listBoards());
  const [hist, dispatch] = useReducer(historyReducer, boardId, (id: string) => historyOf(loadBoard(id)));
  const [draft, setDraft] = useState<El[] | null>(null);
  const draftRef = useRef<El[] | null>(null);
  const setLive = useCallback((next: El[] | null) => {
    draftRef.current = next;
    setDraft(next);
  }, []);
  const loaded = useRef<El[] | null>(hist.present);
  const presentRef = useRef(hist.present);
  const boardRef = useRef(boardId);
  const lastTouch = useRef<Touch | null>(null);

  useEffect(() => {
    presentRef.current = hist.present;
  });

  const apply = useCallback((next: El[]) => dispatch({ type: "apply", next }), []);
  const applyCoalesced = useCallback((key: string, next: El[]) => {
    const now = Date.now();
    const merge = mergesWith(lastTouch.current, key, now);
    lastTouch.current = { key, t: now };
    dispatch({ type: "coalesce", next, merge });
  }, []);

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
    const flush = () => saveBoard(boardId, presentRef.current);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [boardId]);

  useEffect(() => {
    boardRef.current = boardId;
  }, [boardId]);

  const switchTo = useCallback((id: string) => {
    const prev = boardRef.current;
    if (prev !== id && hasBoard(prev) && loaded.current !== presentRef.current) saveBoard(prev, presentRef.current);
    setBoards(listBoards());
    const els0 = loadBoard(id);
    loaded.current = els0;
    boardRef.current = id;
    setBoardId(id);
    dispatch({ type: "reset", present: els0 });
  }, []);

  const storeBoard = useCallback((els: El[], name: string) => {
    const id = newId();
    saveBoard(id, els, name);
    setBoards(listBoards());
    return id;
  }, []);

  const refreshBoards = useCallback(() => setBoards(listBoards()), []);

  const rename = useCallback(
    (name: string) => {
      renameBoard(boardId, name);
      setBoards(listBoards());
    },
    [boardId]
  );

  return {
    boardId,
    boards,
    hist,
    dispatch,
    els: draft ?? hist.present,
    draft,
    draftRef,
    setLive,
    apply,
    applyCoalesced,
    switchTo,
    storeBoard,
    refreshBoards,
    rename,
  };
}
