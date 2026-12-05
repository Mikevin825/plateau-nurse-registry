import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { registerHR } from "../apiService";
import {
  AppHeader,
  Button,
  Card,
  Input,
  Select,
  StatusBadge,
} from "../components/ui";

export default function HRRegistration() {
  const [values, setValues] = useState({
    email: "",
    hospital_name: "",
    employer_type: "hospital",
    lga: "",
    contact_email: "",
    password: "",
    password_confirm: "",
  });
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (values.password !== values.password_confirm) {
      setMessage("Passwords do not match.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { password_confirm, ...payload } = values;
      void password_confirm;
      await registerHR(payload);
      setSubmitted(true);
    } catch (error) {
      setMessage(
        error.message ||
          "We could not submit your request. Check your details and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pnr-plain-page">
      <a className="skip-link" href="#hr-register-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Hospital sign in", to: "/hospital/login" },
        ]}
        statusLabel="HOSPITAL HR"
        cta={{ label: "Hospital sign in", to: "/hospital/login" }}
      />

      <main id="hr-register-main" className="pnr-main pnr-shell-narrow">
        {submitted ? (
          <Card
            className="pnr-stack-md"
            style={{ textAlign: "center", justifyItems: "center" }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "var(--ok-bg)",
                color: "var(--ok-fg)",
                display: "grid",
                placeItems: "center",
              }}
              aria-hidden="true"
            >
              <CheckCircle2 size={28} strokeWidth={1.75} />
            </div>
            <StatusBadge
              status="pending"
              labelOverride="Waiting for approval"
            />
            <h1 className="pnr-title">Request sent</h1>
            <p className="pnr-lead">
              A registry reviewer will check your hospital details. You can sign
              in once your HR account is approved.
            </p>
            <Button to="/hospital/login" variant="secondary">
              Back to hospital sign in
            </Button>
          </Card>
        ) : (
          <div className="pnr-stack-lg">
            <div className="pnr-stack-sm">
              <span className="pnr-mono-label is-positive">
                HOSPITAL PORTAL
              </span>
              <h1 className="pnr-title">
                Request HR <span className="pnr-serif-accent">access.</span>
              </h1>
              <p className="pnr-lead">
                Submit your institution details for registry approval.
              </p>
            </div>

            <Card>
              <form onSubmit={submit} className="pnr-stack-md">
                <Input
                  id="hr-email"
                  label="Work email"
                  type="email"
                  autoComplete="email"
                  placeholder="hr@hospital.org"
                  value={values.email}
                  onChange={(e) => setField("email", e.target.value)}
                  required
                />

                <Input
                  id="hr-hospital-name"
                  label="Hospital or employer name"
                  maxLength={255}
                  autoComplete="organization"
                  placeholder="Institution name"
                  value={values.hospital_name}
                  onChange={(e) => setField("hospital_name", e.target.value)}
                  required
                />

                <Select
                  id="hr-employer-type"
                  label="Employer type"
                  value={values.employer_type}
                  onChange={(e) => setField("employer_type", e.target.value)}
                  required
                >
                  <option value="hospital">Hospital</option>
                  <option value="primary_health_centre">
                    Primary health centre
                  </option>
                  <option value="clinic">Clinic</option>
                  <option value="other">Other</option>
                </Select>

                <Input
                  id="hr-lga"
                  label="Local government area"
                  maxLength={120}
                  placeholder="e.g. Jos North"
                  value={values.lga}
                  onChange={(e) => setField("lga", e.target.value)}
                  required
                />

                <Input
                  id="hr-contact-email"
                  label="Hospital contact email"
                  optional
                  type="email"
                  autoComplete="email"
                  placeholder="contact@hospital.org"
                  value={values.contact_email}
                  onChange={(e) => setField("contact_email", e.target.value)}
                />

                <Input
                  id="hr-password"
                  label="Create password"
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  helper="At least 8 characters."
                  value={values.password}
                  onChange={(e) => setField("password", e.target.value)}
                  required
                />

                <Input
                  id="hr-password-confirm"
                  label="Confirm password"
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={values.password_confirm}
                  onChange={(e) => setField("password_confirm", e.target.value)}
                  required
                />

                {message && (
                  <div className="pnr-alert tone-bad" role="alert">
                    <span>{message}</span>
                  </div>
                )}

                <Button type="submit" fullWidth loading={busy} positiveDot>
                  {busy ? "Submitting…" : "Submit for review"}
                </Button>
              </form>

              <p
                className="pnr-helper"
                style={{ marginTop: "var(--space-4)", textAlign: "center" }}
              >
                Already approved?{" "}
                <Link
                  to="/hospital/login"
                  style={{ fontWeight: 600, color: "var(--green-text)" }}
                >
                  Sign in
                </Link>
              </p>
            </Card>

            <p
              className="pnr-helper"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
              }}
            >
              <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>
                Your account remains pending until approved by registry staff.
              </span>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
