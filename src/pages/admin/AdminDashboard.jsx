import { useEffect, useState } from "react";
import { ArrowRight, Users } from "lucide-react";
import { getAdminSummary } from "../../apiService";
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
import { formatDate } from "../../lib/format";

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    let active = true;
    getAdminSummary(token)
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load registry summary.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) return <PageSkeleton cards={4} />;

  return (
    <div className="pnr-stack-lg">
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "var(--space-4)" }}>
        <div className="pnr-stack-sm">
          <h1 className="pnr-title">
            Registry <span className="pnr-serif-accent">overview.</span>
          </h1>
          <p className="pnr-lead">
            Live review queues and nursing licence status across Plateau State.
          </p>
        </div>

        <Button to="/admin/nurses" positiveDot>
          Open nurse registry
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </header>

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      {summary && (
        <>
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "var(--space-4)",
            }}
          >
            <StatTile
              label="PENDING APPLICATIONS"
              value={summary.pending_nurses ?? 0}
              caption="Awaiting reviewer decision"
              to="/admin/nurses?status=pending"
            />
            <StatTile
              label="PENDING HR REQUESTS"
              value={summary.pending_hr_registrations ?? 0}
              caption="Hospital access queue"
              to="/admin/hr-users?tab=review"
            />
            <StatTile
              label="EXPIRING SOON"
              value={summary.expiring_licences ?? 0}
              caption={
                summary.expiring_warning_days
                  ? `Within ${summary.expiring_warning_days}-day window`
                  : "Within warning window"
              }
              to="/admin/nurses?status=approved"
              positive={false}
            />
            <StatTile
              label="LICENCE RENEWALS"
              value={summary.pending_renewals ?? 0}
              caption="Uploaded documents to check"
              to="/admin/renewals"
            />
          </section>

          <Card soft style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "var(--space-5)" }}>
            <div>
              <span className="pnr-mono-label">REGISTRY TOTALS</span>
              <p className="pnr-helper" style={{ marginTop: 4 }}>
                Snapshot of all records on file.
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6)", fontSize: "0.9375rem" }}>
              <div>
                <span className="pnr-helper">Total nurses: </span>
                <strong className="pnr-tabular">{summary.total_nurses ?? 0}</strong>
              </div>
              <div>
                <span className="pnr-helper">Active licences: </span>
                <strong className="pnr-tabular">{summary.active_licences ?? 0}</strong>
              </div>
              <div>
                <span className="pnr-helper">Expired: </span>
                <strong className="pnr-tabular">{summary.expired_licences ?? 0}</strong>
              </div>
              <div>
                <span className="pnr-helper">Restricted: </span>
                <strong className="pnr-tabular">{summary.restricted_nurses ?? 0}</strong>
              </div>
            </div>
          </Card>

          <section className="pnr-stack-md">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
              <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600, letterSpacing: "-0.025em" }}>
                Recent nurse applications
              </h2>
              <Button to="/admin/nurses" variant="secondary" size="compact">
                Review all
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>

            <DataList
              rows={summary.recent_nurses || []}
              pageSize={10}
              empty={
                <EmptyState
                  icon={Users}
                  title="No nurse records yet"
                  description="New nurse registrations will appear here as they are submitted."
                />
              }
              renderMobileCard={(nurse) => (
                <>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                      <InitialTile name={nurse.full_name} size={40} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{nurse.full_name}</div>
                        <div className="pnr-mono" style={{ fontSize: "0.8125rem", color: "var(--ink-62)" }}>
                          {nurse.nanm_id || `Request ${nurse.id}`}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={nurse.record_status} />
                  </div>
                  <div className="pnr-helper pnr-tabular">
                    {nurse.employer__name || "No employer"} · {formatDate(nurse.created_at)}
                  </div>
                </>
              )}
              columns={[
                {
                  key: "nurse",
                  label: "Nurse",
                  render: (nurse) => (
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                      <InitialTile name={nurse.full_name} size={36} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{nurse.full_name}</div>
                        <div className="pnr-mono pnr-helper">
                          {nurse.nanm_id || `Request ${nurse.id}`}
                        </div>
                      </div>
                    </div>
                  ),
                },
                {
                  key: "employer",
                  label: "Employer",
                  render: (nurse) => nurse.employer__name || "—",
                },
                {
                  key: "status",
                  label: "Status",
                  render: (nurse) => <StatusBadge status={nurse.record_status} />,
                },
                {
                  key: "submitted",
                  label: "Submitted",
                  render: (nurse) => <span className="pnr-tabular">{formatDate(nurse.created_at)}</span>,
                },
              ]}
            />
          </section>
        </>
      )}
    </div>
  );
}
