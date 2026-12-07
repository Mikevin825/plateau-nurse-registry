import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  CalendarDays,
  CreditCard,
  FileCheck,
  RefreshCw,
  Wrench,
} from "lucide-react";
import {
  getEmployerOptions,
  getNurseActivity,
  resubmitNurseApplication,
  resolveMediaUrl,
} from "../apiService";
import useNurseProfile from "../hooks/useNurseProfile";
import {
  Button,
  Card,
  Dialog,
  FileUpload,
  InitialTile,
  Input,
  PageSkeleton,
  Select,
  StatusBadge,
  useToast,
} from "../components/ui";
import { daysUntilExpiry, formatDate, todayISO } from "../lib/format";
import { normalizeStatus } from "../lib/status";

const ALL_FIXABLE_FIELDS = [
  "full_name",
  "phone",
  "licence_number",
  "licence_expiry",
  "cadre",
  "specialty",
  "employer",
  "ward",
  "licence_scan",
  "selfie",
];

function headlineFor(nurse) {
  const rec = normalizeStatus(nurse.record_status);
  const lic = normalizeStatus(nurse.licence_status);

  if (rec === "corrections_requested") {
    return (
      <>
        Your application needs{" "}
        <span className="pnr-serif-accent">corrections.</span>
      </>
    );
  }
  if (rec === "rejected") {
    return (
      <>
        Your application was <span className="pnr-serif-accent">rejected.</span>
      </>
    );
  }
  if (
    rec === "suspended" ||
    rec === "revoked" ||
    lic === "suspended" ||
    lic === "revoked"
  ) {
    return (
      <>
        Your record is <span className="pnr-serif-accent">restricted.</span>
      </>
    );
  }
  if (rec !== "verified") {
    return (
      <>
        Your application is{" "}
        <span className="pnr-serif-accent">under review.</span>
      </>
    );
  }
  if (lic === "expired") {
    return (
      <>
        Your licence has <span className="pnr-serif-accent">expired.</span>
      </>
    );
  }
  if (lic === "expiring") {
    return (
      <>
        Your licence is <span className="pnr-serif-accent">expiring soon.</span>
      </>
    );
  }
  return (
    <>
      Your licence is <span className="pnr-serif-accent">verified.</span>
    </>
  );
}

