import json
import os
import re
import sys
from pathlib import Path

REPO = Path(os.environ.get("GW_REPO", Path(__file__).resolve().parent.parent))
TOPIC = sys.argv[1]
IDS = sys.argv[2:]
WORK = Path(os.environ.get("GW_WORK", "/tmp/rework"))


def camel(name):
    parts = re.split(r"[^a-zA-Z0-9]+", name)
    return parts[0] + "".join(p[:1].upper() + p[1:] for p in parts[1:])


TOPIC_CAMEL = camel(TOPIC)
NOTES = REPO / "content" / f"{TOPIC}-notes.ts"
PRACTICE = REPO / "content" / "practice" / f"{TOPIC}.ts"
SOURCES = REPO / "content" / "sources" / f"{TOPIC}.ts"


def js(value):
    return json.dumps(value, ensure_ascii=False)


def render_exercise(ex):
    out = "  {\n"
    for key in ["id", "chapter", "level", "title", "brief", "starter"]:
        out += f"    {key}: {js(ex[key])},\n"
    out += "    hints: [\n" + "".join(f"      {js(h)},\n" for h in ex["hints"]) + "    ],\n"
    out += f"    solution: {js(ex['solution'])},\n"
    out += "    tests: [\n" + "".join(
        f"      {{ name: {js(t['name'])}, body: {js(t['body'])} }},\n" for t in ex["tests"]
    ) + "    ],\n"
    out += "  },\n"
    return out


def ensure_practice():
    if PRACTICE.exists():
        return
    PRACTICE.write_text(f'import type {{ Exercise }} from "../types";\n\nexport const {TOPIC_CAMEL}Practice: Exercise[] = [\n];\n')
    registry = REPO / "content" / "practice.ts"
    text = registry.read_text()
    text = text.replace(
        'import { company3 } from "./practice/company3";\n',
        f'import {{ company3 }} from "./practice/company3";\nimport {{ {TOPIC_CAMEL}Practice }} from "./practice/{TOPIC}";\n',
    )
    closing = text.index("\n];", text.index("export const practice"))
    text = text[:closing] + f"\n  ...{TOPIC_CAMEL}Practice," + text[closing:]
    if f"...{TOPIC_CAMEL}Practice," not in text:
        raise SystemExit(f"could not add {TOPIC_CAMEL}Practice to content/practice.ts")
    registry.write_text(text)


def ensure_sources():
    if SOURCES.exists():
        return
    SOURCES.write_text(f'import type {{ TopicSources }} from "./types";\n\nexport const {TOPIC_CAMEL}Sources: TopicSources = {{\n}};\n')
    index = REPO / "content" / "sources" / "index.ts"
    text = index.read_text()
    text = text.replace(
        'import type { ChapterSource, TopicSources } from "./types";',
        f'import {{ {TOPIC_CAMEL}Sources }} from "./{TOPIC}";\nimport type {{ ChapterSource, TopicSources }} from "./types";',
    )
    text = text.replace("  git: gitSources,\n", f'  git: gitSources,\n  "{TOPIC}": {TOPIC_CAMEL}Sources,\n')
    index.write_text(text)


def add_exercises(added):
    text = PRACTICE.read_text()
    for ex in added:
        if f'id: "{ex["id"]}"' in text:
            continue
        close = text.rstrip().rfind("];")
        text = text[:close] + render_exercise(ex) + text[close:]
    PRACTICE.write_text(text)


def set_sources(chapter_id, sources):
    text = SOURCES.read_text()
    if f'"{chapter_id}": [' in text:
        return
    body = "".join(
        "    {\n"
        f"      label: {js(s['label'])},\n"
        f"      url: {js(s['url'])},\n"
        f"      kind: {js(s['kind'])},\n"
        f"      backs: {js(s['backs'])},\n"
        "    },\n"
        for s in sources
    )
    close = text.rstrip().rfind("};")
    text = text[:close] + f'  "{chapter_id}": [\n{body}  ],\n' + text[close:]
    SOURCES.write_text(text)


def register_pool(chapter_id):
    path = REPO / "lib" / "topicPool.ts"
    text = path.read_text()
    line = f'  ["{chapter_id}", () => import("@/content/{TOPIC}/quiz/{chapter_id}")],\n'
    if line not in text:
        text = text.replace("]);\n\nexport function topicPoolChapterIds", line + "]);\n\nexport function topicPoolChapterIds", 1)
        path.write_text(text)


def replace_stub(chapter_id, export_name):
    text = NOTES.read_text()
    pattern = re.compile(r'\n    \{\n      id: "' + re.escape(chapter_id) + r'",\n.*?\n      body: "",\n    \},', re.S)
    if not pattern.search(text):
        if export_name in text:
            return
        raise SystemExit(f"stub for {chapter_id} not found in {NOTES.name}")
    text = pattern.sub(f"\n    {export_name},", text, count=1)
    import_line = f'import {{ {export_name} }} from "./{TOPIC}/{chapter_id}";\n'
    text = text.replace('import type { NotesFile } from "./types";\n', 'import type { NotesFile } from "./types";\n' + import_line, 1)
    NOTES.write_text(text)


ensure_practice()
ensure_sources()
for chapter_id in IDS:
    folder = WORK / chapter_id
    chapter = (folder / "chapter.ts").read_text()
    chapter = re.sub(r'from "[^"]*content/types"', 'from "../types"', chapter)
    export_name = re.search(r"export const (\w+)", chapter).group(1)
    (REPO / "content" / TOPIC).mkdir(exist_ok=True)
    (REPO / "content" / TOPIC / f"{chapter_id}.ts").write_text(chapter)
    quiz = (folder / "quiz.ts").read_text()
    quiz = re.sub(r'from "[^"]*content/quiz-types"', 'from "../../quiz-types"', quiz)
    (REPO / "content" / TOPIC / "quiz").mkdir(exist_ok=True)
    (REPO / "content" / TOPIC / "quiz" / f"{chapter_id}.ts").write_text(quiz)
    register_pool(chapter_id)
    replace_stub(chapter_id, export_name)
    add_exercises(json.loads((folder / "exercises.json").read_text()) if (folder / "exercises.json").exists() else [])
    set_sources(chapter_id, json.loads((folder / "sources.json").read_text()))
    print("merged", chapter_id, "as", export_name)
