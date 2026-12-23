import { describe, expect, it } from "vitest";
import {
  centreOf,
  clampZoom,
  fitCamera,
  homeCamera,
  MAX_ZOOM,
  MIN_ZOOM,
  panFrom,
  paddedBox,
  pinchCamera,
  pinchStart,
  screenToWorld,
  scrollBy,
  tooBigToSee,
  visibleBox,
  wheelZoomFactor,
  zoomAround,
} from "@/lib/whiteboard/camera";

describe("the whiteboard camera", () => {
  it("maps a screen point to the board and back through the centre", () => {
    const cam = { x: 10, y: -20, zoom: 2 };
    expect(screenToWorld(cam, { left: 100, top: 50 }, 300, 250)).toEqual([90, 120]);
    expect(centreOf(cam, 800, 600)).toEqual([190, 170]);
    expect(centreOf(homeCamera(), 800, 600)).toEqual([400, 300]);
  });

  it("keeps the zoom between its limits", () => {
    expect(clampZoom(0.01)).toBe(MIN_ZOOM);
    expect(clampZoom(50)).toBe(MAX_ZOOM);
    expect(clampZoom(1.5)).toBe(1.5);
  });

  it("zooms around a fixed screen point", () => {
    const cam = { x: 0, y: 0, zoom: 1 };
    const next = zoomAround(cam, 2, 200, 100);
    expect(next.zoom).toBe(2);
    const before = screenToWorld(cam, { left: 0, top: 0 }, 200, 100);
    const after = screenToWorld(next, { left: 0, top: 0 }, 200, 100);
    expect(after).toEqual(before);
    expect(zoomAround({ x: 0, y: 0, zoom: 4 }, 10, 0, 0).zoom).toBe(MAX_ZOOM);
  });

  it("fits a box with margins and caps the zoom, tighter on request", () => {
    const loose = fitCamera({ x: 0, y: 0, w: 100, h: 100 }, 1000, 1000);
    expect(loose.zoom).toBe(2);
    expect(centreOf(loose, 1000, 1000)).toEqual([50, 50]);
    expect(fitCamera({ x: 0, y: 0, w: 100, h: 100 }, 1000, 1000, true).zoom).toBe(1.2);
    expect(fitCamera({ x: 0, y: 0, w: 1840, h: 800 }, 1000, 1000).zoom).toBe(0.5);
  });

  it("pans by screen pixels at the zoom the gesture started with", () => {
    expect(panFrom({ x: 5, y: 5, zoom: 2 }, 20, -10)).toEqual({ x: 15, y: 0, zoom: 2 });
    expect(scrollBy({ x: 0, y: 0, zoom: 2 }, 20, 40)).toEqual({ x: -10, y: -20, zoom: 2 });
    expect(wheelZoomFactor(0)).toBe(1);
    expect(wheelZoomFactor(100)).toBeLessThan(1);
  });

  it("pinches around the fingers' midpoint", () => {
    const start = pinchStart([100, 100], [200, 100], homeCamera());
    expect(start).toEqual({ dist: 100, mid: [150, 100], cam: homeCamera() });
    const cam = pinchCamera(start, [50, 100], [250, 100], { left: 0, top: 0 });
    expect(cam.zoom).toBe(2);
    expect(screenToWorld(cam, { left: 0, top: 0 }, 150, 100)).toEqual([150, 100]);
  });

  it("knows what part of the board is on screen", () => {
    const visible = visibleBox({ x: -100, y: -50, zoom: 2 }, { w: 800, h: 600 });
    expect(visible).toEqual({ x: 100, y: 50, w: 400, h: 300 });
    expect(paddedBox(visible, 2)).toEqual({ x: 0, y: -50, w: 600, h: 500 });
    expect(tooBigToSee({ x: 0, y: 0, w: 1000, h: 10 }, 1, 1000, 800)).toBe(true);
    expect(tooBigToSee({ x: 0, y: 0, w: 100, h: 100 }, 1, 1000, 800)).toBe(false);
  });
});
