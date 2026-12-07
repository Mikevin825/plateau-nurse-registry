import { useMemo, useState } from "react";
import { Download, Eye, FileText, RotateCcw, Search } from "lucide-react";
import useHRDirectory from "../../hooks/useHRDirectory";
import HRDirectoryError from "../../components/hr/HRDirectoryError";
import HRNurseDetailDialog from "../../components/hr/HRNurseDetailDialog";
import {
  Button,
  Card,
  DataList,
  EmptyState,
  Input,
  PageSkeleton,
  Select,
  StatTile,
  StatusBadge,
  useToast,
} from "../../components/ui";
import { downloadCsvFile, formatDate } from "../../lib/format";

const STATUS_OPTIONS = ["All statuses", "Active", "Expiring Soon", "Expired", "Suspended", "Revoked"];
const EMPLOYMENT_OPTIONS = ["All claims", "Pending", "Confirmed", "Rejected"];

export default function HRReports() {
  const { nurses, loading, error, retry, setNurses, token } = useHRDirectory();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [employmentFilter, setEmploymentFilter] = useState("All claims");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState(null);
  const { showToast } = useToast();

  const records = useMemo(
    () =>
      nurses.map((nurse) => ({
        raw: nurse,
        id: nurse.id,
        name: nurse.name,
        nannmId: nurse.nanm_id || nurse.nannmId,
        ward: nurse.ward || "—",
        cadre: nurse.cadre || "—",
        status: nurse.licenceStatus,
        employment: nurse.employment,
        expiry: nurse.expiry,
        registered: nurse.created_at ? nurse.created_at.slice(0, 10) : "",
      })),
    [nurses],
  );

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => {
      const matchesSearch =
        !query ||
        record.name.toLowerCase().includes(query) ||
        record.nannmId.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "All statuses" || record.status === statusFilter;
      const matchesEmployment =
        employmentFilter === "All claims" ||
        record.employment === employmentFilter;
      const matchesStart = !dateFrom || record.registered >= dateFrom;
      const matchesEnd = !dateTo || record.registered <= dateTo;
      return (
        matchesSearch &&
        matchesStatus &&
        matchesEmployment &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [records, search, statusFilter, employmentFilter, dateFrom, dateTo]);

  const summary = useMemo(
    () => ({
      total: filteredRecords.length,
      active: filteredRecords.filter((r) => r.status === "Active").length,
      expiring: filteredRecords.filter((r) => r.status === "Expiring Soon").length,
      expired: filteredRecords.filter((r) => r.status === "Expired").length,
      disputed: filteredRecords.filter((r) => r.employment === "Rejected").length,
    }),
    [filteredRecords],
  );

  function exportCsv() {
    downloadCsvFile(
      "hospital-nurse-registry-report.csv",
      ["Nurse Name", "NANNM ID", "Ward", "Cadre", "Licence Status", "Employment Status", "Licence Expiry", "Registration Date"],
      filteredRecords.map((r) => [r.name, r.nannmId, r.ward, r.cadre, r.status, r.employment, r.expiry, r.registered]),
    );
    showToast(`Exported ${filteredRecords.length} records to CSV.`);
  }

  const hasFilters = Boolean(
    search ||
      statusFilter !== "All statuses" ||
      employmentFilter !== "All claims" ||
      dateFrom ||
      dateTo,
  );

  if (loading) return <PageSkeleton cards={4} />;

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">REPORTING</span>
          <h1 className="pnr-title">
            Reports &amp; <span className="pnr-serif-accent">exports.</span>
          </h1>
          <p className="pnr-lead">
            Filter your hospital&apos;s nursing records and download a CSV report.
          </p>
        </div>

        <Button onClick={exportCsv} disabled={filteredRecords.length === 0} positiveDot>
          <Download size={17} strokeWidth={1.75} aria-hidden="true" />
          Export CSV
        </Button>
      </header>

      <HRDirectoryError message={error} onRetry={retry} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "var(--space-4)",
        }}
      >
        <StatTile label="MATCHING NURSES" value={summary.total} />
        <StatTile label="ACTIVE" value={summary.active} />
        <StatTile label="EXPIRING SOON" value={summary.expiring} positive={false} />
        <StatTile label="EXPIRED" value={summary.expired} positive={false} />
        <StatTile label="DISPUTED EMPLOYMENT" value={summary.disputed} positive={false} />
      </div>

      <Card>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
            gap: "var(--space-3)",
            alignItems: "end",
          }}
        >
          <Input
            id="hr-rep-search"
            label="Search"
            type="search"
            placeholder="Name or NANNM ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leadingIcon={<Search size={18} strokeWidth={1.75} />}
            pill
          />

          <Select
            id="hr-rep-status"
            label="Licence status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>

          <Select
            id="hr-rep-employment"
            label="Employment claim"
            value={employmentFilter}
            onChange={(e) => setEmploymentFilter(e.target.value)}
          >
            {EMPLOYMENT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>

          <Input
            id="hr-rep-from"
            label="Registered from"
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => setDateFrom(e.target.value)}
          />

          <Input
            id="hr-rep-to"
            label="Registered to"
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => setDateTo(e.target.value)}
          />

          {hasFilters && (
            <div>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All statuses");
                  setEmploymentFilter("All claims");
                  setDateFrom("");
                  setDateTo("");
                }}
              >
                <RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />
                Reset
              </Button>
            </div>
          )}
        </div>
      </Card>

      <DataList
        rows={filteredRecords}
        empty={
          <EmptyState
            icon={FileText}
            title="No records match these filters"
            description="Adjust the date range, status, or search text."
          />
        }
        renderMobileCard={(r) => (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--space-2)" }}>
              <div>
                <div style={{ fontWeight: 600 }}>{r.name}</div>
                <div className="pnr-mono" style={{ fontSize: "0.8125rem", color: "var(--ink-62)" }}>
                  {r.nannmId}
                </div>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <div className="pnr-helper">
              Employment: <StatusBadge status={r.employment} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)" }}>
              <span className="pnr-helper pnr-tabular">
                {r.ward} · Expiry {formatDate(r.expiry, "—")}
              </span>
              <Button variant="secondary" size="compact" onClick={() => setSelected(r.raw)}>
                <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                View
              </Button>
            </div>
          </>
        )}
        columns={[
          { key: "name", label: "Nurse", render: (r) => <strong>{r.name}</strong> },
          { key: "id", label: "NANNM ID", render: (r) => <span className="pnr-mono">{r.nannmId}</span> },
          { key: "ward", label: "Ward", render: (r) => r.ward },
          { key: "cadre", label: "Cadre", render: (r) => r.cadre },
          { key: "status", label: "Licence", render: (r) => <StatusBadge status={r.status} /> },
          { key: "employment", label: "Employment", render: (r) => <StatusBadge status={r.employment} /> },
          { key: "expiry", label: "Expiry", render: (r) => <span className="pnr-tabular">{formatDate(r.expiry, "—")}</span> },
          { key: "reg", label: "Registered", render: (r) => <span className="pnr-tabular">{formatDate(r.registered, "—")}</span> },
          {
            key: "action",
            label: "Action",
            render: (r) => (
              <Button variant="secondary" size="compact" onClick={() => setSelected(r.raw)}>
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
