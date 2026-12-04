import { useMemo, useState } from "react";
import { Building2, Eye, FileCheck, Info, Search } from "lucide-react";
import useHRDirectory from "../../hooks/useHRDirectory";
import HRNurseDetailDialog from "../../components/hr/HRNurseDetailDialog";
import {
  Button,
  DataList,
  EmptyState,
  InitialTile,
  Input,
  PageSkeleton,
  Select,
  StatTile,
  StatusBadge,
} from "../../components/ui";
import { formatDate } from "../../lib/format";

export default function HRLicenceMonitoring() {
  const { nurses, employers, loading, error, setNurses, token } = useHRDirectory();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(
    () =>
      nurses.filter(
        (n) =>
          (!search || `${n.name} ${n.nannmId}`.toLowerCase().includes(search.trim().toLowerCase())) &&
          (statusFilter === "All" || n.licenceStatus === statusFilter),
      ),
    [nurses, search, statusFilter],
  );

  const count = (status) => nurses.filter((n) => n.licenceStatus === status).length;

  if (loading) return <PageSkeleton cards={4} />;

  return (
    <div className="pnr-stack-lg">
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "var(--space-4)" }}>
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">COMPLIANCE</span>
          <h1 className="pnr-title">
            Licence <span className="pnr-serif-accent">monitoring.</span>
          </h1>
          <p className="pnr-lead">
            Track active, expiring, and expired licences across your institution.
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

      <div className="pnr-alert tone-info">
        <Info size={18} strokeWidth={1.75} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
        <span>Licence approvals and regulatory decisions remain with NANNM registry reviewers.</span>
      </div>

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "var(--space-4)",
        }}
      >
        <StatTile label="ACTIVE" value={count("Active")} onClick={() => setStatusFilter("Active")} />
        <StatTile label="EXPIRING SOON" value={count("Expiring Soon")} onClick={() => setStatusFilter("Expiring Soon")} positive={false} />
        <StatTile label="EXPIRED" value={count("Expired")} onClick={() => setStatusFilter("Expired")} positive={false} />
        <StatTile label="SUSPENDED" value={count("Suspended")} onClick={() => setStatusFilter("Suspended")} positive={false} />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
          gap: "var(--space-3)",
          alignItems: "end",
        }}
      >
        <Input
          id="hr-lic-search"
          label="Search nurses"
          type="search"
          placeholder="Name or NANNM ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leadingIcon={<Search size={18} strokeWidth={1.75} />}
          pill
        />
        <Select
          id="hr-lic-status"
          label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          {["Active", "Expiring Soon", "Expired", "Pending", "Rejected", "Suspended", "Revoked", "Flagged"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      <DataList
        rows={filtered}
        empty={
          <EmptyState
            icon={FileCheck}
            title="No matching licence records"
            description="Adjust your search or status filter to view records."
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
              <StatusBadge status={n.licenceStatus} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)" }}>
              <span className="pnr-helper pnr-tabular">
                {n.ward || "Ward not set"} · Expires {formatDate(n.expiry, "Not recorded")}
              </span>
              <Button variant="secondary" size="compact" onClick={() => setSelected(n)}>
                <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                View
              </Button>
            </div>
          </>
        )}
        columns={[
          { key: "name", label: "Nurse", render: (n) => <strong>{n.name}</strong> },
          { key: "id", label: "NANNM ID", render: (n) => <span className="pnr-mono">{n.nanm_id || "Pending"}</span> },
          { key: "ward", label: "Ward", render: (n) => n.ward || "—" },
          { key: "cadre", label: "Cadre", render: (n) => n.cadre || "—" },
          { key: "status", label: "Licence", render: (n) => <StatusBadge status={n.licenceStatus} /> },
          {
            key: "expiry",
            label: "Expiry",
            render: (n) => <span className="pnr-tabular">{formatDate(n.expiry, "Not recorded")}</span>,
          },
          {
            key: "action",
            label: "Action",
            render: (n) => (
              <Button variant="secondary" size="compact" onClick={() => setSelected(n)}>
                <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                View
              </Button>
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
    </div>
  );
}
