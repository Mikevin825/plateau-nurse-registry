import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { registerFacility } from "../apiService";
import { AppHeader, Button, Card, Input, Select } from "../components/ui";

const DRAFT_KEY = "pnr_facility_register_draft_v1";

const STEPS = [
  {
    title: "Facility details",
    subtitle: "Tell us which facility you are registering.",
    fields: ["name", "hospital_email", "lga", "type"],
  },
  {
    title: "Contact person",
    subtitle: "Who is creating this facility account?",
    fields: ["registrant_name", "registrant_role"],
  },
  {
    title: "Account access",
    subtitle: "Set the work email and password you will sign in with.",
    fields: ["work_email", "password", "password_confirm"],
  },
  {
    title: "Review & terms",
    subtitle: "Confirm your details and accept the terms to submit.",
    fields: ["terms_accepted"],
  },
];

const INITIAL = {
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
};

const TWO_UP = {
  display: "grid",
  gap: "var(--space-4)",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FACILITY_TYPES = {
  hospital: "Hospital",
  primary_health_centre: "Primary health centre",
  clinic: "Clinic",
  other: "Other",
};

function loadDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return INITIAL;
    const parsed = JSON.parse(raw);
    return { ...INITIAL, ...parsed, password: "", password_confirm: "" };
  } catch {
    return INITIAL;
  }
}

