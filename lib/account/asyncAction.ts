import { useCallback, useMemo, useReducer } from "react";

export const ACTION_FALLBACK_ERROR = "Something went wrong. Try again.";

export interface ActionOutcome {
  ok: boolean;
  error?: string;
}

export interface AsyncActionState<L extends string> {
  pending: L | null;
  error: string | null;
}

export type AsyncActionEvent<L extends string> =
  | { type: "start"; label: L }
  | { type: "finish"; outcome: ActionOutcome }
  | { type: "pending"; label: L | null }
  | { type: "error"; error: string | null };

export function asyncActionReducer<L extends string>(
  state: AsyncActionState<L>,
  event: AsyncActionEvent<L>
): AsyncActionState<L> {
  switch (event.type) {
    case "start":
      return { pending: event.label, error: null };
    case "finish":
      return {
        pending: null,
        error: event.outcome.ok ? state.error : (event.outcome.error ?? ACTION_FALLBACK_ERROR),
      };
    case "pending":
      return state.pending === event.label ? state : { ...state, pending: event.label };
    case "error":
      return state.error === event.error ? state : { ...state, error: event.error };
  }
}

export interface AsyncAction<L extends string> {
  pending: L | null;
  error: string | null;
  setPending: (label: L | null) => void;
  setError: (error: string | null) => void;
  run: <R extends ActionOutcome>(label: L, task: () => Promise<R>) => Promise<R>;
}

const IDLE = { pending: null, error: null };

export function useAsyncAction<L extends string = "busy">(): AsyncAction<L> {
  const [state, dispatch] = useReducer(asyncActionReducer<L>, IDLE);
  const setPending = useCallback((label: L | null) => dispatch({ type: "pending", label }), []);
  const setError = useCallback((error: string | null) => dispatch({ type: "error", error }), []);
  const run = useCallback(async <R extends ActionOutcome>(label: L, task: () => Promise<R>): Promise<R> => {
    dispatch({ type: "start", label });
    const outcome = await task();
    dispatch({ type: "finish", outcome });
    return outcome;
  }, []);
  return useMemo(
    () => ({ pending: state.pending, error: state.error, setPending, setError, run }),
    [state, setPending, setError, run]
  );
}
