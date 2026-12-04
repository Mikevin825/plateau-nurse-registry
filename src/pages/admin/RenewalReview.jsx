import { useCallback, useEffect, useState } from "react";
import { Check, Eye, RefreshCw, X } from "lucide-react";
import { getAdminDocument, getRenewalQueue, reviewRenewal } from "../../apiService";
import {
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  DocumentPreview,
  EmptyState,
  PageSkeleton,
  useToast,
} from "../../components/ui";
import { formatDate } from "../../lib/format";

export default function RenewalReview() {
  const token = localStorage.getItem("token");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const { showToast } = useToast();

  const refresh = useCallback(async () => {
    const data = await getRenewalQueue(token);
    setRows(Array.isArray(data) ? data : []);
  }, [token]);

  useEffect(() => {
    let active = true;
    getRenewalQueue(token)
      .then((data) => {
        if (active) setRows(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load renewal queue.");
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
    setError("");
    try {
      await reviewRenewal(row.id, action, token, reason);
      await refresh();
      setRejectTarget(null);
      setSelected(null);
      showToast(
        action === "approve"
          ? `Renewal approved for ${row.name}.`
          : `Renewal rejected for ${row.name}.`,
      );
    } catch (err) {
      showToast(err.message || "Could not update renewal.", { tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <PageSkeleton cards={2} />;

  return (
    <div className="pnr-stack-lg" style={{ maxWidth: 880, marginInline: "auto" }}>
      <header className="pnr-stack-sm">
        <h1 className="pnr-title">
          Licence <span className="pnr-serif-accent">renewals.</span>
        </h1>
        <p className="pnr-lead">
          Inspect each uploaded renewal document and proposed expiry date before deciding.
        </p>
      </header>

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      {!error && rows.length === 0 ? (
        <EmptyState
          icon={RefreshCw}
          title="No pending renewals"
          description="Uploaded nurse licence renewals waiting for review will appear here."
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
                <h2 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 600 }}>{row.name}</h2>
                <div className="pnr-helper">
                  <span className="pnr-mono">{row.nanm_id || "NANNM ID pending"}</span> ·{" "}
                  {row.employer || "Employer not set"}
                </div>
                <div className="pnr-helper pnr-tabular">
                  Licence <span className="pnr-mono">{row.licence_number}</span> · Proposed expiry{" "}
                  <strong>{formatDate(row.proposed_expiry, "Not supplied")}</strong> · Submitted{" "}
                  {formatDate(row.uploaded_at)}
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <Button variant="secondary" size="compact" onClick={() => setSelected(row)}>
                  <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
                  Inspect document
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

      {/* Renewal Document Inspection Sheet (#3) */}
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        wide
        eyebrow="RENEWAL INSPECTION"
        title={selected?.name || ""}
        description={
          selected
            ? `${selected.nanm_id || "NANNM ID pending"} · Licence ${selected.licence_number}`
            : ""
        }
      >
        {selected && (
          <div className="pnr-stack-md">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "var(--space-4)",
                padding: "var(--space-4)",
                borderRadius: "var(--radius-input)",
                background: "var(--bg-soft)",
              }}
            >
              <div>
                <span className="pnr-mono-label">CURRENT EXPIRY</span>
                <div className="pnr-tabular" style={{ marginTop: 4, fontWeight: 600 }}>
                  {formatDate(selected.current_licence_expiry, "Not supplied")}
                </div>
              </div>
              <div>
                <span className="pnr-mono-label is-positive">PROPOSED EXPIRY</span>
                <div className="pnr-tabular" style={{ marginTop: 4, fontWeight: 600 }}>
                  {formatDate(selected.proposed_expiry, "Not supplied")}
                </div>
              </div>
              <div>
                <span className="pnr-mono-label">EMPLOYER</span>
                <div style={{ marginTop: 4, fontWeight: 500 }}>{selected.employer || "—"}</div>
              </div>
            </div>

            <DocumentPreview
              title="Uploaded renewal document"
              fetchBlob={() => getAdminDocument(selected.document_id || selected.id, token)}
              alt={`Renewal document for ${selected.name}`}
            />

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
                Approve renewal
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => decide(rejectTarget, "reject", reason)}
        title={`Reject renewal for ${rejectTarget?.name || "this nurse"}?`}
        body="The nurse will see your rejection reason so she can upload a corrected document."
        confirmLabel="Reject renewal"
        danger
        requireReason
        busy={busyId === rejectTarget?.id}
      />
    </div>
  );
}
