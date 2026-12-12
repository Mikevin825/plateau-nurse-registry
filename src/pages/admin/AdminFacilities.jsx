import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Mail,
  PencilLine,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import {
  adminListFacilities,
  adminFacilityDetail,
  adminFacilityAction,
  createAdminFacility,
  deleteAdminFacility,
  updateAdminFacility,
} from "../../apiService";
import {
  Button,
  Card,
  DataList,
  Dialog,
  EmptyState,
  InitialTile,
  Input,
  PageSkeleton,
  Select,
  StatusBadge,
  Textarea,
} from "../../components/ui";
import useAuthUser from "../../hooks/useAuthUser";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "pending_email_verification", label: "Email not verified" },
  { value: "pending_review", label: "Pending review" },
  { value: "changes_requested", label: "Changes requested" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "draft", label: "Draft" },
];

const STATUS_META = {
  draft: { status: "pending", label: "Draft" },
  pending_email_verification: { status: "pending", label: "Email not verified" },
  pending_review: { status: "pending", label: "Pending review" },
  changes_requested: { status: "corrections_requested", label: "Changes requested" },
  approved: { status: "verified", label: "Approved" },
  rejected: { status: "rejected", label: "Rejected" },
};

function FacilityStatus({ value }) {
  const meta = STATUS_META[value] || {
    status: "pending",
    label: (value || "Unknown").replace(/_/g, " "),
  };
  return <StatusBadge status={meta.status} labelOverride={meta.label} />;
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pretty(value) {
  if (!value) return "—";
  return String(value).replace(/_/g, " ");
}

const REVIEWABLE_FIELDS = [
  { key: "type", label: "Facility type" },
  { key: "lga", label: "LGA" },
  { key: "contact_email", label: "Hospital email" },
  { key: "primary_phone", label: "Primary phone" },
  { key: "primary_contact_name", label: "Primary contact" },
  { key: "registration_number", label: "Registration number" },
  { key: "address", label: "Address" },
];

export default function AdminFacilities() {
  useAuthUser();
  const token = localStorage.getItem("token");
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionPanel, setActionPanel] = useState(null);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [editor, setEditor] = useState(null);
  const [editorError, setEditorError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    if (token) loadFacilities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, statusFilter, query]);

  async function loadFacilities() {
    setLoading(true);
    setLoadError("");
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (query) params.q = query;
      const data = await adminListFacilities(token, params);
      setFacilities(Array.isArray(data) ? data : []);
    } catch (e) {
      setLoadError(e.message || "Could not load facilities.");
      setFacilities([]);
    } finally {
      setLoading(false);
    }
  }

  async function openDetail(facility) {
    setSelectedFacility(facility);
    setDetailLoading(true);
    setActionMessage("");
    setActionError("");
    setActionPanel(null);
    setReason("");
    setNotes("");
    try {
      const detail = await adminFacilityDetail(facility.id, token);
      setSelectedFacility((current) =>
        current && current.id === facility.id
          ? { ...current, ...detail }
          : current,
      );
    } catch (e) {
      setActionError(e.message || "Could not load facility details.");
    } finally {
      setDetailLoading(false);
    }
  }

  function closeDetail() {
    setSelectedFacility(null);
    setActionPanel(null);
    setReason("");
    setNotes("");
    setActionError("");
  }

  function requestAction(panel) {
    setActionMessage("");
    setActionError("");
    setReason("");
    setNotes("");
    setActionPanel((current) => (current === panel ? null : panel));
  }

  async function handleAction(action) {
    if (!selectedFacility) return;
    if (action === "resend_email") {
      setActionLoading(true);
      setActionError("");
      setActionMessage("");
      try {
        const data = await adminFacilityAction(
          selectedFacility.id,
          action,
          "",
          "",
          token,
        );
        setActionMessage(data?.detail || "Email sent to the facility.");
      } catch (e) {
        setActionError(e.message || "Could not resend the facility email.");
      } finally {
        setActionLoading(false);
      }
      return;
    }
    if (action !== "approve" && !reason.trim()) {
      setActionError("A reason is required for this action.");
      return;
    }
    setActionLoading(true);
    setActionError("");
    setActionMessage("");
    try {
      await adminFacilityAction(
        selectedFacility.id,
        action,
        action === "approve" ? "" : reason.trim(),
        notes.trim(),
        token,
      );
      const messages = {
        approve: "Facility approved.",
        reject: "Facility rejected.",
        request_changes: "Changes requested from the facility.",
      };
      setActionMessage(messages[action] || "Facility updated.");
      setActionPanel(null);
      setReason("");
      setNotes("");
      await loadFacilities();
      closeDetail();
    } catch (e) {
      setActionError(e.message || `Could not ${pretty(action)} this facility.`);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const payload = {
      name: form.name,
      type: form.type,
      lga: form.lga,
      contact_email: form.contact_email,
      primary_phone: form.primary_phone,
      primary_contact_name: form.primary_contact_name,
      address: form.address,
      registration_number: form.registration_number,
      approved: form.approved === "true",
    };
    setSaving(true);
    setEditorError("");
    try {
      if (editor?.mode === "edit") {
        await updateAdminFacility(editor.facility.id, payload, token);
        setActionMessage("Hospital updated.");
      } else {
        await createAdminFacility(payload, token);
        setActionMessage("Hospital added.");
      }
      setEditor(null);
      await loadFacilities();
    } catch (e) {
      setEditorError(e.message || "Could not save this hospital.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    setActionError("");
    try {
      await deleteAdminFacility(deleteTarget.id, token);
      setActionMessage("Hospital deleted.");
      setDeleteTarget(null);
      if (selectedFacility?.id === deleteTarget.id) closeDetail();
      await loadFacilities();
    } catch (e) {
      setActionError(e.message || "Could not delete this hospital.");
      setDeleteTarget(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  const pendingCount = facilities.filter(
    (f) =>
      f.onboarding_status === "pending_review" ||
      f.onboarding_status === "changes_requested",
  ).length;

  const columns = [
    {
      key: "facility",
      label: "Facility",
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <InitialTile name={row.name} size={38} />
          <div>
            <div style={{ fontWeight: 600 }}>{row.name}</div>
            <div className="pnr-helper">
              <span className="pnr-mono">#{row.id}</span> · {pretty(row.type)}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "location",
      label: "Location",
      render: (row) => (
        <div>
          <div>{row.lga || "—"}</div>
          <div className="pnr-helper">{row.primary_phone || "No phone"}</div>
        </div>
      ),
    },
    {
      key: "contact",
      label: "Contact",
      render: (row) => (
        <div>
          <div>{row.primary_contact_name || "—"}</div>
          <div className="pnr-helper">{row.contact_email || "No hospital email"}</div>
        </div>
      ),
    },
    {
      key: "team",
      label: "Team",
      render: (row) => (
        <div>
          <div className="pnr-tabular">
            {row.member_count ?? 0} {row.member_count === 1 ? "member" : "members"}
          </div>
          <div className="pnr-helper">
            {row.department_count ?? 0} {row.department_count === 1 ? "department" : "departments"}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <FacilityStatus value={row.onboarding_status} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <Button size="compact" onClick={() => openDetail(row)}>
          <PencilLine size={14} strokeWidth={1.75} aria-hidden="true" />
          Review
        </Button>
      ),
    },
  ];

  const facility = selectedFacility;

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <h1 className="pnr-title">
            Facility <span className="pnr-serif-accent">onboarding.</span>
          </h1>
          <p className="pnr-lead">
            Review hospital registrations, verify contact details, and approve
            facilities before they can access nurse data.
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
          <Button
            size="compact"
            onClick={() => {
              setEditorError("");
              setEditor({ mode: "create", facility: null });
            }}
          >
            <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
            Add hospital
          </Button>
          <Button
            variant="secondary"
            size="compact"
            onClick={loadFacilities}
            aria-label="Refresh facility list"
          >
            <RefreshCw size={15} strokeWidth={1.75} aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </header>

      <form
        className="pnr-filter-bar"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(search.trim());
        }}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
          gap: "var(--space-3)",
          alignItems: "end",
        }}
      >
        <Input
          id="facility-search"
          label="Search"
          placeholder="Search facilities by name…"
          value={search}
          leadingIcon={<Search size={15} strokeWidth={1.75} aria-hidden="true" />}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select
          id="facility-status"
          label="Status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="secondary" size="compact">
          <Search size={15} strokeWidth={1.75} aria-hidden="true" />
          Search
        </Button>
      </form>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "var(--space-2)",
        }}
      >
        <p className="pnr-helper pnr-tabular">
          {facilities.length} {facilities.length === 1 ? "facility" : "facilities"}
          {pendingCount > 0 ? ` · ${pendingCount} awaiting review` : ""}
        </p>
      </div>

      {actionMessage && (
        <div className="pnr-alert tone-ok" role="status">
          {actionMessage}
        </div>
      )}
      {loadError && (
        <div className="pnr-alert tone-bad" role="alert">
          {loadError}
        </div>
      )}

      {loading ? (
        <PageSkeleton cards={3} />
      ) : (
        <DataList
          rows={facilities}
          empty={
            <EmptyState
              icon={Building2}
              title="No facilities found"
              description="Try clearing your search or selecting a different status."
              actionLabel={search || statusFilter ? "Reset filters" : undefined}
              onAction={
                search || statusFilter
                  ? () => {
                      setSearch("");
                      setQuery("");
                      setStatusFilter("");
                    }
                  : undefined
              }
            />
          }
          renderMobileCard={(row) => (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "var(--space-3)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", minWidth: 0 }}>
                  <InitialTile name={row.name} size={42} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{row.name}</div>
                    <div className="pnr-helper">
                      {row.lga || "LGA not set"} · {pretty(row.type)}
                    </div>
                  </div>
                </div>
                <FacilityStatus value={row.onboarding_status} />
              </div>
              <div className="pnr-helper">
                <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />{" "}
                {row.contact_email || "No hospital email"}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                <Button size="compact" onClick={() => openDetail(row)}>
                  <PencilLine size={14} strokeWidth={1.75} aria-hidden="true" />
                  Review
                </Button>
              </div>
            </>
          )}
          columns={columns}
        />
      )}

      <Dialog
        open={Boolean(facility)}
        onClose={closeDetail}
        wide
        eyebrow="FACILITY ONBOARDING"
        title={facility?.name || ""}
        description={
          facility
            ? `Registration #${facility.id} · Submitted ${formatDate(facility.created_at)}`
            : ""
        }
      >
        {detailLoading && !facility?.departments && <PageSkeleton cards={2} />}

        {facility && (
          <div className="pnr-stack-lg">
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
                <FacilityStatus value={facility.onboarding_status} />
                {facility.email_verified_at ? (
                  <StatusBadge
                    status="verified"
                    labelOverride={`Email verified ${formatDate(facility.email_verified_at)}`}
                  />
                ) : (
                  <StatusBadge status="pending" labelOverride="Email not verified" />
                )}
              </div>
              <span className="pnr-helper">
                {facility.member_count ?? facility.members?.length ?? 0} team members ·{" "}
                {facility.department_count ?? facility.departments?.length ?? 0} departments
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "var(--space-2)",
              }}
            >
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  setEditorError("");
                  setEditor({ mode: "edit", facility });
                }}
              >
                <PencilLine size={15} strokeWidth={1.75} aria-hidden="true" />
                Edit details
              </Button>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => handleAction("resend_email")}
                disabled={actionLoading}
              >
                <Mail size={15} strokeWidth={1.75} aria-hidden="true" />
                {facility.email_verified_at
                  ? "Send reminder"
                  : "Resend verification"}
              </Button>
              <Button
                variant="danger"
                size="compact"
                onClick={() => setDeleteTarget(facility)}
              >
                <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                Delete
              </Button>
            </div>

            {actionError && (
              <div className="pnr-alert tone-bad" role="alert">
                {actionError}
              </div>
            )}

            {facility.rejection_reason &&
              (facility.onboarding_status === "rejected" ||
                facility.onboarding_status === "changes_requested") && (
                <div className="pnr-alert tone-warn">
                  <strong style={{ display: "block", marginBottom: 4 }}>
                    {facility.onboarding_status === "rejected"
                      ? "Rejection reason"
                      : "Requested changes"}
                  </strong>
                  {facility.rejection_reason}
                </div>
              )}

            <div className="pnr-stack-sm">
              <span className="pnr-mono-label is-positive">REGISTRATION DETAILS</span>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                  gap: "var(--space-3)",
                }}
              >
                {REVIEWABLE_FIELDS.map((field) => (
                  <div
                    key={field.key}
                    style={{
                      padding: "12px 14px",
                      borderRadius: "var(--radius-input)",
                      border: "1px solid var(--line)",
                      background: "var(--bg-soft)",
                    }}
                  >
                    <div className="pnr-mono-label">{field.label}</div>
                    <div style={{ marginTop: 6, fontWeight: 500 }}>
                      {field.key === "type"
                        ? pretty(facility[field.key])
                        : facility[field.key] || "—"}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {facility.admin_emails?.length > 0 && (
              <div className="pnr-stack-sm">
                <span className="pnr-mono-label">FACILITY ADMINS</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                  {facility.admin_emails.map((email) => (
                    <span
                      key={email}
                      className="pnr-helper"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "6px 10px",
                        border: "1px solid var(--line)",
                        borderRadius: 999,
                        background: "var(--surface)",
                      }}
                    >
                      <Mail size={13} strokeWidth={1.75} aria-hidden="true" />
                      {email}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {facility.similar_facilities?.length > 0 && (
              <div className="pnr-stack-sm">
                <div>
                  <span className="pnr-mono-label" style={{ color: "var(--warn, #a15c00)" }}>
                    POSSIBLE DUPLICATES
                  </span>
                  <p className="pnr-helper" style={{ marginTop: 4 }}>
                    Similar existing facilities were found. Confirm this is not a duplicate
                    before approving.
                  </p>
                </div>
                <div style={{ display: "grid", gap: "var(--space-2)" }}>
                  {facility.similar_facilities.map((item) => (
                    <div
                      key={item.id ?? item.name}
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "var(--space-2)",
                        padding: "10px 12px",
                        borderRadius: "var(--radius-input)",
                        border: "1px solid var(--line)",
                        background: "var(--bad-bg, #fdf1f1)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                        <ShieldAlert size={15} strokeWidth={1.75} aria-hidden="true" />
                        <div>
                          <div style={{ fontWeight: 600 }}>{item.name}</div>
                          <div className="pnr-helper">{item.lga || "LGA unknown"}</div>
                        </div>
                      </div>
                      <span className="pnr-mono">
                        {Math.round((item.similarity || 0) * 100)}% match
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {facility.departments?.length > 0 && (
              <div className="pnr-stack-sm">
                <span className="pnr-mono-label">DEPARTMENTS / WARDS</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                  {facility.departments.map((dept) => (
                    <span
                      key={dept.id}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "6px 10px",
                        border: "1px solid var(--line)",
                        borderRadius: 999,
                        background: "var(--surface)",
                      }}
                    >
                      {dept.name}
                      <span className="pnr-mono-label">{dept.kind}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {facility.members?.length > 0 && (
              <div className="pnr-stack-sm">
                <span className="pnr-mono-label">TEAM MEMBERS</span>
                <div style={{ display: "grid", gap: "var(--space-2)" }}>
                  {facility.members.map((member) => (
                    <div
                      key={member.id}
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "var(--space-2)",
                        padding: "10px 12px",
                        borderRadius: "var(--radius-input)",
                        border: "1px solid var(--line)",
                        background: "var(--bg-soft)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", minWidth: 0 }}>
                        <Users size={15} strokeWidth={1.75} aria-hidden="true" />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600 }}>{member.full_name}</div>
                          <div className="pnr-helper">{member.email}</div>
                        </div>
                      </div>
                      <span className="pnr-mono-label">{pretty(member.role)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {facility.invitations?.length > 0 && (
              <div className="pnr-stack-sm">
                <span className="pnr-mono-label">PENDING INVITATIONS</span>
                <div style={{ display: "grid", gap: "var(--space-2)" }}>
                  {facility.invitations.map((invite) => (
                    <div
                      key={invite.id}
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "var(--space-2)",
                        padding: "10px 12px",
                        borderRadius: "var(--radius-input)",
                        border: "1px dashed var(--line)",
                      }}
                    >
                      <span>{invite.email}</span>
                      <span className="pnr-helper">
                        <Clock size={13} strokeWidth={1.75} aria-hidden="true" /> Expires{" "}
                        {formatDate(invite.expires_at)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pnr-stack-sm">
              <span className="pnr-mono-label">REVIEW TIMELINE</span>
              <div className="pnr-helper" style={{ display: "grid", gap: 4 }}>
                <span>Submitted {formatDateTime(facility.created_at)}</span>
                {facility.reviewed_at && (
                  <span>Last reviewed {formatDateTime(facility.reviewed_at)}</span>
                )}
              </div>
            </div>

            {facility.onboarding_status === "pending_review" && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "var(--space-2)",
                  paddingTop: "var(--space-4)",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <Button
                  size="compact"
                  onClick={() => handleAction("approve")}
                  disabled={actionLoading || !facility.email_verified_at}
                >
                  <CheckCircle2 size={15} strokeWidth={1.75} aria-hidden="true" />
                  {actionLoading ? "Approving…" : "Approve facility"}
                </Button>
                <Button
                  variant="secondary"
                  size="compact"
                  onClick={() => requestAction("changes")}
                  disabled={actionLoading}
                >
                  <PencilLine size={15} strokeWidth={1.75} aria-hidden="true" />
                  Request changes
                </Button>
                <Button
                  variant="danger"
                  size="compact"
                  onClick={() => requestAction("reject")}
                  disabled={actionLoading}
                >
                  <XCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                  Reject
                </Button>
              </div>
            )}

            {facility.onboarding_status === "pending_review" &&
              !facility.email_verified_at && (
                <p className="pnr-helper" style={{ marginTop: "calc(-1 * var(--space-3))" }}>
                  Approval is locked until the hospital work email is verified.
                </p>
              )}

            {facility.onboarding_status === "changes_requested" && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "var(--space-2)",
                  paddingTop: "var(--space-4)",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <Button
                  size="compact"
                  onClick={() => handleAction("approve")}
                  disabled={actionLoading || !facility.email_verified_at}
                >
                  <CheckCircle2 size={15} strokeWidth={1.75} aria-hidden="true" />
                  {actionLoading ? "Approving…" : "Approve after changes"}
                </Button>
                <Button
                  variant="danger"
                  size="compact"
                  onClick={() => requestAction("reject")}
                  disabled={actionLoading}
                >
                  <XCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                  Reject
                </Button>
              </div>
            )}

            {actionPanel && (
              <Card soft>
                <div className="pnr-stack-sm">
                  <div>
                    <span className="pnr-mono-label">
                      {actionPanel === "reject" ? "REJECT FACILITY" : "REQUEST CHANGES"}
                    </span>
                    <p className="pnr-helper" style={{ marginTop: 4 }}>
                      {actionPanel === "reject"
                        ? "The facility will receive this reason by email and lose nurse data access."
                        : "The facility admin will be asked to update their registration."}
                    </p>
                  </div>
                  <Textarea
                    id="facility-action-reason"
                    label={
                      actionPanel === "reject"
                        ? "Rejection reason"
                        : "What needs to change?"
                    }
                    rows={3}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Explain clearly what is wrong or missing."
                  />
                  <Input
                    id="facility-action-notes"
                    label="Internal notes"
                    optional
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    helper="Only visible to registry reviewers."
                  />
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                    <Button
                      size="compact"
                      variant={actionPanel === "reject" ? "danger" : "primary"}
                      onClick={() =>
                        handleAction(
                          actionPanel === "reject" ? "reject" : "request_changes",
                        )
                      }
                      disabled={actionLoading}
                    >
                      {actionLoading
                        ? "Submitting…"
                        : actionPanel === "reject"
                          ? "Confirm rejection"
                          : "Send change request"}
                    </Button>
                    <Button
                      variant="secondary"
                      size="compact"
                      onClick={() => setActionPanel(null)}
                      disabled={actionLoading}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}
      </Dialog>

      <Dialog
        open={Boolean(editor)}
        onClose={() => setEditor(null)}
        wide
        eyebrow={editor?.mode === "edit" ? "EDIT HOSPITAL" : "NEW HOSPITAL"}
        title={editor?.mode === "edit" ? editor?.facility?.name || "" : "Add hospital"}
        description="Registry-managed facilities can be used by nurses as employers."
      >
        {editor && (
          <form
            key={editor.facility?.id || "new"}
            onSubmit={handleSave}
            className="pnr-stack-md"
          >
            {editorError && (
              <div className="pnr-alert tone-bad" role="alert">
                {editorError}
              </div>
            )}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                gap: "var(--space-3)",
              }}
            >
              <Input
                id="admin-facility-name"
                name="name"
                label="Hospital name"
                defaultValue={editor.facility?.name || ""}
                required
              />
              <Select
                id="admin-facility-type"
                name="type"
                label="Type"
                defaultValue={editor.facility?.type || "hospital"}
              >
                <option value="hospital">Hospital</option>
                <option value="primary_health_centre">Primary health centre</option>
                <option value="clinic">Clinic</option>
                <option value="other">Other</option>
              </Select>
              <Input
                id="admin-facility-lga"
                name="lga"
                label="LGA"
                defaultValue={editor.facility?.lga || ""}
                required
              />
              <Input
                id="admin-facility-email"
                name="contact_email"
                label="Hospital email"
                type="email"
                defaultValue={editor.facility?.contact_email || ""}
              />
              <Input
                id="admin-facility-phone"
                name="primary_phone"
                label="Primary phone"
                defaultValue={editor.facility?.primary_phone || ""}
              />
              <Input
                id="admin-facility-contact"
                name="primary_contact_name"
                label="Primary contact"
                defaultValue={editor.facility?.primary_contact_name || ""}
              />
              <Input
                id="admin-facility-registration"
                name="registration_number"
                label="Registration number"
                optional
                defaultValue={editor.facility?.registration_number || ""}
              />
              <Select
                id="admin-facility-approved"
                name="approved"
                label="Registry status"
                defaultValue={
                  editor.mode === "edit"
                    ? String(Boolean(editor.facility?.approved))
                    : "true"
                }
              >
                <option value="true">Approved</option>
                <option value="false">Not approved</option>
              </Select>
            </div>
            <Textarea
              id="admin-facility-address"
              name="address"
              label="Address"
              rows={3}
              defaultValue={editor.facility?.address || ""}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
              <Button type="submit" size="compact" disabled={saving}>
                {saving
                  ? "Saving…"
                  : editor.mode === "edit"
                    ? "Save changes"
                    : "Add hospital"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="compact"
                onClick={() => setEditor(null)}
                disabled={saving}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        eyebrow="DELETE HOSPITAL"
        title={deleteTarget?.name || ""}
        description="This permanently removes the facility. It is only allowed when no nurse records reference it."
      >
        <div className="pnr-stack-md">
          <p className="pnr-helper" style={{ margin: 0 }}>
            Delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
            <Button
              variant="danger"
              size="compact"
              onClick={handleDelete}
              disabled={deleteBusy}
            >
              <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
              {deleteBusy ? "Deleting…" : "Confirm delete"}
            </Button>
            <Button
              variant="secondary"
              size="compact"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteBusy}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
