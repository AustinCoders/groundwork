import { loadTopicPool } from "../lib/topicPool";
const pool = await loadTopicPool(process.argv[2]);
for (const q of (pool?.questions ?? []) as any[]) {
  if (q.kind !== "single") continue;
  console.log("##", q.id, "answer", q.answer);
  for (const c of q.choices) console.log(" ", c.id, c.text.length, c.text);
}
