import type { RefObject } from "react";
import type { Camera } from "@/lib/whiteboard/camera";
import type { El, ExtraShape, History, Style, Tool } from "@/lib/whiteboard/model";

export interface BoardState {
  els: El[];
  sel: Set<string>;
  cam: Camera;
  tool: Tool;
  style: Style;
  hist: History;
  grid: boolean;
  editing: string | null;
  snapStep: number;
  extraShape: ExtraShape;
  walking: boolean;
}

export type BoardStateRef = RefObject<BoardState>;

export type Say = (text: string) => void;
