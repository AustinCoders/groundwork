import { useEffect, useState } from "react";
import { canRemoveMethod, methodRows, methodStatus } from "@/lib/account/accountPage";
import { useAsyncAction } from "@/lib/account/asyncAction";
import { authProviders, type OAuthProviderId } from "@/lib/account/config";
import { linkedIdentities, linkProvider, unlinkProvider, type LinkedIdentity } from "@/lib/account/session";
import { EmailForm, PasswordForm } from "./CredentialForms";
import { Panel } from "./Panel";
import styles from "./account.module.css";

function Methods() {
  const providers = authProviders();
  const [identities, setIdentities] = useState<LinkedIdentity[] | null>(null);
  const [reload, setReload] = useState(0);
  const { pending: busy, error, setPending, setError, run } = useAsyncAction<string>();

  useEffect(() => {
    let live = true;
    void linkedIdentities().then((result) => {
      if (!live) return;
      if (result.ok) setIdentities(result.value);
      else setError(result.error);
    });
    return () => {
      live = false;
    };
  }, [reload, setError]);

  async function connect(provider: OAuthProviderId) {
    setPending(provider);
    setError(null);
    const result = await linkProvider(provider);
    if (!result.ok) {
      setPending(null);
      setError(result.error);
    }
  }

  async function remove(provider: string) {
    const result = await run(provider, () => unlinkProvider(provider));
    if (result.ok) setReload((n) => n + 1);
  }

  const linked = identities ?? [];

  return (
    <div className={styles.card}>
      <ul className={styles.methods}>
        {methodRows(providers).map((row) => {
          const found = linked.some((item) => item.provider === row.id);
          return (
            <li key={row.id} className={styles.method}>
              <span>
                <strong>{row.name}</strong>
                <span className={styles.meta}>{methodStatus(row, identities)}</span>
              </span>
              {identities !== null && row.id !== "email" && !found && (
                <button
                  type="button"
                  className={styles.btn}
                  disabled={busy !== null}
                  onClick={() => void connect(row.id as OAuthProviderId)}
                >
                  {busy === row.id ? "Opening…" : "Connect"}
                </button>
              )}
              {canRemoveMethod(row, linked) && (
                <button
                  type="button"
                  className={`${styles.btn} ${styles.ghostDanger}`}
                  disabled={busy !== null}
                  onClick={() => void remove(row.id)}
                >
                  {busy === row.id ? "Removing…" : "Remove"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function SignInSection({ email, usesPassword }: { email: string; usesPassword: boolean }) {
  return (
    <Panel
      id="account-sign-in"
      title="Ways to sign in"
      sub="Connect Google or GitHub to the same account, change your email, or set a password."
    >
      <div className={styles.split}>
        <Methods />
        <div className={styles.stack}>
          <EmailForm current={email} />
          <PasswordForm setting={!usesPassword} />
        </div>
      </div>
    </Panel>
  );
}
