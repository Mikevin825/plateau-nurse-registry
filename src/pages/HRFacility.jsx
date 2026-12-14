import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Building2, CheckCircle2, MailPlus, Pencil, Trash2, UserMinus } from "lucide-react";
import {
  createDepartment,
  createInvitation,
  deleteDepartment,
  getMyFacility,
  listMyDepartments,
  listMyInvitations,
  listMyMembers,
  removeMember,
  revokeInvitation,
  updateDepartment,
  updateMyFacility,
} from "../apiService";
import useAuthUser from "../hooks/useAuthUser";
import {
  Button,
  Card,
  DataList,
  Dialog,
  Input,
  Select,
  Skeleton,
  StatusBadge,
  Textarea,
} from "../components/ui";

const REQUIRED_FIELDS = [
  ["name", "Facility name"],
  ["type", "Facility type"],
  ["lga", "Local government area"],
  ["contact_email", "Contact email"],
  ["address", "Address"],
  ["primary_phone", "Phone"],
  ["registration_number", "Registration number"],
  ["primary_contact_name", "Primary contact name"],
];

const ROLE_LABEL = {
  facility_admin: "Facility admin",
  hr: "HR member",
};

const TWO_UP = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "var(--space-4)",
};

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function HRFacility() {
  const navigate = useNavigate();
  const user = useAuthUser();
  const [facility, setFacility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [departments, setDepartments] = useState([]);
  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [newDept, setNewDept] = useState({ name: "", kind: "department" });
  const [editingDept, setEditingDept] = useState(null);
  const [deptDraft, setDeptDraft] = useState({ name: "", kind: "department" });
  const [savingDept, setSavingDept] = useState(false);
  const [deptEditError, setDeptEditError] = useState("");
  const [newInviteEmail, setNewInviteEmail] = useState("");
  const [addingDept, setAddingDept] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const token = localStorage.getItem("token");

  const loadFacility = useCallback(async () => {
    try {
      const [facilityData, deptData] = await Promise.all([
        getMyFacility(token),
        listMyDepartments(token),
      ]);
      setFacility(facilityData);
      setDepartments(deptData);
      if (facilityData.is_facility_admin) {
        const [memberData, inviteData] = await Promise.all([
          listMyMembers(token),
          listMyInvitations(token),
        ]);
        setMembers(memberData);
        setInvites(inviteData);
      } else {
        setMembers([]);
        setInvites([]);
      }
    } catch (e) {
      setError(e.message || "We could not load your facility.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate("/facility/register", { replace: true });
      return undefined;
    }
    const timer = setTimeout(loadFacility, 0);
    return () => clearTimeout(timer);
  }, [token, navigate, loadFacility]);

  function setField(name, value) {
    setFacility((cur) => ({ ...cur, [name]: value }));
  }

  async function handleProfileSave(event) {
    event.preventDefault();
    if (!facility) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const data = {
        name: facility.name,
        type: facility.type,
        lga: facility.lga,
        address: facility.address,
        contact_email: facility.contact_email,
        primary_phone: facility.primary_phone,
        primary_contact_name: facility.primary_contact_name,
        registration_number: facility.registration_number,
      };
      const updated = await updateMyFacility(data, token);
      setFacility((cur) => ({ ...cur, ...updated }));
      setMessage("Profile saved.");
    } catch (e) {
      setError(e.message || "We could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function addDepartment(event) {
    event.preventDefault();
    if (!newDept.name.trim()) return;
    setAddingDept(true);
    setError("");
    try {
      const dept = await createDepartment(
        { name: newDept.name.trim(), kind: newDept.kind },
        token,
      );
      setDepartments((cur) => [...cur, dept]);
      setNewDept({ name: "", kind: "department" });
    } catch (e) {
      setError(e.message || "We could not add this department.");
    } finally {
      setAddingDept(false);
    }
  }

  function startEditDepartment(dept) {
    setEditingDept(dept);
    setDeptDraft({ name: dept.name, kind: dept.kind });
    setDeptEditError("");
  }

  async function saveDepartmentEdit(event) {
    event.preventDefault();
    const name = deptDraft.name.trim();
    if (!editingDept || !name) return;
    setSavingDept(true);
    setDeptEditError("");
    try {
      const updated = await updateDepartment(
        editingDept.id,
        { name, kind: deptDraft.kind },
        token,
      );
      setDepartments((cur) =>
        cur.map((item) => (item.id === updated.id ? updated : item)),
      );
      setEditingDept(null);
    } catch (e) {
      setDeptEditError(e.message || "We could not update this department.");
    } finally {
      setSavingDept(false);
    }
  }

  async function removeDepartment(dept) {
    if (!confirm(`Remove ${dept.name}?`)) return;
    setBusyId(`dept-${dept.id}`);
    setError("");
    try {
      await deleteDepartment(dept.id, token);
      setDepartments((cur) => cur.filter((item) => item.id !== dept.id));
    } catch (e) {
      setError(e.message || "We could not remove this department.");
    } finally {
      setBusyId(null);
    }
  }

  async function sendInvite(event) {
    event.preventDefault();
    if (!newInviteEmail.trim()) return;
    setInviting(true);
    setError("");
    try {
      const invite = await createInvitation(newInviteEmail.trim(), token);
      setInvites((cur) => [...cur, invite]);
      setNewInviteEmail("");
    } catch (e) {
      setError(e.message || "We could not send this invitation.");
    } finally {
      setInviting(false);
    }
  }

  async function handleRemoveMember(member) {
    if (!confirm(`Remove ${member.full_name || member.email} from your team?`)) {
      return;
    }
    setBusyId(`member-${member.id}`);
    setError("");
    try {
      await removeMember(member.id, token);
      setMembers((cur) => cur.filter((item) => item.id !== member.id));
    } catch (e) {
      setError(e.message || "We could not remove this team member.");
    } finally {
      setBusyId(null);
    }
  }

  async function revoke(invite) {
    if (!confirm(`Revoke the invitation for ${invite.email}?`)) return;
    setBusyId(`invite-${invite.id}`);
    setError("");
    try {
      await revokeInvitation(invite.id, token);
      setInvites((cur) => cur.filter((item) => item.id !== invite.id));
    } catch (e) {
      setError(e.message || "We could not revoke this invitation.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="pnr-stack-lg" aria-busy="true">
        <Skeleton height={160} />
      </div>
    );
  }
  if (!facility) return <Navigate to="/facility/register" replace />;

  const missing = REQUIRED_FIELDS.filter(([key]) => !facility[key]);
  const isComplete = missing.length === 0 && departments.length > 0;
  const emailVerified = Boolean(facility.email_verified_at);
  const statusMeta = facility.approved
    ? { status: "verified", label: "Approved" }
    : facility.onboarding_status === "pending_review"
      ? { status: "pending", label: "Pending review" }
      : facility.onboarding_status === "changes_requested"
        ? { status: "corrections_requested", label: "Changes requested" }
        : !emailVerified
          ? { status: "pending", label: "Email not verified" }
          : { status: "pending", label: "Draft" };

  const isAdmin = Boolean(facility.is_facility_admin);

  const memberColumns = [
    {
      key: "full_name",
      label: "Member",
      render: (row) => (
        <div>
          <strong>{row.full_name || row.email}</strong>
          <div style={{ color: "var(--ink-62)", fontSize: "0.8125rem" }}>
            {row.email}
          </div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (row) => ROLE_LABEL[row.role] || row.role,
    },
    {
      key: "actions",
      label: "",
      render: (row) =>
        row.user_id === user?.id ? null : (
          <Button
            variant="secondary"
            size="compact"
            loading={busyId === `member-${row.id}`}
            onClick={() => handleRemoveMember(row)}
          >
            <UserMinus size={15} strokeWidth={1.8} aria-hidden="true" />
            Remove
          </Button>
        ),
    },
  ];

  const departmentColumns = [
    {
      key: "name",
      label: "Name",
      render: (row) => <strong>{row.name}</strong>,
    },
    {
      key: "kind",
      label: "Kind",
      render: (row) => (
        <span className="pnr-mono-label" style={{ color: "var(--ink-62)" }}>
          {row.kind}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (row) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            variant="secondary"
            size="compact"
            onClick={() => startEditDepartment(row)}
          >
            <Pencil size={15} strokeWidth={1.8} aria-hidden="true" />
            Edit
          </Button>
          <Button
            variant="secondary"
            size="compact"
            loading={busyId === `dept-${row.id}`}
            onClick={() => removeDepartment(row)}
          >
            <Trash2 size={15} strokeWidth={1.8} aria-hidden="true" />
            Remove
          </Button>
        </div>
      ),
    },
  ];

  const invitationColumns = [
    {
      key: "email",
      label: "Email",
      render: (row) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <MailPlus size={16} strokeWidth={1.8} aria-hidden="true" />
          {row.email}
        </span>
      ),
    },
    {
      key: "expires_at",
      label: "Expires",
      render: (row) => formatDate(row.expires_at),
    },
    {
      key: "actions",
      label: "",
      render: (row) => (
        <Button
          variant="secondary"
          size="compact"
          loading={busyId === `invite-${row.id}`}
          onClick={() => revoke(row)}
        >
          Revoke
        </Button>
      ),
    },
  ];

  return (
    <div className="pnr-stack-lg">
      <div className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">FACILITY</span>
          <h1 className="pnr-title">
            Your <span className="pnr-serif-accent">facility.</span>
          </h1>
          <p className="pnr-lead">
            Manage hospital records, departments, and{" "}
            {isAdmin ? "your team." : "registry details."}
          </p>
        </div>
        <StatusBadge status={statusMeta.status} labelOverride={statusMeta.label} />
      </div>

          {!facility.approved && (
            <div className="pnr-alert tone-warn" role="status">
              <span>
                <strong>Nurse data locked.</strong> Your facility must be
                approved by the registry before you can view or manage nurse
                records.
              </span>
            </div>
          )}

          {!emailVerified && (
            <div className="pnr-alert tone-info" role="status">
              <span>
                Verify the work email for this facility before registry review.
                Check your inbox for the verification link.
              </span>
            </div>
          )}

          {error && (
            <div className="pnr-alert tone-bad" role="alert">
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div className="pnr-alert tone-ok" role="status">
              <span>{message}</span>
            </div>
          )}

          <div style={TWO_UP}>
            <Card className="pnr-stack-md">
              <div>
                <h2 style={{ margin: 0, fontSize: "var(--text-xl)" }}>
                  Facility profile
                </h2>
                <p style={{ margin: 0, color: "var(--ink-62)" }}>
                  These details appear on registry records.
                </p>
              </div>
              <form onSubmit={handleProfileSave} className="pnr-stack-md">
                <Input
                  id="fac-name"
                  label="Facility name"
                  required
                  value={facility.name}
                  onChange={(e) => setField("name", e.target.value)}
                />
                <div style={TWO_UP}>
                  <Select
                    id="fac-type"
                    label="Type"
                    required
                    value={facility.type || ""}
                    onChange={(e) => setField("type", e.target.value)}
                  >
                    <option value="hospital">Hospital</option>
                    <option value="primary_health_centre">
                      Primary health centre
                    </option>
                    <option value="clinic">Clinic</option>
                    <option value="other">Other</option>
                  </Select>
                  <Input
                    id="fac-lga"
                    label="Local government area"
                    required
                    value={facility.lga || ""}
                    onChange={(e) => setField("lga", e.target.value)}
                  />
                </div>
                <Textarea
                  id="fac-address"
                  label="Address"
                  required
                  rows={3}
                  value={facility.address || ""}
                  onChange={(e) => setField("address", e.target.value)}
                />
                <div style={TWO_UP}>
                  <Input
                    id="fac-contact-email"
                    label="Contact email"
                    type="email"
                    required
                    value={facility.contact_email || ""}
                    onChange={(e) => setField("contact_email", e.target.value)}
                  />
                  <Input
                    id="fac-phone"
                    label="Phone"
                    required
                    value={facility.primary_phone || ""}
                    onChange={(e) => setField("primary_phone", e.target.value)}
                  />
                </div>
                <div style={TWO_UP}>
                  <Input
                    id="fac-contact-name"
                    label="Primary contact name"
                    required
                    value={facility.primary_contact_name || ""}
                    onChange={(e) =>
                      setField("primary_contact_name", e.target.value)
                    }
                  />
                  <Input
                    id="fac-reg-no"
                    label="Registration / licence number"
                    required
                    value={facility.registration_number || ""}
                    onChange={(e) =>
                      setField("registration_number", e.target.value)
                    }
                  />
                </div>
                <Button type="submit" loading={saving} disabled={saving}>
                  {saving ? "Saving" : "Save profile"}
                </Button>
              </form>
            </Card>

            <div className="pnr-stack-md">
              {!facility.approved && (
              <Card className="pnr-stack-sm">
                <h2 style={{ margin: 0, fontSize: "var(--text-lg)" }}>
                  Review checklist
                </h2>
                <p style={{ margin: 0, color: "var(--ink-62)" }}>
                  All items are required before the registry can approve your
                  facility.
                </p>
                <ul
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "grid",
                    gap: 10,
                  }}
                >
                  {REQUIRED_FIELDS.map(([key, label]) => {
                    const done = Boolean(facility[key]);
                    return (
                      <li
                        key={key}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          fontSize: "var(--text-sm)",
                        }}
                      >
                        <CheckCircle2
                          size={18}
                          strokeWidth={1.8}
                          aria-hidden="true"
                          style={{
                            color: done ? "var(--ok-fg)" : "var(--ink-40)",
                          }}
                        />
                        <span style={{ color: done ? "var(--ink)" : "var(--ink-62)" }}>
                          {label}
                        </span>
                      </li>
                    );
                  })}
                  <li
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontSize: "var(--text-sm)",
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      style={{
                        color:
                          departments.length > 0
                            ? "var(--ok-fg)"
                            : "var(--ink-40)",
                      }}
                    />
                    <span>
                      At least one department or ward
                      {departments.length
                        ? ` (${departments.length})`
                        : ""}
                    </span>
                  </li>
                </ul>
                {isComplete && (
                  <div className="pnr-alert tone-ok" role="status">
                    <span>
                      Ready for registry review
                      {!emailVerified ? " once your email is verified" : ""}.
                    </span>
                  </div>
                )}
              </Card>
              )}

              <Card className="pnr-stack-sm">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Building2 size={20} strokeWidth={1.8} aria-hidden="true" />
                  <h2 style={{ margin: 0, fontSize: "var(--text-lg)" }}>
                    Departments and wards
                  </h2>
                </div>
                <p style={{ margin: 0, color: "var(--ink-62)" }}>
                  Add the units your HR team will manage.
                </p>
                <form
                  onSubmit={addDepartment}
                  className="pnr-stack-sm"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: "var(--space-3)",
                    alignItems: "end",
                  }}
                >
                  <Input
                    id="dept-name"
                    label="Name"
                    required
                    value={newDept.name}
                    onChange={(e) =>
                      setNewDept({ ...newDept, name: e.target.value })
                    }
                  />
                  <Select
                    id="dept-kind"
                    label="Kind"
                    value={newDept.kind}
                    onChange={(e) =>
                      setNewDept({ ...newDept, kind: e.target.value })
                    }
                  >
                    <option value="department">Department</option>
                    <option value="ward">Ward</option>
                  </Select>
                  <Button type="submit" loading={addingDept} disabled={addingDept}>
                    Add
                  </Button>
                </form>
                <DataList
                  rows={departments}
                  columns={departmentColumns}
                  rowKey={(row) => row.id}
                  empty="No departments added yet."
                  renderMobileCard={(row) => (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <div>
                        <strong>{row.name}</strong>
                        <div style={{ color: "var(--ink-62)", fontSize: "0.8125rem" }}>
                          {row.kind}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Button
                          variant="secondary"
                          size="compact"
                          onClick={() => startEditDepartment(row)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="secondary"
                          size="compact"
                          loading={busyId === `dept-${row.id}`}
                          onClick={() => removeDepartment(row)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}
                />
              </Card>
            </div>
          </div>

          {isAdmin && (
            <Card className="pnr-stack-sm">
              <h2 style={{ margin: 0, fontSize: "var(--text-lg)" }}>
                Facility team
              </h2>
              <p style={{ margin: 0, color: "var(--ink-62)" }}>
                People who currently have access to this facility.
              </p>
              <DataList
                rows={members}
                columns={memberColumns}
                rowKey={(row) => row.id}
                empty="No team members yet."
                renderMobileCard={(row) => (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <div>
                      <strong>{row.full_name || row.email}</strong>
                      <div style={{ color: "var(--ink-62)", fontSize: "0.8125rem" }}>
                        {ROLE_LABEL[row.role] || row.role} · {row.email}
                      </div>
                    </div>
                    {row.user_id !== user?.id && (
                      <Button
                        variant="secondary"
                        size="compact"
                        loading={busyId === `member-${row.id}`}
                        onClick={() => handleRemoveMember(row)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                )}
              />
            </Card>
          )}

          {isAdmin && (
            <Card className="pnr-stack-sm" id="invitations">
              <h2 style={{ margin: 0, fontSize: "var(--text-lg)" }}>
                Team invitations
              </h2>
            <p style={{ margin: 0, color: "var(--ink-62)" }}>
              Invite HR staff. They create their own password when they accept.
            </p>
            <form
              onSubmit={sendInvite}
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(220px, 1fr) auto",
                gap: "var(--space-3)",
                alignItems: "end",
              }}
            >
              <Input
                id="invite-email"
                label="Work email"
                type="email"
                required
                value={newInviteEmail}
                onChange={(e) => setNewInviteEmail(e.target.value)}
              />
              <Button type="submit" loading={inviting} disabled={inviting}>
                Send invitation
              </Button>
            </form>
            <DataList
              rows={invites}
              columns={invitationColumns}
              rowKey={(row) => row.id}
              empty="No pending invitations."
              renderMobileCard={(row) => (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div>
                    <strong>{row.email}</strong>
                    <div style={{ color: "var(--ink-62)", fontSize: "0.8125rem" }}>
                      Expires {formatDate(row.expires_at)}
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="compact"
                    loading={busyId === `invite-${row.id}`}
                    onClick={() => revoke(row)}
                  >
                    Revoke
                  </Button>
                </div>
              )}
              />
            </Card>
          )}
      <Dialog
        open={Boolean(editingDept)}
        onClose={() => setEditingDept(null)}
        eyebrow="DEPARTMENT"
        title="Edit department or ward"
        description="Update the name or unit type used by your HR team."
      >
        <form onSubmit={saveDepartmentEdit} className="pnr-stack-sm">
          <Input
            id="edit-dept-name"
            label="Name"
            required
            value={deptDraft.name}
            onChange={(e) => setDeptDraft({ ...deptDraft, name: e.target.value })}
          />
          <Select
            id="edit-dept-kind"
            label="Kind"
            value={deptDraft.kind}
            onChange={(e) => setDeptDraft({ ...deptDraft, kind: e.target.value })}
          >
            <option value="department">Department</option>
            <option value="ward">Ward</option>
          </Select>
          {deptEditError && (
            <div className="pnr-alert tone-warn" role="alert">
              <span>{deptEditError}</span>
            </div>
          )}
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
            <Button type="submit" loading={savingDept} disabled={savingDept}>
              Save changes
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditingDept(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
