import type { ExtraShape, Style, Tool } from "@/lib/whiteboard/model";

export interface ToolDef {
  tool: Tool;
  label: string;
  key: string;
}

export const TOOL_GROUPS: ToolDef[][] = [
  [
    { tool: "select", label: "Select", key: "V" },
    { tool: "hand", label: "Hand (pan)", key: "H" },
  ],
  [
    { tool: "pen", label: "Pen", key: "P" },
    { tool: "highlighter", label: "Highlighter", key: "M" },
    { tool: "laser", label: "Laser pointer", key: "K" },
  ],
  [
    { tool: "line", label: "Line", key: "L" },
    { tool: "arrow", label: "Arrow", key: "A" },
    { tool: "rect", label: "Rectangle", key: "R" },
    { tool: "ellipse", label: "Ellipse", key: "O" },
    { tool: "diamond", label: "Diamond", key: "D" },
  ],
  [
    { tool: "text", label: "Text", key: "T" },
    { tool: "sticky", label: "Sticky note", key: "N" },
    { tool: "eraser", label: "Eraser", key: "E" },
  ],
];

export const TOOLS = TOOL_GROUPS.flat();

export const SHAPE_NAMES: Record<ExtraShape, string> = {
  triangle: "Triangle",
  hexagon: "Hexagon",
  star: "Star",
  cylinder: "Cylinder (database)",
  parallelogram: "Parallelogram (input/output)",
  cloud: "Cloud",
};

export const DRAWING: Tool[] = ["select", "hand", "eraser", "laser"];

export function toolForKey(key: string): Tool | null {
  return TOOLS.find((t) => t.key.toLowerCase() === key)?.tool ?? null;
}

export function keepsSelection(tool: Tool): boolean {
  return tool === "select" || tool === "hand";
}

export function highlighterStyle(s: Style): Style {
  return {
    ...s,
    stroke: s.stroke === "ink" ? "yellow" : s.stroke,
    width: Math.max(12, s.width * 5),
    opacity: 0.35,
    dash: "solid",
  };
}

export function toolCursor(tool: Tool, spaceHeld: boolean): string {
  if (spaceHeld || tool === "hand") return "grab";
  if (tool === "select") return "default";
  if (tool === "eraser") return "cell";
  if (tool === "laser") return "none";
  return "crosshair";
}

export function styleControls(
  selected: number,
  tool: Tool,
  small: boolean,
  styleOpen: boolean
): { chip: boolean; panel: boolean } {
  return {
    chip: !styleOpen && (selected === 0 ? !DRAWING.includes(tool) : small),
    panel: styleOpen ? selected > 0 || !DRAWING.includes(tool) : selected > 0 && !small,
  };
}
