import { useCallback, useEffect, useRef, useState } from "react";
import type { Point } from "@/lib/whiteboard/model";
import { laserPathOf } from "@/lib/whiteboard/view";

interface LaserPoint {
  x: number;
  y: number;
  t: number;
}

const LASER_MS = 700;

export function useLaser() {
  const [laser, setLaser] = useState<LaserPoint[]>([]);
  const laserRef = useRef<LaserPoint[]>([]);
  const laserFrame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(laserFrame.current), []);

  const addLaser = useCallback((p: Point) => {
    laserRef.current.push({ x: p[0], y: p[1], t: performance.now() });
    if (laserFrame.current) return;
    const tick = () => {
      const now = performance.now();
      laserRef.current = laserRef.current.filter((q) => now - q.t < LASER_MS);
      setLaser(laserRef.current.slice());
      laserFrame.current = laserRef.current.length ? requestAnimationFrame(tick) : 0;
    };
    laserFrame.current = requestAnimationFrame(tick);
  }, []);

  return { laserPath: laserPathOf(laser), addLaser };
}
