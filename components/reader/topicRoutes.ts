import { chapters, notesHref } from "@/lib/content";
import { topics } from "@/lib/topics";

export const TOPICS_WITH_OWN_ROUTES = ["architecture", "dsa", "git", "interview", "react", "system-design"];

export function sharedRouteTopicIds(): string[] {
  return topics()
    .filter((t) => t.notes && notesHref(t.id) === `/${t.id}` && !TOPICS_WITH_OWN_ROUTES.includes(t.id))
    .map((t) => t.id);
}

export function sharedChapterTopicIds(): string[] {
  return sharedRouteTopicIds().filter((id) => chapters(id).length > 0);
}

export function topicCoverParams() {
  return sharedRouteTopicIds().map((topic) => ({ topic }));
}

export function topicChapterRouteParams() {
  return sharedChapterTopicIds().flatMap((topic) => chapters(topic).map((ch) => ({ topic, chapter: ch.id })));
}

export function topicSearchIndexParams() {
  return sharedChapterTopicIds().map((topic) => ({ topic }));
}
