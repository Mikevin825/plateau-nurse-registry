import { useState } from "react";
import { changePassword, updateCurrentUser } from "../apiService";
import useAuthUser from "../hooks/useAuthUser";
import useAuthRefresh from "../hooks/useAuthRefresh";
import { Button, Card, Input, useToast } from "../components/ui";

const ROLE_LABELS = {
  nurse: "Nurse",
  hr: "Hospital HR",
  supervisor: "Supervisor",
  super_admin: "Super Admin",
};

export default function AccountSecurity({ embedded = false }) {
  const user = useAuthUser();
  const refreshUser = useAuthRefresh();
  const token = localStorage.getItem("token");
  const { showToast } = useToast();

  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    email: "",
  });
  const [profileError, setProfileError] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);

  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const canEditProfile = ["super_admin", "supervisor", "hr"].includes(user?.role);

  const userKey = `${user?.id || ""}|${user?.email || ""}|${user?.first_name || ""}|${user?.last_name || ""}`;
  const [syncedKey, setSyncedKey] = useState("");
  if (user && userKey !== syncedKey) {
    setSyncedKey(userKey);
    setProfile({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
    });
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!canEditProfile) return;
    setProfileError("");
    setProfileBusy(true);
    try {
      await updateCurrentUser(
        {
          first_name: profile.first_name.trim(),
          last_name: profile.last_name.trim(),
          email: profile.email.trim(),
        },
        token,
      );
      if (typeof refreshUser === "function") await refreshUser();
      showToast("Account details updated.");
    } catch (err) {
      setProfileError(err.message || "Could not update account details.");
    } finally {
      setProfileBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.new_password !== form.confirm) {
      setError("New passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const result = await changePassword(
        {
          current_password: form.current_password,
          new_password: form.new_password,
        },
        token,
      );
      setForm({ current_password: "", new_password: "", confirm: "" });
      showToast(result?.detail || "Password updated.");
    } catch (err) {
      setError(err.message || "Could not update password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`pnr-stack-lg ${embedded ? "" : "pnr-settings-page"}`}>
      {!embedded && (
        <header className="pnr-stack-sm">
          <h1 className="pnr-title">Settings</h1>
          <p className="pnr-lead">Manage your account details and password.</p>
        </header>
      )}

      {!embedded && (
        <Card className="pnr-stack-md">
          <div>
            <h2 className="pnr-settings-heading">Account information</h2>
            <p className="pnr-helper">
              {canEditProfile
                ? "Update your name and sign-in email."
                : "Your registry account details."}
            </p>
          </div>

          {canEditProfile ? (
            <form onSubmit={saveProfile} className="pnr-stack-md">
              <div className="pnr-form-grid">
                <Input
                  id="settings-first-name"
                  label="First name"
                  value={profile.first_name}
                  onChange={(event) =>
                    setProfile((value) => ({
                      ...value,
                      first_name: event.target.value,
                    }))
                  }
                />
                <Input
                  id="settings-last-name"
                  label="Last name"
                  value={profile.last_name}
                  onChange={(event) =>
                    setProfile((value) => ({
                      ...value,
                      last_name: event.target.value,
                    }))
                  }
                />
              </div>
              <Input
                id="settings-email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={profile.email}
                onChange={(event) =>
                  setProfile((value) => ({ ...value, email: event.target.value }))
                }
                error={profileError}
                required
              />
              <dl className="pnr-account-details" style={{ marginTop: 0 }}>
                <div>
                  <dt>Role</dt>
                  <dd>{ROLE_LABELS[user?.role] || "Registry user"}</dd>
                </div>
                {(user?.employers || []).map((employer) => (
                  <div key={employer.id}>
                    <dt>Assigned institution</dt>
                    <dd>{[employer.name, employer.lga].filter(Boolean).join(", ")}</dd>
                  </div>
                ))}
              </dl>
              {user?.role === "hr" && (
                <p className="pnr-helper">
                  Institution assignments are managed by NANNM registry administrators.
                </p>
              )}
              <div>
                <Button type="submit" loading={profileBusy}>
                  {profileBusy ? "Saving…" : "Save account details"}
                </Button>
              </div>
            </form>
          ) : (
            <>
              <dl className="pnr-account-details">
                <div>
                  <dt>Name</dt>
                  <dd>
                    {[user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
                      "Not recorded"}
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{user?.email || "Not recorded"}</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{ROLE_LABELS[user?.role] || "Registry user"}</dd>
                </div>
                {(user?.employers || []).map((employer) => (
                  <div key={employer.id}>
                    <dt>Assigned institution</dt>
                    <dd>
                      {[employer.name, employer.lga].filter(Boolean).join(", ")}
                    </dd>
                  </div>
                ))}
              </dl>
              {user?.role === "hr" && (
                <p className="pnr-helper">
                  Institution assignments are managed by NANNM registry
                  administrators.
                </p>
              )}
            </>
          )}
        </Card>
      )}

      <Card className="pnr-stack-md">
        <div>
          <h2 className="pnr-settings-heading">Change password</h2>
          <p className="pnr-helper">
            Choose a password you do not use for other accounts.
          </p>
        </div>
        <form onSubmit={submit} className="pnr-stack-md pnr-password-form">
          <Input
            id="settings-current-password"
            label="Current password"
            type="password"
            autoComplete="current-password"
            value={form.current_password}
            onChange={(event) =>
              setForm((value) => ({
                ...value,
                current_password: event.target.value,
              }))
            }
            required
          />
          <Input
            id="settings-new-password"
            label="New password"
            type="password"
            minLength={8}
            autoComplete="new-password"
            helper="At least 8 characters."
            value={form.new_password}
            onChange={(event) =>
              setForm((value) => ({
                ...value,
                new_password: event.target.value,
              }))
            }
            required
          />
          <Input
            id="settings-confirm-password"
            label="Confirm new password"
            type="password"
            minLength={8}
            autoComplete="new-password"
            value={form.confirm}
            onChange={(event) =>
              setForm((value) => ({ ...value, confirm: event.target.value }))
            }
            error={error}
            required
          />
          <div>
            <Button type="submit" loading={busy}>
              {busy ? "Updating…" : "Update password"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
