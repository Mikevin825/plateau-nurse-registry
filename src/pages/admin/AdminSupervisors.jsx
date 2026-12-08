import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Search,
  ShieldPlus,
  Trash2,
  UserRoundPlus,
} from "lucide-react";
import {
  createAdminStaff,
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
  const [isCreating, setIsCreating] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [superAdminOpen, setSuperAdminOpen] = useState(false);
  const [superAdminEmail, setSuperAdminEmail] = useState("");
  const [superAdminError, setSuperAdminError] = useState("");
  const [creatingSuperAdmin, setCreatingSuperAdmin] = useState(false);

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
      const message = err.message || "Could not create supervisor.";
      setFormError(message);
      showToast(message, { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function createSuperAdmin(event) {
    event.preventDefault();
    const email = superAdminEmail.trim().toLowerCase();
    if (!email) {
      setSuperAdminError("Enter a work email address.");
      return;
    }
    setCreatingSuperAdmin(true);
    setSuperAdminError("");
    try {
      await createAdminStaff(
        { email, role: "super_admin", employer_ids: [] },
        token,
      );
      setSuperAdminOpen(false);
      setSuperAdminEmail("");
      showToast(`Super admin invite sent to ${email}.`);
    } catch (err) {
      const message = err.message || "Could not create super admin.";
      setSuperAdminError(message);
      showToast(message, { tone: "error" });
    } finally {
      setCreatingSuperAdmin(false);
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

  function generatePassword() {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%";
    const randomValues = new Uint32Array(16);
    window.crypto.getRandomValues(randomValues);
    setPassword(Array.from(randomValues, (value) => characters[value % characters.length]).join(""));
    setShowPassword(false);
    setFormError("");
  }

  function closeCreateFlow() {
    setIsCreating(false);
    setCreatedCredentials(null);
    setPassword("");
    setShowPassword(false);
    setFormError("");
  }

  if (loading) return <PageSkeleton cards={2} />;

  return (
    <div className="pnr-stack-lg">
      {!isCreating && (
        <header className="pnr-supervisor-page-heading">
          <div className="pnr-stack-sm">
            <h1 className="pnr-title">Staff supervisors</h1>
            <p className="pnr-lead">
              Create and manage registry reviewers who can review applications and licence decisions.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
            <Button
              variant="secondary"
              onClick={() => {
                setSuperAdminEmail("");
                setSuperAdminError("");
                setSuperAdminOpen(true);
              }}
            >
              <ShieldPlus size={16} strokeWidth={1.75} aria-hidden="true" />
              Add super admin
            </Button>
            <Button
              onClick={() => {
                setFormError("");
                setCreatedCredentials(null);
                setIsCreating(true);
              }}
              positiveDot
            >
              <UserRoundPlus size={16} strokeWidth={1.75} aria-hidden="true" />
              Add supervisor
            </Button>
          </div>
        </header>
      )}

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div
        style={isCreating
          ? { width: "100%", maxWidth: 560, marginInline: "auto" }
          : { display: "grid", gap: "var(--space-4)" }}
      >
        {isCreating ? (
          <div className="pnr-supervisor-create-flow">
            <Button
              variant="ghost"
              size="compact"
              onClick={closeCreateFlow}
              className="pnr-supervisor-back"
            >
              <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
              Back to supervisors
            </Button>

            {createdCredentials ? (
              <Card className="pnr-supervisor-success">
                <div className="pnr-supervisor-success-icon" aria-hidden="true">
                  <CheckCircle2 size={22} strokeWidth={1.8} />
                </div>
                <div>
                  <h2>Supervisor account created</h2>
                  <p>
                    Share these sign-in details with {createdCredentials.name}. The temporary password is shown only once.
                  </p>
                </div>
                <dl className="pnr-supervisor-credentials">
                  <div>
                    <dt>Work email</dt>
                    <dd>{createdCredentials.email}</dd>
                  </div>
                  <div>
                    <dt>Temporary password</dt>
                    <dd>{createdCredentials.password}</dd>
                  </div>
                </dl>
                <div className="pnr-supervisor-success-actions">
                  <Button variant="secondary" onClick={copyCredentials}>
                    <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
                    Copy sign-in details
                  </Button>
                  <Button onClick={closeCreateFlow}>Done</Button>
                </div>
              </Card>
            ) : (
              <Card className="pnr-supervisor-create-card">
                <div className="pnr-supervisor-create-title">
                  <span className="pnr-supervisor-create-icon" aria-hidden="true">
                    <UserRoundPlus size={19} strokeWidth={1.8} />
                  </span>
                  <div>
                    <h2>New supervisor</h2>
                    <p>Create an account for a registry reviewer.</p>
                  </div>
                </div>

                <form onSubmit={createSupervisor} className="pnr-supervisor-create-form">
                  <div className="pnr-supervisor-name-fields">
                    <Input label="First name" name="first_name" autoComplete="given-name" required />
                    <Input label="Last name" name="last_name" autoComplete="family-name" required />
                  </div>
                  <Input label="Work email" name="email" type="email" autoComplete="email" required />
                  <Input
                    label="Temporary password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={12}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setFormError("");
                    }}
                    helper="Use at least 12 characters. Share it through a secure channel."
                    trailingAction={
                      <div className="pnr-supervisor-password-actions">
                        <button type="button" onClick={generatePassword}>
                          Generate
                        </button>
                        <button
                          type="button"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword((visible) => !visible)}
                        >
                          {showPassword
                            ? <EyeOff size={16} strokeWidth={1.8} aria-hidden="true" />
                            : <Eye size={16} strokeWidth={1.8} aria-hidden="true" />}
                        </button>
                      </div>
                    }
                    inputClassName="pnr-supervisor-password-control"
                    required
                  />
                  <p className="pnr-supervisor-role-note">
                    New accounts are created with the Supervisor role and its existing permissions.
                  </p>
                  {formError && (
                    <div className="pnr-alert tone-bad" role="alert">
                      {formError}
                    </div>
                  )}
                  <Button type="submit" loading={busy} positiveDot fullWidth>
                    <ShieldPlus size={16} strokeWidth={1.75} aria-hidden="true" />
                    {busy ? "Creating account…" : "Create supervisor"}
                  </Button>
                </form>
              </Card>
            )}
          </div>
        ) : (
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
        )}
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

      <Dialog
        open={superAdminOpen}
        onClose={() => setSuperAdminOpen(false)}
        eyebrow="STAFF ACCESS"
        title="Add super admin"
        description="Full registry access. An invite link will be emailed to set a password."
      >
        <form onSubmit={createSuperAdmin} className="pnr-stack-sm">
          <Input
            label="Work email"
            type="email"
            autoComplete="email"
            value={superAdminEmail}
            onChange={(event) => {
              setSuperAdminEmail(event.target.value);
              setSuperAdminError("");
            }}
            required
            autoFocus
          />
          {superAdminError && (
            <div className="pnr-alert tone-bad" role="alert">
              {superAdminError}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
            <Button variant="secondary" size="compact" onClick={() => setSuperAdminOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="compact" loading={creatingSuperAdmin} positiveDot>
              {creatingSuperAdmin ? "Sending invite…" : "Send invite"}
            </Button>
          </div>
        </form>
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
