"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { run, startRepo } from "@/lib/play/git/commands";
import { evaluate } from "@/lib/play/git/goals";
import { layout } from "@/lib/play/git/layout";
import { describeRepo } from "@/lib/play/git/repo";
import type { Graph, GraphNode, GraphPoint, Repo, Scenario } from "@/lib/play/git/types";
import playerStyles from "./player.module.css";
import styles from "./gitSandbox.module.css";

const LANE_COLOURS = 6;
const RADIUS = 17;
const MIN_COLUMN = 60;
const CHAR_WIDTH = 7;
const PILL_HEIGHT = 18;
const PILL_STEP = 22;
const HEAD_BAND = 34;
const SIDE = 14;
const MAX_ENTRIES = 60;

type Entry = { id: number; command: string; output: string[]; ok: boolean };

type Pill = { text: string; kind: "branch" | "current" | "tag" };

function laneClass(lane: number): string {
  return styles[`lane${lane % LANE_COLOURS}`];
}

function pillWidth(text: string): number {
  return Math.ceil(text.length * CHAR_WIDTH) + 16;
}

function headText(graph: Graph): string {
  return graph.detached ? "HEAD (detached)" : `HEAD → ${graph.current}`;
}

function pillsOf(node: GraphNode, graph: Graph): Pill[] {
  return [
    ...node.branches.map((name): Pill => ({
      text: name,
      kind: !graph.detached && name === graph.current ? "current" : "branch",
    })),
    ...node.tags.map((name): Pill => ({ text: `tag: ${name}`, kind: "tag" })),
  ];
}

function measure(graph: Graph) {
  const xs: number[] = [];
  let x = SIDE;
  for (const node of graph.nodes) {
    const texts = [...pillsOf(node, graph).map((pill) => pill.text), ...(node.head ? [headText(graph)] : [])];
    const width = Math.max(MIN_COLUMN, ...texts.map((text) => pillWidth(text) + 10));
    xs[node.column] = x + width / 2;
    x += width;
  }
  const pills = Array.from({ length: graph.lanes }, () => 0);
  for (const node of graph.nodes) pills[node.lane] = Math.max(pills[node.lane], pillsOf(node, graph).length);
  const ys: number[] = [];
  let y = 0;
  pills.forEach((count, lane) => {
    ys[lane] = y + HEAD_BAND + RADIUS;
    y += HEAD_BAND + RADIUS * 2 + 10 + count * PILL_STEP;
  });
  return { xs, ys, width: x + SIDE, height: y };
}

function edgePath(points: GraphPoint[], xs: number[], ys: number[]): string {
  const [first, ...rest] = points.map((point) => [xs[point.column], ys[point.lane]] as const);
  let path = `M${first[0]} ${first[1]}`;
  let [fromX, fromY] = first;
  for (const [x, y] of rest) {
    if (y === fromY) path += ` L${x} ${y}`;
    else {
      const middle = (fromX + x) / 2;
      path += ` C${middle} ${fromY} ${middle} ${y} ${x} ${y}`;
    }
    [fromX, fromY] = [x, y];
  }
  return path;
}

