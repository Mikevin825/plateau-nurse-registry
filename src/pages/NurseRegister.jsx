import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";
import { getEmployerOptions, registerNurse } from "../apiService";
import {
  AppHeader,
  Button,
  Card,
  FileUpload,
  Input,
  Select,
  StatusBadge,
} from "../components/ui";
import { formatDate, todayISO } from "../lib/format";

const DRAFT_KEY = "pnr_nurse_register_draft_v2";

// Max 2-4 fields per step so the primary CTA stays reachable on 360px phones
const STEPS = [
  {
    title: "Account details",
    subtitle: "Create your sign-in credentials.",
    fields: ["full_name", "email", "password", "password_confirm"],
  },
  {
    title: "Identity",
    subtitle: "Your phone number and National Identification Number.",
    fields: ["phone", "nin"],
  },
  {
    title: "Nursing licence",
    subtitle: "Details from your NMCN qualification and licence.",
    fields: ["licence_number", "licence_expiry", "cadre", "specialty"],
  },
  {
    title: "Workplace",
    subtitle: "Where you currently practise.",
    fields: ["practice_status", "employer", "custom_employer_name", "ward"],
  },
  {
    title: "Documents & review",
    subtitle: "Upload your licence photo, take a selfie, and submit.",
    fields: ["licence_scan", "selfie", "consent"],
  },
];

const INITIAL = {
  full_name: "",
  email: "",
  phone: "",
  nin: "",
  password: "",
  password_confirm: "",
  licence_number: "",
  licence_expiry: "",
  cadre: "",
  specialty: "",
  practice_status: "employed",
  employer: "",
  custom_employer_name: "",
  ward: "",
  licence_scan: null,
  selfie: null,
  consent: false,
  confirm_duplicate: false,
};

function loadDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return INITIAL;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL,
      ...parsed,
      password: "",
      password_confirm: "",
      licence_scan: null,
      selfie: null,
    };
  } catch {
    return INITIAL;
  }
}