export default function FacilityOnboardingWizard() {
  const navigate = useNavigate();
  const [values, setValues] = useState(loadDraft);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [duplicate, setDuplicate] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [busy, setBusy] = useState(false);

  const hasNavigatedRef = useRef(false);
  const titleRef = useRef(null);
  const summaryRef = useRef(null);

  useEffect(() => {
    try {
      const {
        password,
        password_confirm,
        terms_accepted,
        ...safeDraft
      } = values;
      void password;
      void password_confirm;
      void terms_accepted;
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(safeDraft));
    } catch {
      // ignore storage errors
    }
  }, [values]);

  useEffect(() => {
    if (hasNavigatedRef.current) titleRef.current?.focus();
  }, [step]);

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate(currentStep) {
    const next = {};
    for (const name of STEPS[currentStep].fields) {
      if (name === "registrant_role") continue;
      const value = values[name];
      if (value === null || value === undefined || value === "" || value === false) {
        next[name] = "This field is required.";
      }
    }

    if (currentStep === 0 && values.hospital_email && !EMAIL_RE.test(values.hospital_email)) {
      next.hospital_email = "Enter a valid email address.";
    }

    if (currentStep === 2) {
      if (values.work_email && !EMAIL_RE.test(values.work_email)) {
        next.work_email = "Enter a valid email address.";
      }
      if (values.password && values.password.length < 8) {
        next.password = "Use at least 8 characters.";
      }
      if (values.password !== values.password_confirm) {
        next.password_confirm = "Passwords do not match.";
      }
    }

    if (currentStep === 3 && !values.terms_accepted) {
      next.terms_accepted = "Accept the terms to continue.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleNext() {
    setMessage("");
    if (validate(step)) {
      hasNavigatedRef.current = true;
      setStep((current) => Math.min(current + 1, STEPS.length - 1));
    } else {
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  }

  function handleBack() {
    hasNavigatedRef.current = true;
    setErrors({});
    setMessage("");
    setStep((current) => Math.max(0, current - 1));
  }

  function focusError(target) {
    const mapped = {};
    for (const match of target.matchAll(/([a-z_]+):\s*([^;\n]+)/gi)) {
      if (INITIAL[match[1]] !== undefined) mapped[match[1]] = match[2];
    }
    if (Object.keys(mapped).length) {
      const targetStep = STEPS.findIndex((entry) =>
        entry.fields.some((field) => mapped[field]),
      );
      if (targetStep >= 0) {
        hasNavigatedRef.current = true;
        setStep(targetStep);
        setErrors(mapped);
      }
    }
  }

  async function submit(event, claimId = null) {
    event.preventDefault();
    if (!validate(STEPS.length - 1)) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setBusy(true);
    setClaiming(Boolean(claimId));
    setMessage("");
    setErrors({});
    try {
      const { password_confirm, ...payload } = values;
      void password_confirm;
      await registerFacility(
        claimId ? { ...payload, claim_facility_id: claimId } : payload,
      );
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore storage errors
      }
      navigate("/facility/verify-notice");
    } catch (error) {
      if (error?.code === "duplicate_facility" && error.facility_id) {
        setDuplicate({
          id: error.facility_id,
          name: values.name,
          lga: values.lga,
        });
        setMessage("");
      } else {
        const text =
          error.message ||
          "We could not submit your request. Check your details and try again.";
        setMessage(text);
        focusError(text);
      }
    } finally {
      setBusy(false);
      setClaiming(false);
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (step === STEPS.length - 1) submit(event);
    else handleNext();
  }

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="pnr-plain-page">
      <a className="skip-link" href="#facility-register-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Hospital sign in", to: "/hospital/login" },
        ]}
        statusLabel="FACILITY REGISTRATION"
        cta={{ label: "Sign in", to: "/hospital/login" }}
      />

      <main id="facility-register-main" className="pnr-main pnr-shell-medium">
        <div className="pnr-stack-lg">
          <div className="pnr-stack-sm">
            <span className="pnr-mono-label is-positive">FACILITY ACCESS</span>
            <h1 className="pnr-title">
              Register your{" "}
              <span className="pnr-serif-accent">facility.</span>
            </h1>
            <p className="pnr-lead">
              Create the facility account, then complete your profile and invite
              your HR team. Registry approval unlocks nurse records. Progress
              stays saved on this device until you submit.
            </p>
          </div>

          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <span className="pnr-mono-label is-positive">
                STEP {step + 1} OF {STEPS.length}
              </span>
              <span className="pnr-mono-label">{STEPS[step].title}</span>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 999,
                background: "var(--bg-soft)",
                overflow: "hidden",
                border: "1px solid var(--line)",
              }}
              role="progressbar"
              aria-valuenow={step + 1}
              aria-valuemin={1}
              aria-valuemax={STEPS.length}
              aria-label="Registration step progress"
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: "100%",
                  background: "var(--green)",
                  borderRadius: 999,
                  transition: "width var(--dur-base) var(--ease)",
                }}
              />
            </div>
          </div>

          <Card>
            <form
              onSubmit={handleFormSubmit}
              noValidate
              className="pnr-stack-md"
            >
              <div>
                <h2
                  ref={titleRef}
                  tabIndex={-1}
                  style={{
                    margin: 0,
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                  }}
                >
                  {STEPS[step].title}
                </h2>
                <p
                  className="pnr-helper"
                  style={{ marginTop: 4, fontSize: "0.9375rem" }}
                >
                  {STEPS[step].subtitle}
                </p>
              </div>

              {(message || Object.values(errors).some(Boolean)) && (
                <div
                  ref={summaryRef}
                  tabIndex={-1}
                  className="pnr-alert tone-bad"
                  role="alert"
                >
                  <div style={{ flex: 1 }}>
                    <strong>
                      {message ||
                        "Check the fields below before continuing."}
                    </strong>
                    {Object.values(errors).some(Boolean) && (
                      <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                        {Object.entries(errors)
                          .filter(([, value]) => value)
                          .map(([key, value]) => (
                            <li key={key}>
                              <a
                                href={`#${key}`}
                                onClick={(event) => {
                                  event.preventDefault();
                                  document.getElementById(key)?.focus();
                                }}
                                style={{ textDecoration: "underline" }}
                              >
                                {value}
                              </a>
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {duplicate && (
                <div className="pnr-alert tone-warn" role="alert">
                  <div className="pnr-stack-sm" style={{ width: "100%" }}>
                    <span>
                      <strong>{duplicate.name}</strong> already exists in{" "}
                      {duplicate.lga || "this area"}. Submit a claim if this is
                      your facility.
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

              {step === 0 && (
                <div className="pnr-stack-md">
                  <Input
                    id="name"
                    label="Hospital / facility name"
                    autoComplete="organization"
                    maxLength={255}
                    placeholder="e.g. Plateau Specialist Hospital"
                    value={values.name}
                    onChange={(event) => setField("name", event.target.value)}
                    error={errors.name}
                    required
                  />
                  <Input
                    id="hospital_email"
                    label="Hospital contact email"
                    type="email"
                    autoComplete="email"
                    placeholder="contact@hospital.org"
                    helper="Shared inbox used by the registry for official notices."
                    value={values.hospital_email}
                    onChange={(event) =>
                      setField("hospital_email", event.target.value)
                    }
                    error={errors.hospital_email}
                    required
                  />
                  <div style={TWO_UP}>
                    <Input
                      id="lga"
                      label="Local government area"
                      maxLength={120}
                      placeholder="e.g. Jos North"
                      value={values.lga}
                      onChange={(event) =>
                        setField("lga", event.target.value)
                      }
                      error={errors.lga}
                      required
                    />
                    <Select
                      id="type"
                      label="Facility type"
                      value={values.type}
                      onChange={(event) =>
                        setField("type", event.target.value)
                      }
                      error={errors.type}
                      required
                    >
                      {Object.entries(FACILITY_TYPES).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="pnr-stack-md">
                  <Input
                    id="registrant_name"
                    label="Your full name"
                    autoComplete="name"
                    maxLength={255}
                    value={values.registrant_name}
                    onChange={(event) =>
                      setField("registrant_name", event.target.value)
                    }
                    error={errors.registrant_name}
                    required
                  />
                  <Input
                    id="registrant_role"
                    label="Your role"
                    optional
                    maxLength={120}
                    placeholder="e.g. Chief Nursing Officer"
                    helper="Used for correspondence while your facility is reviewed."
                    value={values.registrant_role}
                    onChange={(event) =>
                      setField("registrant_role", event.target.value)
                    }
                    error={errors.registrant_role}
                  />
                </div>
              )}

              {step === 2 && (
                <div className="pnr-stack-md">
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
                      <Building2
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      Facility sign-in
                    </span>
                    <p className="pnr-helper" style={{ margin: 0 }}>
                      Sign in with your work email. The hospital email is the
                      shared inbox for official correspondence.
                    </p>
                  </div>
                  <Input
                    id="work_email"
                    label="Your work email (login)"
                    type="email"
                    autoComplete="email"
                    placeholder="you@hospital.org"
                    helper="You will verify this address before registry review."
                    value={values.work_email}
                    onChange={(event) =>
                      setField("work_email", event.target.value)
                    }
                    error={errors.work_email}
                    required
                  />
                  <div style={TWO_UP}>
                    <Input
                      id="password"
                      label="Create password"
                      type="password"
                      minLength={8}
                      autoComplete="new-password"
                      helper="At least 8 characters."
                      value={values.password}
                      onChange={(event) =>
                        setField("password", event.target.value)
                      }
                      error={errors.password}
                      required
                    />
                    <Input
                      id="password_confirm"
                      label="Confirm password"
                      type="password"
                      autoComplete="new-password"
                      value={values.password_confirm}
                      onChange={(event) =>
                        setField("password_confirm", event.target.value)
                      }
                      error={errors.password_confirm}
                      required
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="pnr-stack-md">
                  <div
                    style={{
                      padding: "var(--space-4)",
                      borderRadius: "var(--radius-input)",
                      background: "var(--bg-soft)",
                      display: "grid",
                      gap: 6,
                      fontSize: "0.875rem",
                    }}
                  >
                    <span className="pnr-mono-label">SUMMARY</span>
                    <div>
                      <strong>{values.name || "—"}</strong> ·{" "}
                      {FACILITY_TYPES[values.type] || "—"}
                    </div>
                    <div>
                      {values.lga || "—"} · Contact{" "}
                      {values.hospital_email || "—"}
                    </div>
                    <div>
                      {values.registrant_name || "—"}
                      {values.registrant_role
                        ? ` · ${values.registrant_role}`
                        : ""}
                    </div>
                    <div>
                      Sign in with{" "}
                      <span className="pnr-mono">
                        {values.work_email || "—"}
                      </span>
                    </div>
                  </div>

                  <label
                    htmlFor="terms_accepted"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      fontSize: "0.875rem",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      id="terms_accepted"
                      type="checkbox"
                      checked={values.terms_accepted}
                      onChange={(event) =>
                        setField("terms_accepted", event.target.checked)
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
                  {errors.terms_accepted && (
                    <p className="pnr-field-error" role="alert">
                      {errors.terms_accepted}
                    </p>
                  )}

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-2)",
                      color: "var(--ink-62)",
                      fontSize: "var(--text-sm)",
                    }}
                  >
                    <ShieldCheck
                      size={16}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span>
                      Registry approval is required before nurse records become
                      available.
                    </span>
                  </div>
                </div>
              )}

              <div className="pnr-registration-actions">
                {step > 0 ? (
                  <Button
                    variant="secondary"
                    onClick={handleBack}
                    disabled={busy}
                  >
                    <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
                    Back
                  </Button>
                ) : (
                  <span />
                )}

                {step < STEPS.length - 1 ? (
                  <Button type="submit">
                    Continue
                    <ArrowRight
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Button>
                ) : (
                  <Button type="submit" loading={busy} disabled={busy} positiveDot>
                    {busy ? "Submitting…" : "Register facility"}
                  </Button>
                )}
              </div>
            </form>
          </Card>

          <p className="pnr-helper" style={{ textAlign: "center" }}>
            Already registered?{" "}
            <Link
              to="/hospital/login"
              style={{ fontWeight: 600, color: "var(--green-text)" }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
