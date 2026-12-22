"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { isEditableTarget, isMenuShortcut } from "@/lib/menuShortcut";
import "@/components/AppearancePicker.module.css";
import "@/components/account/account.module.css";
import "@/components/SiteDrawer.module.css";
import "@/components/ui/menuKit.module.css";

const MENU_BUTTON = "button[data-menu-button]";

const loadPanel = () => import("@/components/SiteDrawer");
const SiteDrawerPanel = dynamic(() => loadPanel().then((m) => m.SiteDrawerPanel), { ssr: false });

function whenIdle(run: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(run, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }
  const timer = setTimeout(run, 2500);
  return () => clearTimeout(timer);
}

export function SiteDrawer({
  open,
  onClose: closeMenu,
  reading = false,
}: {
  open: boolean;
  onClose: () => void;
  reading?: boolean;
}) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [searchOnOpen, setSearchOnOpen] = useState(false);
  const onClose = useCallback(() => {
    setSearchOnOpen(false);
    closeMenu();
  }, [closeMenu]);

  useEffect(() => {
    let cancel = () => {};
    const start = () => {
      cancel = whenIdle(() => void loadPanel());
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      cancel();
    };
  }, []);

  useEffect(() => {
    function onShortcut(e: KeyboardEvent) {
      if (!isMenuShortcut(e) || isEditableTarget(e.target)) return;
      if (open) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (document.querySelector("[aria-modal=true]")) return;
      const button = document.querySelector<HTMLButtonElement>(MENU_BUTTON);
      if (!button) return;
      e.preventDefault();
      setSearchOnOpen(true);
      button.focus();
      button.click();
    }
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      const field = e.target as HTMLInputElement | null;
      if (field?.type === "search" && field.value) return;
      if ((e.target as HTMLElement | null)?.closest?.("[role=listbox], [data-radix-popper-content-wrapper]")) return;
      e.stopPropagation();
      onClose();
    }
    document.addEventListener("keydown", onKey, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  if (!open) return null;
  return <SiteDrawerPanel onClose={onClose} reading={reading} searchRef={searchRef} searchOnOpen={searchOnOpen} />;
}
