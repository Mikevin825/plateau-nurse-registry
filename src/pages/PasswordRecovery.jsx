import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { CheckCircle2, Mail } from "lucide-react";
import { confirmPasswordReset, requestPasswordReset } from "../apiService";
import { AppHeader, Button, Card, Input } from "../components/ui";

export function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const portal = searchParams.get("portal");
  const signInPath =
    portal === "hr"
      ? "/hospital/login"
      : portal === "admin"
        ? "/admin/login"
        : "/nurse/login";
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [deliveryHint, setDeliveryHint] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await requestPasswordReset(email.trim());
      setDeliveryHint(result?.delivery_hint || "");
      setSent(true);
    } catch (requestError) {
      setError(requestError.message || "Could not send reset link.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pnr-plain-page">
      <AppHeader
        brandTo="/"
        links={[{ label: "Verify a nurse", to: "/verify" }]}
        statusLabel="ACCOUNT RECOVERY"
        cta={{ label: "Sign in", to: signInPath }}
      />
      <main className="pnr-main pnr-shell-narrow">
        <div className="pnr-stack-lg">
          <div className="pnr-stack-sm">
            <span className="pnr-mono-label is-positive">ACCOUNT RECOVERY</span>
            <h1 className="pnr-title">
              Reset your <span className="pnr-serif-accent">password.</span>
            </h1>
            <p className="pnr-lead">
              Enter the email address linked to your registry account.
            </p>
          </div>

          <Card>
            {sent ? (
              <div role="status" className="pnr-stack-md">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    color: "var(--ok-fg)",
                  }}
                >
                  <CheckCircle2
                    size={22}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <strong>Check your email</strong>
                </div>
                <p className="pnr-lead" style={{ fontSize: "0.9375rem" }}>
                  If an active account uses <strong>{email}</strong>, a one-time
                  reset link has been sent.
                </p>
                {deliveryHint && <p className="pnr-helper">{deliveryHint}</p>}
                <Button to={signInPath} variant="secondary">
                  Return to sign in
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} className="pnr-stack-md">
                <Input
                  id="recovery-email"
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leadingIcon={<Mail size={18} strokeWidth={1.75} />}
                  error={error}
                  required
                />
                <Button type="submit" fullWidth loading={busy}>
                  {busy ? "Sending link…" : "Send reset link"}
                </Button>
              </form>
            )}
          </Card>

          <p className="pnr-helper" style={{ textAlign: "center" }}>
            Remembered your password?{" "}
            <Link
              to={signInPath}
              style={{ fontWeight: 600, color: "var(--green-text)" }}
            >
              Return to sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export function ResetPassword() {
  const { uidb64, token } = useParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [complete, setComplete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await confirmPasswordReset(uidb64, token, password);
      setComplete(true);
    } catch (requestError) {
      setError(requestError.message || "Could not update password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pnr-plain-page">
      <AppHeader
        brandTo="/"
        links={[{ label: "Verify a nurse", to: "/verify" }]}
        statusLabel="ACCOUNT RECOVERY"
        cta={{ label: "Sign in", to: "/nurse/login" }}
      />
      <main className="pnr-main pnr-shell-narrow">
        <div className="pnr-stack-lg">
          <div className="pnr-stack-sm">
            <span className="pnr-mono-label is-positive">ACCOUNT RECOVERY</span>
            <h1 className="pnr-title">
              {complete ? "Password updated" : "Choose a new password"}
            </h1>
          </div>

          <Card>
            {complete ? (
              <div role="status" className="pnr-stack-md">
                <p className="pnr-lead" style={{ fontSize: "0.9375rem" }}>
                  Your password has been changed. Sign in with your new
                  password.
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "var(--space-3)",
                  }}
                >
                  <Button to="/nurse/login" size="compact">
                    Nurse sign in
                  </Button>
                  <Button
                    to="/hospital/login"
                    variant="secondary"
                    size="compact"
                  >
                    Hospital sign in
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="pnr-stack-md">
                <Input
                  id="new-password"
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  helper="At least 8 characters."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Input
                  id="confirm-password"
                  label="Confirm new password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  error={error}
                  required
                />
                <Button type="submit" fullWidth loading={busy}>
                  {busy ? "Updating…" : "Update password"}
                </Button>
              </form>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
