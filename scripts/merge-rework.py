import json
import re
import sys
from pathlib import Path

import os
REPO = Path(os.environ.get("GW_REPO", Path(__file__).resolve().parent.parent))
TOPIC = sys.argv[1]
IDS = sys.argv[2:]

PRACTICE_DIR = REPO / "content" / "practice"
PRACTICE_FILES = sorted([*PRACTICE_DIR.glob(f"{TOPIC}.ts"), *PRACTICE_DIR.glob(f"{TOPIC}-*.ts")])
NEW_EXERCISE_FILE = {
    "js": PRACTICE_DIR / "js-fundamentals.ts",
    "react": PRACTICE_DIR / "react.ts",
}


def scan_object(text, start):
    depth = 0
    i = start
    quote = None
    while i < len(text):
        c = text[i]
        if quote:
            if c == "\\":
                i += 2
                continue
            if c == quote:
                quote = None
        elif c in "\"'`":
            quote = c
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i + 1
        i += 1
    raise ValueError("unbalanced object")


def find_exercise(text, ex_id):
    m = re.search(r'\bid: "' + re.escape(ex_id) + r'",', text)
    if not m:
        return None
    open_at = text.rfind("{", 0, m.start())
    end = scan_object(text, open_at)
    if text[end:end + 1] == ",":
        end += 1
    return open_at, end


def render_exercise(ex):
    js = lambda v: json.dumps(v, ensure_ascii=False)
    out = "{\n"
    for key in ["id", "chapter", "level", "title", "brief", "starter"]:
        out += f"    {key}: {js(ex[key])},\n"
    out += "    hints: [\n" + "".join(f"      {js(h)},\n" for h in ex["hints"]) + "    ],\n"
    out += f"    solution: {js(ex['solution'])},\n"
    out += "    tests: [\n" + "".join(
        f"      {{ name: {js(t['name'])}, body: {js(t['body'])} }},\n" for t in ex["tests"]
    ) + "    ],\n"
    if ex.get("kind"):
        out += f"    kind: {js(ex['kind'])},\n"
    out += "  },"
    return out


def merge_exercises(chapter_id, added):
    texts = {p: p.read_text() for p in PRACTICE_FILES}
    for ex in added:
        placed = False
        for path, text in texts.items():
            span = find_exercise(text, ex["id"])
            if span:
                texts[path] = text[: span[0]] + render_exercise(ex) + text[span[1]:]
                placed = True
                break
        if not placed:
            target = NEW_EXERCISE_FILE[TOPIC]
            text = texts[target]
            close = text.rstrip().rfind("];")
            texts[target] = text[:close].rstrip() + "\n  " + render_exercise(ex) + "\n" + text[close:]
    for path, text in texts.items():
        path.write_text(text)


def merge_sources(chapter_id, sources):
    path = REPO / "content" / "sources" / f"{TOPIC}.ts"
    text = path.read_text()
    key_pattern = re.compile(r'\n  (?:"' + re.escape(chapter_id) + r'"|' + re.escape(chapter_id) + r'): \[')
    m = key_pattern.search(text)
    js = lambda v: json.dumps(v, ensure_ascii=False)
    body = "".join(
        "    {\n"
        f"      label: {js(s['label'])},\n"
        f"      url: {js(s['url'])},\n"
        f"      kind: {js(s['kind'])},\n"
        f"      backs: {js(s['backs'])},\n"
        "    },\n"
        for s in sources
    )
    key = f'"{chapter_id}"' if "-" in chapter_id else chapter_id
    entry = f"\n  {key}: [\n{body}  ],"
    if m:
        start = m.start()
        end = text.index("\n  ],", m.end()) + len("\n  ],")
        text = text[:start] + entry + text[end:]
    else:
        close = text.rstrip().rfind("};")
        text = text[:close].rstrip() + entry + "\n" + text[close:]
    path.write_text(text)


def register_pool(chapter_id):
    path = REPO / "lib" / "topicPool.ts"
    text = path.read_text()
    line = f'  ["{chapter_id}", () => import("@/content/{TOPIC}/quiz/{chapter_id}")],\n'
    if line in text:
        return
    text = text.replace("]);\n\nexport function topicPoolChapterIds", line + "]);\n\nexport function topicPoolChapterIds", 1)
    path.write_text(text)


def register_play(examples):
    path = REPO / "lib" / "play" / "closure" / "examples.ts"
    text = path.read_text()
    js = lambda v: json.dumps(v, ensure_ascii=False)
    for ex in examples:
        if f'id: "{ex["id"]}"' in text:
            continue
        source = ex["source"].replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
        block = f"  {{\n    id: {js(ex['id'])},\n    title: {js(ex['title'])},\n    source: `{source}`,\n  }},\n"
        close = text.rstrip().rfind("];")
        text = text[:close] + block + text[close:]
    path.write_text(text)


for chapter_id in IDS:
    folder = Path("/tmp/rework") / chapter_id
    chapter = (folder / "chapter.ts").read_text()
    chapter = re.sub(r'from "[^"]*content/types"', 'from "../types"', chapter)
    (REPO / "content" / TOPIC / f"{chapter_id}.ts").write_text(chapter)
    quiz = (folder / "quiz.ts").read_text()
    quiz = re.sub(r'from "[^"]*content/quiz-types"', 'from "../../quiz-types"', quiz)
    (REPO / "content" / TOPIC / "quiz").mkdir(exist_ok=True)
    (REPO / "content" / TOPIC / "quiz" / f"{chapter_id}.ts").write_text(quiz)
    register_pool(chapter_id)
    added = json.loads((folder / "exercises.json").read_text()) if (folder / "exercises.json").exists() else []
    merge_exercises(chapter_id, added)
    merge_sources(chapter_id, json.loads((folder / "sources.json").read_text()))
    if (folder / "play.json").exists():
        register_play(json.loads((folder / "play.json").read_text()))
    print("merged", chapter_id, "exercises", len(added))
