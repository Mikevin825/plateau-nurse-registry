import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { getCurrentUser, loginNurse } from "../apiService";
import { AppHeader, Button, Card, Input } from "../components/ui";

export default function NurseLogin({ portal = "nurse" }) {
  const isStaffPortal = portal === "admin";
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get("expired") === "1";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await loginNurse({
        identifier: identifier.trim(),
        password,
      });
      const token = result.token || result.access;
      if (!token)
        throw new Error("Sign in could not be completed. Please try again.");
      localStorage.setItem("token", token);
      const user = await getCurrentUser(token);
      const returnPath = location.state?.from?.pathname;

      if (isStaffPortal && ["super_admin", "supervisor"].includes(user.role)) {
        const target =
          returnPath && returnPath.startsWith("/admin")
            ? returnPath
            : "/admin/dashboard";
        navigate(target, { replace: true });
        return;
      }
      if (!isStaffPortal && user.role === "nurse") {
        const target =
          returnPath && returnPath.startsWith("/nurse")
            ? returnPath
            : "/nurse/dashboard";
        navigate(target, { replace: true });
        return;
      }
      localStorage.removeItem("token");
      throw new Error(
        "This account belongs to another portal. Use the correct sign-in page.",
      );
    } catch (err) {
      localStorage.removeItem("token");
      if (err?.code === "network_error") {
        setMessage(
          "Cannot reach the server. Check your internet connection and try again.",
        );
      } else {
        setMessage(
          err?.message || "Sign in failed. Check your details and try again.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pnr-plain-page">
      <a className="skip-link" href="#login-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Hospital HR", to: "/hospital/login" },
        ]}
        statusLabel={isStaffPortal ? "STAFF PORTAL" : "NURSE PORTAL"}
        cta={{ label: "Verify a nurse", to: "/verify" }}
      />

      <main id="login-main" className="pnr-main pnr-shell-narrow">
        <div className="pnr-stack-lg">
          <div className="pnr-stack-sm">
            <span className="pnr-mono-label is-positive">
              {isStaffPortal ? "REGISTRY STAFF" : "NURSE PORTAL"}
            </span>
            <h1 className="pnr-title">
              {isStaffPortal ? (
                <>
                  Staff <span className="pnr-serif-accent">sign in.</span>
                </>
              ) : (
                <>
                  Welcome <span className="pnr-serif-accent">back.</span>
                </>
              )}
            </h1>
            <p className="pnr-lead">
              {isStaffPortal
                ? "Sign in with your supervisor or administrator account to review registry records."
                : "Access your nurse profile, licence renewal status, and digital ID card."}
            </p>
          </div>

          {sessionExpired && (
            <div className="pnr-alert tone-warn" role="status">
              <span>Your session expired. Sign in again to continue.</span>
            </div>
          )}

          <Card>
            <form onSubmit={submit} className="pnr-stack-md">
              <Input
                id="login-identifier"
                label="Email or username"
                type="text"
                autoComplete="username"
                placeholder="name@example.com or username"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                leadingIcon={<Mail size={18} strokeWidth={1.75} />}
                required
              />

              <Input
                id="login-password"
                label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                leadingIcon={<LockKeyhole size={18} strokeWidth={1.75} />}
                trailingAction={
                  <button
                    type="button"
                    className="pnr-input-action-right"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye size={18} strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                }
                required
              />

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Link
                  to={
                    isStaffPortal
                      ? "/forgot-password?portal=admin"
                      : "/forgot-password?portal=nurse"
                  }
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "var(--green-text)",
                  }}
                >
                  Forgot password?
                </Link>
              </div>

              {message && (
                <div className="pnr-alert tone-bad" role="alert">
                  <span>{message}</span>
                </div>
              )}

              <Button type="submit" fullWidth loading={busy} positiveDot>
                {busy
                  ? "Signing in…"
                  : isStaffPortal
                    ? "Sign in to staff workspace"
                    : "Sign in to nurse portal"}
              </Button>
            </form>

            {!isStaffPortal && (
              <div
                style={{
                  marginTop: "var(--space-5)",
                  paddingTop: "var(--space-4)",
                  borderTop: "1px solid var(--line)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "var(--space-2)",
                  fontSize: "0.875rem",
                }}
              >
                <span style={{ color: "var(--ink-62)" }}>
                  New to the registry?
                </span>
                <Link
                  to="/nurse/register"
                  style={{ fontWeight: 600, color: "var(--green-text)" }}
                >
                  Create a nurse account
                </Link>
              </div>
            )}
          </Card>

          <p
            className="pnr-helper"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              textAlign: "center",
            }}
          >
            <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {isStaffPortal
                ? "Restricted access for authorised registry staff."
                : "Your private credentials and NIN are never shown publicly."}
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}
