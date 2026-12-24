import { useCallback, useEffect, useRef, useState } from "react";
import { emailKey } from "@/lib/account/authFlow";
import { emailProblem } from "@/lib/account/errors";
import { emailStatus, type EmailStatus } from "@/lib/account/session";

const LOOKUP_DELAY_MS = 650;

export function useEmailLookup(active: boolean, key: string) {
  const [lookup, setLookup] = useState<{ email: string; result: EmailStatus } | null>(null);
  const known = useRef(new Map<string, EmailStatus>());

  const lookUp = useCallback(async (address: string): Promise<EmailStatus> => {
    const wanted = emailKey(address);
    const cached = known.current.get(wanted);
    if (cached) return cached;
    const result = await emailStatus(wanted);
    if (result.status !== "unknown") known.current.set(wanted, result);
    setLookup((now) => (now?.email === wanted && now.result === result ? now : { email: wanted, result }));
    return result;
  }, []);

  const remember = useCallback((address: string, result: EmailStatus) => {
    known.current.set(address, result);
    setLookup({ email: address, result });
  }, []);

  useEffect(() => {
    if (!active || emailProblem(key)) return;
    const cached = known.current.get(key);
    if (cached) {
      setLookup((now) => (now?.email === key ? now : { email: key, result: cached }));
      return;
    }
    const id = window.setTimeout(() => void lookUp(key), LOOKUP_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [active, key, lookUp]);

  const status = lookup && lookup.email === key ? lookup.result : null;
  return { status, lookUp, remember };
}
