import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { confirmEmployment, getHRDocument, rejectEmployment, resolveMediaUrl } from "../../apiService";
import { formatDate } from "../../lib/format";
import {
  Button,
  ConfirmDialog,
  Dialog,
  DocumentPreview,
  InitialTile,
  StatusBadge,
  useToast,
} from "../ui";

export default function HRNurseDetailDialog({
  nurse,
  onClose,
  onUpdated,
  token,
}) {
  const [confirmMode, setConfirmMode] = useState(null); // "confirm" | "reject" | null
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  async function runEmploymentAction(reason = "") {
    if (!nurse || !confirmMode) return;
    setBusy(true);
    try {
      if (confirmMode === "confirm") {
        await confirmEmployment(nurse.id, token);
        onUpdated?.(nurse.id, "Confirmed");
        showToast(`Employment confirmed for ${nurse.name}.`);
      } else {
        await rejectEmployment(nurse.id, reason, token);
        onUpdated?.(nurse.id, "Rejected");
        showToast(`Employment claim marked as not employed here for ${nurse.name}.`);
      }
      setConfirmMode(null);
      onClose?.();
    } catch (err) {
      showToast(err.message || "Could not update employment claim.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  const docId = nurse?.licence_document_id || nurse?.document_id;

  return (
    <>
      <Dialog
        open={Boolean(nurse)}
        onClose={onClose}
        eyebrow="HOSPITAL NURSE RECORD"
        title={nurse?.name || ""}
        description={
          nurse
            ? `${nurse.nanm_id || "NANNM ID pending"} · ${nurse.cadre || "Cadre not recorded"}`
            : ""
        }
      >
        {nurse && (
          <div className="pnr-stack-md">
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
              {nurse.photoUrl ? (
                <img
                  src={resolveMediaUrl(nurse.photoUrl)}
                  alt={`${nurse.name} portrait`}
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 20,
                    objectFit: "cover",
                    border: "1px solid var(--line)",
                  }}
                />
              ) : (
                <InitialTile name={nurse.name} size={80} />
              )}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <StatusBadge status={nurse.licenceStatus} />
                <StatusBadge status={nurse.employment} />
              </div>
            </div>

            {nurse.employment === "Rejected" &&
              nurse.employmentRejectionReason && (
                <div className="pnr-alert tone-warn" role="status">
                  <div>
                    <strong>Employment claim disputed</strong>
                    <p style={{ margin: "4px 0 0" }}>
                      {nurse.employmentRejectionReason}
                    </p>
                  </div>
                </div>
              )}

            <dl style={{ margin: 0, display: "grid", gap: "var(--space-3)", fontSize: "0.9375rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Employer</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{nurse.employer || "—"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Ward / unit</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{nurse.ward || "Not recorded"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Specialty</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{nurse.specialty || "Not recorded"}</dd>
              </div>
              {nurse.licence_number && (
                <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                  <dt style={{ color: "var(--ink-62)" }}>NMCN licence</dt>
                  <dd className="pnr-mono" style={{ margin: 0, fontWeight: 500 }}>
                    {nurse.licence_number}
                  </dd>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <dt style={{ color: "var(--ink-62)" }}>Licence expiry</dt>
                <dd className="pnr-tabular" style={{ margin: 0, fontWeight: 500 }}>
                  {formatDate(nurse.expiry, "Not recorded")}
                </dd>
              </div>
            </dl>

            {docId && (
              <DocumentPreview
                title="Licence document"
                fetchBlob={() => getHRDocument(docId, token)}
                alt={`${nurse.name} licence document`}
              />
            )}

            {nurse.employment === "Pending" && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "var(--space-3)",
                  paddingTop: "var(--space-3)",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <Button size="compact" positiveDot onClick={() => setConfirmMode("confirm")}>
                  <CheckCircle2 size={15} strokeWidth={1.75} aria-hidden="true" />
                  Confirm employment
                </Button>
                <Button variant="danger" size="compact" onClick={() => setConfirmMode("reject")}>
                  <XCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                  Not employed here
                </Button>
              </div>
            )}
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmMode)}
        onClose={() => setConfirmMode(null)}
        onConfirm={runEmploymentAction}
        title={
          confirmMode === "confirm"
            ? `Confirm employment for ${nurse?.name || "this nurse"}?`
            : `Reject employment claim for ${nurse?.name || "this nurse"}?`
        }
        body={
          confirmMode === "confirm"
            ? "This confirms the nurse works at your hospital. It does not change their licence status."
            : "This records that the nurse is not employed at your institution. It does not change their regulatory licence status."
        }
        confirmLabel={confirmMode === "confirm" ? "Confirm employment" : "Reject claim"}
        danger={confirmMode === "reject"}
        requireReason={confirmMode === "reject"}
        reasonLabel="Reason"
        busy={busy}
      />
    </>
  );
}
