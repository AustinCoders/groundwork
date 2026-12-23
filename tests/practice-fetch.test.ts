import { describe, expect, it } from "vitest";
import { GET, generateStaticParams } from "@/app/api/practice/[id]/route";
import { exercises } from "@/lib/content";
import { practiceExerciseUrl, readPracticeExercise } from "@/lib/practiceFetch";

const all = exercises();

describe("practice exercise route", () => {
  it("prerenders one file per exercise", () => {
    expect(generateStaticParams().map((p) => p.id)).toEqual(all.map((ex) => ex.id));
  });

  it("returns one exercise that reads back unchanged", async () => {
    const ex = all[0];
    const res = await GET(new Request("http://x"), { params: Promise.resolve({ id: ex.id }) });
    expect(res.status).toBe(200);
    expect(readPracticeExercise(await res.json())).toEqual(ex);
  });

  it("answers 404 for an unknown id", async () => {
    const res = await GET(new Request("http://x"), { params: Promise.resolve({ id: "no-such-exercise" }) });
    expect(res.status).toBe(404);
  });
});

describe("readPracticeExercise", () => {
  it("accepts every exercise after a JSON round trip", () => {
    for (const ex of all) expect(readPracticeExercise(JSON.parse(JSON.stringify(ex)))).toEqual(ex);
  });

  it("rejects payloads that are not exercises", () => {
    const ex = JSON.parse(JSON.stringify(all[0]));
    expect(readPracticeExercise(null)).toBeNull();
    expect(readPracticeExercise({ error: "not_found" })).toBeNull();
    expect(readPracticeExercise({ ...ex, level: "expert" })).toBeNull();
    expect(readPracticeExercise({ ...ex, tests: [{ name: "a" }] })).toBeNull();
    expect(readPracticeExercise({ ...ex, hints: [1] })).toBeNull();
  });

  it("encodes the id into the route path", () => {
    expect(practiceExerciseUrl("a b/c")).toBe("/api/practice/a%20b%2Fc");
  });
});
