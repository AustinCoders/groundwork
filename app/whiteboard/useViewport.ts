import { useCallback, useEffect, useRef, useState } from "react";
import {
  centreOf,
  fitCamera,
  homeCamera,
  screenToWorld,
  scrollBy,
  wheelZoomFactor,
  zoomAround,
  type Camera,
} from "@/lib/whiteboard/camera";
import type { Box, Point } from "@/lib/whiteboard/model";

export type ZoomAt = (factor: number, clientX?: number, clientY?: number) => void;
export type FitTo = (b: Box | null, tight?: boolean) => void;

export function useViewport() {
  const [cam, setCam] = useState<Camera>(homeCamera);
  const [size, setSize] = useState({ w: 1000, h: 700 });
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const camRef = useRef(cam);

  useEffect(() => {
    camRef.current = cam;
  });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toWorld = useCallback(
    (clientX: number, clientY: number): Point =>
      screenToWorld(camRef.current, svgRef.current!.getBoundingClientRect(), clientX, clientY),
    []
  );

  const viewCentre = useCallback((): Point => {
    const r = svgRef.current?.getBoundingClientRect();
    return centreOf(camRef.current, r?.width ?? 0, r?.height ?? 0);
  }, []);

  const zoomAt = useCallback<ZoomAt>((factor, clientX, clientY) => {
    setCam((c) => {
      const r = svgRef.current?.getBoundingClientRect();
      const sx = clientX !== undefined && r ? clientX - r.left : (r?.width ?? 0) / 2;
      const sy = clientY !== undefined && r ? clientY - r.top : (r?.height ?? 0) / 2;
      return zoomAround(c, factor, sx, sy);
    });
  }, []);

  const fitTo = useCallback<FitTo>((b, tight = false) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!b || !r) return setCam(homeCamera());
    setCam(fitCamera(b, r.width, r.height, tight));
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) zoomAt(wheelZoomFactor(e.deltaY), e.clientX, e.clientY);
      else setCam((c) => scrollBy(c, e.deltaX, e.deltaY));
    }
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  return { cam, setCam, size, svgRef, wrapRef, toWorld, viewCentre, zoomAt, fitTo };
}
