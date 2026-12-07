import { useState } from "react";
import { ArrowRight, Building2, Eye, Users } from "lucide-react";
import useHRDirectory from "../../hooks/useHRDirectory";
import HRDirectoryError from "../../components/hr/HRDirectoryError";
import HRNurseDetailDialog from "../../components/hr/HRNurseDetailDialog";
import {
  Button,
  Card,
  DataList,
  EmptyState,
  InitialTile,
  PageSkeleton,
  StatTile,
  StatusBadge,
} from "../../components/ui";

export default function HRDashboard() {
  const { nurses, employers, loading, error, retry, setNurses, token } = useHRDirectory();
  const [selected, setSelected] = useState(null);

  const active = nurses.filter((n) => n.licenceStatus === "Active").length;
  const expiring = nurses.filter((n) => n.licenceStatus === "Expiring Soon").length;
  const expired = nurses.filter((n) => n.licenceStatus === "Expired").length;
  const pending = nurses.filter((n) => n.employment === "Pending").length;
  const disputed = nurses.filter((n) => n.employment === "Rejected").length;
  const employerNames = employers.map((e) => e.name).join(", ") || "Employer workspace";

  if (loading) return <PageSkeleton cards={4} />;

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">HOSPITAL HR</span>
          <h1 className="pnr-title">
            Workforce <span className="pnr-serif-accent">overview.</span>
          </h1>
          <p className="pnr-lead">
            Monitor nurses linked to your institution and confirm employment claims.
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
          <span>{employerNames}</span>
        </div>
      </header>

      <HRDirectoryError message={error} onRetry={retry} />

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "var(--space-4)",
        }}
      >
        <StatTile label="NURSES AT HOSPITAL" value={nurses.length} caption="Linked to your institution" to="/hr/nurses" />
        <StatTile label="ACTIVE LICENCES" value={active} caption="Currently valid" to="/hr/licences" />
        <StatTile label="EXPIRING SOON" value={expiring} caption="Follow up recommended" to="/hr/licences" positive={false} />
        <StatTile label="EMPLOYMENT CLAIMS" value={pending} caption="Awaiting HR confirmation" to="/hr/employment" positive={pending > 0} />
        <StatTile label="DISPUTED CLAIMS" value={disputed} caption="Employment needs review" to="/hr/employment" positive={false} />
      </section>

      <section className="pnr-stack-md">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600, letterSpacing: "-0.025em" }}>
              Recent hospital nurses
            </h2>
            <p className="pnr-helper" style={{ marginTop: 2 }}>
              Select any nurse to view full details.
            </p>
          </div>
          <Button to="/hr/nurses" variant="secondary" size="compact">
            View all nurses
            <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        <DataList
          rows={nurses.slice(0, 6)}
          pageSize={6}
          empty={
            <EmptyState
              icon={Users}
              title="No nurses linked yet"
              description="Nurses who select your hospital during registration will appear here."
            />
          }
          renderMobileCard={(nurse) => (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", minWidth: 0 }}>
                  <InitialTile name={nurse.name} size={40} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{nurse.name}</div>
                    <div className="pnr-mono" style={{ fontSize: "0.8125rem", color: "var(--ink-62)" }}>
                      {nurse.nanm_id || "Pending ID"}
                    </div>
                  </div>
                </div>
                <StatusBadge status={nurse.licenceStatus} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)" }}>
                <span className="pnr-helper">Employment: {nurse.employment}</span>
                <Button variant="secondary" size="compact" onClick={() => setSelected(nurse)}>
                  <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
                  Details
                </Button>
              </div>
            </>
          )}
          columns={[
            {
              key: "nurse",
              label: "Nurse",
              render: (nurse) => (
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <InitialTile name={nurse.name} size={36} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{nurse.name}</div>
                    <div className="pnr-helper">{nurse.cadre || "—"}</div>
                  </div>
                </div>
              ),
            },
            {
              key: "id",
              label: "NANNM ID",
              render: (nurse) => <span className="pnr-mono">{nurse.nanm_id || "Pending"}</span>,
            },
            {
              key: "licence",
              label: "Licence",
              render: (nurse) => <StatusBadge status={nurse.licenceStatus} />,
            },
            {
              key: "employment",
              label: "Employment",
              render: (nurse) => <StatusBadge status={nurse.employment} />,
            },
            {
              key: "action",
              label: "Action",
              render: (nurse) => (
                <Button variant="secondary" size="compact" onClick={() => setSelected(nurse)}>
                  <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                  View
                </Button>
              ),
            },
          ]}
        />

        <Card soft style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "var(--space-4)" }}>
          <div>
            <span className="pnr-mono-label">LICENCE BREAKDOWN</span>
            <p className="pnr-helper" style={{ marginTop: 4 }}>
              Summary across {nurses.length} nurses in {employerNames}.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6)", fontSize: "0.9375rem" }}>
            <div>
              <span className="pnr-helper">Active: </span>
              <strong className="pnr-tabular">{active}</strong>
            </div>
            <div>
              <span className="pnr-helper">Expiring soon: </span>
              <strong className="pnr-tabular">{expiring}</strong>
            </div>
            <div>
              <span className="pnr-helper">Expired: </span>
              <strong className="pnr-tabular">{expired}</strong>
            </div>
          </div>
        </Card>
      </section>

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
    </div>
  );
}
