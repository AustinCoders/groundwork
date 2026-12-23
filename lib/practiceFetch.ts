import type { ExerciseTest, LevelId } from "@/content/types";
import type { PracticeExercise } from "@/lib/practiceFree";
import { isPlainObject } from "@/lib/storage";

const LEVELS: readonly LevelId[] = ["beginner", "intermediate", "advanced"];

const isText = (value: unknown): value is string => typeof value === "string";

function readTest(value: unknown): ExerciseTest | null {
  return isPlainObject(value) && isText(value.name) && isText(value.body)
    ? { name: value.name, body: value.body }
    : null;
}

export function readPracticeExercise(value: unknown): PracticeExercise | null {
  if (!isPlainObject(value)) return null;
  const { id, title, level, brief, starter, chapter, solution, kind } = value;
  if (!isText(id) || !isText(title) || !isText(brief) || !isText(starter)) return null;
  const knownLevel = LEVELS.find((l) => l === level);
  if (!knownLevel || !Array.isArray(value.hints) || !Array.isArray(value.tests)) return null;
  const tests = value.tests.map(readTest);
  if (!value.hints.every(isText) || tests.some((t) => t === null)) return null;
  return {
    id,
    title,
    level: knownLevel,
    brief,
    starter,
    chapter: isText(chapter) ? chapter : null,
    solution: isText(solution) ? solution : null,
    hints: value.hints,
    tests: tests.filter((t): t is ExerciseTest => t !== null),
    ...(kind === "function" || kind === "component" ? { kind } : {}),
  };
}

export const practiceExerciseUrl = (id: string) => `/api/practice/${encodeURIComponent(id)}`;

const loaded = new Map<string, Promise<PracticeExercise>>();

export function loadPracticeExercise(id: string): Promise<PracticeExercise> {
  let pending = loaded.get(id);
  if (!pending) {
    pending = fetch(practiceExerciseUrl(id))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: unknown) => readPracticeExercise(data) ?? Promise.reject(new Error("bad_exercise")))
      .catch((e: unknown) => {
        loaded.delete(id);
        throw e;
      });
    loaded.set(id, pending);
  }
  return pending;
}
