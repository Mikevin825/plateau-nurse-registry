import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, ShieldCheck } from "lucide-react";
import { registerFacility } from "../apiService";
import { AppHeader, Button, Card, Input, Select } from "../components/ui";

export default function FacilityOnboardingWizard() {
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    hospital_email: "",
    registrant_name: "",
    registrant_role: "",
    lga: "",
    type: "hospital",
    work_email: "",
    password: "",
    password_confirm: "",
    terms_accepted: false,
  });
  const [duplicate, setDuplicate] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function setField(name, value) {
    setValues((cur) => ({ ...cur, [name]: value }));
  }

  async function submit(event, claimId = null) {
    event.preventDefault();
    if (values.password !== values.password_confirm) {
      setMessage("Passwords do not match.");
      return;
    }
    if (!values.terms_accepted) {
      setMessage("You must accept the terms to continue.");
      return;
    }
    setBusy(true);
    setClaiming(Boolean(claimId));
    setMessage("");
    try {
      const { password_confirm, ...payload } = values;
      await registerFacility(
        claimId ? { ...payload, claim_facility_id: claimId } : payload,
      );
      navigate("/facility/verify-notice");
    } catch (e) {
      if (e.code === "duplicate_facility" && e.facility_id) {
        setDuplicate({ id: e.facility_id, name: values.name, lga: values.lga });
        setMessage("");
      } else {
        setMessage(
          e.message ||
            "We could not submit your request. Check your details and try again.",
        );
      }
    } finally {
      setBusy(false);
      setClaiming(false);
    }
  }

  return (
    <div className="pnr-plain-page">
      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Hospital sign in", to: "/hospital/login" },
        ]}
        cta={{ label: "Verify a nurse", to: "/verify" }}
      />

      <main className="pnr-main pnr-shell-narrow">
        <div className="pnr-stack-lg">
          <div className="pnr-stack-sm">
            <span className="pnr-mono-label is-positive">FACILITY ACCESS</span>
            <h1 className="pnr-title">
              Register your <span className="pnr-serif-accent">facility.</span>
            </h1>
            <p className="pnr-lead">
              Create the facility account, then complete your profile and invite
              your HR team. Registry approval unlocks nurse records.
            </p>
          </div>

          <Card className="pnr-stack-md">
            <div className="pnr-stack-sm">
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "var(--space-2)",
                  color: "var(--green-text)",
                  fontSize: "var(--text-sm)",
                  fontWeight: 600,
                }}
              >
                <Building2 size={18} strokeWidth={1.8} aria-hidden="true" />
                Facility account
              </span>
              <p style={{ margin: 0, color: "var(--ink-62)" }}>
                Sign in with your <strong>work email</strong>. The hospital email
                is the shared inbox for official correspondence.
              </p>
            </div>

            {duplicate && (
              <div className="pnr-alert tone-warn" role="alert">
                <div className="pnr-stack-sm" style={{ width: "100%" }}>
                  <span>
                    <strong>{duplicate.name}</strong> already exists in{" "}
                    {duplicate.lga}. Submit a claim if this is your facility.
                  </span>
                  <div>
                    <Button
                      variant="secondary"
                      size="compact"
                      loading={claiming}
                      disabled={busy}
                      onClick={(event) => submit(event, duplicate.id)}
                    >
                      Claim this facility
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={(event) => submit(event)} className="pnr-stack-md">
              <Input
                id="fac-name"
                label="Hospital / facility name"
                maxLength={255}
                placeholder="e.g. Plateau Specialist Hospital"
                required
                onChange={(e) => setField("name", e.target.value)}
                value={values.name}
              />
              <Input
                id="fac-hospital-email"
                label="Hospital contact email"
                type="email"
                autoComplete="email"
                placeholder="contact@hospital.org"
                helper="Shared inbox used by the registry for official notices."
                required
                onChange={(e) => setField("hospital_email", e.target.value)}
                value={values.hospital_email}
              />
              <div
                style={{
                  display: "grid",
                  gap: "var(--space-4)",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                }}
              >
                <Input
                  id="fac-registrant-name"
                  label="Your full name"
                  maxLength={255}
                  required
                  onChange={(e) => setField("registrant_name", e.target.value)}
                  value={values.registrant_name}
                />
                <Input
                  id="fac-registrant-role"
                  label="Your role"
                  optional
                  maxLength={120}
                  placeholder="e.g. Chief Nursing Officer"
                  onChange={(e) => setField("registrant_role", e.target.value)}
                  value={values.registrant_role}
                />
              </div>
              <div
                style={{
                  display: "grid",
                  gap: "var(--space-4)",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                }}
              >
                <Input
                  id="fac-lga"
                  label="Local government area"
                  maxLength={120}
                  placeholder="e.g. Jos North"
                  required
                  onChange={(e) => setField("lga", e.target.value)}
                  value={values.lga}
                />
                <Select
                  id="fac-type"
                  label="Facility type"
                  required
                  onChange={(e) => setField("type", e.target.value)}
                  value={values.type}
                >
                  <option value="hospital">Hospital</option>
                  <option value="primary_health_centre">
                    Primary health centre
                  </option>
                  <option value="clinic">Clinic</option>
                  <option value="other">Other</option>
                </Select>
              </div>
              <Input
                id="fac-work-email"
                label="Your work email (login)"
                type="email"
                autoComplete="email"
                placeholder="you@hospital.org"
                helper="You will verify this address before registry review."
                required
                onChange={(e) => setField("work_email", e.target.value)}
                value={values.work_email}
              />
              <div
                style={{
                  display: "grid",
                  gap: "var(--space-4)",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                }}
              >
                <Input
                  id="fac-password"
                  label="Create password"
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  helper="At least 8 characters."
                  required
                  onChange={(e) => setField("password", e.target.value)}
                  value={values.password}
                />
                <Input
                  id="fac-password-confirm"
                  label="Confirm password"
                  type="password"
                  autoComplete="new-password"
                  required
                  onChange={(e) =>
                    setField("password_confirm", e.target.value)
                  }
                  value={values.password_confirm}
                />
              </div>

              <label
                htmlFor="fac-terms"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  fontSize: "var(--text-sm)",
                  lineHeight: 1.5,
                  cursor: "pointer",
                }}
              >
                <input
                  id="fac-terms"
                  type="checkbox"
                  checked={values.terms_accepted}
                  onChange={(e) =>
                    setField("terms_accepted", e.target.checked)
                  }
                  style={{
                    width: 22,
                    height: 22,
                    marginTop: 2,
                    accentColor: "var(--green)",
                    flexShrink: 0,
                  }}
                />
                <span>
                  I accept the{" "}
                  <a
                    href="/terms"
                    target="_blank"
                    rel="noopener"
                    style={{ color: "var(--green-text)", fontWeight: 600 }}
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="/privacy"
                    target="_blank"
                    rel="noopener"
                    style={{ color: "var(--green-text)", fontWeight: 600 }}
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>

              {message && (
                <div className="pnr-alert tone-bad" role="alert">
                  <span>{message}</span>
                </div>
              )}

              <Button type="submit" fullWidth loading={busy} disabled={busy}>
                {busy ? "Submitting" : "Register facility"}
              </Button>
            </form>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--space-2)",
                paddingTop: "var(--space-2)",
                color: "var(--ink-62)",
                fontSize: "var(--text-sm)",
              }}
            >
              <ShieldCheck size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>
                Already registered?{" "}
                <Link
                  to="/hospital/login"
                  style={{ color: "var(--green-text)", fontWeight: 600 }}
                >
                  Sign in
                </Link>
              </span>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
