import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  Download,
  Eye,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  createAdminNurse,
  deleteAdminNurse,
  exportAdminNursesCsv,
  getAdminDocument,
  getAdminNurseDetail,
  getAdminNurses,
  getEmployerOptions,
  resolveMediaUrl,
  reviewAdminNurse,
  updateAdminNurse,
} from "../../apiService";
import {
  Button,
  ConfirmDialog,
  DataList,
  Dialog,
  DocumentPreview,
  EmptyState,
  InitialTile,
  Input,
  PageSkeleton,
  Select,
  StatusBadge,
  Textarea,
  useToast,
} from "../../components/ui";
import useAuthUser from "../../hooks/useAuthUser";
import { downloadCsvFile, formatDate } from "../../lib/format";

const getToken = () => localStorage.getItem("token");

const REVIEWABLE_FIELDS = [
  { key: "full_name", label: "Full legal name", getValue: (n) => n.full_name || "—" },
  { key: "phone", label: "Phone number", getValue: (n) => n.phone || "—", mono: true },
  { key: "email", label: "Email address", getValue: (n) => n.email || "—" },
  {
    key: "nin",
    label: "National ID (NIN)",
    getValue: (n) => (n.nin_last4 ? `•••••••${n.nin_last4}` : "Provided"),
    mono: true,
  },
  { key: "licence_number", label: "NMCN licence number", getValue: (n) => n.licence_number || "—", mono: true },
  { key: "licence_expiry", label: "Licence expiry date", getValue: (n) => formatDate(n.licence_expiry) },
  { key: "cadre", label: "Professional cadre", getValue: (n) => n.cadre || "—" },
  { key: "specialty", label: "Specialty", getValue: (n) => n.specialty || "—" },
  { key: "employer", label: "Hospital / employer", getValue: (n) => n.employer || "—" },
  { key: "ward", label: "Ward / unit", getValue: (n) => n.ward || "Not set" },
  { key: "licence_scan", label: "Licence document", getValue: () => "Inspect document below" },
  { key: "selfie", label: "Identity selfie", getValue: () => "Inspect photo below" },
];

function buildInitialFieldReviews(nurse) {
  const map = {};
  for (const field of REVIEWABLE_FIELDS) {
    map[field.key] = { status: "correct", comment: "" };
  }
  if (Array.isArray(nurse?.field_reviews)) {
    for (const item of nurse.field_reviews) {
      if (item.field_name && map[item.field_name]) {
        map[item.field_name] = {
          status: item.status === "needs_correction" ? "needs_correction" : "correct",
          comment: item.comment || "",
        };
      }
    }
  }
  return map;
}

