import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { chapters, notesHref } from "@/lib/content";
import { topics } from "@/lib/topics";
import {
  TOPICS_WITH_OWN_ROUTES,
  sharedChapterTopicIds,
  sharedRouteTopicIds,
  topicChapterRouteParams,
  topicCoverParams,
  topicSearchIndexParams,
} from "@/components/reader/topicRoutes";

const appFolders = new Set(
  readdirSync(join(process.cwd(), "app"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
);

describe("the shared topic routes under app/[topic]", () => {
  it("serve no topic that also has a folder of its own, which would shadow the dynamic segment", () => {
    for (const id of sharedRouteTopicIds()) expect(appFolders.has(id), `app/${id}`).toBe(false);
  });

  it("leave every topic with its own routes to its folder", () => {
    for (const id of TOPICS_WITH_OWN_ROUTES) {
      expect(appFolders.has(id), `app/${id}`).toBe(true);
      expect(sharedRouteTopicIds()).not.toContain(id);
    }
  });

  it("route every topic with notes, either through the shared segment or its own folder", () => {
    const shared = new Set(sharedRouteTopicIds());
    for (const t of topics().filter((x) => x.notes)) {
      expect(shared.has(t.id) || appFolders.has(notesHref(t.id).slice(1)), t.id).toBe(true);
    }
  });

  it("prerender a cover per shared topic and a chapter page per chapter of those topics", () => {
    expect(topicCoverParams()).toEqual(sharedRouteTopicIds().map((topic) => ({ topic })));
    const pairs = topicChapterRouteParams().map((p) => `${p.topic}/${p.chapter}`);
    expect(new Set(pairs).size).toBe(pairs.length);
    const expected = sharedRouteTopicIds().reduce((sum, id) => sum + chapters(id).length, 0);
    expect(pairs.length).toBe(expected);
  });

  it("build a search index only for shared topics that have chapters", () => {
    expect(topicSearchIndexParams()).toEqual(sharedChapterTopicIds().map((topic) => ({ topic })));
    for (const id of sharedChapterTopicIds()) expect(chapters(id).length, id).toBeGreaterThan(0);
  });
});
