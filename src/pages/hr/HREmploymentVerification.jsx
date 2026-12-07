import { useState } from "react";
import { Building2, CheckCircle2, ClipboardCheck, Eye, Search, XCircle } from "lucide-react";
import { confirmEmployment, rejectEmployment } from "../../apiService";
import useHRDirectory from "../../hooks/useHRDirectory";
import HRDirectoryError from "../../components/hr/HRDirectoryError";
import HRNurseDetailDialog from "../../components/hr/HRNurseDetailDialog";
import {
  Button,
  ConfirmDialog,
  DataList,
  EmptyState,
  InitialTile,
  Input,
  PageSkeleton,
  StatTile,
  StatusBadge,
  useToast,
} from "../../components/ui";

export default function HREmploymentVerification() {
  const { nurses, employers, loading, error, retry, setNurses, token } = useHRDirectory();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [pendingAction, setPendingAction] = useState(null); // { nurse, type: "confirm" | "reject" }
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  const rows = nurses.filter(
    (n) => !search || `${n.name} ${n.nannmId}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const confirmedCount = nurses.filter((n) => n.employment === "Confirmed").length;
  const rejectedCount = nurses.filter((n) => n.employment === "Rejected").length;

  async function handleAction(reason = "") {
    if (!pendingAction) return;
    const { nurse, type } = pendingAction;
    setBusy(true);
    try {
      if (type === "confirm") {
        await confirmEmployment(nurse.id, token);
        setNurses((current) =>
          current.map((item) =>
            item.id === nurse.id ? { ...item, employment: "Confirmed" } : item,
          ),
        );
        showToast(`Employment confirmed for ${nurse.name}.`);
      } else {
        await rejectEmployment(nurse.id, reason, token);
        setNurses((current) =>
          current.map((item) =>
            item.id === nurse.id ? { ...item, employment: "Rejected" } : item,
          ),
        );
        showToast(`Employment claim marked as not employed here for ${nurse.name}.`);
      }
      setPendingAction(null);
    } catch (err) {
      showToast(err.message || "Could not update employment claim.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <PageSkeleton cards={3} />;

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">EMPLOYMENT CLAIMS</span>
          <h1 className="pnr-title">
            Employment <span className="pnr-serif-accent">verification.</span>
          </h1>
          <p className="pnr-lead">
            Inspect a nurse&apos;s details, then confirm or dispute whether they work at your hospital.
          </p>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 14px",
            borderRadius: "var(--radius-pill)",
            background: "var(--bg-soft)",
            border: "1px solid var(--line)",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          <Building2 size={16} strokeWidth={1.75} style={{ color: "var(--green-text)" }} aria-hidden="true" />
          <span>{employers.map((e) => e.name).join(", ") || "Employer Workspace"}</span>
        </div>
      </header>

      <HRDirectoryError message={error} onRetry={retry} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "var(--space-4)",
        }}
      >
        <StatTile label="TOTAL LINKED" value={nurses.length} />
        <StatTile label="CONFIRMED" value={confirmedCount} />
        <StatTile label="PENDING CONFIRMATION" value={nurses.length - confirmedCount - rejectedCount} positive={false} />
        <StatTile label="DISPUTED" value={rejectedCount} positive={false} />
      </div>

      <div style={{ maxWidth: 420 }}>
        <Input
          id="hr-emp-search"
          label="Search nurses"
          type="search"
          placeholder="Name or NANNM ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leadingIcon={<Search size={18} strokeWidth={1.75} />}
          pill
        />
      </div>

      <DataList
        rows={rows}
        empty={
          <EmptyState
            icon={ClipboardCheck}
            title="No employment claims match your search"
            description="Nurses linked to your hospital appear here for employment confirmation."
          />
        }
        renderMobileCard={(n) => (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                <InitialTile name={n.name} size={40} />
                <div>
                  <div style={{ fontWeight: 600 }}>{n.name}</div>
                  <div className="pnr-mono" style={{ fontSize: "0.8125rem", color: "var(--ink-62)" }}>
                    {n.nanm_id || "Pending"}
                  </div>
                </div>
              </div>
              <StatusBadge status={n.employment} />
            </div>

            <div className="pnr-helper">
              {n.ward || "Ward not set"} · {n.cadre || "Nurse"}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
              <Button variant="secondary" size="compact" onClick={() => setSelected(n)}>
                <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                Inspect
              </Button>
              {n.employment === "Pending" && (
                <>
                  <Button size="compact" positiveDot onClick={() => setPendingAction({ nurse: n, type: "confirm" })}>
                    <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden="true" />
                    Confirm
                  </Button>
                  <Button variant="danger" size="compact" onClick={() => setPendingAction({ nurse: n, type: "reject" })}>
                    <XCircle size={14} strokeWidth={1.75} aria-hidden="true" />
                    Not here
                  </Button>
                </>
              )}
            </div>
          </>
        )}
        columns={[
          { key: "name", label: "Nurse", render: (n) => <strong>{n.name}</strong> },
          { key: "id", label: "NANNM ID", render: (n) => <span className="pnr-mono">{n.nanm_id || "Pending"}</span> },
          { key: "ward", label: "Ward", render: (n) => n.ward || "—" },
          { key: "cadre", label: "Cadre", render: (n) => n.cadre || "—" },
          { key: "status", label: "Employment", render: (n) => <StatusBadge status={n.employment} /> },
          {
            key: "action",
            label: "Action",
            render: (n) => (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <Button variant="secondary" size="compact" onClick={() => setSelected(n)}>
                  <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                  Inspect
                </Button>
                {n.employment === "Pending" && (
                  <>
                    <Button size="compact" positiveDot onClick={() => setPendingAction({ nurse: n, type: "confirm" })}>
                      Confirm
                    </Button>
                    <Button variant="danger" size="compact" onClick={() => setPendingAction({ nurse: n, type: "reject" })}>
                      Not here
                    </Button>
                  </>
                )}
              </div>
            ),
          },
        ]}
      />

      <HRNurseDetailDialog
        nurse={selected}
        token={token}
        onClose={() => setSelected(null)}
        onUpdated={(id, nextStatus) =>
          setNurses((curr) =>
            curr.map((item) => (item.id === id ? { ...item, employment: nextStatus } : item)),
          )
        }
      />

      <ConfirmDialog
        open={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleAction}
        title={
          pendingAction?.type === "confirm"
            ? `Confirm employment for ${pendingAction?.nurse?.name || "this nurse"}?`
            : `Reject employment claim for ${pendingAction?.nurse?.name || "this nurse"}?`
        }
        body={
          pendingAction?.type === "confirm"
            ? "This records that the nurse works at your hospital. It does not change their licence status."
            : "This marks that the nurse is not employed at your hospital. It does not change their regulatory licence status."
        }
        confirmLabel={pendingAction?.type === "confirm" ? "Confirm employment" : "Reject claim"}
        danger={pendingAction?.type === "reject"}
        requireReason={pendingAction?.type === "reject"}
        reasonLabel="Reason"
        busy={busy}
      />
    </div>
  );
}
