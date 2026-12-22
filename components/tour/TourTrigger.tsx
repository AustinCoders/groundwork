"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType } from "react";
import { readTour, rememberTourSeen } from "@/components/tour/tourStore";
import { TOUR_OPEN_EVENT, isTourPage, shouldOfferTour } from "@/components/tour/tourRules";
import { afterFirstScroll, whenLoaded } from "@/components/tour/whenLoaded";
import { TourPill } from "./TourPill";

type Mode = "prompt" | "tour";
type HostProps = { mode: Mode; onStart: () => void; onClose: () => void };

const PHONE = "(max-width: 640px)";

let shownThisLoad = false;

export function TourTrigger({ covers }: { covers: string[] }) {
  const pathname = usePathname();
  const onTourPage = isTourPage(pathname, covers);
  const [mode, setMode] = useState<Mode | null>(null);
  const [pill, setPill] = useState(false);
  const [host, setHost] = useState<{ Host: ComponentType<HostProps> } | null>(null);

  useEffect(() => {
    if (!shouldOfferTour({ pathname, covers, seen: readTour() !== null, shownThisLoad })) return;
    let stopWaiting = () => {};
    const offer = (phone: boolean) => {
      if (shownThisLoad || document.querySelector("[aria-modal=true]")) return;
      shownThisLoad = true;
      if (phone) setPill(true);
      else setMode((current) => current ?? "prompt");
    };
    const stopLoading = whenLoaded(() => {
      if (window.matchMedia(PHONE).matches) stopWaiting = afterFirstScroll(() => offer(true));
      else offer(false);
    });
    return () => {
      stopLoading();
      stopWaiting();
    };
  }, [pathname, covers]);

  useEffect(() => {
    const open = () => setMode("tour");
    window.addEventListener(TOUR_OPEN_EVENT, open);
    return () => window.removeEventListener(TOUR_OPEN_EVENT, open);
  }, []);

  useEffect(() => {
    if (mode && !host) import("@/components/tour/TourHost").then((loaded) => setHost({ Host: loaded.default }));
  }, [mode, host]);

  if (pill && !mode && onTourPage)
    return (
      <TourPill
        onOpen={() => {
          setPill(false);
          setMode("prompt");
        }}
        onDismiss={() => {
          rememberTourSeen();
          setPill(false);
        }}
      />
    );
  if (!mode || !host || (mode === "prompt" && !onTourPage)) return null;
  return <host.Host mode={mode} onStart={() => setMode("tour")} onClose={() => setMode(null)} />;
}
