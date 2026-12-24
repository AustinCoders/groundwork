import { useRef, type ReactNode, type RefObject } from "react";
import { useScrollRegions } from "@/components/reader/scrollRegions";
import { ConsoleView } from "@/components/practice/ConsoleView";
import { CopyButton } from "@/components/practice/CopyButton";
import { DebugPanel } from "@/components/practice/DebugPanel";
import { PagePreview, ProblemList, RunHistory, StdinField } from "@/components/practice/PlaygroundViews";
import { ResultsPanel } from "@/components/practice/ResultsPanel";
import type { EditorProblem } from "@/lib/editor/tools";
import {
  consoleText,
  hasError,
  runStatusState,
  runStatusText,
  showsRunStatus,
  stdinLineCount,
  type ConsolePhase,
  type DebugRun,
  type OutputTab,
} from "@/lib/practice/consoleOutput";
import { allPassed, scoreText } from "@/lib/practice/results";
import type { NeighbourLink } from "@/lib/practiceLinks";
import type { RunRecord } from "@/lib/runHistory";
import type { RunnerOutputEntry, RunnerTestResult } from "@/lib/runner";

function TabButton({
  id,
  label,
  active,
  onSelect,
  count,
  tone = "",
}: {
  id: OutputTab;
  label: string;
  active: OutputTab;
  onSelect: (id: OutputTab) => void;
  count?: ReactNode;
  tone?: string;
}) {
  return (
    <button
      className={`tab${active === id ? " is-active" : ""}`}
      id={`tab-${id}`}
      type="button"
      role="tab"
      aria-selected={active === id}
      aria-controls={`view-${id}`}
      onClick={() => onSelect(id)}
    >
      {label}
      {count !== undefined && (
        <>
          {" "}
          <span className={`tab__count${tone}`} id={`${id}-count`}>
            {count}
          </span>
        </>
      )}
    </button>
  );
}

function View({
  id,
  active,
  extra = "",
  viewRef,
  children,
}: {
  id: OutputTab;
  active: OutputTab;
  extra?: string;
  viewRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div
      ref={viewRef}
      className={`panel__view${extra}${active === id ? " is-active" : ""}`}
      id={`view-${id}`}
      role="tabpanel"
    >
      {children}
    </div>
  );
}

export function OutputPanel({
  lines,
  phase,
  runMs,
  activeTab: tab,
  playground,
  runnable,
  hasPage,
  previewDoc,
  previewRun,
  pageFrameRef,
  debugRun,
  problems,
  runs,
  stdin,
  testResults,
  skipped,
  next,
  onSelectTab: select,
  onClear,
  onShowDebugLine,
  onPreviewTab,
  onReveal,
  onOpenRun,
  onStdin,
}: {
  lines: RunnerOutputEntry[];
  phase: ConsolePhase;
  runMs: number | null;
  activeTab: OutputTab;
  playground: boolean;
  runnable: boolean;
  hasPage: boolean;
  previewDoc: string | null;
  previewRun: number;
  pageFrameRef: RefObject<HTMLIFrameElement | null>;
  debugRun: DebugRun | null;
  problems: EditorProblem[];
  runs: RunRecord[];
  stdin: string;
  testResults: RunnerTestResult[] | null;
  skipped: number;
  next: NeighbourLink | null;
  onSelectTab: (tab: OutputTab) => void;
  onClear: () => void;
  onShowDebugLine: (line: number | null) => void;
  onPreviewTab: () => void;
  onReveal: (p: EditorProblem) => void;
  onOpenRun: (run: RunRecord) => void;
  onStdin: (value: string) => void;
}) {
  const consolePanel = useRef<HTMLDivElement>(null);
  const outputPanel = useRef<HTMLDivElement>(null);
  useScrollRegions(consolePanel, lines);
  useScrollRegions(
    outputPanel,
    `${tab}:${lines.length}:${testResults?.length ?? "none"}:${problems.length}:${runs.length}:${debugRun ? 1 : 0}`
  );
  const errored = hasError(lines);
  const testsTone = testResults ? (allPassed(testResults) ? " is-pass" : " is-fail") : "";

  return (
    <section className="panel">
      <div className="panel__tabs">
        <div className="panel__tablist" role="tablist" aria-label="Output">
          <TabButton id="console" label="Console" active={tab} onSelect={select} count={lines.length} />
          {debugRun && (
            <TabButton id="debug" label="Debug" active={tab} onSelect={select} count={debugRun.trace.steps.length} />
          )}
          <TabButton
            id="problems"
            label="Problems"
            active={tab}
            onSelect={select}
            count={problems.length}
            tone={problems.some((p) => p.severity === "error") ? " is-fail" : ""}
          />
          {playground && <TabButton id="history" label="History" active={tab} onSelect={select} count={runs.length} />}
          {playground && (
            <TabButton id="input" label="Input" active={tab} onSelect={select} count={stdinLineCount(stdin)} />
          )}
          {playground && hasPage && <TabButton id="preview" label="Preview" active={tab} onSelect={onPreviewTab} />}
          {!playground && (
            <TabButton
              id="tests"
              label="Test Result"
              active={tab}
              onSelect={select}
              count={testResults ? scoreText(testResults) : "—"}
              tone={testsTone}
            />
          )}
        </div>
        <span className="ed__spacer" style={{ flex: 1 }} />
        {playground && runnable && showsRunStatus(phase) && (
          <span className="run-status" data-state={runStatusState(phase, errored)} aria-live="polite">
            {runStatusText(phase, errored, runMs)}
          </span>
        )}
        {playground && lines.length > 0 && <CopyButton onCopy={() => consoleText(lines)} label="Copy output" />}
        <button className="btn btn--ghost" id="clear-console" type="button" onClick={onClear}>
          Clear
        </button>
      </div>

      <div className="panel__body" ref={outputPanel} data-scroll-region="Output">
        {debugRun && (
          <View id="debug" active={tab}>
            {tab === "debug" && (
              <DebugPanel
                key={debugRun.trace.steps.length + ":" + debugRun.output.length}
                trace={debugRun.trace}
                output={debugRun.output}
                onLine={onShowDebugLine}
              />
            )}
          </View>
        )}
        <View id="console" active={tab} viewRef={consolePanel}>
          <ConsoleView lines={lines} phase={phase} />
        </View>
        {playground && hasPage && (
          <View id="preview" active={tab} extra=" panel__view--preview">
            <PagePreview doc={previewDoc} run={previewRun} frameRef={pageFrameRef} />
          </View>
        )}
        {playground && (
          <View id="input" active={tab}>
            <StdinField stdin={stdin} onChange={onStdin} />
          </View>
        )}
        {playground && (
          <View id="history" active={tab}>
            <RunHistory runs={runs} onOpen={onOpenRun} />
          </View>
        )}
        <View id="problems" active={tab}>
          <ProblemList problems={problems} onReveal={onReveal} />
        </View>
        <View id="tests" active={tab}>
          <ResultsPanel results={testResults} skipped={skipped} next={next} />
        </View>
      </div>
    </section>
  );
}
