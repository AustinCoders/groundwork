import { TOUR_PROMPT_DELAY_MS, isInteracting } from "@/components/tour/tourRules";

export function whenLoaded(run: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastInput = Number.NEGATIVE_INFINITY;
  const noteInput = () => {
    lastInput = Date.now();
  };
  const attempt = () => {
    const active = document.activeElement as HTMLElement | null;
    if (
      isInteracting(
        active && {
          tagName: active.tagName,
          role: active.getAttribute("role"),
          isContentEditable: active.isContentEditable,
        },
        Date.now() - lastInput
      )
    ) {
      timer = setTimeout(attempt, TOUR_PROMPT_DELAY_MS);
      return;
    }
    run();
  };
  const arm = () => {
    timer = setTimeout(attempt, TOUR_PROMPT_DELAY_MS);
  };
  window.addEventListener("keydown", noteInput, true);
  window.addEventListener("pointerdown", noteInput, true);
  if (document.readyState === "complete") arm();
  else window.addEventListener("load", arm, { once: true });
  return () => {
    window.removeEventListener("keydown", noteInput, true);
    window.removeEventListener("pointerdown", noteInput, true);
    window.removeEventListener("load", arm);
    clearTimeout(timer);
  };
}

export function afterFirstScroll(run: () => void): () => void {
  const once = () => {
    window.removeEventListener("scroll", once);
    run();
  };
  window.addEventListener("scroll", once, { passive: true });
  return () => window.removeEventListener("scroll", once);
}
