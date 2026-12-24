import { useEffect, useRef, useState, type RefObject } from "react";
import type { RunOutput } from "@/components/practice/useRunOutput";
import type { Project } from "@/lib/playgroundProject";
import { readPreviewMessage } from "@/lib/practice/consoleOutput";
import { activeFileOf } from "@/lib/practice/projectOps";
import { buildPage, pageFor, PREVIEW_MESSAGE } from "@/lib/webPreview";

export function usePagePreview(output: RunOutput, projectRef: RefObject<Project | null>) {
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);
  const [previewRun, setPreviewRun] = useState(0);
  const pageFrameRef = useRef<HTMLIFrameElement | null>(null);

  function renderPreview() {
    const p = projectRef.current;
    const page = p ? pageFor(p.files, activeFileOf(p)) : null;
    if (!p || !page) return false;
    output.stop();
    output.begin();
    setPreviewDoc(buildPage(p.files, page));
    setPreviewRun((n) => n + 1);
    output.setActiveTab("preview");
    return true;
  }

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const message = readPreviewMessage(event.data, PREVIEW_MESSAGE);
      if (!message || event.source !== pageFrameRef.current?.contentWindow) return;
      if (message.kind === "ready") return output.markRan();
      output.append(message.entry);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  });

  return { previewDoc, previewRun, pageFrameRef, renderPreview };
}
