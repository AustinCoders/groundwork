import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");

const PANEL_FILES = [
  "components/SiteDrawer.tsx",
  "components/menu/Appearance.tsx",
  "components/menu/ContinueCard.tsx",
  "components/menu/Fold.tsx",
  "components/menu/QuickActions.tsx",
  "components/menu/Shortcuts.tsx",
  "components/menu/Topics.tsx",
  "components/ui/MenuKit.tsx",
  "components/AppearancePicker.tsx",
  "components/account/AccountChip.tsx",
];

function stylesheets(file: string): string[] {
  const dir = file.split("/").slice(0, -1);
  return [...read(file).matchAll(/from "([^"]+\.module\.css)"/g)].map(([, spec]) => {
    if (spec.startsWith("@/")) return spec.slice(2);
    const parts = [...dir];
    for (const piece of spec.split("/")) {
      if (piece === "..") parts.pop();
      else if (piece !== ".") parts.push(piece);
    }
    return parts.join("/");
  });
}

describe("the lazily loaded menu", () => {
  const shell = read("components/SiteDrawerShell.tsx");

  it("loads the panel with a dynamic import and keeps the shortcut in the shell", () => {
    expect(shell).toContain('import("@/components/SiteDrawer")');
    expect(shell).toContain("isMenuShortcut");
    expect(shell).not.toMatch(/from "@\/components\/SiteDrawer"/);
  });

  it("ships every stylesheet the panel uses with the page, so a lazy chunk never opens unstyled", () => {
    const needed = new Set(PANEL_FILES.flatMap(stylesheets));
    for (const sheet of needed) expect(shell, sheet).toContain(`import "@/${sheet}";`);
  });
});
