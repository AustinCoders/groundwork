import { GIT_CHAPTERS } from "@/content/git-body";
import { CERT_TRACKS, type CertTrack } from "@/lib/certificates";
import { chapterMetas, notesHref } from "@/lib/content";
import { GIT_PROGRESS_PREFIX } from "@/lib/gitSeries";
import { topicStats } from "@/lib/topicStats";

export function certTracks(): CertTrack[] {
  const stats = topicStats();
  return CERT_TRACKS.map((track) => {
    const chapters =
      track.topic === "git"
        ? GIT_CHAPTERS.map((s) => GIT_PROGRESS_PREFIX + s.id)
        : chapterMetas(track.topic)
            .filter((c) => c.ready)
            .map((c) => c.id);
    return {
      id: track.id,
      title: track.title,
      href: track.topic === "git" ? "/git" : notesHref(track.topic),
      chapters,
      minutes: stats[track.topic]?.minutes ?? 0,
    };
  });
}
