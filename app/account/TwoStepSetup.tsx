import { groupSecret } from "@/lib/account/accountPage";
import type { TwoStepController, TwoStepSetupState } from "./useTwoStep";
import styles from "./account.module.css";

function StepNo({ n }: { n: number }) {
  return (
    <span className={styles.stepNo} aria-hidden="true">
      {n}
    </span>
  );
}

export function TwoStepSetup({ setup, two }: { setup: TwoStepSetupState; two: TwoStepController }) {
  const { enrollment, code } = setup;
  return (
    <form
      className={styles.setup}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void two.confirm(code);
      }}
    >
      <div className={styles.qrSide}>
        <span
          className={styles.qr}
          role="img"
          aria-label="QR code to add Groundwork to your authenticator app"
          style={{ backgroundImage: `url("${enrollment.qr}")` }}
        />
        {enrollment.uri && (
          <a className={styles.openApp} href={enrollment.uri}>
            On this phone? Open it in your authenticator app
          </a>
        )}
      </div>
      <ol className={styles.setupSteps}>
        <li>
          <StepNo n={1} />
          <div>
            <p className={styles.stepTitle}>Open an authenticator app on your phone</p>
            <p className={styles.meta}>Google Authenticator, Microsoft Authenticator, Authy or 1Password all work.</p>
          </div>
        </li>
        <li>
          <StepNo n={2} />
          <div>
            <p className={styles.stepTitle}>Tap + in the app and scan the QR code</p>
            <p className={styles.meta}>Cannot scan it? Choose to enter a key instead and type this one:</p>
            <div className={styles.keyRow}>
              <code className={styles.secret}>{groupSecret(enrollment.secret)}</code>
              <button type="button" className={styles.smallBtn} onClick={() => void two.copyKey()}>
                {two.copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </li>
        <li>
          <StepNo n={3} />
          <div className={styles.codeStep}>
            <label className={styles.stepTitle} htmlFor="two-step-code">
              Type the 6&#8209;digit code it shows
            </label>
            <input
              id="two-step-code"
              className={`${styles.input} ${styles.codeInput}`}
              value={code}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              maxLength={6}
              aria-invalid={two.error ? true : undefined}
              onChange={(e) => two.typeCode(e.target.value)}
            />
            <div className={styles.row}>
              <button type="submit" className={`${styles.btn} ${styles.primary}`} disabled={two.busy}>
                {two.busy ? "Checking…" : "Turn on"}
              </button>
              <button type="button" className={styles.btn} disabled={two.busy} onClick={two.cancelSetup}>
                Cancel
              </button>
            </div>
          </div>
        </li>
      </ol>
    </form>
  );
}
