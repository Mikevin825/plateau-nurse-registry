import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { AppHeader, Button, Card } from "../components/ui";

export default function VerifyNotice() {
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
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: 56,
              height: 56,
              borderRadius: 18,
              background: "var(--green-glow)",
              color: "var(--green-text)",
            }}
          >
            <MailCheck size={28} strokeWidth={1.7} />
          </span>
          <div className="pnr-stack-sm">
            <span className="pnr-mono-label is-positive">REGISTRATION RECEIVED</span>
            <h1 className="pnr-title">
              Check your <span className="pnr-serif-accent">email.</span>
            </h1>
            <p className="pnr-lead" style={{ margin: 0 }}>
              We sent a verification link to the facility work email address.
              Open it to confirm the address and continue onboarding.
            </p>
          </div>

          <div className="pnr-alert tone-info" role="status">
            <span>
              After verification, the NANNM Plateau registry reviews your
              facility. You will be notified once it is approved. Nurse records
              stay locked until then.
            </span>
          </div>

          <p style={{ margin: 0, color: "var(--ink-62)" }}>
            Did not get the email? Check spam, or{" "}
            <Link to="/hospital/login" style={{ color: "var(--green-text)" }}>
              sign in
            </Link>{" "}
            to resend it.
          </p>

          <Button variant="secondary" to="/hospital/login" fullWidth>
            Back to hospital sign in
          </Button>
        </Card>
      </main>
    </div>
  );
}
