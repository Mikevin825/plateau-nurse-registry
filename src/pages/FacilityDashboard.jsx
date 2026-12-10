import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, CalendarClock, MailPlus, UserMinus } from "lucide-react";
import {
  getMyFacility,
  listMyMembers,
  listMyInvitations,
  leaveFacility,
  removeMember,
} from "../apiService";
import {
  AppHeader,
  Button,
  Card,
  DataList,
  EmptyState,
  Skeleton,
  StatusBadge,
} from "../components/ui";

const STATUS_META = {
  approved: { status: "verified", label: "Approved" },
  pending_review: { status: "pending", label: "Pending review" },
  pending_email_verification: { status: "pending", label: "Email not verified" },
  changes_requested: {
    status: "corrections_requested",
    label: "Changes requested",
  },
  rejected: { status: "rejected", label: "Rejected" },
  draft: { status: "pending", label: "Draft" },
};

const ROLE_LABEL = {
  facility_admin: "Facility admin",
  hr: "HR member",
};

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function initials(name, email) {
  const source = (name || email || "").trim();
  if (!source) return "HR";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function FacilityDashboard() {
  const navigate = useNavigate();
  const [facility, setFacility] = useState(null);
  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const token = localStorage.getItem("token");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [facilityData, membersData, invitesData] = await Promise.all([
        getMyFacility(token),
        listMyMembers(token),
        listMyInvitations(token),
      ]);
      setFacility(facilityData);
      setMembers(membersData);
      setInvites(invitesData);
      setIsAdmin(
        membersData.some(
          (member) =>
            member.role === "facility_admin" && member.status === "active",
        ),
      );
    } catch (e) {
      setError(
        e.message ||
          "We could not load your facility. Refresh the page to try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate("/facility/register", { replace: true });
      return;
    }
    loadDashboard();
  }, [token, navigate, loadDashboard]);

  async function handleLeave() {
    if (!confirm("Leave this facility? You will lose access to its records.")) {
      return;
    }
    setBusyId("leave");
    try {
      await leaveFacility(token);
      navigate("/hospital/login", { replace: true });
    } catch (e) {
      setError(e.message || "We could not remove you from this facility.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(member) {
    if (!confirm(`Remove ${member.full_name || member.email} from your team?`)) {
      return;
    }
    setBusyId(member.id);
    try {
      await removeMember(member.id, token);
      setMembers((cur) => cur.filter((item) => item.id !== member.id));
    } catch (e) {
      setError(e.message || "We could not remove this team member.");
    } finally {
      setBusyId(null);
    }
  }

  const meta = STATUS_META[facility?.onboarding_status] || {
    status: "pending",
    label: facility?.onboarding_status || "Pending",
  };

  const memberColumns = [
    {
      key: "full_name",
      label: "Member",
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "var(--green-glow)",
              color: "var(--green-text)",
              fontSize: "0.75rem",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {initials(row.full_name, row.email)}
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600 }}>
              {row.full_name || row.email || "HR member"}
            </div>
            <div style={{ color: "var(--ink-62)", fontSize: "0.8125rem" }}>
              {row.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (row) => (
        <span className="pnr-mono-label" style={{ color: "var(--ink-62)" }}>
          {ROLE_LABEL[row.role] || row.role}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <StatusBadge
          status={row.status === "active" ? "active" : "pending"}
          labelOverride={row.status === "active" ? "Active" : "Invited"}
        />
      ),
    },
    {
      key: "actions",
      label: "",
      render: (row) =>
        isAdmin && row.role !== "facility_admin" ? (
          <Button
            variant="secondary"
            size="compact"
            loading={busyId === row.id}
            onClick={() => handleRemove(row)}
          >
            Remove
          </Button>
        ) : null,
    },
  ];

  const invitationColumns = [
    {
      key: "email",
      label: "Invited email",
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
      render: (row) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <CalendarClock size={16} strokeWidth={1.8} aria-hidden="true" />
          {formatDate(row.expires_at)}
        </span>
      ),
    },
  ];

  return (
    <div className="pnr-plain-page">
      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Hospital sign in", to: "/hospital/login" },
        ]}
        statusLabel="FACILITY"
      />

      <main className="pnr-main pnr-shell-wide">
        <div className="pnr-stack-lg">
          <div className="pnr-page-heading">
            <div className="pnr-stack-sm">
              <span className="pnr-mono-label is-positive">FACILITY WORKSPACE</span>
              <h1 className="pnr-title">
                Your <span className="pnr-serif-accent">facility.</span>
              </h1>
            </div>
            <Button to="/facility/onboarding" variant="secondary" size="compact">
              Complete onboarding
            </Button>
          </div>

          {error && (
            <div className="pnr-alert tone-bad" role="alert">
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="pnr-stack-md" aria-busy="true">
              <Skeleton height={140} />
              <Skeleton height={220} />
            </div>
          ) : !facility ? (
            <EmptyState
              title="No facility found"
              description="Register your facility to start onboarding."
              actionLabel="Register facility"
              actionTo="/facility/register"
            />
          ) : (
            <>
              <Card className="pnr-stack-md">
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "var(--space-4)",
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-3)",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        display: "grid",
                        placeItems: "center",
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        background: "var(--green-glow)",
                        color: "var(--green-text)",
                        flexShrink: 0,
                      }}
                    >
                      <Building2 size={26} strokeWidth={1.7} />
                    </span>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "var(--text-xl)" }}>
                        {facility.name}
                      </h2>
                      <p style={{ margin: 0, color: "var(--ink-62)" }}>
                        {[facility.type, facility.lga]
                          .filter(Boolean)
                          .join(" · ") || "Facility profile"}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={meta.status} labelOverride={meta.label} />
                </div>

                {!facility.approved ? (
                  <div className="pnr-alert tone-warn" role="status">
                    <span>
                      <strong>Nurse data locked.</strong> The registry must
                      approve your facility before your team can view or manage
                      nurse records.
                    </span>
                  </div>
                ) : (
                  <div className="pnr-alert tone-ok" role="status">
                    <span>
                      <strong>Approved.</strong> Your team can access nurse
                      records and manage employment confirmations.
                    </span>
                  </div>
                )}
              </Card>

              <div
                style={{
                  display: "grid",
                  gap: "var(--space-4)",
                  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                  alignItems: "start",
                }}
              >
                <Card className="pnr-stack-md">
                  <div>
                    <h3 style={{ margin: 0, fontSize: "var(--text-lg)" }}>
                      Profile
                    </h3>
                    <p style={{ margin: 0, color: "var(--ink-62)" }}>
                      Contact and registration details used by the registry.
                    </p>
                  </div>
                  <dl
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(120px, 160px) 1fr",
                      gap: "10px 16px",
                      margin: 0,
                      fontSize: "var(--text-sm)",
                    }}
                  >
                    {[
                      ["Contact email", facility.contact_email],
                      ["Phone", facility.primary_phone],
                      ["Address", facility.address],
                      ["Registration no.", facility.registration_number],
                      ["Primary contact", facility.primary_contact_name],
                    ].map(([label, value]) => (
                      <div key={label} style={{ display: "contents" }}>
                        <dt style={{ color: "var(--ink-62)" }}>{label}</dt>
                        <dd style={{ margin: 0, fontWeight: 500 }}>
                          {value || "Not set"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <Button to="/facility/onboarding" variant="secondary" fullWidth>
                    Edit profile and onboarding
                  </Button>
                </Card>

                <Card className="pnr-stack-md">
                  <div>
                    <h3 style={{ margin: 0, fontSize: "var(--text-lg)" }}>
                      Team
                    </h3>
                    <p style={{ margin: 0, color: "var(--ink-62)" }}>
                      {members.length} active member
                      {members.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  {members.length ? (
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
                              {ROLE_LABEL[row.role] || row.role}
                            </div>
                          </div>
                          <StatusBadge
                            status={row.status === "active" ? "active" : "pending"}
                            labelOverride={row.status === "active" ? "Active" : "Invited"}
                          />
                        </div>
                      )}
                    />
                  ) : (
                    <p style={{ margin: 0, color: "var(--ink-62)" }}>
                      No team members yet.
                    </p>
                  )}
                  {isAdmin ? (
                    <Button to="/facility/onboarding#invitations" variant="secondary" fullWidth>
                      Invite HR staff
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      fullWidth
                      loading={busyId === "leave"}
                      onClick={handleLeave}
                    >
                      <UserMinus size={16} strokeWidth={1.8} aria-hidden="true" />
                      Leave facility
                    </Button>
                  )}
                </Card>
              </div>

              {invites.length > 0 && (
                <Card className="pnr-stack-md">
                  <div>
                    <h3 style={{ margin: 0, fontSize: "var(--text-lg)" }}>
                      Pending invitations
                    </h3>
                    <p style={{ margin: 0, color: "var(--ink-62)" }}>
                      Invitations your team has not accepted yet.
                    </p>
                  </div>
                  <DataList
                    rows={invites}
                    columns={invitationColumns}
                    rowKey={(row) => row.id}
                    empty="No pending invitations."
                    renderMobileCard={(row) => (
                      <div>
                        <strong>{row.email}</strong>
                        <div style={{ color: "var(--ink-62)", fontSize: "0.8125rem" }}>
                          Expires {formatDate(row.expires_at)}
                        </div>
                      </div>
                    )}
                  />
                </Card>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