export default function NurseRegister() {
  const navigate = useNavigate();
  const localToday = todayISO();
  const [employers, setEmployers] = useState([]);
  const [employerError, setEmployerError] = useState("");
  const [values, setValues] = useState(loadDraft);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [duplicateRequired, setDuplicateRequired] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [submittedPending, setSubmittedPending] = useState(false);
  const [busy, setBusy] = useState(false);

  const hasNavigatedRef = useRef(false);
  const titleRef = useRef(null);
  const summaryRef = useRef(null);

  useEffect(() => {
    let active = true;
    getEmployerOptions()
      .then((rows) => {
        if (active) setEmployers(Array.isArray(rows) ? rows : []);
      })
      .catch((err) => {
        if (active)
          setEmployerError(
            err.message || "Could not load approved institutions.",
          );
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      const { password, password_confirm, licence_scan, selfie, ...safeDraft } =
        values;
      void password;
      void password_confirm;
      void licence_scan;
      void selfie;
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(safeDraft));
    } catch {
      // ignore storage errors
    }
  }, [values]);

  // Only move focus when stepping forward/back, never on initial page paint
  useEffect(() => {
    if (hasNavigatedRef.current) {
      titleRef.current?.focus();
    }
  }, [step]);

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate(currentStep) {
    const next = {};
    for (const name of STEPS[currentStep].fields) {
      if (
        (name === "employer" || name === "custom_employer_name") &&
        values.practice_status !== "employed"
      )
        continue;
      if (name === "custom_employer_name" && values.employer !== "custom")
        continue;
      if (name === "employer" && values.employer === "custom") continue;
      if (name === "ward") continue;
      const val = values[name];
      if (val === null || val === undefined || val === "" || val === false) {
        next[name] = "This field is required.";
      }
    }

    if (currentStep === 0) {
      if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        next.email = "Enter a valid email address.";
      }
      if (values.password && values.password.length < 8) {
        next.password = "Use at least 8 characters.";
      }
      if (values.password !== values.password_confirm) {
        next.password_confirm = "Passwords do not match.";
      }
    }

    if (currentStep === 1) {
      if (values.phone && !/^\+?[0-9]{10,15}$/.test(values.phone.trim())) {
        next.phone = "Enter a phone number with 10 to 15 digits.";
      }
      if (values.nin && !/^\d{11}$/.test(values.nin.trim())) {
        next.nin = "Enter an 11-digit National Identification Number.";
      }
    }

    if (
      currentStep === 2 &&
      values.licence_expiry &&
      values.licence_expiry < localToday
    ) {
      next.licence_expiry = "Expiry date must be today or later.";
    }

    if (currentStep === 4) {
      for (const name of ["licence_scan", "selfie"]) {
        if (values[name] && values[name].size > 10 * 1024 * 1024) {
          next[name] = "The file is larger than 10 MB. Choose a smaller file.";
        }
      }
      if (!values.consent) {
        next.consent = "Confirm accuracy and consent before submitting.";
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleNext() {
    setMessage("");
    if (validate(step)) {
      hasNavigatedRef.current = true;
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    } else {
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  }

  function handleBack() {
    hasNavigatedRef.current = true;
    setErrors({});
    setMessage("");
    setStep((s) => Math.max(0, s - 1));
  }

  function mapServerError(error) {
    if (error?.code === "network_error") {
      setUploadFailed(true);
      setMessage(
        error.message || "Upload failed. Check your connection and retry.",
      );
      return;
    }
    const text =
      error.message ||
      "We could not submit your registration. Check your details and try again.";

    if (
      error?.code === "duplicate_warning" ||
      /confirm_duplicate|possible duplicate/i.test(text)
    ) {
      setDuplicateRequired(true);
      setMessage(
        "A possible duplicate record matches these details. Confirm below to submit for manual reviewer check.",
      );
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    const mapped = {};
    for (const match of text.matchAll(/([a-z_]+):\s*([^;\n]+)/gi)) {
      if (INITIAL[match[1]] !== undefined) mapped[match[1]] = match[2];
    }
    if (Object.keys(mapped).length) {
      const targetStep = STEPS.findIndex((s) =>
        s.fields.some((f) => mapped[f]),
      );
      if (targetStep >= 0) {
        hasNavigatedRef.current = true;
        setStep(targetStep);
        setErrors(mapped);
        setMessage("Check the highlighted fields and submit again.");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
    }
    setMessage(text);
  }

  async function submitApplication() {
    setMessage("");
    setUploadFailed(false);
    if (!validate(4)) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setBusy(true);
    setUploadPct(0);
    const form = new FormData();
    for (const [name, value] of Object.entries(values)) {
      if (name === "password_confirm") continue;
      if (name === "confirm_duplicate" && !duplicateRequired && !value)
        continue;
      if (name === "employer" && value === "custom") {
        form.set("employer", "");
        continue;
      }
      if (value !== null && value !== "") {
        form.set(name, typeof value === "boolean" ? String(value) : value);
      }
    }

    try {
      const result = await registerNurse(form, setUploadPct);
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
      const token = result?.token || result?.access;
      if (token) {
        localStorage.setItem("token", token);
        navigate("/nurse/dashboard", { replace: true });
      } else {
        setSubmittedPending(true);
      }
    } catch (error) {
      mapServerError(error);
    } finally {
      setBusy(false);
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (step === STEPS.length - 1) {
      submitApplication();
    } else {
      handleNext();
    }
  }

  const practiceStatusLabel =
    {
      employed: "Employed",
      student: "Student",
      unemployed: "Unemployed",
    }[values.practice_status] || "Employed";

  const employerLabel =
    values.practice_status !== "employed"
      ? practiceStatusLabel
      : values.employer === "custom"
        ? values.custom_employer_name || "Custom institution"
        : employers.find((row) => String(row.id) === String(values.employer))
            ?.name || "Not selected";

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="pnr-plain-page">
      <a className="skip-link" href="#register-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Nurse sign in", to: "/nurse/login" },
        ]}
        statusLabel="NURSE REGISTRATION"
        cta={{ label: "Sign in", to: "/nurse/login" }}
      />

      <main id="register-main" className="pnr-main pnr-shell-medium">
        {submittedPending ? (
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
            <StatusBadge status="pending" />
            <h1 className="pnr-title">Application received</h1>
            <p className="pnr-lead">
              A reviewer will check your details and documents. Sign in to track
              your registration status.
            </p>
            <Button to="/nurse/login" positiveDot>
              Sign in to nurse portal
            </Button>
          </Card>
        ) : (
          <div className="pnr-stack-lg">
            <div className="pnr-stack-sm">
              <span className="pnr-mono-label is-positive">
                NURSE REGISTRATION
              </span>
              <h1 className="pnr-title">
                Create your nurse{" "}
                <span className="pnr-serif-accent">account.</span>
              </h1>
              <p className="pnr-lead">
                Text progress stays saved on this device until you submit.
              </p>
            </div>

            {/* Slim Stepper Progress Bar */}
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
                        {message || "Check the fields below before continuing."}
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
                      {uploadFailed && (
                        <div style={{ marginTop: 10 }}>
                          <Button
                            variant="secondary"
                            size="compact"
                            onClick={submitApplication}
                          >
                            <RefreshCw
                              size={15}
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            Retry upload
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {step === 0 && (
                  <div className="pnr-stack-md">
                    <Input
                      id="full_name"
                      label="Full legal name"
                      autoComplete="name"
                      value={values.full_name}
                      onChange={(e) => setField("full_name", e.target.value)}
                      error={errors.full_name}
                      required
                    />
                    <Input
                      id="email"
                      label="Email address"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(e) => setField("email", e.target.value)}
                      error={errors.email}
                      required
                    />
                    <Input
                      id="password"
                      label="Create password"
                      type="password"
                      autoComplete="new-password"
                      helper="At least 8 characters."
                      value={values.password}
                      onChange={(e) => setField("password", e.target.value)}
                      error={errors.password}
                      required
                    />
                    <Input
                      id="password_confirm"
                      label="Confirm password"
                      type="password"
                      autoComplete="new-password"
                      value={values.password_confirm}
                      onChange={(e) =>
                        setField("password_confirm", e.target.value)
                      }
                      error={errors.password_confirm}
                      required
                    />
                  </div>
                )}

                {step === 1 && (
                  <div className="pnr-stack-md">
                    <Input
                      id="phone"
                      label="Phone number"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+2348000000000"
                      value={values.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                      error={errors.phone}
                      required
                    />
                    <Input
                      id="nin"
                      label="National Identification Number (NIN)"
                      inputMode="numeric"
                      maxLength={11}
                      helper="Protected and never shown publicly."
                      value={values.nin}
                      onChange={(e) => setField("nin", e.target.value)}
                      error={errors.nin}
                      inputClassName="pnr-mono"
                      required
                    />
                  </div>
                )}

                {step === 2 && (
                  <div className="pnr-stack-md">
                    <Input
                      id="licence_number"
                      label="NMCN licence number"
                      value={values.licence_number}
                      onChange={(e) =>
                        setField("licence_number", e.target.value)
                      }
                      error={errors.licence_number}
                      inputClassName="pnr-mono"
                      required
                    />
                    <Input
                      id="licence_expiry"
                      label="Licence expiry date"
                      type="date"
                      min={localToday}
                      value={values.licence_expiry}
                      onChange={(e) =>
                        setField("licence_expiry", e.target.value)
                      }
                      error={errors.licence_expiry}
                      required
                    />
                    <Select
                      id="cadre"
                      label="Professional cadre"
                      value={values.cadre}
                      onChange={(e) => setField("cadre", e.target.value)}
                      error={errors.cadre}
                      required
                    >
                      <option value="">Select your cadre</option>
                      {[
                        "Registered Nurse",
                        "Registered Midwife",
                        "Nurse and Midwife",
                        "Other",
                      ].map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                    <Input
                      id="specialty"
                      label="Specialty"
                      placeholder="e.g. General Nursing"
                      value={values.specialty}
                      onChange={(e) => setField("specialty", e.target.value)}
                      error={errors.specialty}
                      required
                    />
                  </div>
                )}

                {step === 3 && (
                  <div className="pnr-stack-md">
                    <Select
                      id="practice_status"
                      label="Current status"
                      value={values.practice_status}
                      onChange={(e) => {
                        const practice_status = e.target.value;
                        setValues((current) => ({
                          ...current,
                          practice_status,
                          employer:
                            practice_status === "employed"
                              ? current.employer
                              : "",
                          custom_employer_name:
                            practice_status === "employed"
                              ? current.custom_employer_name
                              : "",
                          ward:
                            practice_status === "employed" ? current.ward : "",
                        }));
                        setErrors((current) => ({
                          ...current,
                          employer: "",
                          custom_employer_name: "",
                        }));
                      }}
                      required
                    >
                      <option value="employed">Employed</option>
                      <option value="student">Student</option>
                      <option value="unemployed">Unemployed</option>
                    </Select>

                    {values.practice_status === "employed" ? (
                      <>
                        <Select
                          id="employer"
                          label="Hospital or institution"
                          value={values.employer}
                          onChange={(e) => setField("employer", e.target.value)}
                          helper={
                            employerError ||
                            "Choose an approved employer or enter your workplace."
                          }
                          error={errors.employer}
                          required
                        >
                          <option value="">Select an approved institution</option>
                          {employers.map((row) => (
                            <option key={row.id} value={row.id}>
                              {row.name}
                              {row.lga ? ` · ${row.lga}` : ""}
                            </option>
                          ))}
                          <option value="custom">
                            My institution is not listed
                          </option>
                        </Select>

                        {values.employer === "custom" && (
                          <Input
                            id="custom_employer_name"
                            label="Institution name"
                            value={values.custom_employer_name}
                            onChange={(e) =>
                              setField("custom_employer_name", e.target.value)
                            }
                            error={errors.custom_employer_name}
                            required
                          />
                        )}

                        <Input
                          id="ward"
                          label="Ward or unit"
                          optional
                          placeholder="e.g. Medical ward"
                          value={values.ward}
                          onChange={(e) => setField("ward", e.target.value)}
                        />
                      </>
                    ) : (
                      <p className="pnr-helper">
                        No workplace is required. You can update this from your
                        profile when your status changes.
                      </p>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <div className="pnr-stack-md">
                    <FileUpload
                      id="licence_scan"
                      name="licence_scan"
                      label="NMCN licence photo or PDF"
                      accept=".pdf,.jpg,.jpeg,.png"
                      showCameraOption
                      cameraLabel="Take photo"
                      buttonLabel="Choose from gallery"
                      file={values.licence_scan}
                      onChange={(file) => setField("licence_scan", file)}
                      error={errors.licence_scan}
                      required
                    />

                    <FileUpload
                      id="selfie"
                      name="selfie"
                      label="Identity selfie"
                      accept="image/jpeg,image/png"
                      capture="user"
                      showCameraOption
                      cameraLabel="Take selfie"
                      buttonLabel="Choose photo"
                      helper="JPG or PNG up to 10 MB"
                      file={values.selfie}
                      onChange={(file) => setField("selfie", file)}
                      error={errors.selfie}
                      required
                    />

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
                        <strong>{values.full_name || "—"}</strong> ·{" "}
                        {values.email || "—"}
                      </div>
                      <div>
                        Phone {values.phone || "—"} · NIN{" "}
                        <span className="pnr-mono">
                          {values.nin ? `•••••••${values.nin.slice(-4)}` : "—"}
                        </span>
                      </div>
                      <div>
                        Licence{" "}
                        <span className="pnr-mono">
                          {values.licence_number || "—"}
                        </span>{" "}
                        · Expires {formatDate(values.licence_expiry, "—")}
                      </div>
                      <div>
                        {values.cadre || "—"} · {employerLabel}
                      </div>
                    </div>

                    <label
                      htmlFor="consent"
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                        fontSize: "0.875rem",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        id="consent"
                        type="checkbox"
                        checked={values.consent}
                        onChange={(e) => setField("consent", e.target.checked)}
                        style={{
                          width: 22,
                          height: 22,
                          marginTop: 2,
                          accentColor: "var(--green)",
                          flexShrink: 0,
                        }}
                      />
                      <span>
                        I confirm this information is accurate and consent to
                        processing for registry administration and licence
                        verification.
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="pnr-field-error" role="alert">
                        {errors.consent}
                      </p>
                    )}

                    {duplicateRequired && (
                      <div className="pnr-alert tone-warn">
                        <label
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 10,
                            fontSize: "0.875rem",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={values.confirm_duplicate}
                            onChange={(e) =>
                              setField("confirm_duplicate", e.target.checked)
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
                            I checked my details and still want a reviewer to
                            check this possible duplicate application.
                          </span>
                        </label>
                      </div>
                    )}

                    {busy && uploadPct > 0 && (
                      <div style={{ display: "grid", gap: 6 }}>
                        <span className="pnr-mono-label">
                          UPLOADING {uploadPct}%
                        </span>
                        <div
                          style={{
                            height: 6,
                            borderRadius: 999,
                            background: "var(--bg-soft)",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${uploadPct}%`,
                              height: "100%",
                              background: "var(--green)",
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="pnr-registration-actions">
                  {step > 0 ? (
                    <Button
                      variant="secondary"
                      onClick={handleBack}
                      disabled={busy}
                    >
                      <ArrowLeft
                        size={16}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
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
                    <Button type="submit" loading={busy} positiveDot>
                      {busy ? "Submitting…" : "Submit application"}
                    </Button>
                  )}
                </div>
              </form>
            </Card>

            <p className="pnr-helper" style={{ textAlign: "center" }}>
              Already registered?{" "}
              <Link
                to="/nurse/login"
                style={{ fontWeight: 600, color: "var(--green-text)" }}
              >
                Sign in
              </Link>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
