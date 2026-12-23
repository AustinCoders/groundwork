import { isPlainObject } from "@/lib/storage";
import { friendlyAuthError } from "./errors";
import { connectAccount } from "./session";

export { UUID, text, when } from "./fields";

export type Result<T = void> = { ok: true; value: T } | { ok: false; error: string; code?: string };

export interface RpcProblem {
  error: string;
  code?: string;
}

export interface RpcError {
  code?: string;
  message?: string;
}

export interface ProblemRules {
  notReady?: { codes: readonly string[]; error: string };
  messages?: Record<string, string | RpcProblem>;
}

export type RpcCall = <T>(
  fn: string,
  args: Record<string, unknown> | undefined,
  read: (data: unknown) => T
) => Promise<Result<T>>;

export const NO_ACCOUNTS = "Accounts are not available right now.";

export const status = (data: unknown): string =>
  isPlainObject(data) && typeof data.status === "string" ? data.status : "";

export function problemReader(rules: ProblemRules): (error: RpcError) => RpcProblem {
  const messages = rules.messages ?? {};
  return (error) => {
    if (rules.notReady?.codes.includes(error.code ?? "")) return { error: rules.notReady.error, code: "not_ready" };
    const key = Object.keys(messages).find((k) => error.message?.includes(k));
    if (!key) return { error: friendlyAuthError(error) };
    const found = messages[key];
    return typeof found === "string" ? { error: found, code: key } : found;
  };
}

export function rpcCaller(problem: (error: RpcError) => RpcProblem): RpcCall {
  return async (fn, args, read) => {
    const db = await connectAccount();
    if (!db) return { ok: false, error: NO_ACCOUNTS };
    const { data, error } = args ? await db.rpc(fn, args) : await db.rpc(fn);
    if (error) return { ok: false, ...problem(error) };
    return { ok: true, value: read(data) };
  };
}
