import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, MailCheck, XCircle } from "lucide-react";
import { AppHeader, Button, Card, PageSkeleton } from "../components/ui";
import { verifyFacilityEmail } from "../apiService";

export default function VerifyFacilityEmail() {
  const { token } = useParams();
  const [state, setState] = useState(() =>
    token
      ? { status: "loading", message: "" }
      : { status: "error", message: "This verification link is invalid." },
  );

  useEffect(() => {
    let active = true;
    if (!token) {
      return undefined;
    }
    verifyFacilityEmail(token)
      .then((data) => {
        if (!active) return;
        setState({
          status: "success",
          message:
            data?.detail ||
            "Your facility email has been verified. Sign in to continue onboarding.",
        });
      })
      .catch((error) => {
        if (!active) return;
        setState({
          status: "error",
          message:
            error.message || "This verification link is invalid or has expired.",
        });
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="pnr-plain-page">
      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Hospital sign in", to: "/hospital/login" },
        ]}
        statusLabel="VERIFY EMAIL"
      />

      <main className="pnr-main pnr-shell-narrow">
        <Card className="pnr-stack-md">
          {state.status === "loading" ? (
            <PageSkeleton cards={1} />
          ) : (
            <>
              <span
                aria-hidden="true"
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  background:
                    state.status === "success"
                      ? "var(--green-glow)"
                      : "var(--bad-soft, #fde8e8)",
                  color:
                    state.status === "success"
                      ? "var(--green-text)"
                      : "var(--bad, #b42318)",
                }}
              >
                {state.status === "success" ? (
                  <CheckCircle2 size={28} strokeWidth={1.7} />
                ) : (
                  <XCircle size={28} strokeWidth={1.7} />
                )}
              </span>
              <div className="pnr-stack-sm">
                <span
                  className={`pnr-mono-label ${
                    state.status === "success" ? "is-positive" : ""
                  }`}
                >
                  {state.status === "success"
                    ? "EMAIL VERIFIED"
                    : "VERIFICATION FAILED"}
                </span>
                <h1 className="pnr-title">
                  {state.status === "success" ? (
                    <>
                      Email <span className="pnr-serif-accent">verified.</span>
                    </>
                  ) : (
                    <>
                      Link <span className="pnr-serif-accent">invalid.</span>
                    </>
                  )}
                </h1>
                <p className="pnr-lead" style={{ margin: 0 }}>
                  {state.message}
                </p>
              </div>

              {state.status === "error" && (
                <div className="pnr-alert tone-bad" role="alert">
                  <MailCheck size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    Ask the registry to resend the verification email from the
                    facility dashboard.
                  </span>
                </div>
              )}

              <Button variant="secondary" to="/hospital/login" fullWidth>
                {state.status === "success"
                  ? "Sign in to continue"
                  : "Back to hospital sign in"}
              </Button>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
