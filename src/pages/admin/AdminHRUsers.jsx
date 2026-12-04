import { useEffect, useState } from "react";
import { Building2, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  createAdminHRUser,
  deleteAdminHRUser,
  getAdminHRUsers,
  getCurrentUser,
  updateAdminHRUser,
} from "../../apiService";
import {
  Button,
  ConfirmDialog,
  DataList,
  Dialog,
  EmptyState,
  Input,
  PageSkeleton,
  Select,
  StatusBadge,
  useToast,
} from "../../components/ui";
import HRRegistrationReview from "./HRRegistrationReview";

export default function AdminHRUsers() {
  const token = localStorage.getItem("token");
  const { showToast } = useToast();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [detailRow, setDetailRow] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState(() =>
    new URLSearchParams(window.location.search).get("tab") === "review" ? "requests" : "accounts",
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function refresh(term = search) {
    try {
      const data = await getAdminHRUsers(token, term);
      setRows(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load HR accounts.");
    }
  }

  useEffect(() => {
    let active = true;
    getCurrentUser(token)
      .then((user) => {
        if (!active) return;
        const admin = user.role === "super_admin";
        setIsAdmin(admin);
        if (!admin) {
          setActiveTab("requests");
          setLoading(false);
          return;
        }
        getAdminHRUsers(token, "")
          .then((data) => {
            if (active) setRows(Array.isArray(data) ? data : []);
          })
          .catch((err) => {
            if (active) setError(err.message);
          })
          .finally(() => {
            if (active) setLoading(false);
          });
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function saveEdit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const employer = editTarget.employers[0] || {};
    setBusy(true);
    try {
      const values = {
        id: editTarget.id,
        email: form.get("email"),
        first_name: form.get("first_name"),
        last_name: form.get("last_name"),
        is_active: form.get("is_active") === "true",
        password: form.get("password"),
        employer: {
          id: employer.id,
          name: form.get("hospital_name"),
          type: form.get("type"),
          lga: form.get("lga"),
          contact_email: form.get("contact_email"),
          approved: form.get("approved") === "true",
        },
      };
      await updateAdminHRUser(values, token);
      setEditTarget(null);
      await refresh();
      showToast("HR account updated.");
    } catch (err) {
      showToast(err.message || "Could not update HR account.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function addAccount(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await createAdminHRUser(
        {
          email: form.get("email"),
          password: form.get("password"),
          first_name: form.get("first_name"),
          last_name: form.get("last_name"),
          employer: {
            name: form.get("hospital_name"),
            type: form.get("type"),
            lga: form.get("lga"),
            contact_email: form.get("contact_email"),
            approved: true,
          },
        },
        token,
      );
      setIsAdding(false);
      setSearch("");
      await refresh("");
      showToast("Hospital HR account created.");
    } catch (err) {
      showToast(err.message || "Could not create HR account.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function executeDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteAdminHRUser(deleteTarget.id, token);
      const email = deleteTarget.email;
      setDeleteTarget(null);
      setDetailRow(null);
      await refresh();
      showToast(`Deleted HR account for ${email}.`);
    } catch (err) {
      showToast(err.message || "Could not delete HR account.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <PageSkeleton cards={2} />;

  return (
    <div className="pnr-stack-lg">
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "var(--space-4)" }}>
        <div className="pnr-stack-sm">
          <h1 className="pnr-title">
            Hospital <span className="pnr-serif-accent">HR.</span>
          </h1>
          <p className="pnr-lead">
            Review requests for institutional access and manage hospital HR accounts.
          </p>
        </div>

        {isAdmin && activeTab === "accounts" && (
          <Button size="compact" positiveDot onClick={() => setIsAdding(true)}>
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            Add HR account
          </Button>
        )}
      </header>

      <nav aria-label="Hospital HR sections" style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
        {isAdmin && (
          <Button
            variant={activeTab === "accounts" ? "primary" : "secondary"}
            size="compact"
            onClick={() => setActiveTab("accounts")}
          >
            HR accounts ({rows.length})
          </Button>
        )}
        <Button
          variant={activeTab === "requests" ? "primary" : "secondary"}
          size="compact"
          onClick={() => setActiveTab("requests")}
        >
          Registration review
        </Button>
      </nav>

      {activeTab === "requests" ? (
        <HRRegistrationReview embedded />
      ) : (
        <>
          {error && (
            <div className="pnr-alert tone-bad" role="alert">
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              refresh(search.trim());
            }}
            style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "end" }}
          >
            <div style={{ flex: "1 1 260px", maxWidth: 420 }}>
              <Input
                id="hr-acc-search"
                label="Search HR accounts"
                type="search"
                placeholder="Email or hospital name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leadingIcon={<Search size={18} strokeWidth={1.75} />}
                pill
              />
            </div>
            <Button type="submit" variant="secondary" size="compact">
              Search
            </Button>
          </form>

          <DataList
            rows={rows}
            empty={
              <EmptyState
                icon={Building2}
                title="No hospital HR accounts"
                description="Approved hospital HR accounts will appear here."
              />
            }
            renderMobileCard={(row) => {
              const employer = row.employers?.[0];
              const status = !row.is_active ? "disabled" : employer?.approved ? "active" : "pending";
              return (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--space-2)" }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {row.first_name} {row.last_name}
                      </div>
                      <div className="pnr-helper">{row.email}</div>
                    </div>
                    <StatusBadge status={status} />
                  </div>
                  <div className="pnr-helper">
                    {employer?.name || "No institution"} · {employer?.lga || "—"}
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
              );
            }}
            columns={[
              {
                key: "user",
                label: "HR user",
                render: (row) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      {row.first_name} {row.last_name}
                    </div>
                    <div className="pnr-helper">{row.email}</div>
                  </div>
                ),
              },
              {
                key: "hospital",
                label: "Hospital",
                render: (row) => {
                  const employer = row.employers?.[0];
                  return (
                    <div>
                      <div>{employer?.name || "No institution"}</div>
                      <div className="pnr-helper">{employer?.type || ""}</div>
                    </div>
                  );
                },
              },
              {
                key: "lga",
                label: "Location",
                render: (row) => {
                  const employer = row.employers?.[0];
                  return (
                    <div>
                      <div>{employer?.lga || "—"}</div>
                      <div className="pnr-helper">{employer?.contact_email || "No contact email"}</div>
                    </div>
                  );
                },
              },
              {
                key: "status",
                label: "Account",
                render: (row) => {
                  const employer = row.employers?.[0];
                  const status = !row.is_active ? "disabled" : employer?.approved ? "active" : "pending";
                  return <StatusBadge status={status} />;
                },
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
                      aria-label={`Delete ${row.email}`}
                    >
                      <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </>
      )}

      {/* Read-only HR Account Detail Sheet */}
      <Dialog
        open={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        eyebrow="HOSPITAL HR ACCOUNT"
        title={detailRow ? `${detailRow.first_name || ""} ${detailRow.last_name || ""}`.trim() || detailRow.email : ""}
        description={detailRow?.email || ""}
      >
        {detailRow && (
          <div className="pnr-stack-md">
            <StatusBadge
              status={
                !detailRow.is_active
                  ? "disabled"
                  : detailRow.employers?.[0]?.approved
                    ? "active"
                    : "pending"
              }
            />
            <dl style={{ margin: 0, display: "grid", gap: "var(--space-3)", fontSize: "0.9375rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Hospital</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{detailRow.employers?.[0]?.name || "—"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Institution type</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{detailRow.employers?.[0]?.type || "—"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>LGA</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{detailRow.employers?.[0]?.lga || "—"}</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <dt style={{ color: "var(--ink-62)" }}>Contact email</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>{detailRow.employers?.[0]?.contact_email || "Not set"}</dd>
              </div>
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
                Delete
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Create HR Dialog */}
      <Dialog
        open={isAdding}
        onClose={() => setIsAdding(false)}
        eyebrow="HOSPITAL HR"
        title="Create HR account"
        description="Provision an approved institutional HR login."
      >
        <form onSubmit={addAccount} className="pnr-stack-sm">
          <Input label="First name" name="first_name" required />
          <Input label="Last name" name="last_name" required />
          <Input label="Work email" name="email" type="email" required />
          <Input label="Temporary password" name="password" type="password" minLength={12} helper="At least 12 characters." required />
          <Input label="Hospital name" name="hospital_name" required />
          <Select label="Institution type" name="type" defaultValue="hospital">
            <option value="hospital">Hospital</option>
            <option value="primary_health_centre">Primary health centre</option>
            <option value="clinic">Clinic</option>
            <option value="other">Other</option>
          </Select>
          <Input label="LGA" name="lga" required />
          <Input label="Contact email" optional name="contact_email" type="email" />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
            <Button variant="secondary" size="compact" onClick={() => setIsAdding(false)}>
              Cancel
            </Button>
            <Button type="submit" size="compact" loading={busy} positiveDot>
              {busy ? "Creating…" : "Create account"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Edit HR Dialog */}
      <Dialog
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        eyebrow="HOSPITAL HR"
        title="Edit HR account"
        description={editTarget?.email || ""}
      >
        {editTarget && (
          <form onSubmit={saveEdit} className="pnr-stack-sm">
            <Input label="First name" name="first_name" defaultValue={editTarget.first_name} />
            <Input label="Last name" name="last_name" defaultValue={editTarget.last_name} />
            <Input label="Email" name="email" type="email" defaultValue={editTarget.email} required />
            <Input label="Hospital name" name="hospital_name" defaultValue={editTarget.employers?.[0]?.name || ""} required />
            <Select label="Institution type" name="type" defaultValue={editTarget.employers?.[0]?.type || "hospital"}>
              <option value="hospital">Hospital</option>
              <option value="primary_health_centre">Primary health centre</option>
              <option value="clinic">Clinic</option>
              <option value="other">Other</option>
            </Select>
            <Input label="LGA" name="lga" defaultValue={editTarget.employers?.[0]?.lga || ""} required />
            <Input label="Contact email" optional name="contact_email" type="email" defaultValue={editTarget.employers?.[0]?.contact_email || ""} />
            <Select label="Account access" name="is_active" defaultValue={String(editTarget.is_active)}>
              <option value="true">Enabled</option>
              <option value="false">Disabled</option>
            </Select>
            <Select label="Institution status" name="approved" defaultValue={String(editTarget.employers?.[0]?.approved || false)}>
              <option value="true">Approved</option>
              <option value="false">Unapproved</option>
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
        onConfirm={executeDelete}
        title={`Delete ${deleteTarget?.email || "this HR account"}?`}
        body="Their institutional login will be removed permanently."
        confirmLabel="Delete account"
        danger
        busy={busy}
      />
    </div>
  );
}