export default function AdminNurses() {
  const navigate = useNavigate();
  const { nurseId: routeNurseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthUser();
  const status = searchParams.get("status") || "";

  const [employers, setEmployers] = useState([]);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [employerFilter, setEmployerFilter] = useState("");
  const [ordering, setOrdering] = useState("-created_at");
  const [page, setPage] = useState(1);

  const queryKey = `${search}::${status}::${employerFilter}::${ordering}::${page}`;
  const [fetchState, setFetchState] = useState({
    key: null,
    rows: [],
    totalCount: 0,
    hasNext: false,
    hasPrev: false,
    error: "",
  });

  // Read-only detail & field-level review sheet (#1, #2, #3, #4)
  const [detailRow, setDetailRow] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [fieldReviews, setFieldReviews] = useState({});
  const [generalComment, setGeneralComment] = useState("");
  const [autoAdvance, setAutoAdvance] = useState(true);

  // Separate direct edit / add sheet for Super Admin (#1)
  const [editTarget, setEditTarget] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const [busy, setBusy] = useState(false);
  const isAdmin = user?.role === "super_admin";
  const [confirmAction, setConfirmAction] = useState(null); // { row, action }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  const applyResponse = useCallback((key, data) => {
    const isPaginated = data && !Array.isArray(data) && Array.isArray(data.results);
    const list = isPaginated ? data.results : Array.isArray(data) ? data : [];
    setFetchState({
      key,
      rows: list,
      totalCount: isPaginated ? data.count ?? list.length : list.length,
      hasNext: Boolean(isPaginated && data.next),
      hasPrev: Boolean(isPaginated && data.previous),
      error: "",
    });
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await getAdminNurses(getToken(), {
        search,
        status,
        employer: employerFilter,
        ordering,
        page,
      });
      applyResponse(queryKey, data);
    } catch (err) {
      setFetchState((prev) => ({
        ...prev,
        key: queryKey,
        error: err.message || "Could not load nurse records.",
      }));
    }
  }, [search, status, employerFilter, ordering, page, queryKey, applyResponse]);

  useEffect(() => {
    let active = true;
    getAdminNurses(getToken(), {
      search,
      status,
      employer: employerFilter,
      ordering,
      page,
    })
      .then((data) => {
        if (active) applyResponse(queryKey, data);
      })
      .catch((err) => {
        if (active) {
          setFetchState((prev) => ({
            ...prev,
            key: queryKey,
            rows: [],
            error: err.message || "Could not load nurse records.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, [search, status, employerFilter, ordering, page, queryKey, applyResponse]);

  useEffect(() => {
    let active = true;
    getEmployerOptions()
      .then((list) => {
        if (active) setEmployers(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (active) {
          setFetchState((prev) => ({
            ...prev,
            error: prev.error || err.message || "Could not load hospital filters.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const loading = fetchState.key !== queryKey;
  const rows = fetchState.rows;
  const error = fetchState.error;

  const sortedRows = useMemo(() => {
    const copy = [...rows];
    if (ordering === "full_name") {
      copy.sort((a, b) => String(a.full_name || "").localeCompare(String(b.full_name || "")));
    } else if (ordering === "licence_expiry") {
      copy.sort((a, b) => String(a.licence_expiry || "9999").localeCompare(String(b.licence_expiry || "9999")));
    } else if (ordering === "created_at") {
      copy.sort((a, b) => String(a.created_at || "").localeCompare(String(b.created_at || "")));
    }
    return copy;
  }, [rows, ordering]);

  function openDetail(row) {
    navigate(`/admin/nurses/${row.id}`);
  }

  useEffect(() => {
    if (!routeNurseId) {
      setDetailRow(null);
      setDetailError("");
      setDetailLoading(false);
      return undefined;
    }

    let active = true;
    setDetailLoading(true);
    setDetailError("");
    getAdminNurseDetail(routeNurseId, getToken())
      .then((full) => {
        if (!active) return;
        setDetailRow(full);
        setFieldReviews(buildInitialFieldReviews(full));
        setGeneralComment(full.general_comment || "");
      })
      .catch((err) => {
        if (!active) return;
        setDetailRow(null);
        setDetailError(err.message || "Could not load this nurse application.");
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });

    return () => {
      active = false;
    };
  }, [routeNurseId]);

  const closeDetails = useCallback(() => {
    const query = searchParams.toString();
    navigate(`/admin/nurses${query ? `?${query}` : ""}`);
  }, [navigate, searchParams]);

  function advanceToNextPending(currentId) {
    if (!autoAdvance) {
      closeDetails();
      return;
    }
    const next = sortedRows.find((r) => r.id !== currentId && r.record_status === "pending");
    if (next) {
      navigate(`/admin/nurses/${next.id}`);
    } else {
      closeDetails();
    }
  }

  async function executeDecision(row, action, reasonText = "") {
    setBusy(true);
    try {
      const payload =
        action === "request_corrections"
          ? {
              action: "request_corrections",
              reason: generalComment.trim() || "Reviewer requested corrections.",
              general_comment: generalComment.trim(),
              field_reviews: Object.fromEntries(
                Object.entries(fieldReviews).map(([k, v]) => [k, { status: v.status, comment: v.comment.trim() }]),
              ),
            }
          : {
              action,
              reason: reasonText,
              general_comment: generalComment.trim() || reasonText,
            };

      await reviewAdminNurse(row.id, payload, getToken());
      await refresh();
      setConfirmAction(null);
      showToast(`Record updated (${action.replaceAll("_", " ")}) for ${row.full_name}.`);
      advanceToNextPending(row.id);
    } catch (err) {
      showToast(err.message || "Could not update record.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  function handleRequestCorrections() {
    if (!detailRow) return;
    const flaggedCount = Object.values(fieldReviews).filter((f) => f.status === "needs_correction").length;
    if (flaggedCount === 0 && !generalComment.trim()) {
      showToast("Mark at least one field as needing correction or enter a general comment.", {
        tone: "error",
      });
      return;
    }
    executeDecision(detailRow, "request_corrections");
  }

  async function saveRecord(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      if (isCreating) {
        await createAdminNurse(data, getToken());
        showToast("Nurse account created.");
      } else {
        await updateAdminNurse(editTarget.id, data, getToken());
        showToast("Nurse record updated.");
      }
      setEditTarget(null);
      setIsCreating(false);
      setDetailRow(null);
      await refresh();
    } catch (err) {
      showToast(err.message || "Could not save nurse record.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function executeDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteAdminNurse(deleteTarget.id, getToken());
      const deletedName = deleteTarget.full_name;
      setDeleteTarget(null);
      setDetailRow(null);
      setEditTarget(null);
      await refresh();
      if (routeNurseId) closeDetails();
      showToast(`Deleted ${deletedName} permanently.`);
    } catch (err) {
      showToast(err.message || "Could not delete nurse.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function exportCsv() {
    try {
      const blob = await exportAdminNursesCsv(getToken(), {
        search,
        status,
        employer: employerFilter,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "plateau-nurse-registry.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast("CSV exported.");
    } catch {
      downloadCsvFile(
        "plateau-nurse-registry.csv",
        ["Full Name", "NANNM ID", "Email", "Phone", "Employer", "Ward", "Licence Number", "Licence Expiry", "Record Status", "Licence Status"],
        sortedRows.map((r) => [
          r.full_name,
          r.nanm_id || "",
          r.email || "",
          r.phone || "",
          r.employer || "",
          r.ward || "",
          r.licence_number || "",
          r.licence_expiry || "",
          r.record_status || "",
          r.licence_status || "",
        ]),
      );
      showToast("CSV exported from loaded records.");
    }
  }

  function handleStatusChange(nextStatus) {
    setPage(1);
    if (nextStatus) {
      setSearchParams({ status: nextStatus }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  const licenceDocs = (detailRow?.documents || []).filter((d) => d.document_type !== "selfie");
  const primaryLicenceDocId = detailRow?.licence_document_id || licenceDocs[0]?.id;
  const selfieDocId =
    detailRow?.selfie_document_id ||
    (detailRow?.documents || []).find((d) => d.document_type === "selfie")?.id;

  return (
    <div className={`pnr-stack-lg pnr-admin-nurses${routeNurseId ? " is-detail-route" : ""}`}>
      <div className="pnr-admin-nurse-list pnr-stack-lg">
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "var(--space-4)" }}>
        <div className="pnr-stack-sm">
          <h1 className="pnr-title">
            Nurse <span className="pnr-serif-accent">registry.</span>
          </h1>
          <p className="pnr-lead">
            Open any record to inspect registration details, check documents, and verify fields.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
          <Button variant="secondary" size="compact" onClick={refresh} aria-label="Refresh nurse records">
            <RefreshCw size={15} strokeWidth={1.75} aria-hidden="true" />
            Refresh
          </Button>
          {isAdmin && (
            <>
              <Button variant="secondary" size="compact" onClick={exportCsv} disabled={sortedRows.length === 0}>
                <Download size={15} strokeWidth={1.75} aria-hidden="true" />
                Export CSV
              </Button>
              <Button
                size="compact"
                positiveDot
                onClick={() => {
                  setEditTarget({ documents: [], employer_id: employers[0]?.id || "" });
                  setIsCreating(true);
                }}
              >
                <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                Add nurse
              </Button>
            </>
          )}
        </div>
      </header>

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Search, Status, Employer & Sort */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSearch(query.trim());
        }}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
          gap: "var(--space-3)",
          alignItems: "end",
        }}
      >
        <Input
          id="admin-nurse-search"
          label="Search records"
          type="search"
          placeholder="Name, email, NANNM ID, licence"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leadingIcon={<Search size={18} strokeWidth={1.75} />}
          pill
        />
        <Select
          id="admin-nurse-status"
          label="Status"
          value={status}
          onChange={(e) => handleStatusChange(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending review</option>
          <option value="corrections_requested">Needs corrections</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="flagged">Flagged</option>
          <option value="suspended">Suspended</option>
          <option value="revoked">Revoked</option>
        </Select>
        <Select
          id="admin-nurse-employer"
          label="Hospital"
          value={employerFilter}
          onChange={(e) => {
            setPage(1);
            setEmployerFilter(e.target.value);
          }}
        >
          <option value="">All hospitals</option>
          {employers.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </Select>
        <Select
          id="admin-nurse-sort"
          label="Sort"
          value={ordering}
          onChange={(e) => {
            setPage(1);
            setOrdering(e.target.value);
          }}
        >
          <option value="-created_at">Newest first</option>
          <option value="created_at">Oldest first</option>
          <option value="licence_expiry">Expiry soonest</option>
          <option value="full_name">Name A–Z</option>
        </Select>
        <div>
          <Button type="submit" variant="secondary" size="compact">
            <Search size={15} strokeWidth={1.75} aria-hidden="true" />
            Search
          </Button>
        </div>
      </form>

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)" }}>
        <p className="pnr-helper pnr-tabular">
          {fetchState.totalCount || sortedRows.length}{" "}
          {(fetchState.totalCount || sortedRows.length) === 1 ? "record" : "records"}
        </p>
        {(fetchState.hasPrev || fetchState.hasNext) && (
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            <Button
              variant="secondary"
              size="compact"
              disabled={!fetchState.hasPrev}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="compact"
              disabled={!fetchState.hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <PageSkeleton cards={3} />
      ) : (
        <DataList
          rows={sortedRows}
          empty={
            <EmptyState
              icon={Users}
              title="No matching nurse records"
              description="Try clearing your search or selecting All statuses."
              actionLabel={search || status || employerFilter ? "Reset filters" : undefined}
              onAction={
                search || status || employerFilter
                  ? () => {
                      setQuery("");
                      setSearch("");
                      setEmployerFilter("");
                      handleStatusChange("");
                    }
                  : undefined
              }
            />
          }
          renderMobileCard={(row) => (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", minWidth: 0 }}>
                  {row.photo_url || row.photo ? (
                    <img
                      src={resolveMediaUrl(row.photo_url || row.photo)}
                      alt=""
                      style={{ width: 42, height: 42, borderRadius: 12, objectFit: "cover", border: "1px solid var(--line)" }}
                    />
                  ) : (
                    <InitialTile name={row.full_name} size={42} />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{row.full_name}</div>
                    <div className="pnr-mono" style={{ fontSize: "0.8125rem", color: "var(--ink-62)" }}>
                      {row.nanm_id || `Request ${row.id}`}
                    </div>
                  </div>
                </div>
                <StatusBadge status={row.record_status} />
              </div>
              <div className="pnr-helper">
                {row.employer || "No employer"} · Licence{" "}
                <span className="pnr-mono">{row.licence_number}</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <Button size="compact" onClick={() => openDetail(row)}>
                  <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                  Open record
                </Button>
                {isAdmin && (
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => {
                      setEditTarget(row);
                      setIsCreating(false);
                    }}
                  >
                    <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                    Edit
                  </Button>
                )}
              </div>
            </>
          )}
          columns={[
            {
              key: "nurse",
              label: "Nurse",
              render: (row) => (
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  {row.photo_url || row.photo ? (
                    <img
                      src={resolveMediaUrl(row.photo_url || row.photo)}
                      alt=""
                      style={{ width: 38, height: 38, borderRadius: 11, objectFit: "cover", border: "1px solid var(--line)" }}
                    />
                  ) : (
                    <InitialTile name={row.full_name} size={38} />
                  )}
                  <div>
                    <div style={{ fontWeight: 600 }}>{row.full_name}</div>
                    <div className="pnr-helper">
                      <span className="pnr-mono">{row.nanm_id || `Request ${row.id}`}</span> · {row.email}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: "employer",
              label: "Employer",
              render: (row) => (
                <div>
                  <div>{row.employer || "—"}</div>
                  <div className="pnr-helper">{row.ward || "Ward not set"}</div>
                </div>
              ),
            },
            {
              key: "licence",
              label: "Licence",
              render: (row) => (
                <div>
                  <div className="pnr-mono">{row.licence_number}</div>
                  <div className="pnr-helper pnr-tabular">Expires {formatDate(row.licence_expiry)}</div>
                </div>
              ),
            },
            {
              key: "status",
              label: "Status",
              render: (row) => <StatusBadge status={row.record_status} />,
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", alignItems: "center" }}>
                  <Button size="compact" onClick={() => openDetail(row)}>
                    <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                    Open record
                  </Button>
                  {isAdmin && (
                    <Button
                      variant="secondary"
                      size="compact"
                      onClick={() => {
                        setEditTarget(row);
                        setIsCreating(false);
                      }}
                    >
                      <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                      Edit
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}
      </div>

      {/* DEDICATED READ-ONLY NURSE RECORD DETAIL VIEW + PER-FIELD REVIEW (#1, #2, #3, #4) */}
      <Dialog
        open={Boolean(routeNurseId) || Boolean(detailRow)}
        onClose={closeDetails}
        page={Boolean(routeNurseId)}
        wide
        eyebrow="NURSE RECORD DETAIL"
        title={detailRow?.full_name || ""}
        description={
          detailRow
            ? `${detailRow.nanm_id || `Application #${detailRow.id}`} · Submitted ${formatDate(detailRow.created_at)}`
            : ""
        }
      >
        {detailLoading && !detailRow && <PageSkeleton cards={2} />}
        {detailError && (
          <div className="pnr-alert tone-bad" role="alert">
            {detailError}
          </div>
        )}
        {detailRow && (
          <div className="pnr-stack-lg">
            {/* Top Status + Separate Admin Edit Action */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "var(--space-3)",
                paddingBottom: "var(--space-4)",
                borderBottom: "1px solid var(--line)",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-2)" }}>
                <StatusBadge status={detailRow.record_status} />
                {detailRow.licence_status && <StatusBadge status={detailRow.licence_status} />}
              </div>

              {isAdmin && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => {
                      const target = detailRow;
                      setEditTarget(target);
                      setIsCreating(false);
                      closeDetails();
                    }}
                  >
                    <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                    Edit record directly
                  </Button>
                  <Button
                    variant="danger"
                    size="compact"
                    onClick={() => setDeleteTarget(detailRow)}
                  >
                    <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              )}
            </div>

            {detailLoading && <p className="pnr-helper">Refreshing full record details…</p>}

            {/* Side-by-Side Inline Selfie & Licence Photo/PDF (#3) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
                gap: "var(--space-4)",
              }}
            >
              {detailRow.photo_url || detailRow.photo ? (
                <DocumentPreview
                  title="Identity selfie / portrait"
                  directUrl={resolveMediaUrl(detailRow.photo_url || detailRow.photo)}
                  alt={`${detailRow.full_name} identity selfie`}
                />
              ) : selfieDocId ? (
                <DocumentPreview
                  title="Identity selfie"
                  fetchBlob={() => getAdminDocument(selfieDocId, getToken())}
                  alt={`${detailRow.full_name} identity selfie`}
                />
              ) : (
                <div className="pnr-card pnr-card-soft">
                  <span className="pnr-mono-label">IDENTITY SELFIE</span>
                  <p className="pnr-helper" style={{ marginTop: 8 }}>No selfie uploaded.</p>
                </div>
              )}

              {primaryLicenceDocId ? (
                <DocumentPreview
                  title="NMCN licence document"
                  fetchBlob={() => getAdminDocument(primaryLicenceDocId, getToken())}
                  alt={`${detailRow.full_name} licence document`}
                />
              ) : (
                <div className="pnr-card pnr-card-soft">
                  <span className="pnr-mono-label">LICENCE DOCUMENT</span>
                  <p className="pnr-helper" style={{ marginTop: 8 }}>No licence document uploaded.</p>
                </div>
              )}
            </div>

            {/* All Uploaded Documents list if more than 1 */}
            {detailRow.documents?.length > 1 && (
              <div className="pnr-stack-sm">
                <span className="pnr-mono-label">ALL UPLOADED DOCUMENTS</span>
                <div style={{ display: "grid", gap: "var(--space-3)" }}>
                  {detailRow.documents.slice(1).map((doc) => (
                    <DocumentPreview
                      key={doc.id}
                      title={`${doc.document_type} (${doc.decision})`}
                      fetchBlob={() => getAdminDocument(doc.id, getToken())}
                      alt={`${doc.document_type} preview`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Field-by-Field Inspection & Review Flags (#1, #2) */}
            <div className="pnr-stack-sm">
              <div>
                <span className="pnr-mono-label is-positive">FIELD-BY-FIELD CHECK</span>
                <p className="pnr-helper" style={{ marginTop: 4 }}>
                  Verify each detail below. Flag any incorrect field to write a specific correction note for the nurse.
                </p>
              </div>

              <div style={{ display: "grid", gap: "var(--space-2)" }}>
                {REVIEWABLE_FIELDS.map((field) => {
                  const review = fieldReviews[field.key] || { status: "correct", comment: "" };
                  const isFlagged = review.status === "needs_correction";
                  return (
                    <div
                      key={field.key}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "var(--radius-input)",
                        border: `1px solid ${isFlagged ? "var(--danger)" : "var(--line)"}`,
                        background: isFlagged ? "var(--bad-bg)" : "var(--bg-soft)",
                        display: "grid",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "var(--space-2)",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div className="pnr-mono-label">{field.label}</div>
                          <div
                            className={field.mono ? "pnr-mono" : undefined}
                            style={{ fontWeight: 600, fontSize: "0.9375rem", marginTop: 2 }}
                          >
                            {field.getValue(detailRow)}
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            aria-pressed={!isFlagged}
                            onClick={() =>
                              setFieldReviews((prev) => ({
                                ...prev,
                                [field.key]: { status: "correct", comment: "" },
                              }))
                            }
                            style={{
                              minHeight: 38,
                              padding: "0 12px",
                              borderRadius: "var(--radius-pill)",
                              border: "1px solid var(--line-strong)",
                              background: !isFlagged ? "var(--ok-bg)" : "var(--surface)",
                              color: !isFlagged ? "var(--ok-fg)" : "var(--ink-62)",
                              fontSize: "0.8125rem",
                              fontWeight: 500,
                            }}
                          >
                            Correct
                          </button>
                          <button
                            type="button"
                            aria-pressed={isFlagged}
                            onClick={() =>
                              setFieldReviews((prev) => ({
                                ...prev,
                                [field.key]: { ...prev[field.key], status: "needs_correction" },
                              }))
                            }
                            style={{
                              minHeight: 38,
                              padding: "0 12px",
                              borderRadius: "var(--radius-pill)",
                              border: "1px solid var(--line-strong)",
                              background: isFlagged ? "var(--danger)" : "var(--surface)",
                              color: isFlagged ? "#fff" : "var(--ink-62)",
                              fontSize: "0.8125rem",
                              fontWeight: 500,
                            }}
                          >
                            Needs correction
                          </button>
                        </div>
                      </div>

                      {isFlagged && (
                        <Input
                          label={`Comment for ${field.label.toLowerCase()}`}
                          placeholder="Explain what the nurse needs to fix…"
                          value={review.comment}
                          onChange={(e) =>
                            setFieldReviews((prev) => ({
                              ...prev,
                              [field.key]: { status: "needs_correction", comment: e.target.value },
                            }))
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* General Application Comment & Decision Actions */}
            <div className="pnr-stack-md" style={{ paddingTop: "var(--space-3)", borderTop: "1px solid var(--line)" }}>
              <Textarea
                label="General comment on the application"
                optional
                helper="Visible to the nurse if you request corrections or reject."
                value={generalComment}
                onChange={(e) => setGeneralComment(e.target.value)}
                placeholder="Write any overall feedback for this application…"
              />

              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.875rem", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={autoAdvance}
                  onChange={(e) => setAutoAdvance(e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: "var(--green)" }}
                />
                <span>Open next pending application automatically after decision</span>
              </label>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                {["pending", "flagged", "corrections_requested"].includes(detailRow.record_status) && (
                  <>
                    <Button
                      size="compact"
                      positiveDot
                      loading={busy}
                      onClick={() => executeDecision(detailRow, "approve")}
                    >
                      <Check size={15} strokeWidth={1.75} aria-hidden="true" />
                      Accept
                    </Button>
                    <Button
                      variant="secondary"
                      size="compact"
                      disabled={busy}
                      onClick={handleRequestCorrections}
                    >
                      <AlertCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                      Request corrections
                    </Button>
                    <Button
                      variant="danger"
                      size="compact"
                      disabled={busy}
                      onClick={() => setConfirmAction({ row: detailRow, action: "reject" })}
                    >
                      <X size={15} strokeWidth={1.75} aria-hidden="true" />
                      Reject
                    </Button>
                  </>
                )}

                {detailRow.record_status === "approved" && (
                  <>
                    <Button
                      variant="danger"
                      size="compact"
                      disabled={busy}
                      onClick={() => setConfirmAction({ row: detailRow, action: "suspend" })}
                    >
                      Suspend
                    </Button>
                    <Button
                      variant="danger"
                      size="compact"
                      disabled={busy}
                      onClick={() => setConfirmAction({ row: detailRow, action: "revoke" })}
                    >
                      Revoke
                    </Button>
                    <Button
                      variant="secondary"
                      size="compact"
                      disabled={busy}
                      onClick={() => setConfirmAction({ row: detailRow, action: "revert" })}
                    >
                      <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
                      Revert to pending
                    </Button>
                  </>
                )}

                {detailRow.record_status === "suspended" && (
                  <>
                    <Button
                      size="compact"
                      positiveDot
                      disabled={busy}
                      onClick={() => setConfirmAction({ row: detailRow, action: "reinstate" })}
                    >
                      Reinstate
                    </Button>
                    <Button
                      variant="danger"
                      size="compact"
                      disabled={busy}
                      onClick={() => setConfirmAction({ row: detailRow, action: "revoke" })}
                    >
                      Revoke
                    </Button>
                  </>
                )}

                {detailRow.record_status === "rejected" && (
                  <Button
                    variant="secondary"
                    size="compact"
                    disabled={busy}
                    onClick={() => setConfirmAction({ row: detailRow, action: "reopen" })}
                  >
                    <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
                    Reopen
                  </Button>
                )}
              </div>
            </div>

            {/* Review History Timeline (#4) */}
            {Array.isArray(detailRow.review_history) && detailRow.review_history.length > 0 && (
              <div className="pnr-stack-sm" style={{ paddingTop: "var(--space-3)", borderTop: "1px solid var(--line)" }}>
                <span className="pnr-mono-label">REVIEW HISTORY</span>
                <div className="pnr-stack-sm">
                  {detailRow.review_history.map((entry, idx) => (
                    <div
                      key={entry.id || idx}
                      style={{
                        padding: "10px 14px",
                        borderRadius: "var(--radius-input)",
                        background: "var(--bg-soft)",
                        fontSize: "0.875rem",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <strong>{entry.action}</strong>
                        <span className="pnr-helper pnr-tabular">{formatDate(entry.created_at)}</span>
                      </div>
                      <div className="pnr-helper">
                        By {entry.actor_email || entry.actor || "Registry staff"}
                        {entry.comment ? ` · ${entry.comment}` : ""}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Dialog>

      {/* SEPARATE DIRECT EDIT / CREATE SHEET (Super Admin Only #1) */}
      <Dialog
        open={Boolean(editTarget)}
        onClose={() => {
          setEditTarget(null);
          setIsCreating(false);
        }}
        eyebrow="DIRECT RECORD EDIT"
        title={isCreating ? "Add a nurse account" : `Edit ${editTarget?.full_name || ""}`}
        description={
          isCreating
            ? "Create a nurse record directly."
            : "Administrative override of stored nurse fields."
        }
      >
        {editTarget && (
          <form onSubmit={saveRecord} className="pnr-stack-sm">
            <Input label="Full name" name="full_name" defaultValue={editTarget.full_name || ""} required />
            <Input label="Email" name="email" type="email" defaultValue={editTarget.email || ""} required />
            <Input label="Phone" name="phone" defaultValue={editTarget.phone || ""} required />

            {!isCreating && (
              <Input
                label="NIN correction"
                optional
                name="nin"
                inputMode="numeric"
                minLength={11}
                maxLength={11}
                placeholder={editTarget.nin_last4 ? `Ends in ${editTarget.nin_last4}` : "Enter 11 digits"}
                inputClassName="pnr-mono"
              />
            )}

            <Input
              label="NMCN licence number"
              name="licence_number"
              defaultValue={editTarget.licence_number || ""}
              inputClassName="pnr-mono"
              required
            />
            <Input
              label="Licence expiry"
              name="licence_expiry"
              type="date"
              defaultValue={editTarget.licence_expiry || ""}
              required
            />
            <Input label="Specialty" optional name="specialty" defaultValue={editTarget.specialty || ""} />
            <Input label="Cadre" optional name="cadre" defaultValue={editTarget.cadre || ""} />
            <Select
              label="Employer"
              name="employer"
              defaultValue={editTarget.employer_id || employers[0]?.id || ""}
              required
            >
              {employers.map((employer) => (
                <option value={employer.id} key={employer.id}>
                  {employer.name}
                </option>
              ))}
            </Select>
            <Input label="Ward" optional name="ward" defaultValue={editTarget.ward || ""} />

            {!isCreating && (
              <Select
                label="Account access"
                name="is_active"
                defaultValue={String(editTarget.user_is_active)}
              >
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </Select>
            )}

            {isCreating ? (
              <Input
                label="Temporary password"
                name="password"
                type="password"
                minLength={12}
                autoComplete="new-password"
                helper="At least 12 characters."
                required
              />
            ) : (
              <Input
                label="Reset password"
                optional
                name="password"
                type="password"
                minLength={12}
                autoComplete="new-password"
                helper="Leave blank to keep current password."
              />
            )}

            <div className="pnr-field">
              <label className="pnr-label">Replace photo</label>
              <input className="pnr-control" name="photo" type="file" accept="image/*" />
            </div>
            <div className="pnr-field">
              <label className="pnr-label">Replace or add licence document</label>
              <input className="pnr-control" name="licence_scan" type="file" accept="image/*,.pdf" />
            </div>
            {!isCreating && editTarget.documents?.length > 0 && (
              <Select label="Replace existing document" name="document_id" defaultValue="">
                <option value="">Add as a new document</option>
                {editTarget.documents.map((doc) => (
                  <option value={doc.id} key={doc.id}>
                    {doc.document_type} ({doc.decision})
                  </option>
                ))}
              </Select>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", paddingTop: "var(--space-2)" }}>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  setEditTarget(null);
                  setIsCreating(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" size="compact" loading={busy} positiveDot>
                {busy ? "Saving…" : isCreating ? "Create nurse" : "Save corrections"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      {/* Reason-Required Decision Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={(reasonText) =>
          executeDecision(confirmAction.row, confirmAction.action, reasonText)
        }
        title={
          confirmAction
            ? `${confirmAction.action[0].toUpperCase() + confirmAction.action.slice(1)} ${confirmAction.row.full_name}?`
            : ""
        }
        body="This decision updates the nurse's status immediately and records your reason in the registry audit history."
        confirmLabel={
          confirmAction
            ? confirmAction.action[0].toUpperCase() + confirmAction.action.slice(1)
            : "Confirm"
        }
        danger={["reject", "suspend", "revoke"].includes(confirmAction?.action)}
        requireReason
        busy={busy}
      />

      {/* Permanent Delete Confirmation (Super Admin only, requires typing NANNM ID) */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={executeDelete}
        title={`Delete ${deleteTarget?.full_name || "this nurse"}?`}
        body="This permanently deletes the nurse's profile, documents, and login account. This cannot be undone."
        confirmLabel="Delete permanently"
        danger
        requireConfirmText={deleteTarget?.nanm_id || "DELETE"}
        confirmTextLabel={
          deleteTarget?.nanm_id ? "Type the nurse's NANNM ID to confirm" : 'Type "DELETE" to confirm'
        }
        busy={busy}
      />
    </div>
  );
}
