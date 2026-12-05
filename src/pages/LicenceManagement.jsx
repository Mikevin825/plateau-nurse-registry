import { useEffect, useState } from "react";
import {
  CalendarDays,
  Eye,
  FileCheck,
  History,
  RefreshCw,
  Upload,
} from "lucide-react";
import {
  getNurseActivity,
  getNurseDocument,
  uploadRenewal,
} from "../apiService";
import useNurseProfile from "../hooks/useNurseProfile";
import {
  Button,
  Card,
  Dialog,
  DocumentPreview,
  EmptyState,
  FileUpload,
  Input,
  PageSkeleton,
  StatusBadge,
  useToast,
} from "../components/ui";
import { formatDate, todayISO } from "../lib/format";

export default function LicenceManagement() {
  const {
    nurse,
    loading: profileLoading,
    error: profileError,
    token,
  } = useNurseProfile();
  const [documents, setDocuments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expiry, setExpiry] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [formError, setFormError] = useState("");
  const [selectedDoc, setSelectedDoc] = useState(null);
  const { showToast } = useToast();
  const minDate = todayISO();

  async function refresh() {
    const activity = await getNurseActivity(token);
    setDocuments(activity?.documents || []);
    setNotifications(activity?.notifications || []);
  }

  useEffect(() => {
    let active = true;
    if (!token) return undefined;
    getNurseActivity(token)
      .then((activity) => {
        if (active) {
          setDocuments(activity?.documents || []);
          setNotifications(activity?.notifications || []);
        }
      })
      .catch((err) => {
        if (active)
          setFormError(err.message || "Could not load licence history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function submitRenewal() {
    setFormError("");
    setUploadFailed(false);
    if (!file) {
      setFormError("Choose a licence document before submitting.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFormError(
        "The licence photo is too large. Choose a file up to 10 MB.",
      );
      return;
    }
    setBusy(true);
    setUploadPct(0);
    try {
      await uploadRenewal(file, expiry, token, setUploadPct);
      await refresh();
      setFile(null);
      setExpiry("");
      showToast("Renewal document submitted for review.");
    } catch (err) {
      if (err?.code === "network_error") setUploadFailed(true);
      setFormError(err.message || "Could not submit renewal.");
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitRenewal();
  }

  if (profileLoading || loading) return <PageSkeleton cards={2} />;
  if (profileError || !nurse) {
    return (
      <div className="pnr-alert tone-bad" role="alert">
        <span>{profileError || "Nurse record unavailable."}</span>
      </div>
    );
  }

  const hasPendingRenewal = documents.some(
    (doc) =>
      doc.document_type === "renewal" &&
      String(doc.decision || "").toLowerCase() === "pending",
  );

  return (
    <div
      className="pnr-stack-lg"
      style={{ maxWidth: 720, marginInline: "auto" }}
    >
      <div className="pnr-stack-sm">
        <span className="pnr-mono-label is-positive">
          LICENCE &amp; RENEWAL
        </span>
        <h1 className="pnr-title">
          Manage your <span className="pnr-serif-accent">licence.</span>
        </h1>
        <p className="pnr-lead">
          Check your current expiry date and submit a new NMCN licence document
          when renewed.
        </p>
      </div>

      {/* Current Licence Summary */}
      <Card className="pnr-stack-md">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "var(--space-3)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <FileCheck
              size={20}
              strokeWidth={1.75}
              style={{ color: "var(--green-text)" }}
              aria-hidden="true"
            />
            <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>
              Current licence
            </h2>
          </div>
          <StatusBadge status={nurse.licence_status || nurse.record_status} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "var(--space-4)",
          }}
        >
          <div>
            <span className="pnr-mono-label">NMCN LICENCE NUMBER</span>
            <div className="pnr-mono" style={{ marginTop: 4, fontWeight: 500 }}>
              {nurse.licence_number || "Not recorded"}
            </div>
          </div>
          <div>
            <span className="pnr-mono-label">EXPIRY DATE</span>
            <div
              className="pnr-tabular"
              style={{ marginTop: 4, fontWeight: 500 }}
            >
              {formatDate(nurse.licence_expiry, "Not confirmed")}
            </div>
          </div>
          <div>
            <span className="pnr-mono-label">REGISTRATION</span>
            <div style={{ marginTop: 4, fontWeight: 500 }}>
              {nurse.record_status}
            </div>
          </div>
        </div>
      </Card>

      {/* Renewal Upload */}
      <Card className="pnr-stack-md">
        <div>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>
            Upload renewal
          </h2>
          <p
            className="pnr-helper"
            style={{ fontSize: "0.9375rem", marginTop: 4 }}
          >
            A registry reviewer will verify your new document before updating
            your expiry date.
          </p>
        </div>

        {nurse.record_status !== "approved" ? (
          <div className="pnr-alert tone-info">
            <span>
              Renewals are available after your registration is approved.
            </span>
          </div>
        ) : hasPendingRenewal ? (
          <div className="pnr-alert tone-info">
            <span>
              You already have a renewal document waiting for review. Wait for
              the outcome before uploading another.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pnr-stack-md">
            <Input
              id="renewal-expiry"
              label="New licence expiry date"
              type="date"
              min={minDate}
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              required
            />

            <FileUpload
              id="renewal-file"
              name="file"
              label="New licence photo or PDF"
              accept=".pdf,.jpg,.jpeg,.png"
              showCameraOption
              cameraLabel="Take photo"
              buttonLabel="Choose from gallery"
              file={file}
              onChange={(picked) => {
                setFile(picked);
                setFormError("");
                setUploadFailed(false);
              }}
              required
            />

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

            {formError && (
              <div className="pnr-alert tone-bad" role="alert">
                <div style={{ display: "grid", gap: 8 }}>
                  <span>{formError}</span>
                  {uploadFailed && (
                    <div>
                      <Button
                        variant="secondary"
                        size="compact"
                        onClick={submitRenewal}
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

            <div>
              <Button type="submit" loading={busy} positiveDot>
                <Upload size={17} strokeWidth={1.75} aria-hidden="true" />
                {busy ? "Submitting…" : "Submit renewal"}
              </Button>
            </div>
          </form>
        )}
      </Card>

      {/* Document Review History (#12 clickable self-preview) */}
      <Card className="pnr-stack-md">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <History
            size={20}
            strokeWidth={1.75}
            style={{ color: "var(--ink-62)" }}
            aria-hidden="true"
          />
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>
            Document history
          </h2>
        </div>

        {documents.length === 0 ? (
          <EmptyState
            icon={FileCheck}
            title="No documents recorded"
            description="Submitted licence and renewal documents will appear here with reviewer outcomes."
          />
        ) : (
          <div className="pnr-stack-sm">
            {documents.map((doc) => (
              <div
                key={doc.id}
                style={{
                  padding: "14px 16px",
                  borderRadius: "var(--radius-input)",
                  background: "var(--bg-soft)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "var(--space-3)",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 500 }}>
                    {doc.document_type === "renewal"
                      ? "Licence renewal"
                      : "Initial licence"}
                  </div>
                  <div className="pnr-helper pnr-tabular">
                    Uploaded {formatDate(doc.uploaded_at)}
                  </div>
                  {doc.reason && (
                    <p
                      style={{
                        margin: "6px 0 0",
                        fontSize: "0.875rem",
                        color: "var(--bad-fg)",
                      }}
                    >
                      Note: {doc.reason}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-2)",
                  }}
                >
                  <StatusBadge status={doc.decision} />
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => setSelectedDoc(doc)}
                  >
                    <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recorded Reminders */}
      {notifications.length > 0 && (
        <Card className="pnr-stack-md">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CalendarDays
              size={20}
              strokeWidth={1.75}
              style={{ color: "var(--ink-62)" }}
              aria-hidden="true"
            />
            <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>
              Expiry log
            </h2>
          </div>
          <div className="pnr-stack-sm">
            {notifications.map((note) => (
              <div
                key={note.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "var(--space-3)",
                  padding: "10px 14px",
                  borderRadius: "var(--radius-input)",
                  background: "var(--bg-soft)",
                  fontSize: "0.875rem",
                }}
              >
                <span className="pnr-tabular">
                  Expiry {formatDate(note.licence_expiry)}
                </span>
                <span className="pnr-mono-label">{note.status}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Document Self-Preview Sheet (#12) */}
      <Dialog
        open={Boolean(selectedDoc)}
        onClose={() => setSelectedDoc(null)}
        eyebrow="SUBMITTED DOCUMENT"
        title={
          selectedDoc?.document_type === "renewal"
            ? "Licence renewal"
            : "Initial licence"
        }
        description={
          selectedDoc ? `Uploaded ${formatDate(selectedDoc.uploaded_at)}` : ""
        }
      >
        {selectedDoc && (
          <div className="pnr-stack-md">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--space-3)",
              }}
            >
              <StatusBadge status={selectedDoc.decision} />
              {selectedDoc.proposed_expiry && (
                <span className="pnr-helper pnr-tabular">
                  Proposed expiry: {formatDate(selectedDoc.proposed_expiry)}
                </span>
              )}
            </div>

            {selectedDoc.reason && (
              <div className="pnr-alert tone-bad">
                <span>Reviewer note: {selectedDoc.reason}</span>
              </div>
            )}

            <DocumentPreview
              title="Uploaded file"
              fetchBlob={() =>
                getNurseDocument(
                  selectedDoc.document_id || selectedDoc.id,
                  token,
                )
              }
              previewKey={selectedDoc.document_id || selectedDoc.id}
              alt="Submitted licence document"
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
