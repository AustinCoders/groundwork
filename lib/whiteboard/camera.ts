import type { Box, Point } from "@/lib/whiteboard/model";

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

export interface ScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Pinch {
  dist: number;
  mid: Point;
  cam: Camera;
}

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 5;
export const ZOOM_STEP = 1.2;

export function homeCamera(): Camera {
  return { x: 0, y: 0, zoom: 1 };
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

export function screenToWorld(
  cam: Camera,
  rect: Pick<ScreenRect, "left" | "top">,
  clientX: number,
  clientY: number
): Point {
  return [(clientX - rect.left) / cam.zoom - cam.x, (clientY - rect.top) / cam.zoom - cam.y];
}

export function centreOf(cam: Camera, width: number, height: number): Point {
  return [width / 2 / cam.zoom - cam.x, height / 2 / cam.zoom - cam.y];
}

export function zoomAround(cam: Camera, factor: number, sx: number, sy: number): Camera {
  const zoom = clampZoom(cam.zoom * factor);
  const wx = sx / cam.zoom - cam.x;
  const wy = sy / cam.zoom - cam.y;
  return { zoom, x: sx / zoom - wx, y: sy / zoom - wy };
}

export function fitCamera(b: Box, width: number, height: number, tight = false): Camera {
  const [mx, my] = tight ? [48, 60] : [160, 200];
  const zoom = clampZoom(Math.min(width / (b.w + mx), height / (b.h + my), tight ? 1.2 : 2));
  return { zoom, x: width / zoom / 2 - (b.x + b.w / 2), y: height / zoom / 2 - (b.y + b.h / 2) };
}

export function panFrom(start: Camera, dx: number, dy: number): Camera {
  return { ...start, x: start.x + dx / start.zoom, y: start.y + dy / start.zoom };
}

export function scrollBy(cam: Camera, deltaX: number, deltaY: number): Camera {
  return { ...cam, x: cam.x - deltaX / cam.zoom, y: cam.y - deltaY / cam.zoom };
}

export function wheelZoomFactor(deltaY: number): number {
  return Math.exp(-deltaY * 0.01);
}

export function pinchStart(a: Point, b: Point, cam: Camera): Pinch {
  return { dist: Math.hypot(a[0] - b[0], a[1] - b[1]), mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], cam };
}

export function pinchCamera(start: Pinch, a: Point, b: Point, rect: Pick<ScreenRect, "left" | "top">): Camera {
  const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const zoom = clampZoom((start.cam.zoom * dist) / Math.max(1, start.dist));
  const wx = (start.mid[0] - rect.left) / start.cam.zoom - start.cam.x;
  const wy = (start.mid[1] - rect.top) / start.cam.zoom - start.cam.y;
  return { zoom, x: (mid[0] - rect.left) / zoom - wx, y: (mid[1] - rect.top) / zoom - wy };
}

export function visibleBox(cam: Camera, size: { w: number; h: number }): Box {
  return { x: -cam.x, y: -cam.y, w: size.w / cam.zoom, h: size.h / cam.zoom };
}

export function paddedBox(visible: Box, zoom: number): Box {
  const pad = 200 / zoom;
  return { x: visible.x - pad, y: visible.y - pad, w: visible.w + pad * 2, h: visible.h + pad * 2 };
}

export function tooBigToSee(b: Box, zoom: number, width: number, height: number): boolean {
  return b.w * zoom > width - 80 || b.h * zoom > height - 160;
}
