import { useMemo, useState } from "react";
import { Building2, Eye, Search, Users } from "lucide-react";
import useHRDirectory from "../../hooks/useHRDirectory";
import HRDirectoryError from "../../components/hr/HRDirectoryError";
import { resolveMediaUrl } from "../../apiService";
import HRNurseDetailDialog from "../../components/hr/HRNurseDetailDialog";
import {
  Button,
  DataList,
  EmptyState,
  InitialTile,
  Input,
  PageSkeleton,
  Select,
  StatusBadge,
} from "../../components/ui";
import { formatDate } from "../../lib/format";

const STATUS_FILTERS = [
  "All",
  "Active",
  "Expiring Soon",
  "Expired",
  "Pending",
  "Rejected",
  "Suspended",
  "Revoked",
  "Flagged",
];

export default function HRNurseDirectory() {
  const { nurses, employers, loading, error, retry, setNurses, token } = useHRDirectory();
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

  if (loading) return <PageSkeleton cards={3} />;

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">DIRECTORY</span>
          <h1 className="pnr-title">
            Nurses at your <span className="pnr-serif-accent">hospital.</span>
          </h1>
          <p className="pnr-lead">
            Records are restricted to nurses associated with your employer.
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
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
          gap: "var(--space-3)",
          alignItems: "end",
        }}
      >
        <Input
          id="hr-dir-search"
          label="Search nurses"
          type="search"
          placeholder="Name or NANNM ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leadingIcon={<Search size={18} strokeWidth={1.75} />}
          pill
        />
        <Select
          id="hr-dir-status"
          label="Licence status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      <p className="pnr-helper pnr-tabular">
        Showing {filtered.length} of {nurses.length} records
      </p>

      <DataList
        rows={filtered}
        empty={
          <EmptyState
            icon={Users}
            title={nurses.length ? "No matching nurses" : "No nurses at your hospital yet"}
            description={
              nurses.length
                ? "Try clearing your search or choosing a different status filter."
                : "Nurses who register under your institution will appear here."
            }
            actionLabel={nurses.length ? "Clear filters" : undefined}
            onAction={
              nurses.length
                ? () => {
                    setSearch("");
                    setStatusFilter("All");
                  }
                : undefined
            }
          />
        }
        renderMobileCard={(n) => (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", minWidth: 0 }}>
                {n.photoUrl ? (
                  <img
                    src={resolveMediaUrl(n.photoUrl)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    style={{ width: 42, height: 42, borderRadius: 12, objectFit: "cover", border: "1px solid var(--line)" }}
                  />
                ) : (
                  <InitialTile name={n.name} size={42} />
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{n.name}</div>
                  <div className="pnr-mono" style={{ fontSize: "0.8125rem", color: "var(--ink-62)" }}>
                    {n.nanm_id || "Pending ID"}
                  </div>
                </div>
              </div>
              <StatusBadge status={n.licenceStatus} />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)" }}>
              <span className="pnr-helper">
                {n.ward || "Ward not set"} · Expires {formatDate(n.expiry, "Not set")}
              </span>
              <Button variant="secondary" size="compact" onClick={() => setSelected(n)}>
                <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
                View
              </Button>
            </div>
          </>
        )}
        columns={[
          {
            key: "nurse",
            label: "Nurse",
            render: (n) => (
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                {n.photoUrl ? (
                  <img
                    src={resolveMediaUrl(n.photoUrl)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    style={{ width: 38, height: 38, borderRadius: 11, objectFit: "cover", border: "1px solid var(--line)" }}
                  />
                ) : (
                  <InitialTile name={n.name} size={38} />
                )}
                <div>
                  <div style={{ fontWeight: 600 }}>{n.name}</div>
                  <div className="pnr-helper">{n.cadre || "—"}</div>
                </div>
              </div>
            ),
          },
          {
            key: "nanm_id",
            label: "NANNM ID",
            render: (n) => <span className="pnr-mono">{n.nanm_id || "Pending"}</span>,
          },
          { key: "ward", label: "Ward", render: (n) => n.ward || "—" },
          { key: "status", label: "Licence", render: (n) => <StatusBadge status={n.licenceStatus} /> },
          {
            key: "expiry",
            label: "Expiry",
            render: (n) => <span className="pnr-tabular">{formatDate(n.expiry, "Not recorded")}</span>,
          },
          { key: "employment", label: "Employment", render: (n) => <StatusBadge status={n.employment} /> },
          {
            key: "action",
            label: "Action",
            render: (n) => (
              <Button variant="secondary" size="compact" onClick={() => setSelected(n)}>
                <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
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