function CommitGraph({ repo, labelId }: { repo: Repo; labelId: string }) {
  const graph = useMemo(() => layout(repo), [repo]);
  const { xs, ys, width, height } = useMemo(() => measure(graph), [graph]);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const headNode = graph.nodes.find((node) => node.head);
  const headX = headNode ? xs[headNode.column] : null;
  const reachable = new Map(graph.nodes.map((node) => [node.id, node.reachable]));

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || headX === null) return;
    const margin = 90;
    if (headX + margin > scroller.scrollLeft + scroller.clientWidth) {
      scroller.scrollLeft = headX + margin - scroller.clientWidth;
    } else if (headX - margin < scroller.scrollLeft) {
      scroller.scrollLeft = Math.max(0, headX - margin);
    }
  }, [headX, width]);

  return (
    <div ref={scrollerRef} className={styles.scroller} role="region" aria-labelledby={labelId} tabIndex={0}>
      {graph.nodes.length ? (
        <svg
          className={styles.graph}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={describeRepo(repo)}
        >
          {graph.edges.map((edge) => (
            <path
              key={`${edge.from}-${edge.to}`}
              className={`${styles.edge} ${laneClass(edge.lane)}`}
              data-orphan={!reachable.get(edge.to)}
              d={edgePath(edge.points, xs, ys)}
            />
          ))}
          {graph.nodes.map((node) => {
            const x = xs[node.column];
            const y = ys[node.lane];
            return (
              <g
                key={node.id}
                className={`${styles.commit} ${laneClass(node.lane)}`}
                data-commit={node.id}
                data-head={node.head}
                data-orphan={!node.reachable}
              >
                <title>{`${node.id}: ${node.message}${node.reachable ? "" : " (no branch or tag reaches it now)"}`}</title>
                {node.head && <circle className={styles.halo} cx={x} cy={y} r={RADIUS + 5} />}
                <circle className={styles.dot} cx={x} cy={y} r={RADIUS} />
                <text className={styles.dotText} x={x} y={y}>
                  {node.id}
                </text>
                {pillsOf(node, graph).map((pill, index) => {
                  const pillWide = pillWidth(pill.text);
                  const top = y + RADIUS + 8 + index * PILL_STEP;
                  return (
                    <g key={pill.text} className={styles.pill} data-kind={pill.kind}>
                      <rect x={x - pillWide / 2} y={top} width={pillWide} height={PILL_HEIGHT} rx={PILL_HEIGHT / 2} />
                      <text className={styles.pillText} x={x} y={top + PILL_HEIGHT / 2}>
                        {pill.text}
                      </text>
                    </g>
                  );
                })}
                {node.head && (
                  <g className={styles.headPill}>
                    <line x1={x} y1={y - RADIUS - 11} x2={x} y2={y - RADIUS - 5} />
                    <rect
                      x={x - pillWidth(headText(graph)) / 2}
                      y={y - RADIUS - 11 - PILL_HEIGHT}
                      width={pillWidth(headText(graph))}
                      height={PILL_HEIGHT}
                      rx={4}
                    />
                    <text className={styles.pillText} x={x} y={y - RADIUS - 11 - PILL_HEIGHT / 2}>
                      {headText(graph)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      ) : (
        <p className={styles.empty}>{describeRepo(repo)}</p>
      )}
    </div>
  );
}

export function GitSandbox({ scenario }: { scenario: Scenario }) {
  const { title, task, hint, setup, checks, solution } = scenario;
  const initial = useMemo(() => startRepo(setup), [setup]);
  const [repo, setRepo] = useState(initial);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [recall, setRecall] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [command, setCommand] = useState("");
  const [answerShown, setAnswerShown] = useState(false);
  const nextEntry = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const keysId = useId();
  const graphLabelId = useId();
  const answerId = useId();
  const goal = useMemo(() => evaluate(repo, checks), [repo, checks]);
  const passedCount = goal.results.filter((result) => result.passed).length;

  useLayoutEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [entries]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = command.trim();
    setCommand("");
    setRecall(null);
    setDraft("");
    if (!typed) return;
    setHistory((earlier) => (earlier.at(-1) === typed ? earlier : [...earlier, typed]));
    if (typed === "clear") {
      setEntries([]);
      return;
    }
    const result = run(repo, typed);
    setRepo(result.repo);
    const entry = { id: nextEntry.current++, command: typed, output: result.output, ok: result.ok };
    setEntries((earlier) => [...earlier, entry].slice(-MAX_ENTRIES));
  }

  function recallCommand(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp" && history.length) {
      event.preventDefault();
      if (recall === null) setDraft(command);
      const index = recall === null ? history.length - 1 : Math.max(0, recall - 1);
      setRecall(index);
      setCommand(history[index]);
    } else if (event.key === "ArrowDown" && recall !== null) {
      event.preventDefault();
      const index = recall + 1;
      if (index >= history.length) {
        setRecall(null);
        setCommand(draft);
      } else {
        setRecall(index);
        setCommand(history[index]);
      }
    }
  }

  function reset() {
    setRepo(initial);
    setEntries([]);
    setRecall(null);
    setCommand("");
  }

  return (
    <div className={`${playerStyles.player} ${styles.sandbox}`} role="group" aria-label={`${title}, a Git sandbox`}>
      <div className={styles.brief}>
        <p className={styles.title}>{title}</p>
        <p className={styles.task}>{task}</p>
        <p className={styles.hint}>
          <strong>Hint:</strong> {hint}
        </p>
      </div>

      <div className={styles.goal}>
        <p className={styles.badge} data-passed={goal.passed} role="status">
          {goal.passed ? "Goal met. Well done!" : `Goal: ${passedCount} of ${goal.results.length} done`}
        </p>
        <ul className={styles.checks} aria-label="What the goal checks">
          {goal.results.map((result) => (
            <li key={result.label} data-passed={result.passed}>
              <span className={styles.mark} aria-hidden="true">
                {result.passed ? "✓" : "○"}
              </span>
              <span>
                <span className="visually-hidden">{result.passed ? "Done: " : "Not yet: "}</span>
                {result.label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className={playerStyles.label} id={graphLabelId}>
          Commit graph
        </p>
        <CommitGraph repo={repo} labelId={graphLabelId} />
        <ul className={styles.legend}>
          <li data-key="head">filled: the commit HEAD is on</li>
          <li data-key="orphan">dashed: no branch or tag reaches it</li>
        </ul>
      </div>

      <div className={styles.terminal}>
        <div ref={logRef} className={styles.log} role="log" aria-label="Terminal output" tabIndex={0}>
          {entries.length ? (
            entries.map((entry) => (
              <div key={entry.id} className={styles.entry}>
                <div className={styles.command}>
                  <span className={styles.dollar} aria-hidden="true">
                    ${" "}
                  </span>
                  <span className="visually-hidden">You ran: </span>
                  {entry.command}
                </div>
                {entry.output.length > 0 && (
                  <div className={styles.output} data-ok={entry.ok}>
                    {!entry.ok && <span className="visually-hidden">Error: </span>}
                    {entry.output.join("\n")}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className={styles.welcome}>
              Type a git command below and press Enter. Type help to list what works here.
            </p>
          )}
        </div>
        <form className={styles.prompt} onSubmit={submit}>
          <label className={styles.inputLabel} htmlFor={inputId}>
            Git command
          </label>
          <div className={styles.inputRow}>
            <div className={styles.field}>
              <span className={styles.dollar} aria-hidden="true">
                $
              </span>
              <input
                id={inputId}
                className={styles.input}
                type="text"
                value={command}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                aria-describedby={keysId}
                onChange={(event) => setCommand(event.target.value)}
                onKeyDown={recallCommand}
              />
            </div>
            <button type="submit" className={playerStyles.button}>
              Run
            </button>
          </div>
          <p id={keysId} className={styles.keys}>
            Enter runs the command. Up and Down bring back earlier ones.
          </p>
        </form>
      </div>

      <div className={playerStyles.controls}>
        <button type="button" className={playerStyles.button} onClick={reset}>
          Reset
        </button>
        <button
          type="button"
          className={playerStyles.button}
          aria-expanded={answerShown}
          aria-controls={answerId}
          onClick={() => setAnswerShown((shown) => !shown)}
        >
          {answerShown ? "Hide the answer" : "Show the answer"}
        </button>
      </div>

      <div id={answerId} className={styles.answer} hidden={!answerShown}>
        <p>One way to solve it, a command at a time:</p>
        <ol>
          {solution.map((step, index) => (
            <li key={index}>
              <code>{step}</code>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
