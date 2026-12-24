const TEXT_INPUTS = new Set(["", "text", "search", "email", "url", "tel", "password", "number"]);

export function typingInField(e: Event): boolean {
  const t = e.target as HTMLElement | null;
  if (!t) return false;
  if (t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable) return true;
  return t.tagName === "INPUT" && TEXT_INPUTS.has((t as HTMLInputElement).type);
}

export function ownsKey(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  if (!t || t === document.body) return false;
  const control = t.closest("button, a, input, [role=menuitem], [role=tab]");
  if (!control) return false;
  if (e.key === " " || e.key === "Enter") return true;
  return t.tagName === "INPUT" && typeof e.key === "string" && e.key.startsWith("Arrow");
}
