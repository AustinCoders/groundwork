import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { pageMetadata } from "@/lib/metadata";
import { MessagesView } from "./MessagesView";

export const metadata: Metadata = pageMetadata({
  title: "Messages",
  description: "Chat with your connections and study groups on Groundwork.",
  path: "/messages",
  index: false,
});

export default function MessagesPage() {
  return (
    <PageFrame
      title="Messages"
      mark="✉"
      accent="blue"
      layout="reader"
      back={{ href: "/people", label: "People" }}
      skipLabel="Skip to messages"
    >
      <MessagesView />
    </PageFrame>
  );
}
