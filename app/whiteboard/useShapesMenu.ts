import { useEffect, useRef, useState } from "react";

export function useShapesMenu() {
  const [shapesOpen, setShapesOpen] = useState(false);
  const shapesRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!shapesOpen) return;
    function onDown(e: PointerEvent) {
      if (!shapesRef.current?.contains(e.target as Node)) setShapesOpen(false);
    }
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [shapesOpen]);
  return { shapesOpen, setShapesOpen, shapesRef };
}
