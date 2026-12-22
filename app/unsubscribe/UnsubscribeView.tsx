"use client";

import Link from "next/link";
import { useState } from "react";
import s from "@/components/study/study.module.css";
import { call } from "@/lib/account/social";
import { isPlainObject } from "@/lib/storage";

type State = "idle" | "busy" | "done" | "all" | "missing" | "error";

export function UnsubscribeView({ token }: { token: string }) {
  const [state, setState] = useState<State>(token ? "idle" : "missing");
  const [error, setError] = useState("");

  const stop = async (kind: "weekly" | "all") => {
    setState("busy");
    const res = await call("email_unsubscribe", { token, kind }, (d) =>
      isPlainObject(d) && typeof d.status === "string" ? d.status : ""
    );
    if (!res.ok) {
      setError(res.error);
      setState("error");
    } else if (res.value === "ok") setState(kind === "all" ? "all" : "done");
    else setState("missing");
  };

  return (
    <div className={s.page}>
      <div className={`${s.narrow} ${s.panel} ${s.stack}`}>
        <p className={s.kicker}>Emails</p>
        {state === "done" || state === "all" ? (
          <>
            <h1 className={s.heading}>You are unsubscribed</h1>
            <p className={s.lead}>
              {state === "all"
                ? "Groundwork will not email you about reviews, your plan or new features. Sign-in emails still arrive when you ask for one."
                : "No more weekly review emails. Other email choices are unchanged."}
            </p>
            <div className={s.row}>
              {state === "done" && (
                <button type="button" className={s.btn} onClick={() => stop("all")}>
                  Stop every email
                </button>
              )}
              <Link href="/account" className={s.btnGhost}>
                Email settings
              </Link>
            </div>
          </>
        ) : state === "missing" ? (
          <>
            <h1 className={s.heading}>This link does not work</h1>
            <p className={s.lead}>
              It may be cut short or from an old email. Sign in and turn emails off in your account settings instead.
            </p>
            <div className={s.row}>
              <Link href="/account" className={s.btnPrimary}>
                Email settings
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1 className={s.heading}>Stop the weekly email?</h1>
            <p className={s.lead}>
              One click and the Monday review email stops. You can turn it back on in account settings.
            </p>
            <div className={s.row}>
              <button type="button" className={s.btnPrimary} disabled={state === "busy"} onClick={() => stop("weekly")}>
                {state === "busy" ? "Stopping…" : "Stop weekly emails"}
              </button>
              <button type="button" className={s.btnGhost} disabled={state === "busy"} onClick={() => stop("all")}>
                Stop every email
              </button>
            </div>
            {state === "error" && (
              <p className={s.status} role="alert">
                {error} Try again in a moment.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
