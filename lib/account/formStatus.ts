import { useReducer } from "react";

export interface FormMessage {
  ok: boolean;
  text: string;
}

export interface FormStatus {
  tried: boolean;
  busy: boolean;
  message: FormMessage | null;
}

export type FormStatusEvent =
  | { type: "try" }
  | { type: "start" }
  | { type: "finish"; message: FormMessage; resetTried?: boolean }
  | { type: "clear" };

export const FORM_IDLE: FormStatus = { tried: false, busy: false, message: null };

export function formStatusReducer(state: FormStatus, event: FormStatusEvent): FormStatus {
  switch (event.type) {
    case "try":
      return state.tried ? state : { ...state, tried: true };
    case "start":
      return { ...state, busy: true };
    case "finish":
      return { tried: event.resetTried ? false : state.tried, busy: false, message: event.message };
    case "clear":
      return state.message === null ? state : { ...state, message: null };
  }
}

export function resultMessage(result: { ok: true } | { ok: false; error: string }, okText: string): FormMessage {
  return result.ok ? { ok: true, text: okText } : { ok: false, text: result.error };
}

export function useFormStatus() {
  return useReducer(formStatusReducer, FORM_IDLE);
}
