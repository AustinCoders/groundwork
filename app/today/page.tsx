import type { Metadata } from "next";
import { TodayView } from "@/app/today/TodayView";
import { pageMetadata } from "@/lib/metadata";
import { baseTracks } from "@/lib/profile/roleTracks";

export const metadata: Metadata = pageMetadata({
  title: "Today",
  description: "Your day on Groundwork: what is due, what to read next, and the classes, mocks and rounds coming up.",
  path: "/today",
  index: false,
});

export default function TodayPage() {
  return <TodayView tracks={baseTracks()} />;
}
