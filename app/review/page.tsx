import type { Metadata } from "next";
import { ReviewView } from "@/app/review/ReviewView";
import { chapterCatalog } from "@/lib/chapterCatalog";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Review",
  description: "Chapters you read a while ago, resurfaced before you forget them.",
  path: "/review",
  index: false,
});

export default function ReviewPage() {
  return <ReviewView chapters={chapterCatalog()} />;
}
