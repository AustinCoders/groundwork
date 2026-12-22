import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { pageMetadata } from "@/lib/metadata";
import { AskView } from "./AskView";

export const metadata: Metadata = pageMetadata({
  title: "Ask a question",
  description: "Ask the Groundwork community a developer question.",
  path: "/questions/ask",
  index: false,
});

export default function AskPage() {
  return (
    <PageFrame
      title="Ask"
      mark="?"
      accent="orange"
      layout="reader"
      back={{ href: "/questions", label: "Questions" }}
      skipLabel="Skip to the form"
    >
      <AskView />
    </PageFrame>
  );
}
