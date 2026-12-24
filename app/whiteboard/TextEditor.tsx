import { useEffect, useRef, useState } from "react";
import type { Camera } from "@/lib/whiteboard/camera";
import { colour, CSS_PALETTE, textBox } from "@/lib/whiteboard/geometry";
import { bounds, labelPoint, type El } from "@/lib/whiteboard/model";
import styles from "./whiteboard.module.css";

export function TextEditor({ el, cam, onDone }: { el: El; cam: Camera; onDone: (text: string) => void }) {
  const [text, setText] = useState(el.text ?? "");
  const ref = useRef<HTMLTextAreaElement>(null);
  const arrow = el.kind === "arrow";
  const b = bounds(el);
  const boxed = el.kind !== "text";
  const fit = el.kind === "text" || arrow ? textBox(text || " ", el.style.fontSize) : { w: b.w, h: b.h };
  const width = Math.max(60, fit.w + 24);
  const height = Math.max(fit.h, el.style.fontSize * 1.6);
  const mid = arrow ? labelPoint(el, text) : null;
  const left = mid ? el.x + mid[0] - width / 2 : b.x;
  const top = mid ? el.y + mid[1] - height / 2 : b.y;
  const done = useRef(false);
  const finish = (value: string) => {
    if (done.current) return;
    done.current = true;
    onDone(value);
  };
  useEffect(() => {
    const node = ref.current;
    node?.focus();
    node?.select();
    const raf = requestAnimationFrame(() => {
      if (node && document.activeElement !== node) node.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <textarea
      ref={ref}
      className={styles.editor}
      data-boxed={boxed || undefined}
      aria-label="Text"
      value={text}
      spellCheck={false}
      style={{
        left: (left + cam.x) * cam.zoom,
        top: (top + cam.y) * cam.zoom,
        width: width * cam.zoom,
        height: height * cam.zoom,
        fontSize: el.style.fontSize * cam.zoom,
        color: el.kind === "sticky" ? "var(--wb-ink)" : colour(el.style.stroke, CSS_PALETTE),
        textAlign: boxed && el.kind !== "sticky" ? "center" : "left",
      }}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => finish(text)}
      onKeyDown={(e) => {
        if (e.key === "Escape" || ((e.metaKey || e.ctrlKey) && e.key === "Enter")) {
          e.preventDefault();
          finish(text);
        }
      }}
    />
  );
}