export default function NurseDashboard() {
  const { nurse, loading, error, setNurse, token } = useNurseProfile();
  const [activity, setActivity] = useState({
    documents: [],
    notifications: [],
  });
  const [fixOpen, setFixOpen] = useState(false);
  const [employers, setEmployers] = useState([]);
  const [fixValues, setFixValues] = useState({});
  const [fixFiles, setFixFiles] = useState({
    licence_scan: null,
    selfie: null,
  });
  const [uploadPct, setUploadPct] = useState(0);
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    if (!token) return undefined;
    getNurseActivity(token)
      .then((data) => {
        if (active && data) {
          setActivity({
            documents: data.documents || [],
            notifications: data.notifications || [],
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  function openFixSheet() {
    if (!nurse) return;
    setFixValues({
      full_name: nurse.full_name || "",
      phone: nurse.phone || "",
      nin: "",
      licence_number: nurse.licence_number || "",
      licence_expiry: nurse.licence_expiry || "",
      cadre: nurse.cadre || "",
      specialty: nurse.specialty || "",
      employer: nurse.employer_id ? String(nurse.employer_id) : "",
      custom_employer_name: "",
      ward: nurse.ward || "",
    });
    setFixFiles({ licence_scan: null, selfie: null });
    setUploadPct(0);
    setFixOpen(true);
    getEmployerOptions()
      .then((rows) => {
        const options = Array.isArray(rows) ? rows : [];
        const currentEmployer =
          nurse.employer_id &&
          nurse.employer &&
          !options.some((employer) => employer.id === nurse.employer_id)
            ? [{ id: nurse.employer_id, name: nurse.employer }]
            : [];
        setEmployers([...currentEmployer, ...options]);
      })
      .catch((err) => {
        showToast(err.message || "Could not load employer choices.", {
          tone: "error",
        });
      });
  }

  if (loading) return <PageSkeleton cards={3} />;

  if (error || !nurse) {
    return (
      <div className="pnr-alert tone-bad" role="alert">
        <AlertCircle size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>{error || "We could not load your nurse record."}</span>
      </div>
    );
  }

  const recordKey = normalizeStatus(nurse.record_status);
  const licenceKey = normalizeStatus(nurse.licence_status);
  const badgeStatus =
    recordKey === "verified"
      ? nurse.licence_status || nurse.record_status
      : nurse.record_status;

  const flaggedList = Array.isArray(nurse.flagged_fields)
    ? nurse.flagged_fields
    : [];
  const flaggedMap = Object.fromEntries(
    flaggedList.map((item) => [
      item.field_name,
      item.comment || "Correction requested.",
    ]),
  );

  const rejectedDoc = activity.documents.find(
    (doc) => doc.decision === "rejected" && doc.reason,
  );
  const statusReason =
    nurse.general_comment ||
    nurse.status_reason ||
    nurse.rejection_reason ||
    nurse.reason ||
    rejectedDoc?.reason ||
    "";

  const remainingDays = daysUntilExpiry(nurse.licence_expiry);
  const needsFix =
    recordKey === "corrections_requested" || recordKey === "rejected";
  const editableFields =
    flaggedList.length > 0
      ? flaggedList.map((f) => f.field_name)
      : ALL_FIXABLE_FIELDS;

  async function handleResubmit(event) {
    event.preventDefault();
    const missingFiles = flaggedList
      .filter(
        (item) =>
          ["licence_scan", "selfie"].includes(item.field_name) &&
          !fixFiles[item.field_name],
      )
      .map((item) => item.field_name.replaceAll("_", " "));
    if (missingFiles.length > 0) {
      showToast(`Upload the requested ${missingFiles.join(" and ")} before submitting.`, {
        tone: "error",
      });
      return;
    }
    setBusy(true);
    setUploadPct(0);
    const form = new FormData();
    for (const key of editableFields) {
      if (key === "licence_scan" || key === "selfie") {
        if (fixFiles[key]) form.set(key, fixFiles[key]);
      } else if (key === "employer") {
        if (fixValues.employer === "custom") {
          form.set("employer", "");
          if (fixValues.custom_employer_name) {
            form.set("custom_employer_name", fixValues.custom_employer_name);
          }
        } else if (fixValues.employer) {
          form.set("employer", fixValues.employer);
        }
      } else if (fixValues[key] !== undefined && fixValues[key] !== "") {
        form.set(key, fixValues[key]);
      }
    }

    try {
      const updated = await resubmitNurseApplication(form, token, setUploadPct);
      setNurse((current) => ({
        ...current,
        ...(updated || {}),
        record_status: updated?.record_status || "pending",
        flagged_fields: [],
      }));
      setFixOpen(false);
      showToast("Updated application submitted for review.");
    } catch (err) {
      showToast(err.message || "Could not resubmit your application.", {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  let primaryAction = {
    label: "View ID card",
    to: "/nurse/id-card",
    icon: CreditCard,
  };
  if (
    recordKey === "verified" &&
    (licenceKey === "expiring" || licenceKey === "expired")
  ) {
    primaryAction = {
      label: "Upload renewal",
      to: "/nurse/licence",
      icon: RefreshCw,
    };
  } else if (recordKey !== "verified" && !needsFix) {
    primaryAction = {
      label: "View updates",
      to: "/nurse/notifications",
      icon: Bell,
    };
  }
  const ActionIcon = primaryAction.icon;

  return (
    <div className="pnr-stack-lg">
      {/* Welcome & Current State */}
      <section className="pnr-stack-md">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-3)",
          }}
        >
          {nurse.photo_url || nurse.photo ? (
            <img
              src={resolveMediaUrl(nurse.photo_url || nurse.photo)}
              alt={`${nurse.full_name} portrait`}
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                objectFit: "cover",
                border: "1px solid var(--line)",
              }}
            />
          ) : (
            <InitialTile name={nurse.full_name || "Nurse"} size={48} />
          )}
          <p className="pnr-intro-line">
            Welcome back, {nurse.full_name || "Nurse"}
          </p>
        </div>

        <h1 className="pnr-title" style={{ maxWidth: "18ch" }}>
          {headlineFor(nurse)}
        </h1>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "var(--space-3)",
          }}
        >
          <StatusBadge status={badgeStatus} />
          <span
            className="pnr-mono"
            style={{ fontSize: "0.875rem", color: "var(--ink-62)" }}
          >
            {nurse.nanm_id || "NANNM ID pending"}
          </span>
          {nurse.licence_expiry && (
            <span
              className="pnr-tabular"
              style={{ fontSize: "0.875rem", color: "var(--ink-62)" }}
            >
              · Expires {formatDate(nurse.licence_expiry)}
              {remainingDays !== null &&
              recordKey === "verified" &&
              remainingDays >= 0 &&
              remainingDays <= 90
                ? ` (${remainingDays} days left)`
                : ""}
            </span>
          )}
        </div>

        {/* Expiry Countdown Banner (#26) */}
        {recordKey === "verified" &&
          (licenceKey === "expiring" || licenceKey === "expired") && (
            <div
              className={`pnr-alert ${licenceKey === "expired" ? "tone-bad" : "tone-warn"}`}
              role="status"
            >
              <CalendarDays
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <div>
                <strong>
                  {licenceKey === "expired"
                    ? "Your licence expiry date has passed"
                    : `Your licence expires in ${Math.max(0, remainingDays ?? 0)} days`}
                </strong>
                <p style={{ margin: "4px 0 0" }}>
                  Upload your renewed NMCN licence document so a reviewer can
                  update your expiry date.
                </p>
              </div>
            </div>
          )}

        {/* Reviewer Notes / Status Reason (#2, #13) */}
        {(statusReason || flaggedList.length > 0) && (
          <div
            className={`pnr-alert ${recordKey === "corrections_requested" || recordKey === "flagged" ? "tone-warn" : "tone-bad"}`}
            role="status"
          >
            <AlertCircle
              size={18}
              strokeWidth={1.75}
              aria-hidden="true"
              style={{ flexShrink: 0, marginTop: 2 }}
            />
            <div style={{ display: "grid", gap: 6 }}>
              <strong>
                {recordKey === "corrections_requested"
                  ? "Reviewer requested corrections"
                  : recordKey === "suspended"
                    ? "Suspension notice"
                    : recordKey === "revoked"
                      ? "Revocation notice"
                      : recordKey === "flagged"
                        ? "Application flagged for verification"
                        : "Reviewer note"}
              </strong>
              {statusReason && <p style={{ margin: 0 }}>{statusReason}</p>}
              {flaggedList.length > 0 && (
                <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                  {flaggedList.map((item) => (
                    <li key={item.field_name}>
                      <strong>{item.field_name.replaceAll("_", " ")}:</strong>{" "}
                      {item.comment || "Needs correction"}
                    </li>
                  ))}
                </ul>
              )}
              {(recordKey === "suspended" || recordKey === "revoked") && (
                <p style={{ margin: 0 }}>
                  Contact NANNM Plateau Chapter registry staff for guidance on
                  reinstatement or review.
                </p>
              )}
            </div>
          </div>
        )}

        <div
          style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}
        >
          {needsFix ? (
            <Button onClick={openFixSheet} positiveDot>
              <Wrench size={17} strokeWidth={1.75} aria-hidden="true" />
              {flaggedList.length > 0
                ? "Fix flagged fields & resubmit"
                : "Fix & resubmit application"}
            </Button>
          ) : (
            <Button
              to={primaryAction.to}
              positiveDot={recordKey === "verified"}
            >
              <ActionIcon size={17} strokeWidth={1.75} aria-hidden="true" />
              {primaryAction.label}
            </Button>
          )}
          <Button to="/nurse/profile" variant="secondary">
            View profile
          </Button>
        </div>
      </section>

      {/* Summary Grid */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: "var(--space-6)",
        }}
      >
        <Card className="pnr-stack-md">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <span className="pnr-mono-label is-positive">
                CREDENTIAL RECORD
              </span>
              <h2
                style={{
                  margin: "4px 0 0",
                  fontSize: "1.25rem",
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                }}
              >
                Professional details
              </h2>
            </div>
            <FileCheck
              size={20}
              strokeWidth={1.75}
              style={{ color: "var(--ink-62)" }}
              aria-hidden="true"
            />
          </div>

          <dl style={{ margin: 0, display: "grid", gap: "var(--space-3)" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "var(--space-3)",
                paddingBottom: "var(--space-3)",
                borderBottom: "1px solid var(--line)",
              }}
            >
              <dt style={{ fontSize: "0.875rem", color: "var(--ink-62)" }}>
                NMCN licence
              </dt>
              <dd
                className="pnr-mono"
                style={{ margin: 0, fontSize: "0.875rem", fontWeight: 500 }}
              >
                {nurse.licence_number || "Pending"}
              </dd>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "var(--space-3)",
                paddingBottom: "var(--space-3)",
                borderBottom: "1px solid var(--line)",
              }}
            >
              <dt style={{ fontSize: "0.875rem", color: "var(--ink-62)" }}>
                Licence expiry
              </dt>
              <dd
                className="pnr-tabular"
                style={{ margin: 0, fontSize: "0.875rem", fontWeight: 500 }}
              >
                {formatDate(nurse.licence_expiry, "Not confirmed")}
              </dd>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "var(--space-3)",
                paddingBottom: "var(--space-3)",
                borderBottom: "1px solid var(--line)",
              }}
            >
              <dt style={{ fontSize: "0.875rem", color: "var(--ink-62)" }}>
                Cadre
              </dt>
              <dd
                style={{
                  margin: 0,
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  textAlign: "right",
                }}
              >
                {nurse.cadre || "Pending"}
              </dd>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "var(--space-3)",
              }}
            >
              <dt
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: "0.875rem",
                  color: "var(--ink-62)",
                }}
              >
                <Building2 size={15} strokeWidth={1.75} aria-hidden="true" />
                Employer
              </dt>
              <dd
                style={{
                  margin: 0,
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  textAlign: "right",
                }}
              >
                {nurse.employer || "Not recorded"}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="pnr-stack-md">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <span className="pnr-mono-label">ACTIVITY</span>
              <h2
                style={{
                  margin: "4px 0 0",
                  fontSize: "1.25rem",
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                }}
              >
                Recent updates
              </h2>
            </div>
            <Link
              to="/nurse/notifications"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "var(--green-text)",
              }}
            >
              All updates
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          {activity.documents.length === 0 &&
          activity.notifications.length === 0 ? (
            <p className="pnr-helper" style={{ fontSize: "0.9375rem" }}>
              Document review decisions and expiry updates will appear here.
            </p>
          ) : (
            <div className="pnr-stack-sm">
              {activity.documents.slice(0, 3).map((doc) => (
                <div
                  key={doc.id}
                  style={{
                    padding: "12px 14px",
                    borderRadius: "var(--radius-input)",
                    background: "var(--bg-soft)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-3)",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "0.9375rem", fontWeight: 500 }}>
                      {doc.document_type === "renewal"
                        ? "Licence renewal"
                        : "Initial licence"}
                    </div>
                    <div
                      className="pnr-helper pnr-tabular"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      <CalendarDays
                        size={13}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      {formatDate(doc.uploaded_at)}
                    </div>
                  </div>
                  <StatusBadge status={doc.decision} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      {/* Selective Flagged-Field Fix & Resubmit Sheet (#2, #10) */}
      <Dialog
        open={fixOpen}
        onClose={() => setFixOpen(false)}
        eyebrow="APPLICATION CORRECTIONS"
        title={
          flaggedList.length > 0
            ? "Fix flagged fields"
            : "Fix and resubmit application"
        }
        description={
          flaggedList.length > 0
            ? "Verified fields stay locked. Update only the items highlighted by the reviewer."
            : "Update the incorrect information or documents below, then resubmit for review."
        }
      >
        <form onSubmit={handleResubmit} className="pnr-stack-md">
          {statusReason && (
            <div className="pnr-alert tone-warn">
              <span>{statusReason}</span>
            </div>
          )}

          {editableFields.includes("full_name") && (
            <Input
              label="Full legal name"
              value={fixValues.full_name || ""}
              helper={flaggedMap.full_name}
              onChange={(e) =>
                setFixValues((v) => ({ ...v, full_name: e.target.value }))
              }
              required
            />
          )}

          {editableFields.includes("phone") && (
            <Input
              label="Phone number"
              type="tel"
              value={fixValues.phone || ""}
              helper={flaggedMap.phone}
              onChange={(e) =>
                setFixValues((v) => ({ ...v, phone: e.target.value }))
              }
              required
            />
          )}

          {editableFields.includes("nin") && (
            <Input
              label="National Identification Number (NIN)"
              inputMode="numeric"
              maxLength={11}
              value={fixValues.nin || ""}
              helper={flaggedMap.nin || "Enter 11 digits."}
              onChange={(e) =>
                setFixValues((v) => ({ ...v, nin: e.target.value }))
              }
              inputClassName="pnr-mono"
              required
            />
          )}

          {editableFields.includes("licence_number") && (
            <Input
              label="NMCN licence number"
              value={fixValues.licence_number || ""}
              helper={flaggedMap.licence_number}
              onChange={(e) =>
                setFixValues((v) => ({ ...v, licence_number: e.target.value }))
              }
              inputClassName="pnr-mono"
              required
            />
          )}

          {editableFields.includes("licence_expiry") && (
            <Input
              label="Licence expiry date"
              type="date"
              min={todayISO()}
              value={fixValues.licence_expiry || ""}
              helper={flaggedMap.licence_expiry}
              onChange={(e) =>
                setFixValues((v) => ({ ...v, licence_expiry: e.target.value }))
              }
              required
            />
          )}

          {editableFields.includes("cadre") && (
            <Select
              label="Professional cadre"
              value={fixValues.cadre || ""}
              helper={flaggedMap.cadre}
              onChange={(e) =>
                setFixValues((v) => ({ ...v, cadre: e.target.value }))
              }
              required
            >
              <option value="">Select cadre</option>
              {[
                "Registered Nurse",
                "Registered Midwife",
                "Nurse and Midwife",
                "Other",
              ].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>
          )}

          {editableFields.includes("specialty") && (
            <Input
              label="Specialty"
              value={fixValues.specialty || ""}
              helper={flaggedMap.specialty}
              onChange={(e) =>
                setFixValues((v) => ({ ...v, specialty: e.target.value }))
              }
            />
          )}

          {editableFields.includes("employer") && (
            <>
              <Select
                label="Hospital or institution"
                value={fixValues.employer || ""}
                helper={flaggedMap.employer}
                required={flaggedList.some(
                  (item) => item.field_name === "employer",
                )}
                onChange={(e) =>
                  setFixValues((v) => ({ ...v, employer: e.target.value }))
                }
              >
                <option value="">Select institution</option>
                {employers.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
                <option value="custom">Other institution</option>
              </Select>
              {fixValues.employer === "custom" && (
                <Input
                  label="Institution name"
                  value={fixValues.custom_employer_name || ""}
                  onChange={(e) =>
                    setFixValues((v) => ({
                      ...v,
                      custom_employer_name: e.target.value,
                    }))
                  }
                  required
                />
              )}
            </>
          )}

          {editableFields.includes("ward") && (
            <Input
              label="Ward or unit"
              value={fixValues.ward || ""}
              helper={flaggedMap.ward}
              onChange={(e) =>
                setFixValues((v) => ({ ...v, ward: e.target.value }))
              }
            />
          )}

          {editableFields.includes("licence_scan") && (
            <FileUpload
              label="Updated NMCN licence document"
              accept=".pdf,.jpg,.jpeg,.png"
              showCameraOption
              file={fixFiles.licence_scan}
              helper={flaggedMap.licence_scan || "PDF, JPG or PNG up to 10 MB"}
              onChange={(file) =>
                setFixFiles((f) => ({ ...f, licence_scan: file }))
              }
            />
          )}

          {editableFields.includes("selfie") && (
            <FileUpload
              label="Updated identity selfie"
              accept="image/jpeg,image/png"
              capture="user"
              showCameraOption
              cameraLabel="Take selfie"
              file={fixFiles.selfie}
              helper={flaggedMap.selfie || "JPG or PNG up to 10 MB"}
              onChange={(file) => setFixFiles((f) => ({ ...f, selfie: file }))}
            />
          )}

          {busy && uploadPct > 0 && (
            <div style={{ display: "grid", gap: 6 }}>
              <span className="pnr-mono-label">UPLOADING {uploadPct}%</span>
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

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "var(--space-3)",
            }}
          >
            <Button
              variant="secondary"
              size="compact"
              onClick={() => setFixOpen(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" size="compact" loading={busy} positiveDot>
              {busy ? "Resubmitting…" : "Resubmit for review"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
