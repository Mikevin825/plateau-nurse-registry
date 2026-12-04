import { useEffect, useState } from "react";
import { Building2, Check, Eye, X } from "lucide-react";
import { getEmployerOptions, getHRReviewQueue, reviewHRRegistration } from "../../apiService";
import {
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  EmptyState,
  PageSkeleton,
  StatusBadge,
  useToast,
} from "../../components/ui";
import { formatDate } from "../../lib/format";

export default function HRRegistrationReview({ embedded = false }) {
  const [rows, setRows] = useState([]);
  const [employers, setEmployers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const token = localStorage.getItem("token");
  const { showToast } = useToast();

  async function refresh() {
    try {
      const data = await getHRReviewQueue(token);
      setRows(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load HR requests.");
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      getHRReviewQueue(token),
      getEmployerOptions().catch(() => []),
    ])
      .then(([data, empList]) => {
        if (active) {
          setRows(Array.isArray(data) ? data : []);
          setEmployers(Array.isArray(empList) ? empList : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load HR requests.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function decide(row, action, reason = "") {
    setBusyId(row.id);
    try {
      await reviewHRRegistration(row.id, action, token, reason);
      await refresh();
      setRejectTarget(null);
      setSelected(null);
      showToast(
        action === "approve"
          ? `Approved HR access for ${row.hospital_name}.`
          : `Rejected HR request for ${row.hospital_name}.`,
      );
    } catch (err) {
      showToast(err.message || "Could not process request.", { tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <PageSkeleton cards={2} />;

  const matchingEmployer = (hospitalName) =>
    employers.find(
      (e) =>
        String(e.name || "").trim().toLowerCase() ===
        String(hospitalName || "").trim().toLowerCase(),
    );

  return (
    <div className="pnr-stack-md">
      {!embedded && (
        <header className="pnr-stack-sm">
          <h1 className="pnr-title">Hospital registration review</h1>
          <p className="pnr-lead">
            Approve or reject institutional requests for Hospital HR access.
          </p>
        </header>
      )}

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      {!error && rows.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No pending HR requests"
          description="New hospital HR access requests will appear here for review."
        />
      ) : (
        <div className="pnr-stack-sm">
          {rows.map((row) => (
            <Card
              key={row.id}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "var(--space-4)",
              }}
            >
              <div style={{ display: "grid", gap: 4 }}>
                <h2 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 600 }}>
                  {row.hospital_name}
                </h2>
                <div className="pnr-helper">
                  {row.email} · {row.employer_type} · {row.lga}
                </div>
                {row.contact_email && (
                  <div className="pnr-helper">Contact: {row.contact_email}</div>
                )}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <Button variant="secondary" size="compact" onClick={() => setSelected(row)}>
                  <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
                  Inspect
                </Button>
                <Button
                  size="compact"
                  positiveDot
                  loading={busyId === row.id}
                  onClick={() => decide(row, "approve")}
                >
                  <Check size={15} strokeWidth={1.75} aria-hidden="true" />
                  Approve
                </Button>
                <Button
                  variant="secondary"
                  size="compact"
                  disabled={busyId === row.id}
                  onClick={() => setRejectTarget(row)}
                >
                  <X size={15} strokeWidth={1.75} aria-hidden="true" />
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow="HR ACCESS REQUEST"
        title={selected?.hospital_name || ""}
        description={selected?.email || ""}
      >
        {selected && (
          <div className="pnr-stack-md">
            <StatusBadge status="pending" />

            {matchingEmployer(selected.hospital_name) && (
              <div className="pnr-alert tone-warn">
                <span>
                  An employer named <strong>{matchingEmployer(selected.hospital_name).name}</strong> already exists in the approved directory.
                </span>
              </div>
            )}

            <dl style={{ margin: 0, display: "grid", gap: "var(--space-3)", fontSize: "0.9375rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Institution type</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{selected.employer_type || "—"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>LGA</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{selected.lga || "—"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Applicant email</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{selected.email}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Contact email</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{selected.contact_email || "Not provided"}</dd>
              </div>
              {selected.created_at && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <dt style={{ color: "var(--ink-62)" }}>Submitted</dt>
                  <dd className="pnr-tabular" style={{ margin: 0, fontWeight: 500 }}>
                    {formatDate(selected.created_at)}
                  </dd>
                </div>
              )}
            </dl>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: "var(--space-2)" }}>
              <Button variant="secondary" size="compact" onClick={() => setRejectTarget(selected)}>
                <X size={15} strokeWidth={1.75} aria-hidden="true" />
                Reject
              </Button>
              <Button
                size="compact"
                positiveDot
                loading={busyId === selected.id}
                onClick={() => decide(selected, "approve")}
              >
                <Check size={15} strokeWidth={1.75} aria-hidden="true" />
                Approve
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => decide(rejectTarget, "reject", reason)}
        title={`Reject HR request for ${rejectTarget?.hospital_name || "this institution"}?`}
        body="Provide a reason for rejecting this institutional access request."
        confirmLabel="Reject request"
        danger
        requireReason
        busy={busyId === rejectTarget?.id}
      />
    </div>
  );
}
