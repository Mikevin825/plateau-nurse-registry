import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  Building2,
  Clock3,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { getCurrentUser, loginNurse } from "../apiService";
import { AppHeader, Button, Card, Input, StatusBadge } from "../components/ui";

export default function HospitalLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get("expired") === "1";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [hrStatusCard, setHrStatusCard] = useState(null); // { state: "pending" | "rejected", reason? }
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setHrStatusCard(null);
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
      if (user.role === "hr") {
        const employerApproved =
          !user.employers?.length ||
          user.employers.some((emp) => emp.approved !== false);
        if (!employerApproved) {
          localStorage.removeItem("token");
          setHrStatusCard({
            state: "pending",
            reason:
              "Your institutional HR access request is awaiting review by NANNM registry staff.",
          });
          return;
        }
        const returnPath = location.state?.from?.pathname;
        const target =
          returnPath && returnPath.startsWith("/hr")
            ? returnPath
            : "/hr/dashboard";
        navigate(target, { replace: true });
        return;
      }
      localStorage.removeItem("token");
      throw new Error("This account is not registered as Hospital HR.");
    } catch (err) {
      localStorage.removeItem("token");
      if (
        err?.code === "hr_pending" ||
        /pending approval|awaiting review/i.test(err?.message || "")
      ) {
        setHrStatusCard({
          state: "pending",
          reason:
            err.message ||
            "Your institutional HR access request is still waiting for approval.",
        });
      } else if (
        err?.code === "hr_rejected" ||
        /rejected/i.test(err?.message || "")
      ) {
        setHrStatusCard({
          state: "rejected",
          reason:
            err?.payload?.reason ||
            err.message ||
            "Your HR access request was not approved.",
        });
      } else if (err?.code === "network_error") {
        setMessage(
          "Cannot reach the server. Check your internet connection and try again.",
        );
      } else {
        setMessage(
          err?.message ||
            "Sign in failed. Check your credentials and try again.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pnr-plain-page">
      <a className="skip-link" href="#hospital-login-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Nurse sign in", to: "/nurse/login" },
        ]}
        statusLabel="HOSPITAL HR"
        cta={{ label: "Verify a nurse", to: "/verify" }}
      />

      <main id="hospital-login-main" className="pnr-main pnr-shell-narrow">
        <div className="pnr-stack-lg">
          <div className="pnr-stack-sm">
            <span className="pnr-mono-label is-positive">HOSPITAL PORTAL</span>
            <h1 className="pnr-title">
              Institutional <span className="pnr-serif-accent">access.</span>
            </h1>
            <p className="pnr-lead">
              Sign in to view nurses at your hospital, monitor licence validity,
              and confirm employment.
            </p>
          </div>

          {sessionExpired && (
            <div className="pnr-alert tone-warn" role="status">
              <span>Your session expired. Sign in again to continue.</span>
            </div>
          )}

          {hrStatusCard && (
            <Card className="pnr-stack-sm" role="status">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "var(--space-2)",
                }}
              >
                <StatusBadge
                  status={hrStatusCard.state}
                  labelOverride={
                    hrStatusCard.state === "pending"
                      ? "Waiting for approval"
                      : "Request not approved"
                  }
                />
                {hrStatusCard.state === "pending" ? (
                  <Clock3
                    size={20}
                    strokeWidth={1.75}
                    style={{ color: "var(--info-fg)" }}
                    aria-hidden="true"
                  />
                ) : (
                  <ShieldAlert
                    size={20}
                    strokeWidth={1.75}
                    style={{ color: "var(--bad-fg)" }}
                    aria-hidden="true"
                  />
                )}
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.9375rem",
                  color: "var(--ink)",
                }}
              >
                {hrStatusCard.reason}
              </p>
              {hrStatusCard.state === "rejected" && (
                <Button
                  to="/hospital/register"
                  variant="secondary"
                  size="compact"
                >
                  Submit a new HR request
                </Button>
              )}
            </Card>
          )}

          <Card>
            <form onSubmit={submit} className="pnr-stack-md">
              <Input
                id="hospital-identifier"
                label="Work email or username"
                type="text"
                autoComplete="username"
                placeholder="hr@hospital.org"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                leadingIcon={<Mail size={18} strokeWidth={1.75} />}
                required
              />

              <Input
                id="hospital-password"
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
                  to="/forgot-password?portal=hr"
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
                {busy ? "Signing in…" : "Sign in to hospital portal"}
              </Button>
            </form>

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
                Need institutional access?
              </span>
              <Link
                to="/hospital/register"
                style={{ fontWeight: 600, color: "var(--green-text)" }}
              >
                Request HR account
              </Link>
            </div>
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
            <Building2 size={15} strokeWidth={1.75} aria-hidden="true" />
            <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>
              HR accounts only see nurses linked to their approved institution.
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}
