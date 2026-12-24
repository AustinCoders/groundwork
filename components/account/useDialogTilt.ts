import { useEffect, useRef, type PointerEvent, type RefObject } from "react";

const TILT_LIMIT = 0.5;

export function useDialogTilt(ref: RefObject<HTMLDialogElement | null>) {
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef(0);
  const frozenUntil = useRef(0);

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  function resetTilt() {
    pointer.current = null;
    if (ref.current) delete ref.current.dataset.tilt;
    ref.current?.style.removeProperty("--px");
    ref.current?.style.removeProperty("--py");
  }

  function freeze(ms: number) {
    frozenUntil.current = performance.now() + ms;
  }

  function tilt(e: PointerEvent<HTMLDialogElement>, active: boolean) {
    const dialog = ref.current;
    if (!dialog || !active || e.pointerType !== "mouse" || performance.now() < frozenUntil.current) return;
    const x = (e.clientX - dialog.offsetLeft) / dialog.offsetWidth - 0.5;
    const y = (e.clientY - dialog.offsetTop) / dialog.offsetHeight - 0.5;
    const outside = Math.abs(x) > TILT_LIMIT || Math.abs(y) > TILT_LIMIT;
    pointer.current = outside ? null : { x, y };
    if (frame.current) return;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0;
      const at = pointer.current;
      if (at) {
        dialog.dataset.tilt = "";
        dialog.style.setProperty("--px", at.x.toFixed(3));
        dialog.style.setProperty("--py", at.y.toFixed(3));
      } else {
        resetTilt();
      }
    });
  }

  return { tilt, resetTilt, freeze };
}
