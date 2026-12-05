import { useEffect, useState } from "react";
import { Copy, Eye, Pencil, Search, ShieldPlus, Trash2, UserRoundPlus } from "lucide-react";
import {
  createAdminSupervisor,
  deleteAdminSupervisor,
  getAdminSupervisors,
  updateAdminSupervisor,
} from "../../apiService";
import {
  Button,
  Card,
  ConfirmDialog,
  DataList,
  Dialog,
  EmptyState,
  InitialTile,
  Input,
  PageSkeleton,
  Select,
  StatusBadge,
  useToast,
} from "../../components/ui";
import { formatDate } from "../../lib/format";

export default function AdminSupervisors() {
  const token = localStorage.getItem("token");
  const { showToast } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [detailRow, setDetailRow] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [search, setSearch] = useState("");
  const [formError, setFormError] = useState("");

  const visibleRows = rows.filter((row) =>
    `${row.first_name} ${row.last_name} ${row.email}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  async function refresh() {
    try {
      const data = await getAdminSupervisors(token);
      setRows(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load supervisors.");
    }
  }

  useEffect(() => {
    let active = true;
    getAdminSupervisors(token)
      .then((data) => {
        if (active) setRows(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load supervisors.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function createSupervisor(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    values.first_name = String(values.first_name || "").trim();
    values.last_name = String(values.last_name || "").trim();
    values.email = String(values.email || "").trim().toLowerCase();
    if (!values.first_name || !values.last_name || !values.email) {
      setFormError("Enter the supervisor’s first name, last name, and work email.");
      return;
    }

    setBusy(true);
    setFormError("");
    setError("");
    try {
      await createAdminSupervisor(values, token);
      setCreatedCredentials({
        name: `${values.first_name} ${values.last_name}`.trim(),
        email: values.email,
        password: values.password,
      });
      form.reset();
      await refresh();
      showToast(`Supervisor account created for ${values.email}.`);
    } catch (err) {
      showToast(err.message || "Could not create supervisor.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await updateAdminSupervisor(editTarget.id, values, token);
      setEditTarget(null);
      await refresh();
      showToast("Supervisor account updated.");
    } catch (err) {
      showToast(err.message || "Could not update supervisor.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function executeRemove() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteAdminSupervisor(deleteTarget.id, token);
      const email = deleteTarget.email;
      setDeleteTarget(null);
      setDetailRow(null);
      await refresh();
      showToast(`Removed supervisor access for ${email}.`);
    } catch (err) {
      showToast(err.message || "Could not remove supervisor.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function copyCredentials() {
    if (!createdCredentials) return;
    try {
      await navigator.clipboard.writeText(
        `Email: ${createdCredentials.email}\nTemporary password: ${createdCredentials.password}`,
      );
      showToast("Credentials copied to clipboard.");
    } catch {
      showToast("Copy failed. Highlight and copy manually.", { tone: "error" });
    }
  }

  if (loading) return <PageSkeleton cards={2} />;

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-stack-sm">
        <h1 className="pnr-title">
          Staff <span className="pnr-serif-accent">supervisors.</span>
        </h1>
        <p className="pnr-lead">
          Create and manage registry reviewers. Supervisors can review applications and suspend or revoke licences.
        </p>
      </header>

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
          gap: "var(--space-6)",
          alignItems: "start",
        }}
      >
        <Card className="pnr-stack-md">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <UserRoundPlus size={20} strokeWidth={1.75} style={{ color: "var(--green-text)" }} aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>Add a supervisor</h2>
          </div>

          <p className="pnr-helper">
            Set up a reviewer account. The selected role is limited to supervisor permissions.
          </p>

          <form onSubmit={createSupervisor} className="pnr-stack-sm pnr-supervisor-form">
            <div className="pnr-supervisor-name-fields">
              <Input label="First name" name="first_name" autoComplete="given-name" required />
              <Input label="Last name" name="last_name" autoComplete="family-name" required />
            </div>
            <Input label="Work email" name="email" type="email" autoComplete="email" required />
            <Input
              label="Temporary password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              helper="At least 12 characters. Share through a secure channel."
              required
            />
            {formError && (
              <div className="pnr-alert tone-bad" role="alert">
                {formError}
              </div>
            )}
            <div style={{ paddingTop: "var(--space-1)" }}>
              <Button type="submit" loading={busy} positiveDot>
                <ShieldPlus size={16} strokeWidth={1.75} aria-hidden="true" />
                {busy ? "Creating…" : "Create supervisor"}
              </Button>
            </div>
          </form>
        </Card>

        <div className="pnr-stack-md">
          <Input
            id="sup-search"
            label="Search supervisors"
            type="search"
            placeholder="Name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leadingIcon={<Search size={18} strokeWidth={1.75} />}
            pill
          />

          <DataList
            rows={visibleRows}
            empty={
              <EmptyState
                icon={ShieldPlus}
                title={rows.length ? "No matching supervisors" : "No supervisors added yet"}
                description="Supervisor accounts created here can review nurse and hospital requests."
              />
            }
            renderMobileCard={(row) => (
              <>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <InitialTile name={`${row.first_name} ${row.last_name}`} size={40} />
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {row.first_name} {row.last_name}
                      </div>
                      <div className="pnr-helper">{row.email}</div>
                    </div>
                  </div>
                  <StatusBadge status={row.is_active ? "active" : "disabled"} />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                  <Button size="compact" onClick={() => setDetailRow(row)}>
                    <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                    View
                  </Button>
                  <Button variant="secondary" size="compact" onClick={() => setEditTarget(row)}>
                    <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                    Edit
                  </Button>
                </div>
              </>
            )}
            columns={[
              {
                key: "name",
                label: "Supervisor",
                render: (row) => (
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <InitialTile name={`${row.first_name} ${row.last_name}`} size={36} />
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {row.first_name} {row.last_name}
                      </div>
                      <div className="pnr-helper">{row.email}</div>
                    </div>
                  </div>
                ),
              },
              {
                key: "status",
                label: "Access",
                render: (row) => <StatusBadge status={row.is_active ? "active" : "disabled"} />,
              },
              {
                key: "actions",
                label: "Actions",
                render: (row) => (
                  <div style={{ display: "flex", gap: "var(--space-2)" }}>
                    <Button size="compact" onClick={() => setDetailRow(row)}>
                      <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                      View
                    </Button>
                    <Button variant="secondary" size="compact" onClick={() => setEditTarget(row)}>
                      <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="compact"
                      onClick={() => setDeleteTarget(row)}
                      aria-label={`Remove ${row.email}`}
                    >
                      <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* Read-only Supervisor Detail Sheet (#9) */}
      <Dialog
        open={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        eyebrow="STAFF ACCOUNT"
        title={detailRow ? `${detailRow.first_name} ${detailRow.last_name}` : ""}
        description={detailRow?.email || ""}
      >
        {detailRow && (
          <div className="pnr-stack-md">
            <StatusBadge status={detailRow.is_active ? "active" : "disabled"} />
            <dl style={{ margin: 0, display: "grid", gap: "var(--space-3)", fontSize: "0.9375rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Role</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>Supervisor (Moderator)</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Email</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{detailRow.email}</dd>
              </div>
              {detailRow.last_login && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <dt style={{ color: "var(--ink-62)" }}>Last sign-in</dt>
                  <dd className="pnr-tabular" style={{ margin: 0, fontWeight: 500 }}>
                    {formatDate(detailRow.last_login)}
                  </dd>
                </div>
              )}
            </dl>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-2)" }}>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  const target = detailRow;
                  setDetailRow(null);
                  setEditTarget(target);
                }}
              >
                <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                Edit account
              </Button>
              <Button variant="danger" size="compact" onClick={() => setDeleteTarget(detailRow)}>
                <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                Remove
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* One-time Copyable Credentials Confirmation Sheet (#9) */}
      <Dialog
        open={Boolean(createdCredentials)}
        onClose={() => setCreatedCredentials(null)}
        eyebrow="CREDENTIALS CREATED"
        title={`Share sign-in details with ${createdCredentials?.name || "supervisor"}`}
        description="Save or copy this temporary password now. It will not be shown again."
      >
        {createdCredentials && (
          <div className="pnr-stack-md">
            <div
              style={{
                padding: "var(--space-4)",
                borderRadius: "var(--radius-input)",
                background: "var(--bg-soft)",
                display: "grid",
                gap: 8,
              }}
            >
              <div>
                <span className="pnr-mono-label">WORK EMAIL</span>
                <div className="pnr-mono" style={{ fontWeight: 500 }}>{createdCredentials.email}</div>
              </div>
              <div>
                <span className="pnr-mono-label">TEMPORARY PASSWORD</span>
                <div className="pnr-mono" style={{ fontWeight: 600 }}>{createdCredentials.password}</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-2)" }}>
              <Button variant="secondary" size="compact" onClick={copyCredentials}>
                <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
                Copy details
              </Button>
              <Button size="compact" onClick={() => setCreatedCredentials(null)}>
                Done
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        eyebrow="STAFF ACCESS"
        title="Edit supervisor"
        description={editTarget?.email || ""}
      >
        {editTarget && (
          <form onSubmit={saveEdit} className="pnr-stack-sm">
            <Input label="First name" name="first_name" defaultValue={editTarget.first_name} required />
            <Input label="Last name" name="last_name" defaultValue={editTarget.last_name} required />
            <Input label="Email" name="email" type="email" defaultValue={editTarget.email} required />
            <Select label="Account access" name="is_active" defaultValue={String(editTarget.is_active)}>
              <option value="true">Enabled</option>
              <option value="false">Disabled</option>
            </Select>
            <Input
              label="Reset password"
              optional
              name="password"
              type="password"
              minLength={12}
              autoComplete="new-password"
              helper="Leave blank to keep current password."
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
              <Button variant="secondary" size="compact" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" size="compact" loading={busy} positiveDot>
                {busy ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={executeRemove}
        title={`Remove supervisor access for ${deleteTarget?.email || "this account"}?`}
        body="This staff account will no longer be able to sign in or review records."
        confirmLabel="Remove supervisor"
        danger
        busy={busy}
      />
    </div>
  );
}
